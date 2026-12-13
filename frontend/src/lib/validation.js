/**
 * Validace vstupů z formuláře.
 *
 * Telefon bereme záměrně tolerantně – lidé ho píšou s mezerami, s +420,
 * s 00420 i bez předvolby. Odmítat kvůli formátu znamená ztratit zakázku.
 * Projde proto každé české číslo (mobil i pevná linka – 9 číslic, nezačíná
 * nulou ani jedničkou) a zahraniční číslo s předvolbou (+49…, 0049…),
 * které má 9–15 číslic. Backend bere ještě volnější rozsah (9–20 číslic).
 */
const stripPhone = (raw) => String(raw ?? '').trim().replace(/[\s().-]/g, '');

export const isValidPhone = (raw) => {
  const v = stripPhone(raw);
  if (!v) return false;
  // Česká předvolba → za ní musí být přesně české devítimístné číslo
  const cz = v.match(/^(?:\+420|00420)(.*)$/);
  if (cz) return /^[2-9]\d{8}$/.test(cz[1]);
  // Bez předvolby = české číslo
  if (/^[2-9]\d{8}$/.test(v)) return true;
  // Zahraniční číslo s předvolbou: +49 170 1234567 / 0049 170 1234567
  return /^(?:\+|00)[1-9]\d{8,14}$/.test(v);
};

// Zpětná kompatibilita – název zůstal z doby, kdy jsme brali jen české mobily
export const isValidCzPhone = isValidPhone;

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
  // 0049… je zahraniční číslo – převedeme na +49… a dál ho neořezáváme
  else if (s.startsWith('00') && s.length > 2) return `+${s.slice(2)}`;

  const digits = s.replace(/\D/g, '').slice(0, 9);
  return prefix + (digits.match(/.{1,3}/g) || []).join(' ');
};

// Kontrola formátu vyplněného e-mailu. Prázdná hodnota tu neprojde – jestli
// je e-mail povinný, rozhoduje validateContact (stačí telefon, nebo e-mail).
export const isValidEmail = (raw) => {
  const v = String(raw || '').trim();
  if (!v) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
};

export const CONTACT_ERRORS = {
  phoneInvalid: 'Telefon nevypadá správně – zkuste např. 730 588 372, zahraniční číslo zadejte s předvolbou (+49…)',
  emailInvalid: 'E-mail nevypadá správně – opravte ho, nebo ho nechte prázdný',
  missingBoth: 'Vyplňte prosím telefon, nebo e-mail – jinak se vám nemáme jak ozvat',
  phoneForCall: 'Vyplňte prosím telefon – nebo níže zvolte, ať se vám ozveme e-mailem',
  phoneForWhatsapp: 'Pro WhatsApp potřebujeme telefonní číslo',
  emailForChannel: 'Vyplňte prosím e-mail, nebo zvolte ozvání telefonem',
};

/**
 * Kontakt na zákazníka: stačí telefon, NEBO e-mail. Vyplněné pole ale musí
 * dávat smysl. Když si zákazník vybere, že se mu máme ozvat telefonem nebo
 * přes WhatsApp, potřebujeme telefon (e-mail pak nevyžadujeme vůbec);
 * u volby „e-mail“ naopak e-mail.
 *
 * Vrací objekt chyb { phone?, email? } – prázdný objekt = v pořádku.
 */
export const validateContact = ({ phone, email, channel } = {}) => {
  const errors = {};
  const p = String(phone ?? '').trim();
  const e = String(email ?? '').trim();

  if (p && !isValidPhone(p)) errors.phone = CONTACT_ERRORS.phoneInvalid;
  if (e && !isValidEmail(e)) errors.email = CONTACT_ERRORS.emailInvalid;

  if (!p && !e) errors.phone = CONTACT_ERRORS.missingBoth;
  else if (!p && channel === 'phone') errors.phone = CONTACT_ERRORS.phoneForCall;
  else if (!p && channel === 'whatsapp') errors.phone = CONTACT_ERRORS.phoneForWhatsapp;
  else if (!e && channel === 'email') errors.email = CONTACT_ERRORS.emailForChannel;

  return errors;
};

// Prázdný e-mail posíláme jako null – backend ho bere jako nepovinný
export const emailOrNull = (raw) => String(raw ?? '').trim() || null;

// Předvýběr služby z reklamy nebo sezónní stránky: /rezervace?sluzba=listi
export const SLUZBA_PARAM_MAP = {
  sekani: 'lawn_mowing',
  'sekani-s-hnojenim': 'lawn_with_fertilizer',
  prerostla: 'overgrown',
  listi: 'overgrown',
  pozemek: 'land_clearing',
  likvidace: 'land_clearing',
  ploty: 'tree_shrub_care',
  kaceni: 'tree_shrub_care',
  stromy: 'tree_shrub_care',
  'pravidelna-udrzba': 'lawn_mowing',
  tuje: 'tree_shrub_care',
  'travni-koberec': 'turf_laying',
  cisteni: 'garden_work',
  uklid: 'garden_work',
  snih: 'winter_snow',
};

export const serviceFromParam = (param) => SLUZBA_PARAM_MAP[String(param || '').toLowerCase()] || null;
