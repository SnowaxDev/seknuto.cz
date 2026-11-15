const { test, expect } = require('@playwright/test');

/**
 * Konverzní a měřicí testy pro /rezervace.
 *
 * Dvě pravidla, která tu platí všude:
 *  1) /api/** je vždy mocknuté – z testů nesmí odejít reálná poptávka.
 *  2) window.gtag je stub, který si události ukládá do window.__events,
 *     takže umíme tvrdit i to, co se NEodeslalo (osobní údaje).
 */

// Stub gtag musí být na stránce dřív, než se načte React.
// Návštěvník už má uloženou volbu cookies (jinak by lišta překrývala tlačítka
// v testech, které s ní nesouvisí). Samotnou lištu testuje cookies.spec.js.
async function stubAnalytics(page) {
  await page.addInitScript(() => {
    window.__events = [];
    window.gtag = (...args) => {
      if (args[0] === 'event') window.__events.push({ name: args[1], params: args[2] || {} });
    };
    localStorage.setItem('seknuto_consent_v1', JSON.stringify({ version: 1, analytics: true, marketing: true }));
  });
}

// Backend nikdy nevoláme doopravdy.
async function mockApi(page, { bookingStatus = 200 } = {}) {
  await page.route('**/api/**', async (route) => {
    const url = route.request().url();
    if (url.includes('/bookings')) {
      if (bookingStatus >= 400) return route.fulfill({ status: bookingStatus, body: '{"detail":"chyba"}' });
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'test-123' }) });
    }
    if (url.includes('/pricing/calculate')) {
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ estimated_price: 0, tier_info: null }) });
    }
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
  });
}

const events = (page) => page.evaluate(() => window.__events || []);
const named = (list, name) => list.filter((e) => e.name === name);

async function fillContactStep(page, { email = 'jan@email.cz' } = {}) {
  await page.getByTestId('input-customer-name').fill('Jan Novák');
  await page.getByTestId('input-customer-phone').fill('730588372');
  if (email) await page.getByTestId('input-customer-email').fill(email);
  await page.getByTestId('input-property-address').fill('Dvůr Králové nad Labem');
}

// Proklikání z kroku 1 až na kontakt.
async function goToContactStep(page) {
  await page.getByTestId('step-1-content').waitFor();
  // Výběr služby rovnou ukáže její detaily (pořád krok 1)
  await page.getByTestId('service-option-lawn_mowing').click();
  await page.getByTestId('step-1-details-content').waitFor();
  await page.getByTestId('btn-next').click(); // krok 1 → 2 (kontakt)
  await page.getByTestId('input-customer-name').waitFor();
}

