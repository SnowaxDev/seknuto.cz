// Testovací data pro admin (e2e) – API se nikdy nevolá naostro.

const today = new Date();
const iso = (offsetDays) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().slice(0, 10);
};
const month = (back) => {
  const d = new Date(today.getFullYear(), today.getMonth() - back, 15);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

const monthly = Array.from({ length: 12 }, (_, i) => {
  const back = 11 - i;
  const season = [3, 4, 5, 6, 7, 8, 9].includes(new Date(today.getFullYear(), today.getMonth() - back, 15).getMonth() + 1);
  return { month: month(back), revenue: season ? 18000 + i * 2400 : 3500, leads: season ? 9 + (i % 4) : 2, completed: season ? 6 + (i % 3) : 1 };
});

const insights = {
  period: 'month',
  range: { from: iso(-20), to: iso(0) },
  kpis: {
    leads: 14, completed: 9, revenue: 48200, costs: 6400, profit: 41800, avg_order: 5356,
    man_hours: 62.5, revenue_per_man_hour: 771, win_rate: 81.8, lead_to_job: 64.3,
  },
  previous: { leads: 11, completed: 7, revenue: 39100, avg_order: 5586 },
  deltas: { leads: 27.3, completed: 28.6, revenue: 23.3, avg_order: -4.1 },
  monthly,
  services: [
    { service: 'lawn_mowing', label: 'Sekání trávy (bez hnojení)', completed: 5, revenue: 17500, leads: 7 },
    { service: 'tree_shrub_care', label: 'Stříhání keřů a kácení stromů', completed: 2, revenue: 16200, leads: 3 },
    { service: 'land_clearing', label: 'Likvidace a čištění pozemků', completed: 1, revenue: 11000, leads: 2 },
    { service: 'overgrown', label: 'Hrubé sekání (přerostlá tráva)', completed: 1, revenue: 3500, leads: 2 },
  ],
  sources: [
    { source: 'Google Ads', leads: 6, completed: 4, revenue: 24100, win_rate: 66.7 },
    { source: 'Web (přímo / neznámo)', leads: 5, completed: 3, revenue: 15600, win_rate: 60 },
    { source: 'Zadáno ručně', leads: 2, completed: 2, revenue: 8500, win_rate: 100 },
    { source: 'Facebook', leads: 1, completed: 0, revenue: 0, win_rate: 0 },
  ],
  status_counts: { pending: 3, confirmed: 4, completed: 61, cancelled: 6 },
  pending_count: 3,
  agenda: [
    { id: 'b-agenda-1', date: iso(0), time: '8:00', customer_name: 'Jana Nováková', service: 'lawn_mowing', service_label: 'Sekání trávy (bez hnojení)', address: 'Husova 12, Dvůr Králové nad Labem', phone: '730 111 222', status: 'confirmed', overdue: false },
    { id: 'b-agenda-2', date: iso(1), time: '', customer_name: 'Petr Svoboda', service: 'tree_shrub_care', service_label: 'Stříhání keřů a kácení stromů', address: 'Trutnov, Horská 5', phone: '731 222 333', status: 'confirmed', overdue: false },
    { id: 'b-agenda-3', date: iso(4), time: '13:00', customer_name: 'Obec Kocbeře', service: 'land_clearing', service_label: 'Likvidace a čištění pozemků', address: 'Kocbeře 1', phone: '', status: 'confirmed', overdue: false },
  ],
  alerts: [
    { kind: 'stale_pending', level: 'serious', count: 2, text: '2 poptávky čekají na reakci déle než 24 h (nejstarší 3 dny).', ids: ['b1'] },
    { kind: 'no_logs', level: 'info', count: 3, text: '3 dokončené zakázky nemají zapsané hodiny – bez nich nevidíte výnosnost.', ids: [] },
  ],
  customers: { with_completed: 48, repeat: 13, repeat_rate: 27.1 },
};

const booking = (over = {}) => ({
  id: 'b1', service: 'lawn_mowing', property_size: 450, condition: 'normal', additional_services: [],
  preferred_date: iso(3), preferred_time: 'anytime', customer_name: 'Jana Nováková', customer_phone: '730 111 222',
  customer_email: 'jana@example.cz', property_address: 'Husova 12, Dvůr Králové nad Labem', notes: 'Pes na zahradě',
  estimated_price: 0, final_price: 3500, status: 'confirmed', created_at: `${iso(-2)}T09:15:00+00:00`,
  scheduled_date: iso(1), scheduled_time: '8:00', work_logs: [], costs: [], ...over,
});

const job = (over = {}) => ({
  id: 'b1', scheduled_date: iso(1), scheduled_time: '8:00',
  work_logs: [{ id: 'l1', date: iso(-1), hours: 2.5, workers: 2, note: 'sekání + úklid' }],
  costs: [{ id: 'c1', label: 'Skládka / odvoz', amount: 400, category: 'dump' }],
  metrics: { hours: 2.5, man_hours: 5, workers_max: 2, days: 1, costs_total: 400, revenue: 3500, profit: 3100, revenue_per_man_hour: 700, profit_per_man_hour: 620 },
  ...over,
});

const stats = { total_bookings: 74, pending_bookings: 3, completed_bookings: 61, active_vouchers: 2, total_coupons: 1, total_subscribers: 40, total_revenue_estimate: 312000, new_messages: 2 };

const pt = (id, kind, lat, lng, city, extra = {}) => ({
  id, type: kind === 'client' ? 'client' : 'booking', kind, status: kind === 'job' ? 'completed' : 'pending',
  lat, lng, city, name: `Zákazník ${id}`, address: `${city} ${id}`, service: 'lawn_mowing',
  service_label: 'Sekání trávy (bez hnojení)', revenue: kind === 'job' ? 4000 : 0, km: 10, source: 'nominatim', ...extra,
});
const map = {
  home: { lat: 50.4318, lng: 15.8142, name: 'Dvůr Králové nad Labem' },
  radius_km: 50,
  points: [
    pt('m1', 'job', 50.432, 15.815, 'Dvůr Králové nad Labem', { km: 0.1 }),
    pt('m2', 'job', 50.5605, 15.9127, 'Trutnov', { revenue: 9000, km: 16 }),
    pt('m3', 'lead', 50.3527, 15.9306, 'Jaroměř', { km: 11 }),
    pt('m4', 'job', 50.2092, 15.8328, 'Hradec Králové', { revenue: 12000, km: 24.8 }),
    pt('m5', 'client', 50.44, 15.80, 'Dvůr Králové nad Labem'),
  ],
  cities: [
    { city: 'Dvůr Králové nad Labem', leads: 12, jobs: 9, revenue: 38000, share_leads: 46.2, share_revenue: 40.1, win_rate: 90, avg_order: 4222, km: 1.2, lat: 50.432, lng: 15.815 },
    { city: 'Trutnov', leads: 6, jobs: 4, revenue: 27000, share_leads: 23.1, share_revenue: 28.5, win_rate: 80, avg_order: 6750, km: 16, lat: 50.56, lng: 15.91 },
    { city: 'Hradec Králové', leads: 5, jobs: 3, revenue: 24000, share_leads: 19.2, share_revenue: 25.3, win_rate: 75, avg_order: 8000, km: 24.8, lat: 50.21, lng: 15.83 },
    { city: 'Jaroměř', leads: 3, jobs: 1, revenue: 5800, share_leads: 11.5, share_revenue: 6.1, win_rate: 50, avg_order: 5800, km: 11, lat: 50.35, lng: 15.93 },
  ],
  summary: { cities: 4, jobs: 17, avg_km: 9.4, within_10km_pct: 58.8, outside_radius: 0, top_revenue_city: 'Dvůr Králové nad Labem', farthest_job: { city: 'Hradec Králové', km: 24.8 } },
  missing: 3,
  failed: [{ type: 'booking', id: 'f1', name: 'Pan Novák', address: 'u rybníka' }],
  provider: 'nominatim',
  approx: 2,
};

const aiReply = {
  conversation_id: 'c1',
  reply: 'Našel jsem zakázku **Jana Nováková** (sekání, Husova 12).\n\n- 3 h na místě\n- 2 lidé\n\nZápis čeká na vaše potvrzení.',
  tools: ['search_bookings', 'propose_add_work_log'],
  proposals: [{ id: 'p1', tool: 'propose_add_work_log', status: 'pending', summary: 'Zapsat práci – Jana Nováková: 2026-09-29, 3 h × 2 lidí',
    args: { booking_id: 'b1', date: '2026-09-29', hours: 3, workers: 2, note: null } }],
};

module.exports = { insights, booking, job, stats, iso, map, aiReply };
