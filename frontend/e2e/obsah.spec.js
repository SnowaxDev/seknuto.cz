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
  await expect(section).toContainText('4,8');
  await expect(section).toContainText('16 hodnocení na Firmy.cz');
  await expect(section).toContainText('recenze nevybíráme ani neupravujeme');
  await expect(page.getByTestId('reviews-source-link')).toHaveAttribute('href', /firmy\.cz\/detail\/13988364/);
  // Vymyšlené karty recenzí už na stránce nejsou – jen náhled skutečných z Firmy.cz
  await expect(page.locator('[data-testid^="review-card-"]')).toHaveCount(0);
  const firmy = page.locator('[data-testid^="firmy-review-"]');
  await expect(firmy).toHaveCount(3);
  for (const card of await firmy.all()) {
    await expect(card).toContainText('Firmy.cz');
    await expect(card.locator('a')).toHaveAttribute('href', /firmy\.cz\/detail\/13988364/);
  }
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
    expect(body).toContain('4,8/5');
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
  for (const t of ['8:00–18:00', '9:00–15:00']) {
    expect(footer).toContain(t);
    expect(main).toContain(t);
  }
  expect(main).not.toContain('7 dní v týdnu');
});

// Sezóna homepage se určuje při buildu (src/config/season.js): říjen–únor
// kácení a likvidace, březen–září sekání. Prerender i React v prohlížeči
// musí ukázat stejnou variantu – ať má návštěvník v počítači jakékoli datum.
const SEASONS = {
  winter: { h1: 'Kácení stromů a likvidace zarostlých pozemků', first: 'Kácení stromů – i rizikové' },
  summer: { h1: 'Perfektní sekání vašeho trávníku', first: 'Sekání trávy' },
};
for (const date of ['2026-06-15T10:00:00', '2026-11-15T10:00:00', '2027-02-15T10:00:00']) {
  test(`homepage: sezónní nadpis z prerenderu se po hydrataci nemění – ${date.slice(0, 7)}`, async ({ page, request }) => {
    const html = await (await request.get('/')).text();
    const season = (html.match(/data-season="(winter|summer)"/) || [])[1];
    expect(season).toBeTruthy();
    const want = SEASONS[season];
    const prerenderedH1 = ((html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/) || [])[1] || '').replace(/<[^>]+>/g, '').trim();
    expect(prerenderedH1).toBe(want.h1);

    await page.clock.install({ time: new Date(date) });
    await page.goto('/');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('h1')).toHaveText(want.h1);
    await expect(page.getByTestId('hero-section')).toHaveAttribute('data-season', season);

    const firstService = await page.$$eval('[data-testid^="service-card-"]', (cards) => cards
      .map((c) => ({ r: c.getBoundingClientRect(), t: (c.querySelector('h3')?.textContent || '').replace(/\u00a0/g, ' ').trim() }))
      .sort((a, b) => (a.r.top - b.r.top) || (a.r.left - b.r.left))[0].t);
    expect(firstService).toBe(want.first);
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
  { url: '/travni-koberec-hradec-kralove', h1: 'Travní koberce Hradec Králové', sluzba: 'travni-koberec' },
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
  await expect(page).toHaveTitle('Sekání trávy a zahradník Hradec Králové | SeknuTo.cz');
});

test('SEO + GEO audit buildu: žádné chyby', async () => {
  // scripts/seo-geo-audit.js projde prerenderované HTML všech stránek
  // eslint-disable-next-line global-require
  const audit = require('../scripts/seo-geo-audit');
  const fails = audit.results.filter((r) => r.level === 'fail');
  expect(fails, JSON.stringify(fails, null, 2)).toEqual([]);
  expect(audit.score.GEO).toBeGreaterThanOrEqual(95);
  expect(audit.score.SEO).toBeGreaterThanOrEqual(85);
});

test('sekce spolupráce: pruh běží, druhá kopie je skrytá čtečkám a nic se nevymýšlí', async ({ page }) => {
  await page.goto('/');
  const section = page.getByTestId('partners-section');
  await section.scrollIntoViewIfNeeded();
  await expect(section.locator('h2')).toBeVisible();
  const groups = page.getByTestId('partners-marquee').locator('ul');
  await expect(groups).toHaveCount(2);
  await expect(groups.nth(1)).toHaveAttribute('aria-hidden', 'true');
  // Reference jen doslovně a se jménem – zatím jedna skutečná (INEREZ, Firmy.cz)
  await expect(page.getByTestId('partners-quotes').locator('figure')).toHaveCount(1);
  await expect(page.getByTestId('partners-quotes')).toContainText('Skvělá zkušenost a skvělý výsledek!');
  // Skutečný partner se souhlasem (INEREZ) je vidět s logem
  await expect(page.getByTestId('partners-row').getByRole('img', { name: 'INEREZ' })).toBeVisible();
  await expect(page.getByTestId('partners-cta')).toHaveAttribute('href', '/udrzba-zelene-pro-firmy');
});

test('neznámá adresa ukáže stránku 404 s noindex, ne homepage', async ({ page }) => {
  await page.goto('/tahle-stranka-neexistuje-123');
  await expect(page.getByTestId('not-found-page')).toBeVisible();
  await expect(page.locator('h1')).toHaveText('Tahle stránka neexistuje');
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
});

test('odpovědi FAQ jsou v HTML i u zavřené otázky', async ({ page }) => {
  await page.goto('/kaceni-stromu');
  // Odpověď existuje v DOM, i když je otázka zavřená (jen skrytá)
  await expect(page.getByText('Ideálně v období vegetačního klidu od listopadu do března')).toHaveCount(1);
});