test.describe('Rezervace – konverzní tok', () => {
  test.beforeEach(async ({ page }) => {
    await stubAnalytics(page);
    await mockApi(page);
  });

  test('projde celý formulář a pošle generate_lead až po úspěchu', async ({ page }) => {
    await page.goto('/rezervace');
    await goToContactStep(page);

    // Před odesláním konverze existovat nesmí
    expect(named(await events(page), 'generate_lead')).toHaveLength(0);

    await fillContactStep(page);
    await page.getByTestId('btn-submit').click();

    await expect(page.getByTestId('btn-submit')).toBeHidden({ timeout: 10000 });

    const evs = await events(page);
    expect(named(evs, 'form_start')).toHaveLength(1);
    expect(named(evs, 'generate_lead')).toHaveLength(1);
    // 3 kroky = jediný přechod (Služba → Kontakt); z kontaktu už přijde generate_lead
    const steps = named(evs, 'form_step');
    expect(steps).toHaveLength(1);
    expect(steps[0].params).toMatchObject({ step_number: 2, step_name: 'Kontakt' });
  });

  test('e-mail je nepovinný – poptávka bez něj projde', async ({ page }) => {
    let body = null;
    await page.route('**/api/bookings', async (route) => {
      body = route.request().postDataJSON();
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'test-123' }) });
    });
    await page.goto('/rezervace');
    await goToContactStep(page);
    await fillContactStep(page, { email: '' });
    await expect(page.getByTestId('gdpr-consent')).toHaveCount(0); // checkbox je pryč
    await page.getByTestId('btn-submit').click();

    await expect(page.getByTestId('btn-submit')).toBeHidden({ timeout: 10000 });
    expect(body.customer_email).toBe('');
    expect(named(await events(page), 'generate_lead')).toHaveLength(1);
  });

  test('kácení: místo m² se ptá na stromy a odpovědi jdou do poznámky', async ({ page }) => {
    let body = null;
    await page.route('**/api/bookings', async (route) => {
      body = route.request().postDataJSON();
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'test-123' }) });
    });
    await page.goto('/rezervace?sluzba=kaceni');
    await page.getByTestId('tree-questions').waitFor();
    await expect(page.getByTestId('input-property-size')).toHaveCount(0);
    await page.getByTestId('tree-count-2-3').click();
    await page.getByTestId('tree-height-10-15').click();
    await page.getByTestId('tree-near-dum').click();
    await page.getByTestId('btn-next').click();
    await fillContactStep(page, { email: '' });
    await page.getByTestId('btn-submit').click();

    await expect.poll(() => body).not.toBeNull();
    expect(body.service).toBe('tree_felling');
    expect(body.property_size).toBe(0);
    expect(body.notes).toContain('[KÁCENÍ] Počet: 2–3 · Výška: 10–15 m · Kolem: U domu / stavby');
    expect(body).not.toHaveProperty('tree_near');
  });

  test('fotka se zmenší a odejde s poptávkou', async ({ page }) => {
    let body = null;
    await page.route('**/api/bookings', async (route) => {
      body = route.request().postDataJSON();
      return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'test-123' }) });
    });
    await page.goto('/rezervace?sluzba=kaceni');
    await page.getByTestId('photo-picker').waitFor();
    // 1×1 PNG – stačí na ověření, že se převede na JPEG data URL
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
    await page.getByTestId('photo-input').setInputFiles({ name: 'strom.png', mimeType: 'image/png', buffer: png });
    await expect(page.getByAltText('Fotka 1')).toBeVisible();
    await page.getByTestId('btn-next').click();
    await fillContactStep(page);
    await page.getByTestId('btn-submit').click();

    await expect.poll(() => body).not.toBeNull();
    expect(body.photos).toHaveLength(1);
    expect(body.photos[0]).toMatch(/^data:image\/jpeg;base64,/);
  });

  test('neplatný e-mail ukáže chybu u pole', async ({ page }) => {
    await page.goto('/rezervace');
    await goToContactStep(page);
    await fillContactStep(page, { email: 'neplatny' });
    await page.getByTestId('btn-submit').click();

    await expect(page.getByRole('alert').filter({ hasText: 'E-mail' })).toBeVisible();
    expect(named(await events(page), 'generate_lead')).toHaveLength(0);
  });

  test('žádná událost neobsahuje osobní údaje', async ({ page }) => {
    await page.goto('/rezervace');
    await goToContactStep(page);
    await fillContactStep(page, { email: 'jan@email.cz' });
    await page.getByTestId('btn-submit').click();
    await expect(page.getByTestId('btn-submit')).toBeHidden({ timeout: 10000 });

    const blob = JSON.stringify(await events(page)).toLowerCase();
    for (const secret of ['jan novák', 'jan@email.cz', '730 588 372', '730588372', 'dvůr králové']) {
      expect(blob).not.toContain(secret.toLowerCase());
    }
  });

  test('chyba serveru ukáže hlášku a nabídne WhatsApp i telefon', async ({ page }) => {
    await mockApi(page, { bookingStatus: 500 });
    await page.goto('/rezervace');
    await goToContactStep(page);
    await fillContactStep(page);
    await page.getByTestId('btn-submit').click();

    await expect(page.getByTestId('submit-error')).toBeVisible({ timeout: 10000 });
    const evs = await events(page);
    expect(named(evs, 'form_error').length).toBeGreaterThanOrEqual(1);
    // Neúspěch se nesmí počítat jako konverze
    expect(named(evs, 'generate_lead')).toHaveLength(0);
  });

  test('telefon se formátuje sám, i když zákazník píše jen číslice', async ({ page }) => {
    await page.goto('/rezervace');
    await goToContactStep(page);

    // Přesně to, co jde napsat na mobilní numerické klávesnici – žádná mezera
    await page.getByTestId('input-customer-phone').pressSequentially('730588372');
    await expect(page.getByTestId('input-customer-phone')).toHaveValue('730 588 372');

    const attrs = await page.getByTestId('input-customer-phone').evaluate((el) => ({
      type: el.getAttribute('type'),
      inputMode: el.getAttribute('inputmode'),
      autoComplete: el.getAttribute('autocomplete'),
    }));
    expect(attrs.type).toBe('tel');
    expect(attrs.inputMode).toBe('tel');
    expect(attrs.autoComplete).toBe('tel');

    // A takto naformátované číslo musí projít až k odeslání
    await page.getByTestId('input-customer-name').fill('Jan Novák');
    await page.getByTestId('input-customer-email').fill('jan@email.cz');
    await page.getByTestId('input-property-address').fill('Dvůr Králové');
    await page.getByTestId('btn-submit').click();
    await expect(page.getByTestId('btn-submit')).toBeHidden({ timeout: 10000 });
    expect(named(await events(page), 'generate_lead')).toHaveLength(1);
  });

  test('neplatný telefon ukáže chybu přímo u pole', async ({ page }) => {
    await page.goto('/rezervace');
    await goToContactStep(page);
    await page.getByTestId('input-customer-name').fill('Jan Novák');
    await page.getByTestId('input-customer-phone').fill('123');
    await page.getByTestId('input-customer-email').fill('jan@email.cz');
    await page.getByTestId('input-property-address').fill('Dvůr Králové');
    await page.getByTestId('btn-submit').click();

    await expect(page.getByRole('alert').filter({ hasText: 'Telefon' })).toBeVisible();
    expect(named(await events(page), 'generate_lead')).toHaveLength(0);
  });

  test('krok zpět nesmaže vyplněná data', async ({ page }) => {
    await page.goto('/rezervace');
    await goToContactStep(page);
    await page.getByTestId('input-customer-name').fill('Jan Novák');
    await page.getByTestId('btn-back').click();
    await page.getByTestId('btn-next').click();
    await expect(page.getByTestId('input-customer-name')).toHaveValue('Jan Novák');
  });

  test('dvojklik na Odeslat pošle jen jeden request', async ({ page }) => {
    let calls = 0;
    await page.route('**/api/bookings', async (route) => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 400));
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'x' }) });
    });
    await page.goto('/rezervace');
    await goToContactStep(page);
    await fillContactStep(page);
    const btn = page.getByTestId('btn-submit');
    await btn.click();
    await btn.click({ force: true }).catch(() => {});
    await expect(btn).toBeHidden({ timeout: 10000 });
    expect(calls).toBe(1);
  });

  test('?sluzba=listi předvybere službu i odpovídající stav pozemku', async ({ page }) => {
    await page.goto('/rezervace?sluzba=listi');
    // Předvybraná služba rovnou ukáže detaily – bez výběru dlaždice
    await page.getByTestId('step-1-details-content').waitFor();
    await expect(page.getByTestId('select-condition')).toContainText('Přerostlé');
    await page.getByTestId('btn-next').click();
    await expect(page.getByTestId('input-customer-name')).toBeVisible();
  });

  test('formulář má jen 3 kroky', async ({ page }) => {
    await page.goto('/rezervace');
    await page.getByTestId('step-1-content').waitFor();
    await expect(page.locator('[data-testid^="step-indicator-"]')).toHaveCount(3);
  });

  test('u likvidace pozemku je předvolený zarostlý stav, ne „Běžný stav"', async ({ page }) => {
    await page.goto('/rezervace');
    await page.getByTestId('service-option-land_clearing').click();
    await expect(page.getByTestId('select-condition')).toContainText('Velmi zanedbané');
  });

  test('„Změnit" vrátí k výběru služby', async ({ page }) => {
    await page.goto('/rezervace');
    await page.getByTestId('service-option-lawn_mowing').click();
    await page.getByTestId('btn-change-service').click();
    await expect(page.getByTestId('step-1-content')).toBeVisible();
  });

  test('termín je volitelný a odešle se, když ho zákazník vybere', async ({ page }) => {
    let body = null;
    await page.route('**/api/bookings', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'abc12345-uuid' }) });
    });
    await page.goto('/rezervace');
    await goToContactStep(page);
    await page.getByTestId('select-deadline').selectOption('asap');
    await fillContactStep(page);
    await page.getByTestId('btn-submit').click();
    await expect.poll(() => body).not.toBeNull();
    expect(body.deadline).toBe('asap');
    expect(body.preferred_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test('bez výběru termínu se poptávka odešle taky', async ({ page }) => {
    let body = null;
    await page.route('**/api/bookings', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'x' }) });
    });
    await page.goto('/rezervace');
    await goToContactStep(page);
    await fillContactStep(page);
    await page.getByTestId('btn-submit').click();
    await expect.poll(() => body).not.toBeNull();
    expect(body.deadline).toBeNull();
  });

  test('děkovací obrazovka nabídne WhatsApp s číslem poptávky', async ({ page }) => {
    await page.route('**/api/bookings', (route) => route.fulfill({
      status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'abc12345-6789-uuid' }),
    }));
    await page.goto('/rezervace');
    await goToContactStep(page);
    await fillContactStep(page);
    await page.getByTestId('btn-submit').click();
    await expect(page.getByTestId('booking-number')).toContainText('ABC12345');
    const href = await page.getByTestId('thanks-whatsapp').getAttribute('href');
    expect(decodeURIComponent(href)).toContain('poptávce č. ABC12345');
  });

  test('zakázka na objednávku: vejde se a admin dostane čitelné typy prací', async ({ page }) => {
    let body = null;
    await page.route('**/api/bookings', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ id: 'x' }) });
    });
    await page.goto('/rezervace');
    await page.getByTestId('section-toggle-služby-na-objednávku').click();
    await page.getByTestId('service-option-custom-order').click();
    const details = page.getByTestId('step-1-custom-content');
    await expect(details).toBeVisible();
    const over = await details.evaluate((el) => el.scrollHeight - el.clientHeight);
    expect(over).toBeLessThanOrEqual(0);

    await page.getByTestId('work-type-tree_felling').click();
    await page.getByTestId('btn-next').click();
    await fillContactStep(page);
    await page.getByTestId('btn-submit').click();
    await expect.poll(() => body).not.toBeNull();
    // Dřív šla do poznámky interní ID „tree_felling"
    expect(body.notes).toContain('Kácení a ořez stromů');
    expect(body.notes).not.toContain('tree_felling');
  });

  test('placeholder telefonu není číslo firmy', async ({ page }) => {
    await page.goto('/rezervace');
    await goToContactStep(page);
    await expect(page.getByTestId('input-customer-phone')).toHaveAttribute('placeholder', 'Vaše telefonní číslo');
  });
});

