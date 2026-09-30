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

for (const url of ['/cenik', '/sluzby', '/sekani-travy-trutnov', '/sekani-travy-hradec-kralove']) {
  test(`${url}: žádné vymyšlené „5/5", hodnocení je se zdrojem`, async ({ page }) => {
    await page.goto(url);
    await page.waitForTimeout(400);
    const body = await page.locator('main').innerText();
    expect(body).not.toContain('5/5');
    expect(body).toContain('4,7/5');
    expect(body).toContain('Firmy.cz');
  });
}

test('/cenik má nový nadpis a bez cen od majitele žádnou tabulku', async ({ page }) => {
  await page.goto('/cenik');
  await expect(page.locator('h1')).toHaveText('Ceník zahradnických prací Dvůr Králové');
  await expect(page.getByTestId('price-table')).toHaveCount(0);
});

test('pracovní doba je v patičce i na /kontakt stejná', async ({ page }) => {
  await page.goto('/kontakt');
  const footer = await page.locator('footer').innerText();
  const main = await page.locator('main').innerText();
  for (const t of ['8:00 – 18:00', '9:00 – 15:00']) {
    expect(footer).toContain(t);
    expect(main).toContain(t);
  }
  expect(main).not.toContain('7 dní v týdnu');
});

test('počítadla ukazují ověřitelné údaje', async ({ page }) => {
  await page.goto('/');
  const body = await page.locator('body').innerText();
  expect(body).not.toContain('Úspěšnost');
  expect(body).toContain('Hodnocení na Firmy.cz');
});
