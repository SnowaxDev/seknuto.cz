/**
 * Detail realizace (/nase-prace/:slug) – SEO texty a vnitřní odkazy.
 *
 * Detaily realizací dřív robotům vracely HTML homepage (nebyly v prerenderu)
 * a nebyly v sitemapě. Teď má každá vlastní title a description ve tvaru
 * „služba + místo“, odkaz zpět na stránku služby a města a schema Service
 * s areaServed = obec realizace. Logika je tady, aby šla otestovat.
 */

// Projekt podle slugu; starší realizace slug nemají a adresa je jejich id
export const findProject = (list, slug) => (Array.isArray(list) ? list : [])
  .find((p) => p && (p.slug === slug || p.id === slug)) || null;

// Obec realizace – „Dvůr Králové n. L. – Vorlech“ zůstává, jen ořízneme mezery
export const placeOf = (p) => String((p && (p.location || (p.geo && p.geo.city))) || '').trim();

const text = (p) => `${p.title || ''} ${p.category || ''} ${p.tag || ''}`;
const isHradec = (place) => /hradec\s+kr[aá]lov/i.test(place);

// Služba, ke které realizace patří. Pořadí pravidel je důležité: kategorie
// „Stříhání keřů a stromů“ obsahuje i kácení sakury, proto rozhoduje nejdřív název.
const SERVICE_RULES = [
  { re: /k[aá]cen|smrk/i, to: '/kaceni-stromu', label: 'Kácení stromů' },
  { re: /b[řr]e[čc]ť?an|svah/i, to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' },
  { re: /t[uú]j/i, to: '/strihani-tuji-cena', label: 'Stříhání tújí' },
  { re: /živ[ýé]\s*plot|ke[řr]/i, to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a živých plotů' },
  { re: /tr[aá]vn[íi]k|travn[íi]\s*koberec/i, to: '/pokladani-travniku', label: 'Pokládání trávníku' },
  { re: /p[řr]erostl|hrub|mul[čc]/i, to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
  { re: /likvidac|zanedban|zarostl|[úu]klid/i, to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
  { re: /sek[aá]n/i, to: '/pravidelne-sekani-travy', label: 'Sekání trávy' },
];

export function serviceOf(p) {
  const rule = SERVICE_RULES.find((r) => r.re.test(text(p)));
  return rule ? { to: rule.to, label: rule.label } : { to: '/sluzby', label: 'Zahradnické služby' };
}

// Stránky měst, které na webu existují (scripts/routes.js)
const CITY_PAGES = [
  [/hradec\s+kr[aá]lov/i, 'hradec-kralove', 'Hradec Králové'],
  [/trutnov/i, 'trutnov', 'Trutnov'],
  [/vrchlab/i, 'vrchlabi', 'Vrchlabí'],
  [/jarom[ěe][řr]/i, 'jaromer', 'Jaroměř'],
  [/n[aá]chod/i, 'nachod', 'Náchod'],
  [/hostinn/i, 'hostinne', 'Hostinné'],
  [/ho[řr]ic/i, 'horice', 'Hořice'],
  [/ji[čc][íi]n/i, 'jicin', 'Jičín'],
  [/[čc]esk[aá]\s+skalic/i, 'ceska-skalice', 'Česká Skalice'],
  [/nov[aá]\s+pak/i, 'nova-paka', 'Nová Paka'],
  [/[úu]pice/i, 'upice', 'Úpice'],
  [/hronov/i, 'hronov', 'Hronov'],
  [/smi[řr]ic/i, 'smirice', 'Smiřice'],
];

// Odkaz na stránku města. U kácení v Hradci vede na kácení v Hradci; obce
// bez vlastní stránky (Kohoutov, Žireč…) patří pod Dvůr Králové a okolí.
export function cityOf(p) {
  const place = placeOf(p);
  const service = serviceOf(p);
  if (isHradec(place) && service.to === '/kaceni-stromu') {
    return { to: '/kaceni-stromu-hradec-kralove', label: 'Kácení stromů Hradec Králové' };
  }
  const hit = CITY_PAGES.find(([re]) => re.test(place));
  if (hit) return { to: `/sekani-travy-${hit[1]}`, label: `Zahradnické služby ${hit[2]}` };
  return { to: '/zahradnik-dvur-kralove', label: 'Zahradník Dvůr Králové a okolí' };
}

// „Rizikové zkrácení smrku – Hradec Králové“ už místo v názvu má
export const titleWithPlace = (p) => {
  const place = placeOf(p);
  const title = String(p.title || '').trim();
  if (!place) return title;
  const first = place.split(/[–-]/)[0].replace(/\s+n\.\s*L\.?$/i, '').trim();
  return title.toLowerCase().includes(first.toLowerCase()) ? title : `${title} – ${place}`;
};

// Google title delší než ~65 znaků zkrátí. Bereme nejdelší variantu, která
// se vejde: realizace + místo + služba → realizace + místo → zkrácený název.
const TITLE_MAX = 65;
export function seoTitle(p) {
  const named = titleWithPlace(p);
  const full = `${named} | ${serviceOf(p).label} | SeknuTo.cz`;
  if (full.length <= TITLE_MAX) return full;
  const short = `${named} | SeknuTo.cz`;
  if (short.length <= TITLE_MAX) return short;
  // Pořád dlouhé: zkrátíme název zakázky, místo zůstane celé (lokální hledání).
  // Značka musí v titulku být, jinak ji SEOHead připojí a titulek přeteče.
  const place = placeOf(p);
  const base = place ? String(p.title || '').replace(new RegExp(`\\s*[–-]\\s*${escapeRe(place)}\\s*$`), '') : String(p.title || '');
  const tail = `${place ? ` – ${place}` : ''} | SeknuTo.cz`;
  return `${clip(base, TITLE_MAX - tail.length)}${tail}`;
}

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Zkrátí text na max znaků (včetně „…“), pokud to jde, na celém slově
const clip = (s, max) => {
  const t = String(s || '').replace(/\s+/g, ' ').trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  // Bez visící předložky či spojky na konci („smrku se…“ → „smrku…“)
  return `${cut.slice(0, space > max * 0.5 ? space : cut.length).replace(/(\s+\S{1,2})+$/, '').replace(/[\s,;:–-]+$/, '')}…`;
};

export function seoDescription(p) {
  const place = placeOf(p);
  const service = serviceOf(p).label;
  const head = place ? `${service} – ${place}.` : `${service}.`;
  if (p.description && p.description.trim()) return clip(`${head} ${p.description}`, 160);
  return clip(`${head} ${p.title}: fotky před a po z naší realizace. Obhlídka zdarma, cena předem.`, 160);
}

// Alt text fotky: co, kde a jaký stav
export function photoAlt(p, kind, index = 0) {
  const label = { before: 'před', after: 'po', extra: 'fotka' }[kind] || 'fotka';
  const base = titleWithPlace(p);
  return `${base} (${label}${index > 0 ? ` ${index + 1}` : ''})`;
}

// Kácení a podobné zakázky pro stránky služeb (např. /kaceni-stromu)
export const isTreeFelling = (p) => /k[aá]cen|smrk/i.test(`${p.title || ''} ${p.category || ''}`);

// Výběr skutečných realizací k tématu stránky (index z galerie, viz
// fetch-content.js). Zakázky z města stránky jdou první, nejvýš `max`.
const REALIZACE_FILTERS = { kaceni: isTreeFelling };

export function pickRealizace(list, { filter, place = '', max = 4 }) {
  const match = REALIZACE_FILTERS[filter];
  if (!match) return [];
  const local = (p) => (place && (p.location || '').toLowerCase().includes(place.toLowerCase()) ? 0 : 1);
  return (Array.isArray(list) ? list : [])
    .filter(match)
    .sort((a, b) => local(a) - local(b) || String(b.updated_at).localeCompare(String(a.updated_at)))
    .slice(0, max);
}
