/**
 * Kontrola po prerenderu: každá veřejná stránka musí mít v surovém HTML
 * vykreslený obsah v #root. Jinak build selže.
 *
 * Proč samostatný skript: prerender se může „tvářit" úspěšně a přesto
 * vygenerovat prázdnou stránku (chybějící Chrome, spadlý React, blokovaný
 * obsah). Tahle kontrola se dívá jen na výsledek, ne na to, co si prerender
 * o sobě myslí – přesně to, co uvidí robot bez JavaScriptu.
 *
 * Počítá se jen text uvnitř #root. Obsah v <noscript> se nepočítá, protože
 * právě tam dřív končil obsah záložního režimu a vypadalo to, že je vše OK.
 */
const fs = require('fs');
const path = require('path');

const BUILD_DIR = path.join(__dirname, '..', 'build');
const MIN_TEXT = Number(process.env.PRERENDER_MIN_TEXT || 1500);

// Výjimky z minima. /rezervace je záměrně kompaktní formulář na jednu obrazovku
// bez patičky – má H1 a popisky polí, ale 1 500 znaků mít nemůže a mít nemá.
// I tak nižší práh spolehlivě chytí to podstatné: prázdný #root.
const BLOG_MIN_TEXT = 800;
// Detail realizace: popis bývá krátký (u starších i prázdný) – stačí H1, odkazy
// na službu a město a patička. Pod tímhle prahem je to prázdná/chybná stránka.
const GALLERY_MIN_TEXT = 800;
const MAX_HTML = 500 * 1024;
const MIN_OVERRIDES = {
  '/rezervace': 400,
  // Výpisy z backendu: když Render při buildu neodpoví, zůstane uložený
  // snapshot (i prázdný) a stránka má jen nadpis, úvod a patičku. Build na
  // backendu záviset nesmí (viz fetch-content.js) – prázdný #root se chytí i tak.
  '/nase-prace': 1000,
  '/blog': 1000,
};

// Stejné routy jako prerender (statické výslovně + články blogu ze snapshotu),
// aby kontrola odhalila i stránku, která se vůbec nevygenerovala.
const { allRoutes } = require('./routes');
const ROUTES = allRoutes(BUILD_DIR);

// Obsah <div id="root">…</div> s ohledem na zanoření divů
function rootInner(html) {
  const open = html.match(/<div[^>]*\bid="root"[^>]*>/i);
  if (!open) return null;
  const start = html.indexOf(open[0]) + open[0].length;
  const re = /<div\b[^>]*>|<\/div>/gi;
  re.lastIndex = start;
  let depth = 1;
  let m;
  while ((m = re.exec(html))) {
    depth += m[0][1] === '/' ? -1 : 1;
    if (depth === 0) return html.slice(start, m.index);
  }
  return html.slice(start);
}

function visibleText(fragment) {
  return fragment
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function check(route) {
  const file = route === '/' ? path.join(BUILD_DIR, 'index.html') : path.join(BUILD_DIR, route, 'index.html');
  if (!fs.existsSync(file)) return { route, ok: false, reason: 'soubor neexistuje' };
  const html = fs.readFileSync(file, 'utf8');
  // Pojistka proti vloženým base64 obrázkům (článek měl kvůli obálce 1,25 MB)
  if (html.length > MAX_HTML) return { route, ok: false, reason: `HTML má ${Math.round(html.length / 1024)} kB (max. ${MAX_HTML / 1024} kB) – vložený obrázek?` };
  const inner = rootInner(html);
  if (inner === null) return { route, ok: false, reason: 'chybí <div id="root">' };
  const text = visibleText(inner);
  const h1 = /<h1[\s>]/i.test(inner);
  if (!text) return { route, ok: false, reason: '#root je prázdný', length: 0 };
  // Krátký článek blogu je v pořádku – hlídáme hlavně prázdný #root.
  const min = MIN_OVERRIDES[route]
    ?? (route.startsWith('/blog/') ? BLOG_MIN_TEXT : route.startsWith('/nase-prace/') ? GALLERY_MIN_TEXT : MIN_TEXT);
  if (text.length < min) return { route, ok: false, reason: `jen ${text.length} znaků textu (min. ${min})`, length: text.length };
  if (!h1) return { route, ok: false, reason: 'v #root chybí H1', length: text.length };
  const titles = html.match(/<title[^>]*>[\s\S]*?<\/title>/gi) || [];
  if (titles.length !== 1) return { route, ok: false, reason: `${titles.length}× <title> (má být 1)`, length: text.length };
  // Audit bod 14: nejvýš jeden LocalBusiness na stránku
  const ldBlocks = html.match(/<script[^>]*application\/ld\+json[^>]*>[\s\S]*?<\/script>/gi) || [];
  const localBusinesses = ldBlocks.filter((b) => /"LocalBusiness"/.test(b)).length;
  if (localBusinesses > 1) return { route, ok: false, reason: `${localBusinesses}× LocalBusiness JSON-LD (max. 1)`, length: text.length };
  // Detail realizace nesmí skončit jako „Projekt nenalezen" ani kopie homepage
  if (route.startsWith('/nase-prace/')) {
    if (/Projekt nenalezen/.test(inner)) return { route, ok: false, reason: 'realizace se nenačetla (Projekt nenalezen)', length: text.length };
    if (!/data-testid="gallery-detail-page"/.test(inner)) return { route, ok: false, reason: 'není to stránka realizace', length: text.length };
    const canonical = html.match(/<link[^>]*rel="canonical"[^>]*href="([^"]*)"/i);
    if (!canonical || canonical[1] !== `https://seknuto.cz${route}`) return { route, ok: false, reason: `canonical ${canonical ? canonical[1] : 'chybí'}`, length: text.length };
  }
  const title = titles[0].replace(/<[^>]+>/g, '').trim();
  const descMatch = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/i);
  return { route, ok: true, length: text.length, title, description: descMatch ? descMatch[1] : '' };
}

function main() {
  const results = ROUTES.map(check);
  // Title a description musí být na každé stránce vlastní – dřív podstránky
  // bez prerenderu dědily ty z homepage a byly pro vyhledávače duplicitní.
  for (const key of ['title', 'description']) {
    const seen = new Map();
    results.filter((r) => r.ok).forEach((r) => {
      if (!r[key]) { Object.assign(r, { ok: false, reason: `chybí ${key}` }); return; }
      if (seen.has(r[key])) Object.assign(r, { ok: false, reason: `stejný ${key} jako ${seen.get(r[key])}` });
      else seen.set(r[key], r.route);
    });
  }
  const bad = results.filter((r) => !r.ok);
  results.forEach((r) => {
    console.log(`[verify-prerender] ${r.ok ? '✓' : '✗'} ${r.route.padEnd(32)} ${r.ok ? `${r.length} znaků` : r.reason}`);
  });
  if (bad.length) {
    console.error(`[verify-prerender] CHYBA: ${bad.length} z ${ROUTES.length} stránek nemá obsah v HTML.`);
    console.error('[verify-prerender] Build končí, aby se nenasadil web, který roboti uvidí prázdný.');
    process.exit(1);
  }
  console.log(`[verify-prerender] OK: všech ${ROUTES.length} stránek má vykreslený obsah v #root.`);
}

if (require.main === module) main();

module.exports = { rootInner, visibleText, check, ROUTES };
