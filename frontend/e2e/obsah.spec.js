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

const SEASONS = [
  { label: 'léto (červen)', date: '2026-06-15T10:00:00', h1: 'Perfektní sekání', notH1: 'Kácení a ořez', first: 'Sekání trávy' },
  { label: 'podzim (říjen)', date: '2026-10-15T10:00:00', h1: 'Kácení a ořez', notH1: 'Perfektní sekání', first: 'Stříhání keřů a kácení stromů' },
  { label: 'zima (únor)', date: '2027-02-15T10:00:00', h1: 'Kácení a ořez', notH1: 'Perfektní sekání', first: 'Stříhání keřů a kácení stromů' },
  { label: 'jaro (březen)', date: '2027-03-01T10:00:00', h1: 'Perfektní sekání', notH1: 'Kácení a ořez', first: 'Sekání trávy' },
];

for (const s of SEASONS) {
  test(`sezónní homepage – ${s.label}`, async ({ page }) => {
    await page.clock.install({ time: new Date(s.date) });
    await page.goto('/');
    // innerText respektuje display:none – vidíme jen to, co opravdu vidí návštěvník
    const h1 = await page.locator('h1').first().innerText();
    expect(h1).toContain(s.h1);
    expect(h1).not.toContain(s.notH1);
    await expect(page.locator('h1')).toHaveCount(1);

    const firstService = await page.$$eval('[data-testid^="service-card-"]', (cards) => cards
      .map((c) => ({ r: c.getBoundingClientRect(), t: c.querySelector('h3')?.textContent?.trim() || '' }))
      .sort((a, b) => (a.r.top - b.r.top) || (a.r.left - b.r.left))[0].t);
    expect(firstService).toBe(s.first);
  });
}

test('počítadla ukazují ověřitelné údaje', async ({ page }) => {
  await page.goto('/');
  const body = await page.locator('body').innerText();
  expect(body).not.toContain('Úspěšnost');
  expect(body).toContain('Hodnocení na Firmy.cz');
});

for (const url of ['/', '/kontakt', '/sekani-travy-trutnov', '/sluzby', '/sekani-prerostle-travy']) {
  test(`${url}: nejvýš jeden LocalBusiness JSON-LD`, async ({ page }) => {
    await page.goto(url);
    await page.waitForTimeout(400);
    const blocks = await page.$$eval('script[type="application/ld+json"]', (els) => els.map((e) => e.textContent));
    const withBusiness = blocks.filter((b) => /"LocalBusiness"/.test(b));
    expect(withBusiness.length).toBeLessThanOrEqual(1);
    if (url === '/' || url === '/kontakt' || url.startsWith('/sekani-travy-')) {
      expect(withBusiness).toHaveLength(1);
      expect(withBusiness[0]).toContain('"@id":"https://seknuto.cz/#business"');
    }
  });
}

const TOPICS = [
  { url: '/travni-koberec-hradec-kralove', h1: 'Travní koberec Hradec Králové', sluzba: 'travni-koberec' },
  { url: '/strihani-tuji-cena', h1: 'Stříhání tújí – cena', sluzba: 'tuje' },
];

for (const t of TOPICS) {
  test(`${t.url}: vlastní H1, cena bez vymyšlených čísel, FAQ a CTA na poptávku`, async ({ page }) => {
    await page.goto(t.url);
    await expect(page.locator('h1')).toHaveText(t.h1);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.getByTestId('topic-price')).toContainText('předem a zdarma');
    await expect(page.getByTestId('topic-price')).not.toContainText('Kč');
    const faq = await page.$$eval('script[type="application/ld+json"]', (els) => els.map((e) => e.textContent).find((x) => x.includes('FAQPage')));
    expect(JSON.parse(faq).mainEntity.length).toBeGreaterThanOrEqual(4);
    await expect(page.locator(`main a[href="/rezervace?sluzba=${t.sluzba}"]`).first()).toBeVisible();
    await expect(page.locator('main a[href^="https://wa.me/420730588372"]').first()).toBeVisible();
  });
}

test('poptávka z /travni-koberec-hradec-kralove má předvybrané pokládání trávníku', async ({ page }) => {
  await page.goto('/travni-koberec-hradec-kralove');
  await page.locator('main a[href="/rezervace?sluzba=travni-koberec"]').first().click();
  await expect(page).toHaveURL(/\/rezervace\?sluzba=travni-koberec/);
  await expect(page.getByTestId('step-1-details-content')).toBeVisible();
  await expect(page.getByTestId('step-1-details-content')).toContainText('Pokládání trávníku');
});

test('/sekani-travy-hradec-kralove má vlastní obsah a odkaz na travní koberec', async ({ page }) => {
  await page.goto('/sekani-travy-hradec-kralove');
  await expect(page.getByTestId('city-intro')).toContainText('Slezské Předměstí');
  await expect(page.getByTestId('city-intro').locator('a[href="/travni-koberec-hradec-kralove"]')).toBeVisible();
  await expect(page).toHaveTitle(/Sekání trávy Hradec Králové – pravidelné i jednorázové/);
});
