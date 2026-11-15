// Formátování čísel a dat v adminu (česky)

const nf = new Intl.NumberFormat('cs-CZ');

export const czk = (n) => (n === null || n === undefined ? '–' : `${nf.format(Math.round(n))} Kč`);
export const num = (n, digits = 0) => (n === null || n === undefined ? '–'
  : new Intl.NumberFormat('cs-CZ', { maximumFractionDigits: digits }).format(n));
export const pct = (n) => (n === null || n === undefined ? '–' : `${num(n, 1)} %`);

// Kompaktní částka pro osy grafů: 12 500 → „12,5 tis."
export const czkShort = (n) => {
  if (!n) return '0';
  if (Math.abs(n) >= 1_000_000) return `${num(n / 1_000_000, 1)} mil.`;
  if (Math.abs(n) >= 1000) return `${num(n / 1000, 1)} tis.`;
  return num(n);
};

export const dayLabel = (iso, opts = { day: 'numeric', month: 'numeric' }) => {
  if (!iso) return '';
  return new Date(`${iso.slice(0, 10)}T12:00:00`).toLocaleDateString('cs-CZ', opts);
};

export const monthLabel = (ym, long = false) => new Date(`${ym}-15T12:00:00`)
  .toLocaleDateString('cs-CZ', long ? { month: 'long', year: 'numeric' } : { month: 'short' });

export const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// „dnes", „zítra", „po 3. 10." – pro agendu
export const relativeDay = (iso) => {
  const today = todayIso();
  if (iso === today) return 'Dnes';
  const t = new Date(`${today}T12:00:00`);
  const d = new Date(`${iso}T12:00:00`);
  const diff = Math.round((d - t) / 86400000);
  if (diff === 1) return 'Zítra';
  if (diff === -1) return 'Včera';
  return d.toLocaleDateString('cs-CZ', { weekday: 'short', day: 'numeric', month: 'numeric' });
};

// Skloňování: plural(3, 'zakázka', 'zakázky', 'zakázek')
export const plural = (n, one, few, many) => {
  if (n === 1) return one;
  if (n >= 2 && n <= 4) return few;
  return many;
};
