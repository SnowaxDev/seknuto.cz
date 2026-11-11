const { test, expect } = require('@playwright/test');

/**
 * Krátký formulář na stránkách služeb + děkovací stránka /dekujeme.
 * /api/** je vždy mocknuté – z testů nesmí odejít reálná poptávka.
 */

async function stub(page) {
  await page.addInitScript(() => {
    window.__events = [];
    window.gtag = (...args) => {
      if (args[0] === 'event') window.__events.push({ name: args[1], params: args[2] || {} });
    };
    localStorage.setItem('seknuto_consent_v1', JSON.stringify({ version: 1, analytics: true, marketing: true }));
  });
}

const events = (page) => page.evaluate(() => window.__events || []);
const named = (list, name) => list.filter((e) => e.name === name);

async function fill(page) {
  const form = page.getByTestId('quick-lead-form');
  await form.getByTestId('quick-name').fill('Jan Novák');
  await form.getByTestId('quick-phone').fill('730588372');
  await form.getByTestId('quick-city').fill('Trutnov, Horská 12');
  await form.getByTestId('quick-need').fill('Pokácet smrk u domu');
}

test.describe('Krátký formulář', () => {
  for (const path of ['/kaceni-stromu', '/likvidace-pozemku', '/strihani-tuji-cena', '/kaceni-stromu-hradec-kralove', '/kaceni-stromu-trutnov']) {
    test(`je na stránce ${path} i s prvky důvěry`, async ({ page }) => {
      await page.goto(path);
      const form = page.getByTestId('quick-lead-form');
      await expect(form).toBeVisible();
      await expect(form.locator('input:not([type=file]), textarea')).toHaveCount(4);
      await expect(page.getByTestId('trust-line').first()).toContainText('z 16 hodnocení na Firmy.cz');
    });
  }

  test('odešle poptávku, generate_lead až po 2xx a přesměruje na /dekujeme', async ({ page }) => {
    await stub(page);
    let body = null;
    await page.route('**/api/**', async (route) => {
      const req = route.request();
      if (req.url().endsWith('/api/bookings') && req.method() === 'POST') {
        body = req.postDataJSON();
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'abcd1234-xyz' }) });
      }
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    });

    await page.goto('/kaceni-stromu');
    await fill(page);
    expect(named(await events(page), 'generate_lead')).toHaveLength(0);
    await page.getByTestId('quick-submit').click();

    await expect(page).toHaveURL(/\/dekujeme$/);
    await expect(page.getByTestId('thank-you-page')).toContainText('Ozveme se do 24 hodin');
    await expect(page.getByTestId('booking-number')).toContainText('ABCD1234');
    await expect(page.getByTestId('thanks-call')).toHaveAttribute('href', /^tel:/);
    // index.html má výchozí „index, follow“; noindex přidá Helmet (Google bere přísnější) a X-Robots-Tag
    const robots = await page.locator('meta[name="robots"]').evaluateAll((els) => els.map((e) => e.content).join(' | '));
    expect(robots).toContain('noindex');

    // Do backendu: předvyplněná služba, bez e-mailu, s původem formuláře
    expect(body.service).toBe('tree_shrub_care');
    expect(body.customer_email).toBeUndefined();
    expect(body.attribution.form_location).toBe('kratky-formular:kaceni-stromu');

    const leads = named(await events(page), 'generate_lead');
    expect(leads).toHaveLength(1);
    expect(leads[0].params).toMatchObject({
      service: 'tree_shrub_care', city: 'Trutnov', form_location: 'kratky-formular:kaceni-stromu',
    });
    // Adresa ani jméno do GA neodejdou
    const blob = JSON.stringify(leads[0].params);
    ['Horská', 'Jan', '730588372'].forEach((pii) => expect(blob).not.toContain(pii));
  });

  test('při chybě API konverze nevznikne a zůstane se na stránce', async ({ page }) => {
    await stub(page);
    await page.route('**/api/**', (route) => route.fulfill({ status: 500, body: '{"detail":"x"}' }));
    await page.goto('/likvidace-pozemku');
    await fill(page);
    await page.getByTestId('quick-submit').click();
    await expect(page.getByTestId('quick-failed')).toBeVisible();
    expect(named(await events(page), 'generate_lead')).toHaveLength(0);
    await expect(page).toHaveURL(/\/likvidace-pozemku$/);
  });

  test('prázdný formulář neodejde', async ({ page }) => {
    await stub(page);
    let calls = 0;
    await page.route('**/api/bookings', (route) => { calls += 1; return route.fulfill({ status: 200, body: '{}' }); });
    await page.goto('/strihani-tuji-cena');
    await page.getByTestId('quick-submit').click();
    await expect(page.getByTestId('quick-lead-form').getByRole('alert').first()).toBeVisible();
    expect(calls).toBe(0);
  });
});

test.describe('Měření kliků', () => {
  test('tel: pošle click_call (a click_phone kvůli historii)', async ({ page }) => {
    await stub(page);
    await page.goto('/dekujeme');
    await page.evaluate(() => {
      document.querySelector('[data-testid="thanks-call"]').addEventListener('click', (e) => e.preventDefault());
    });
    await page.getByTestId('thanks-call').click();
    const evs = await events(page);
    expect(named(evs, 'click_call')).toHaveLength(1);
    expect(named(evs, 'click_call')[0].params.location).toBe('dekujeme');
    expect(named(evs, 'click_phone')).toHaveLength(1);
  });
});

test.describe('Přesměrování duplicity tújí', () => {
  test('stará URL vede na /strihani-tuji-cena a zachová gclid i utm', async ({ page }) => {
    await page.goto('/strihani-keru-kaceni-stromu?gclid=ADS123&utm_source=google');
    await expect(page).toHaveURL(/\/strihani-tuji-cena\?gclid=ADS123&utm_source=google$/);
    // gclid se uložil k návštěvě – dojde s poptávkou do backendu
    const stored = await page.evaluate(() => sessionStorage.getItem('seknuto_attr_v1'));
    expect(stored).toContain('ADS123');
  });

  test('patička už na starou URL neodkazuje', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('footer a[href="/strihani-keru-kaceni-stromu"]')).toHaveCount(0);
    await expect(page.locator('footer a[href="/strihani-tuji-cena"]')).toHaveCount(1);
    await expect(page.locator('footer a[href="/kaceni-stromu-trutnov"]')).toHaveCount(1);
  });
});
