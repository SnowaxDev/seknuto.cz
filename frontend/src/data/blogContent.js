/**
 * Úpravy textu článků blogu před zobrazením (platí i pro prerender, protože
 * ten vykresluje stejnou React stránku).
 *
 * Články jsou uložené v databázi a upravují se v administraci. Tady opravujeme
 * jen věci, které na webu být nesmí, dokud je někdo neopraví přímo v článku
 * (audit D, 12. 12. 2026). Až se článek v administraci opraví, úpravy tu nic
 * nenajdou a nic nezmění.
 *
 *  1) „Citace zákazníků“ s iniciálami (Martin K., Petra M., Jana P., Tomáš V.)
 *     nejdou nikde dohledat – na Firmy.cz takové recenze nejsou a jedna má
 *     nemožnou chronologii. Vymyšlené recenze jsou klamavá obchodní praktika,
 *     proto celý blok vynecháme. Skutečné recenze jsou na Firmy.cz.
 *  2) „okolí do 30 km“ → 50 km (jinde na webu i v llms.txt je 50 km).
 *  3) Drobné jazykové opravy.
 */

// <blockquote> s podpisem „– Jméno X., Obec“ (iniciála příjmení s tečkou)
const ATTRIBUTED_QUOTE = /<blockquote\b[^>]*>(?:(?!<\/blockquote>)[\s\S])*?[–—-]\s*\p{Lu}\p{Ll}+\s+\p{Lu}\.\s*,[^<]*<\/p>\s*<\/blockquote>\s*/gu;

// Opravy celého HTML (bloky)
const HTML_FIXES = [
  [ATTRIBUTED_QUOTE, ''],
];

// Opravy jen v textu mezi značkami – nikdy v atributech (style="width:100%")
const TEXT_FIXES = [
  [/okolí do 30\s*km/g, 'okolí do 50 km'],
  [/(\d)%/g, '$1\u00a0%'],
  [/nejlepší dobu na vertikutaci/g, 'nejlepší doba na vertikutaci'],
  [/(^|[\s(])z Dvora Králové/g, '$1ze Dvora Králové'],
  [/(^|[\s(])v Dvoře Králové/g, '$1ve Dvoře Králové'],
];

const applyAll = (text, fixes) => fixes.reduce((acc, [re, to]) => acc.replace(re, to), text);

export function cleanBlogContent(html) {
  if (typeof html !== 'string') return '';
  return applyAll(html, HTML_FIXES)
    .replace(/>([^<]+)</g, (m, text) => `>${applyAll(text, TEXT_FIXES)}<`)
    .replace(/^([^<]+)/, (m, text) => applyAll(text, TEXT_FIXES));
}

export default cleanBlogContent;
