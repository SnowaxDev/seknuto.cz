const { test, expect } = require('@playwright/test');

/**
 * Obsahové pojistky – věci, které se na web nesmí vrátit.
 */

test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.addInitScript(() => {
    localStorage.setItem('seknuto_consent_v1', JSON.stringify({ version: 1, analytics: false, marketing: false }));
  });
});

test('hodnocení je jen ze skutečného zdroje a odkazuje na něj', async ({ page }) => {
  await page.goto('/');
  const section = page.getByTestId('reviews-section');
  await expect(section).toContainText('4,7');
  await expect(section).toContainText('11 hodnocení na Firmy.cz');
  await expect(section).toContainText('recenze nevybíráme ani neupravujeme');
  await expect(page.getByTestId('reviews-source-link')).toHaveAttribute('href', /firmy\.cz\/detail\/13988364/);
  // Vymyšlené karty recenzí už na stránce nejsou
  await expect(page.locator('[data-testid^="review-card-"]')).toHaveCount(0);
  await expect(page.getByText('5.0 ze 5')).toHaveCount(0);
});

test('strukturovaná data neobsahují Review ani AggregateRating', async ({ page }) => {
  await page.goto('/');
  await page.waitForTimeout(500);
  const blocks = await page.$$eval('script[type="application/ld+json"]', (els) => els.map((e) => e.textContent));
  const all = blocks.join('\n');
  expect(all).not.toMatch(/"@type"\s*:\s*"Review"/);
  expect(all).not.toMatch(/AggregateRating/);
});

test('počítadla ukazují ověřitelné údaje', async ({ page }) => {
  await page.goto('/');
  const body = await page.locator('body').innerText();
  expect(body).not.toContain('Úspěšnost');
  expect(body).toContain('Hodnocení na Firmy.cz');
});
