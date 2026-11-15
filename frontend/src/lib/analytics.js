/**
 * Tenká vrstva nad gtag.js pro měření konverzí.
 *
 * Tři pravidla, která to celé drží:
 *  1) Když gtag neexistuje (blokovaný adblock, chybějící REACT_APP_GA_ID,
 *     prerender v Node), funkce se tiše nic nedělá – nikdy nespadne stránka.
 *  2) Nikdy neposíláme osobní údaje. Jméno, telefon, e-mail, adresa ani text
 *     poznámky se do GA nedostanou – posíláme jen typ služby, krok a kanál.
 *     Je to jednak GDPR, jednak to Google zakazuje v podmínkách.
 *  3) Názvy eventů jsou stabilní – navazují na ně klíčové události v GA4
 *     a importované konverze v Google Ads. Nepřejmenovávat bez úpravy GA4.
 */

const isDev = process.env.NODE_ENV === 'development';

// Klíče, které se nikdy nesmí odeslat – pojistka proti překlepu při volání track()
const PII_KEYS = [
  'name', 'jmeno', 'customer_name', 'phone', 'telefon', 'customer_phone',
  'email', 'customer_email', 'address', 'adresa', 'property_address',
  'note', 'notes', 'poznamka', 'message', 'zprava',
];

function stripPII(params) {
  const clean = {};
  Object.entries(params || {}).forEach(([k, v]) => {
    if (PII_KEYS.includes(k.toLowerCase())) {
      if (isDev) console.warn(`[analytics] zahozen osobní údaj "${k}" – do GA nepatří`);
      return;
    }
    if (v === undefined || v === null || v === '') return;
    clean[k] = v;
  });
  return clean;
}

export function track(eventName, params = {}) {
  const payload = stripPII(params);
  if (isDev) console.log('[analytics]', eventName, payload);
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;
  try {
    window.gtag('event', eventName, payload);
  } catch (e) {
    if (isDev) console.warn('[analytics] gtag selhal:', e);
  }
}

// ─── Formulář ────────────────────────────────────────────────────────────────

export const FORM_ID = 'rezervace';

// form_start smí přijít jen jednou za formulář a návštěvu, jinak by se rozbil
// poměr start → dokončení. Hlídáme každý formulář zvlášť, ať zákazník, který
// vyplní kontakt i poptávku, nepřijde o druhý start.
const startedForms = new Set();

export function trackFormStart(formId = FORM_ID) {
  if (startedForms.has(formId)) return;
  startedForms.add(formId);
  track('form_start', { form_id: formId });
}

export function resetFormTracking(formId = FORM_ID) {
  startedForms.delete(formId);
}

export function trackFormStep(stepNumber, stepName, formId = FORM_ID) {
  track('form_step', { form_id: formId, step_number: stepNumber, step_name: stepName });
}

// Google Ads – přímý konverzní tag (vedle importu z GA4). ID a štítek jsou
// v env proměnných, viz docs/MERENI.md. Bez nich se tag tiše neposílá.
export const GADS_ID = process.env.REACT_APP_GADS_ID || '';
export const GADS_LEAD_LABEL = process.env.REACT_APP_GADS_LEAD_LABEL || '';

export function trackAdsConversion({ label = GADS_LEAD_LABEL, value, transactionId } = {}) {
  if (!GADS_ID || !label) return;
  const params = { send_to: `${GADS_ID}/${label}`, currency: 'CZK' };
  if (typeof value === 'number' && value > 0) params.value = value;
  // transaction_id = ID poptávky → Google stejnou konverzi nezapočítá dvakrát
  if (transactionId) params.transaction_id = String(transactionId);
  track('conversion', params);
}

// Poptávka = skutečně uložený záznam. Volá se AŽ po 2xx odpovědi API, nikdy
// při načtení stránky ani při kliknutí na tlačítko. `value` posíláme jen když
// ho opravdu známe – odhad by Google Ads naučil optimalizovat na smyšlená čísla.
//
// service / city / form_location jsou nové parametry z auditu 11/2026;
// service_type a preferred_channel zůstávají kvůli návaznosti reportů v GA4.
export function trackLead({
  serviceType, preferredChannel, formId = FORM_ID, value, city, formLocation, leadId,
}) {
  const params = {
    form_id: formId,
    service: serviceType || 'neuvedeno',
    service_type: serviceType || 'neuvedeno',
    city: city || 'neuvedeno',
    form_location: formLocation || formId,
    preferred_channel: preferredChannel || 'neuvedeno',
    currency: 'CZK',
  };
  if (typeof value === 'number' && value > 0) params.value = value;
  track('generate_lead', params);
  trackAdsConversion({ value, transactionId: leadId });
}

export function trackFormError(errorType, formId = FORM_ID) {
  track('form_error', { form_id: formId, error_type: errorType });
}

// ─── Kliky na kontakty ───────────────────────────────────────────────────────
// Jeden delegovaný listener na dokumentu: chytí i odkazy, které na stránce
// vzniknou až později (React překresluje, sticky lišta se objevuje a mizí).

// Odkud zákazník klikl. Výslovné data-track-location má přednost; jinak
// poznáme hlavičku a patičku podle elementu a zbytek podle stránky. Díky tomu
// má každý tel:/wa.me odkaz na webu smysluplný `location` i bez ručního značení.
export function locationOf(el) {
  const holder = el.closest('[data-track-location]');
  if (holder) return holder.getAttribute('data-track-location');
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  const segment = (typeof window !== 'undefined' && window.location.pathname.split('/')[1]) || '';
  return segment || 'home';
}

function onDocumentClick(e) {
  const link = e.target.closest && e.target.closest('a[href]');
  if (!link) return;
  const href = link.getAttribute('href') || '';
  if (href.startsWith('tel:')) {
    // click_call = nový název (audit 11/2026). click_phone se posílá dál kvůli
    // návaznosti historie v GA4 – po čase ho lze vypnout (docs/MERENI.md).
    const location = locationOf(link);
    track('click_call', { location });
    track('click_phone', { location });
  }
  else if (href.includes('wa.me') || href.includes('api.whatsapp.com')) track('click_whatsapp', { location: locationOf(link) });
  else if (href.startsWith('mailto:')) track('click_email', { location: locationOf(link) });
}

let listenerAttached = false;

export function initContactTracking() {
  if (typeof document === 'undefined' || listenerAttached) return;
  listenerAttached = true;
  // capture:true → zachytíme klik i když handler výš zavolá stopPropagation
  document.addEventListener('click', onDocumentClick, { capture: true });
}

export function destroyContactTracking() {
  if (typeof document === 'undefined' || !listenerAttached) return;
  document.removeEventListener('click', onDocumentClick, { capture: true });
  listenerAttached = false;
}

const analytics = {
  track, trackFormStart, trackFormStep, trackLead, trackFormError, trackAdsConversion,
  resetFormTracking, initContactTracking, destroyContactTracking, FORM_ID,
};
export default analytics;
