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

module.exports = { insights, booking, job, stats, iso };
