const { test, expect } = require('@playwright/test');

/**
 * Písma jsou self-hostovaná (audit bod 15): žádný dotaz na Google Fonts,
 * brand „Čistý řez“ = Montserrat (nadpisy) + Poppins (text), české znaky
 * se vykreslí vlastním písmem. Inter zůstává jen pro administraci.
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
  expect(loaded.some((f) => f.startsWith('Montserrat'))).toBe(true);
  expect(loaded.some((f) => f.startsWith('Poppins'))).toBe(true);
  const families = new Set(loaded.map((f) => f.split(' ')[0]));
  for (const fam of families) expect(['Inter', 'Montserrat', 'Poppins']).toContain(fam);

  // Háčky a kroužky mají vlastní malý soubor – musí být dostupný
  const czech = await page.evaluate(() => Promise.all([
    document.fonts.load('800 20px Montserrat', 'řčžěů'),
    document.fonts.load('400 16px Poppins', 'řčžěů'),
  ]).then((sets) => sets.map((s) => s.length)));
  expect(czech.every((n) => n > 0)).toBe(true);
});
