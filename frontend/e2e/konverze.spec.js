const { test, expect } = require('@playwright/test');

/**
 * Offline konverze: poptávka nese původ z reklamy a admin při dokončení
 * zakázky vyžádá cenu. Backend je mockovaný – nic se nikam neposílá.
 */

const CONSENT = JSON.stringify({ version: 1, analytics: true, marketing: true });

test.describe('Atribuce poptávky', () => {
  test('gclid z reklamy dojde až do odeslané poptávky', async ({ page }) => {
    let bookingBody = null;
    await page.route('**/api/**', async (route) => {
      const req = route.request();
      if (req.url().includes('/api/bookings') && req.method() === 'POST') {
        bookingBody = req.postDataJSON();
        return route.fulfill({ status: 200, contentType: 'application/json', body: '{"id":"x"}' });
      }
      return route.fulfill({ status: 200, contentType: 'application/json', body: '{}' });
    });
    await page.addInitScript((c) => {
      localStorage.setItem('seknuto_consent_v1', c);
      document.cookie = '_ga=GA1.1.111.222; path=/';
    }, CONSENT);

    // Vstup z reklamy na jinou stránku, pak přechod na poptávku
    await page.goto('/sekani-travy-trutnov?gclid=TEST123&utm_source=google&utm_campaign=podzim');
    await page.goto('/rezervace');

    await page.getByTestId('service-option-lawn_mowing').click();
    await page.getByTestId('btn-next').click();
    await page.getByTestId('input-customer-name').fill('Jan Novák');
    await page.getByTestId('input-customer-phone').fill('730588372');
    await page.getByTestId('input-customer-email').fill('jan@email.cz');
    await page.getByTestId('input-property-address').fill('Trutnov');
    await page.getByTestId('select-lead-source').selectOption('google_search');
    await page.getByTestId('gdpr-consent').click();
    await page.getByTestId('btn-submit').click();
    await expect.poll(() => bookingBody).not.toBeNull();

    expect(bookingBody.attribution).toMatchObject({
      gclid: 'TEST123',
      utm_source: 'google',
      utm_campaign: 'podzim',
      ga_client_id: '111.222',
      consent_state: 'granted',
    });
    expect(bookingBody.attribution.landing_page).toContain('/sekani-travy-trutnov');
    // Odpověď „Jak jste se o nás dozvěděli?“ se ukládá k poptávce
    expect(bookingBody.lead_source).toBe('google_search');
  });
});

test.describe('Admin: dokončení zakázky', () => {
  const booking = {
    id: 'b1', service: 'overgrown', status: 'confirmed', final_price: null, estimated_price: 0,
    customer_name: 'Jan Novák', customer_phone: '730588372', customer_email: 'jan@email.cz',
    property_address: 'Trutnov', preferred_date: '2026-10-10', preferred_time: 'anytime',
    created_at: '2026-09-30T10:00:00+00:00',
    attribution: { ga_client_id: '111.222', gclid: 'TEST123' },
    conversions: { qualify_lead: { status: 'sent', at: '2026-09-30T11:00:00+00:00' } },
  };

  test('Dokončeno bez ceny nejdřív vyžádá cenu a pošle ji se stavem', async ({ page }) => {
    let statusBody = null;
    await page.route('**/api/**', async (route) => {
      const req = route.request();
      const url = req.url();
      if (url.includes('/admin/bookings/b1/status')) {
        statusBody = req.postDataJSON();
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ success: true, conversion: { status: 'sent', value: 8900 } }) });
      }
      if (url.includes('/admin/bookings') && req.method() === 'GET') {
        return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ bookings: [booking], total: 1 }) });
      }
      return route.fulfill({ status: 500, contentType: 'application/json', body: '{"detail":"mock"}' });
    });
    await page.addInitScript((c) => {
      localStorage.setItem('admin_token', 'test');
      localStorage.setItem('seknuto_consent_v1', c);
    }, CONSENT);

    await page.goto('/admin');
    await page.getByRole('button', { name: 'Objednávky' }).first().click();
    await page.getByTestId('booking-row-b1').click();

    // Stav konverzí je vidět u zakázky
    await expect(page.getByTestId('conversions-b1')).toContainText('Obhlídka / nabídka: odesláno');
    await expect(page.getByTestId('conversions-b1')).toContainText('z reklamy');

    await page.getByRole('button', { name: 'Dokončeno' }).first().click();
    const modal = page.getByTestId('price-modal');
    await expect(modal).toBeVisible();
    await expect(modal).toContainText('Dokončit zakázku');
    // Stav se bez ceny NEodeslal
    expect(statusBody).toBeNull();

    await modal.locator('input[type="number"]').fill('8900');
    await page.getByTestId('price-save-btn').click();
    await expect.poll(() => statusBody).not.toBeNull();
    expect(statusBody).toMatchObject({ status: 'completed', final_price: 8900 });
  });
});
