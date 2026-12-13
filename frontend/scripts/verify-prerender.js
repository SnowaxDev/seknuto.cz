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
// Detail realizace: krátký popis + fakta + fotky. Hlídáme hlavně prázdný #root
// a to, že stránka není kopie homepage (vlastní title, H1 a canonical).
const GALLERY_MIN_TEXT = 800;
const SITE = 'https://seknuto.cz';
const canonicalFor = (route) => (route === '/' ? `${SITE}/` : `${SITE}${route}`);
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
  // Canonical musí mířit na vlastní URL – dřív detaily realizací ukazovaly na homepage
  const canonicals = html.match(/<link[^>]*rel="canonical"[^>]*>/gi) || [];
  if (canonicals.length !== 1) return { route, ok: false, reason: `${canonicals.length}× canonical (má být 1)`, length: text.length };
  const canonical = (canonicals[0].match(/href="([^"]*)"/i) || [])[1] || '';
  if (canonical !== canonicalFor(route)) return { route, ok: false, reason: `canonical ${canonical} ≠ ${canonicalFor(route)}`, length: text.length };
  if (/<meta[^>]*name="robots"[^>]*noindex/i.test(html)) return { route, ok: false, reason: 'stránka má noindex', length: text.length };
  const title = titles[0].replace(/<[^>]+>/g, '').trim();
  const descMatch = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/i);
  const h1Text = visibleText((inner.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i) || [])[1] || '');
  return { route, ok: true, length: text.length, title, h1: h1Text, description: descMatch ? descMatch[1] : '' };
}

// Každá <loc> v sitemapě musí mít vlastní prerenderovanou stránku – jinak by
// robot na URL ze sitemapy dostal 404 nebo cizí obsah.
function checkSitemap(routes) {
  const file = path.join(BUILD_DIR, 'sitemap.xml');
  if (!fs.existsSync(file)) return [];
  const locs = (fs.readFileSync(file, 'utf8').match(/<loc>[^<]*<\/loc>/g) || [])
    .map((l) => l.replace(/<\/?loc>/g, '').trim());
  const known = new Set(routes.map(canonicalFor));
  return locs.filter((loc) => !known.has(loc));
}

function main() {
  const results = ROUTES.map(check);
  // Title a description musí být na každé stránce vlastní – dřív podstránky
  // bez prerenderu dědily ty z homepage a byly pro vyhledávače duplicitní.
  for (const key of ['title', 'description', 'h1']) {
    const seen = new Map();
    results.filter((r) => r.ok).forEach((r) => {
      if (!r[key]) { Object.assign(r, { ok: false, reason: `chybí ${key}` }); return; }
      // H1 smí být stejné jen u stránek, které se jinak liší (title/description
      // hlídáme přísně); u detailů realizací a článků musí být vlastní.
      const strictH1 = key !== 'h1' || /^\/(nase-prace|blog)\//.test(r.route);
      if (seen.has(r[key]) && strictH1) Object.assign(r, { ok: false, reason: `stejný ${key} jako ${seen.get(r[key])}` });
      else seen.set(r[key], r.route);
    });
  }
  const orphanLocs = checkSitemap(ROUTES);
  orphanLocs.forEach((loc) => console.log(`[verify-prerender] ✗ sitemap.xml: ${loc} nemá prerenderovanou stránku`));
  const bad = results.filter((r) => !r.ok);
  results.forEach((r) => {
    console.log(`[verify-prerender] ${r.ok ? '✓' : '✗'} ${r.route.padEnd(32)} ${r.ok ? `${r.length} znaků` : r.reason}`);
  });
  if (orphanLocs.length) {
    console.error(`[verify-prerender] CHYBA: ${orphanLocs.length} URL v sitemap.xml bez vlastní stránky.`);
    process.exit(1);
  }
  if (bad.length) {
    console.error(`[verify-prerender] CHYBA: ${bad.length} z ${ROUTES.length} stránek nemá obsah v HTML.`);
    console.error('[verify-prerender] Build končí, aby se nenasadil web, který roboti uvidí prázdný.');
    process.exit(1);
  }
  console.log(`[verify-prerender] OK: všech ${ROUTES.length} stránek má vykreslený obsah v #root.`);
}

if (require.main === module) main();

module.exports = { rootInner, visibleText, check, checkSitemap, canonicalFor, ROUTES };
