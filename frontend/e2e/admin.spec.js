const { test, expect } = require('@playwright/test');
const fx = require('./admin-fixtures');

/**
 * Nový admin: přehled, navigace, evidence práce. API je celé podvržené.
 */

async function mockAdmin(page, overrides = {}) {
  const calls = [];
  await page.addInitScript(() => {
    localStorage.setItem('admin_token', 'test-token');
    localStorage.setItem('seknuto_consent_v1', JSON.stringify({ version: 1, analytics: false, marketing: false }));
  });
  let job = fx.job();
  await page.route('**/api/**', async (route) => {
    const req = route.request();
    const url = new URL(req.url());
    const path = url.pathname.replace(/^.*\/api/, '');
    calls.push({ method: req.method(), path, query: Object.fromEntries(url.searchParams), body: req.postDataJSON?.() });
    const json = (body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });
    if (overrides[path]) return json(await overrides[path](req));
    if (path === '/admin/insights') return json(fx.insights);
    if (path === '/admin/stats') return json(fx.stats);
    if (path === '/admin/bookings') return json({ bookings: [fx.booking()], total: 1 });
    if (path === '/admin/contact' || path === '/admin/clients') return json([]);
    if (/\/admin\/bookings\/b1\/work-logs$/.test(path) && req.method() === 'POST') {
      const b = req.postDataJSON();
      job = { ...job, work_logs: [...job.work_logs, { id: 'l2', ...b, hours: 3 }],
        metrics: { ...job.metrics, man_hours: job.metrics.man_hours + 3 * b.workers } };
      return json(job);
    }
    if (/\/admin\/bookings\/b1\/job$/.test(path)) return json(job);
    return json({});
  });
  return calls;
}

test('přehled ukáže KPI, srovnání, upozornění a agendu', async ({ page }) => {
  const calls = await mockAdmin(page);
  await page.goto('/admin');
  await expect(page.getByTestId('kpi-revenue')).toContainText('48 200 Kč');
  await expect(page.getByTestId('kpi-revenue')).toContainText('+23 %');
  await expect(page.getByTestId('kpi-per-hour')).toContainText('771 Kč');
  await expect(page.getByTestId('dashboard-alerts')).toContainText('2 poptávky čekají');
  await expect(page.getByTestId('dashboard-agenda')).toContainText('Jana Nováková');
  await expect(page.getByTestId('dashboard-agenda')).toContainText('Dnes');

  await page.getByTestId('period-year').click();
  await expect.poll(() => calls.some((c) => c.path === '/admin/insights' && c.query.period === 'year')).toBe(true);
});

test('záložka je v adrese a funguje tlačítko Zpět', async ({ page }) => {
  await mockAdmin(page);
  await page.goto('/admin#objednavky');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Objednávky');
  const nav = page.viewportSize().width < 768 ? 'admin-mtab-overview' : 'admin-tab-overview';
  await page.getByTestId(nav).click();
  await expect(page).toHaveURL(/#prehled$/);
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Objednávky');
});

test('odznak s počtem čekajících poptávek', async ({ page }) => {
  await mockAdmin(page);
  await page.goto('/admin');
  const id = page.viewportSize().width < 768 ? 'admin-mtab-bookings' : 'admin-tab-bookings';
  await expect(page.getByTestId(id)).toContainText('3');
});

test('mobil: „Více“ otevře ostatní sekce', async ({ page }) => {
  test.skip(page.viewportSize().width >= 768, 'jen mobil');
  await mockAdmin(page);
  await page.goto('/admin');
  await page.getByTestId('admin-mtab-more').click();
  await page.getByTestId('admin-more-clients').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Klienti');
  await expect(page).toHaveURL(/#klienti$/);
});

test('žádná sekce nepřetéká do strany', async ({ page }) => {
  await mockAdmin(page);
  for (const hash of ['prehled', 'objednavky']) {
    await page.goto(`/admin#${hash}`);
    await page.waitForTimeout(600);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, hash).toBeLessThanOrEqual(0);
  }
});

test('evidence práce: zápis hodin a počtu lidí', async ({ page }) => {
  const calls = await mockAdmin(page);
  await page.goto('/admin#objednavky');
  await page.getByTestId('booking-row-b1').click();
  const panel = page.getByTestId('job-panel-b1');
  await expect(panel.getByTestId('job-metrics')).toContainText('5 čh');
  await expect(panel.getByTestId('job-metrics')).toContainText('620 Kč');
  await panel.getByTestId('job-log-hours').fill('3');
  await panel.getByRole('button', { name: 'Více' }).click();
  await panel.getByTestId('job-log-save').click();
  await expect(panel.getByTestId('job-metrics')).toContainText('14 čh');
  const post = calls.find((c) => c.method === 'POST' && c.path.endsWith('/work-logs'));
  expect(post.body).toMatchObject({ hours: '3', workers: 3 });
});
