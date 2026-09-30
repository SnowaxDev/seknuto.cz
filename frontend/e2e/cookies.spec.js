const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

/**
 * Cookie lišta a Consent Mode v2.
 *
 * Tady začínáme bez uložené volby – přesně jako nový návštěvník.
 */

async function mockApi(page) {
  await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
}

const stored = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('seknuto_consent_v1') || 'null'));

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test('nový návštěvník vidí lištu, odmítnutí se zapamatuje', async ({ page }) => {
  await page.goto('/');
  const bar = page.getByTestId('cookie-consent');
  await expect(bar).toBeVisible();

  await page.getByTestId('consent-reject').click();
  await expect(bar).toBeHidden();
  expect(await stored(page)).toMatchObject({ analytics: false, marketing: false });

  await page.reload();
  await page.waitForTimeout(1200);
  await expect(page.getByTestId('cookie-consent')).toBeHidden();
});

test('odmítnout je stejně snadné jako přijmout – obě volby na první úrovni', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('consent-accept')).toBeVisible();
  await expect(page.getByTestId('consent-reject')).toBeVisible();
  await expect(page.getByTestId('consent-settings')).toBeVisible();
});

test('přijmout vše uloží plný souhlas', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('consent-accept').click();
  expect(await stored(page)).toMatchObject({ analytics: true, marketing: true });
});

test('v nastavení jde povolit jen analytiku', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('consent-settings').click();
  await page.getByTestId('consent-analytics').check();
  await page.getByTestId('consent-save').click();
  expect(await stored(page)).toMatchObject({ analytics: true, marketing: false });
});

test('odkaz v patičce lištu znovu otevře', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('consent-accept').click();
  await page.getByTestId('footer-cookie-settings').click();
  await expect(page.getByTestId('cookie-settings')).toBeVisible();
});

test('na mobilu lišta nezakrývá sticky tlačítka Poptávka / WhatsApp', async ({ page }, testInfo) => {
  test.skip(!testInfo.project.name.startsWith('mobile'), 'sticky lišta je jen na mobilu');
  await page.goto('/');
  const banner = await page.getByTestId('cookie-consent').boundingBox();
  const sticky = await page.getByTestId('sticky-contact-bar').boundingBox();
  // Spodní hrana cookie lišty musí být nad horní hranou sticky lišty
  expect(banner.y + banner.height).toBeLessThanOrEqual(sticky.y + 1);
});

test('lišta není v prerenderovaném HTML – ukázala by se i po volbě', async () => {
  const html = fs.readFileSync(path.join(__dirname, '..', 'build', 'index.html'), 'utf8');
  expect(html).not.toContain('data-testid="cookie-consent"');
  expect(html).not.toMatch(/<script[^>]*googletagmanager/);
});
