const { test, expect } = require('@playwright/test');

/**
 * Písma jsou self-hostovaná (audit bod 15): žádný dotaz na Google Fonts,
 * nejvýš dvě rodiny, české znaky se vykreslí vlastním písmem.
 */
test('písma se načítají jen z vlastní domény', async ({ page }) => {
  const external = [];
  page.on('request', (r) => { if (/fonts\.(googleapis|gstatic)\.com/.test(r.url())) external.push(r.url()); });
  await page.route('**/api/**', (route) => route.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);

  expect(external).toEqual([]);
  const loaded = await page.evaluate(() => Array.from(document.fonts)
    .filter((f) => f.status === 'loaded')
    .map((f) => `${f.family.replace(/"/g, '')} ${f.weight}`));
  expect(loaded.some((f) => f.startsWith('Inter'))).toBe(true);
  expect(loaded.some((f) => f.startsWith('Poppins 700'))).toBe(true);
  const families = new Set(loaded.map((f) => f.split(' ')[0]));
  expect([...families].sort()).toEqual(['Inter', 'Poppins']);

  // Háčky a kroužky mají vlastní malý soubor – musí být dostupný
  const czech = await page.evaluate(() => Promise.all([
    document.fonts.load('700 20px Poppins', 'řčžěů'),
    document.fonts.load('400 16px Inter', 'řčžěů'),
  ]).then((sets) => sets.map((s) => s.length)));
  expect(czech.every((n) => n > 0)).toBe(true);
});
