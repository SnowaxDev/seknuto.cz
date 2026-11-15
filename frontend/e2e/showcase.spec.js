const fs = require('fs');
const path = require('path');
const { test, expect } = require('@playwright/test');

/**
 * „Naše práce" pod hero. Data vznikají při buildu – test se přizpůsobí:
 * bez fotek sekce nesmí existovat, s fotkami musí splnit požadavky auditu.
 */
const SHOWCASE = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'src', 'data', 'showcase.json'), 'utf8'));

test.beforeEach(async ({ page }) => {
  await page.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.addInitScript(() => localStorage.setItem('seknuto_consent_v1', JSON.stringify({ version: 1, analytics: false, marketing: false })));
});

test('sekce fotek před/po odpovídá datům z buildu', async ({ page }) => {
  await page.goto('/');
  const section = page.getByTestId('showcase-section');
  if (!SHOWCASE.length) {
    await expect(section).toHaveCount(0);
    return;
  }
  await expect(section).toBeVisible();
  const sliders = section.getByTestId('before-after-slider');
  await expect(sliders).toHaveCount(SHOWCASE.length);

  const imgs = await section.locator('img').evaluateAll((els) => els.map((e) => ({
    srcset: e.getAttribute('srcset') || '', loading: e.getAttribute('loading'),
    alt: e.getAttribute('alt') || '', w: e.getAttribute('width'), h: e.getAttribute('height'),
  })));
  // srcset 480/768/1200, rozměry kvůli CLS, popisný alt
  imgs.forEach((i) => {
    expect(i.srcset).toMatch(/480w/);
    expect(i.srcset).toMatch(/768w/);
    expect(i.srcset).toMatch(/1200w/);
    expect(i.w).toBe('1200');
    expect(i.h).toBe('900');
    expect(i.alt).toMatch(/^(Před|Po) – .+/);
  });
  // První realizace hned, ostatní líně
  expect(imgs.slice(0, 2).every((i) => i.loading === 'eager')).toBe(true);
  expect(imgs.slice(2).every((i) => i.loading === 'lazy')).toBe(true);
  expect(imgs[0].alt).toContain(SHOWCASE[0].location);

  await expect(page.getByTestId('showcase-more')).toHaveAttribute('href', '/nase-prace');
});

test('fotky jsou v HTML hned (bez načítání) – prerender je uloží', async ({ page }) => {
  test.skip(!SHOWCASE.length, 'build nemá fotky');
  await page.route('**/data/**', (r) => r.abort()); // žádné dotahování za běhu
  await page.goto('/');
  await expect(page.getByTestId('showcase-section')).toBeVisible();
});
