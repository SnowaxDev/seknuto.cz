const { test, expect } = require('@playwright/test');
const fx = require('./admin-fixtures');

/**
 * Nový admin: přehled, navigace, evidence práce. API je celé podvržené.
 */

async function mockAdmin(page, overrides = {}) {
  const calls = [];
  await page.route('**/tile.openstreetmap.org/**', (r) => r.fulfill({ status: 200, contentType: 'image/png', body: '' }));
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
    if (overrides[path]) {
      const out = await overrides[path](req);
      return out && out.__status ? json(out.body || { detail: 'Not Found' }, out.__status) : json(out);
    }
    if (path === '/health') return json({ status: 'ok', features: ['admin-ext', 'map', 'ai', 'job-log'] });
    if (path === '/admin/insights') return json(fx.insights);
    if (path === '/admin/stats') return json(fx.stats);
    if (path === '/admin/bookings') return json({ bookings: [fx.booking()], total: 1 });
    if (path === '/admin/contact' || path === '/admin/clients') return json([]);
    if (path === '/admin/map') return json(fx.map);
    if (path === '/admin/geo/refresh') return json({ done: 3, failed: 0, remaining: 0, provider: 'nominatim' });
    if (path === '/admin/ai/status') return json({ configured: true, model: 'claude-sonnet-5-5' });
    if (path === '/admin/ai/conversations') return json([]);
    if (path === '/admin/ai/chat') return json(fx.aiReply);
    if (/\/admin\/ai\/proposals\/p1\/apply$/.test(path)) return json({ ...fx.aiReply.proposals[0], status: 'applied' });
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
  for (const hash of ['prehled', 'objednavky', 'mapa', 'ai']) {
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

test('mapa: vrstvy, obce, doplnění poloh a ruční umístění', async ({ page }) => {
  const calls = await mockAdmin(page);
  await page.goto('/admin#mapa');
  await expect(page.getByTestId('map-view')).toContainText('Dvůr Králové nad Labem');
  const markers = page.locator('.leaflet-interactive');
  const before = await markers.count();
  await page.getByTestId('map-layer-client').click();
  await expect.poll(() => markers.count()).toBe(before + 1);

  await expect(page.getByTestId('city-table')).toContainText('Trutnov');
  await page.getByTestId('city-sort-revenue').click();
  await expect(page.getByTestId('city-table').locator('tbody tr').first()).toContainText('Dvůr Králové');

  // Mapa se z historie objednávek doplní sama – bez kliknutí
  await expect.poll(() => calls.filter((c) => c.path === '/admin/geo/refresh').length).toBeGreaterThanOrEqual(1);
  await expect(page.getByTestId('map-approx')).toContainText('2 místa mají polohu jen podle obce');

  await page.getByRole('button', { name: 'Umístit' }).click();
  await expect(page.getByTestId('map-placing')).toContainText('Pan Novák');
  await page.locator('.leaflet-container').click({ position: { x: 150, y: 150 } });
  await expect.poll(() => calls.some((c) => c.method === 'PATCH' && c.path === '/admin/geo/booking/f1')).toBe(true);
  const patch = calls.find((c) => c.method === 'PATCH' && c.path === '/admin/geo/booking/f1');
  expect(patch.body.lat).toBeGreaterThan(48);
});

test('AI: odpověď, návrh změny a jeho potvrzení', async ({ page }) => {
  const calls = await mockAdmin(page);
  await page.goto('/admin#ai');
  await page.getByTestId('ai-input').fill('Zapiš u Novákové včera 3 hodiny, byli jsme dva');
  await page.getByTestId('ai-send').click();
  await expect(page.getByTestId('ai-messages')).toContainText('čeká na vaše potvrzení');
  const card = page.getByTestId('ai-proposal-p1');
  await expect(card).toContainText('Zapsat práci – Jana Nováková');
  await expect(card).toContainText('Návrh změny – čeká na potvrzení');
  await card.getByTestId('ai-proposal-apply').click();
  await expect(card).toContainText('Uloženo do databáze');
  const chat = calls.find((c) => c.path === '/admin/ai/chat');
  expect(chat.body).toMatchObject({ conversation_id: null, message: 'Zapiš u Novákové včera 3 hodiny, byli jsme dva' });
  expect(calls.some((c) => c.path === '/admin/ai/proposals/p1/apply')).toBe(true);
});

test('AI bez klíče ukáže, jak ji zapnout', async ({ page }) => {
  await mockAdmin(page, { '/admin/ai/status': () => ({ configured: false }) });
  await page.goto('/admin#ai');
  await expect(page.getByTestId('ai-not-configured')).toContainText('ANTHROPIC_API_KEY');
});

test('starý backend: jasné vysvětlení místo „nepodařilo se načíst“', async ({ page }) => {
  await mockAdmin(page, {
    '/health': () => ({ status: 'ok', service: 'SeknuTo.cz API', version: '1.0.0' }),
    '/admin/map': () => ({ __status: 404 }),
    '/admin/insights': () => ({ __status: 404 }),
    '/admin/ai/status': () => ({ __status: 404 }),
  });
  await page.setViewportSize({ width: Math.max(page.viewportSize().width, 390), height: 900 });
  await page.goto('/admin#mapa');
  await expect(page.getByTestId('backend-outdated')).toContainText('Backend na Renderu je starší');
  await expect(page.getByTestId('map-error')).toContainText('Backend tuhle funkci ještě nezná');
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  await page.goto('/admin#prehled');
  await expect(page.getByTestId('dashboard-error')).toContainText('Kód 404');
  await page.goto('/admin#ai');
  await expect(page.getByTestId('ai-error')).toContainText('Backend tuhle funkci ještě nezná');
});

test('server spí: hláška o probouzení backendu', async ({ page }) => {
  await mockAdmin(page);
  await page.route('**/api/admin/map', (r) => r.abort('connectionrefused'));
  await page.goto('/admin#mapa');
  await expect(page.getByTestId('map-error')).toContainText('Server neodpovídá');
});