test.describe('Kontaktní odkazy a sticky lišta', () => {
  test.beforeEach(async ({ page }) => {
    await stubAnalytics(page);
    await mockApi(page);
  });

  test('lišta míří na poptávku a WhatsApp, nikoli na volání', async ({ page }, testInfo) => {
    await page.goto('/');
    const bar = page.getByTestId('sticky-contact-bar');
    const isMobile = testInfo.project.name.startsWith('mobile');

    if (!isMobile) {
      await expect(bar).toBeHidden();
      return;
    }

    await expect(bar).toBeVisible();
    await expect(page.getByTestId('sticky-booking')).toHaveAttribute('href', '/rezervace');

    const wa = await page.getByTestId('sticky-whatsapp').getAttribute('href');
    expect(wa).toContain('wa.me/420730588372');
    expect(decodeURIComponent(wa)).toContain('Dobrý den, mám zájem o zahradní práce');

    // Telefon nechceme propagovat – v liště nesmí být žádný tel: odkaz
    expect(await bar.locator('a[href^="tel:"]').count()).toBe(0);

    const box = await page.getByTestId('sticky-booking').boundingBox();
    expect(box.height).toBeGreaterThanOrEqual(48);
  });

  test('klik na WhatsApp v liště pošle click_whatsapp se správnou lokalitou', async ({ page }, testInfo) => {
    test.skip(!testInfo.project.name.startsWith('mobile'), 'lišta je jen na mobilu');
    await page.goto('/');
    await page.getByTestId('sticky-whatsapp').click({ modifiers: ['Alt'] });
    const ev = named(await events(page), 'click_whatsapp');
    expect(ev.length).toBeGreaterThanOrEqual(1);
    expect(ev[0].params.location).toBe('sticky_bar');
  });

  test('na /rezervace se lišta neukazuje vůbec', async ({ page }) => {
    await page.goto('/rezervace');
    await page.getByTestId('step-1-content').waitFor();
    await expect(page.getByTestId('sticky-contact-bar')).toBeHidden();
  });
});

