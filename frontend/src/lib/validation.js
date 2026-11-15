/**
 * Validace vstupů z formuláře.
 *
 * Telefon bereme záměrně tolerantně – lidé ho píšou s mezerami, s +420,
 * s 00420 i bez předvolby. Odmítat kvůli formátu znamená ztratit zakázku,
 * takže kontrolujeme jen to, jestli to vůbec může být české mobilní číslo.
 */
export const isValidCzPhone = (raw) => {
  const v = String(raw || '').replace(/[\s()-]/g, '');
  return /^(?:\+420|00420)?[6-7]\d{8}$/.test(v);
};

/**
 * Rozdělí telefon na trojčíslí (730 588 372) průběžně při psaní.
 *
 * Proč: na mobilu naskočí numerická klávesnice, na které mezera často není –
 * zákazník tedy napíše jen číslice a dostane nečitelný blok. Formátujeme za něj,
 * takže píše samé číslice a stejně vidí čitelné číslo. Mezery jsou jen vizuální,
 * validace i odeslání si je stejně odstraní.
 */
export const formatCzPhone = (raw) => {
  let s = String(raw ?? '').replace(/[^\d+]/g, '');

  let prefix = '';
  if (s.startsWith('+420')) { prefix = '+420 '; s = s.slice(4); }
  else if (s.startsWith('00420')) { prefix = '+420 '; s = s.slice(5); }
  else if (s.startsWith('+')) return s; // cizí předvolba – do té nezasahujeme

  const digits = s.replace(/\D/g, '').slice(0, 9);
  return prefix + (digits.match(/.{1,3}/g) || []).join(' ');
};

// Formát e-mailu. Prázdná hodnota neprojde – v poptávce je ale e-mail
// nepovinný, proto ho formulář kontroluje jen když je vyplněný.
export const isValidEmail = (raw) => {
  const v = String(raw || '').trim();
  if (!v) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
};

// Předvýběr služby z reklamy nebo sezónní stránky: /rezervace?sluzba=listi
export const SLUZBA_PARAM_MAP = {
  sekani: 'lawn_mowing',
  'sekani-s-hnojenim': 'lawn_with_fertilizer',
  prerostla: 'overgrown',
  listi: 'overgrown',
  pozemek: 'land_clearing',
  likvidace: 'land_clearing',
  ploty: 'tree_shrub_care',
  kaceni: 'tree_felling',
  'rizikove-kaceni': 'tree_felling',
  stromy: 'tree_shrub_care', // řez ovocných stromů – ořez, ne kácení
  'orez-stromu': 'tree_shrub_care',
  'pravidelna-udrzba': 'lawn_mowing',
  tuje: 'tree_shrub_care',
  'travni-koberec': 'turf_laying',
  cisteni: 'garden_work',
  uklid: 'garden_work',
  snih: 'winter_snow',
};

export const serviceFromParam = (param) => SLUZBA_PARAM_MAP[String(param || '').toLowerCase()] || null;