test.describe('Rezervace se vejde na jednu obrazovku', () => {
  test.beforeEach(async ({ page }) => {
    await stubAnalytics(page);
    await mockApi(page);
  });

  test('stránka nejde odscrollovat a tlačítko je vidět', async ({ page }) => {
    await page.goto('/rezervace');
    await page.getByTestId('step-1-content').waitFor();
    await page.waitForTimeout(400);

    // scrollHeight klame (počítá i odříznutý obsah uvnitř scrolleru),
    // proto testujeme, jestli se stránkou jde reálně pohnout.
    const scrolled = await page.evaluate(() => {
      window.scrollTo(0, 10000);
      return window.scrollY || document.documentElement.scrollTop;
    });
    expect(scrolled).toBe(0);

    await expect(page.getByTestId('btn-next')).toBeInViewport();
  });

  test('patička ani popup formulář neodsouvají', async ({ page }) => {
    await page.goto('/rezervace');
    await page.getByTestId('step-1-content').waitFor();
    expect(await page.locator('footer').count()).toBe(0);
  });

  test('žádný krok nevyžaduje scrollování', async ({ page }) => {
    await page.goto('/rezervace');
    await page.getByTestId('step-1-content').waitFor();
    await page.waitForTimeout(900);

    const overflowOfCurrentStep = () => page.evaluate(() => {
      const step = document.querySelector('[data-testid^="step-"][data-testid$="-content"]');
      if (!step) return -1;
      const inner = step.firstElementChild;
      return Math.max(
        inner ? inner.scrollHeight - inner.clientHeight : 0,
        step.scrollHeight - step.clientHeight,
        0
      );
    });

    const check = async (name) => {
      const over = await overflowOfCurrentStep();
      expect(over, `${name}: krok nenalezen`).toBeGreaterThanOrEqual(0);
      expect(over, `${name} přetéká`).toBeLessThanOrEqual(0);
    };

    await check('seznam služeb');
    await page.getByTestId('service-option-lawn_mowing').click();
    await page.waitForTimeout(500);
    await check('detaily služby');
    await page.getByTestId('btn-next').click();
    await page.waitForTimeout(700);
    await check('kontakt');
    // Návrat přes „Změnit" – seznam i s pruhem „Vybráno"
    await page.getByTestId('btn-back').click();
    await page.getByTestId('btn-change-service').click();
    await page.waitForTimeout(500);
    await check('seznam s vybranou službou');
  });
});

test.describe('Homepage', () => {
  test('hero CTA je vidět bez scrollu a vede na rezervaci', async ({ page }) => {
    await stubAnalytics(page);
    await mockApi(page);
    await page.goto('/');
    const cta = page.getByTestId('hero-cta-rezervace');
    await expect(cta).toBeInViewport();
    await cta.click();
    await expect(page).toHaveURL(/\/rezervace/);
  });
});
