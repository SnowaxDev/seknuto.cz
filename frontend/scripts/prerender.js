/**
 * Statický prerender SPA do HTML snapshotů pro každou veřejnou routu.
 *
 * Proč: Seznambot (a zčásti i Googlebot) nerenderuje JavaScript spolehlivě.
 * Tento skript po buildu vykreslí každou stránku v headless prohlížeči a uloží
 * hotové HTML do build/<route>/index.html. Vercel servíruje tyto fyzické
 * soubory dřív než SPA rewrite, takže roboti dostanou plný obsah i meta tagy,
 * zatímco uživatelé dál dostanou plnohodnotnou React aplikaci (skripty zůstávají).
 *
 * DVĚ ÚROVNĚ OCHRANY (dřív tu byla jen jedna a selhávala potichu):
 *  1) plný prerender headless prohlížečem – ideální stav (obsah + meta),
 *  2) když prohlížeč není k dispozici, běží ZÁLOŽNÍ režim bez prohlížeče:
 *     pro každou routu se z index.html vyrobí kopie se správným title,
 *     description, canonical a og:* podle seo-snapshot.json.
 *
 * Bez zálohy platilo: chybí Chrome → nevznikne ani jeden HTML soubor → Vercel
 * na KAŽDÉ URL servíruje homepage fallback → všechny stránky mají stejný title
 * i description a jsou pro Google/Seznam duplicitní. A protože se chyba jen
 * zalogovala, nebylo to na buildu vůbec vidět.
 *
 * seo-snapshot.json se automaticky přepisuje po každém úspěšném prerenderu,
 * takže záloha zůstává v souladu s tím, co reálně generuje aplikace.
 *
 * Když plný prerender neproběhne, build SELŽE (exit 1). Dřív jen varoval a
 * nasadil záložní verzi s prázdným #root – a to tak šlo do produkce týdny,
 * aniž by si toho kdokoli všiml. Selhaný build nechá na Vercelu běžet
 * předchozí funkční nasazení, což je bezpečnější než rozbité SEO.
 *
 * Záložní režim zůstává jen jako vědomá nouzová volba: PRERENDER_ALLOW_FALLBACK=1.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');

const BUILD_DIR = path.join(__dirname, '..', 'build');
const SNAPSHOT_PATH = path.join(__dirname, 'seo-snapshot.json');
const PORT = Number(process.env.PRERENDER_PORT || 45678);
const ALLOW_FALLBACK = process.env.PRERENDER_ALLOW_FALLBACK === '1';
const MAX_ATTEMPTS = 3;

// Selhání prerenderu: buď vědomě povolená záloha, nebo konec buildu.
function failOrFallback(routes, reason) {
  if (ALLOW_FALLBACK) {
    runFallback(routes, reason);
    return;
  }
  console.error(`[prerender] CHYBA: ${reason}`);
  console.error('[prerender] Build končí chybou, aby se nenasadil web s prázdným obsahem.');
  console.error('[prerender] Nouzově lze nasadit se zálohou: PRERENDER_ALLOW_FALLBACK=1.');
  process.exit(1);
}

// Veřejné routy (statické stránky + články blogu + detaily realizací ze
// snapshotu) – viz routes.js. /admin a /poukaz se renderují klientsky.
const { allRoutes, blogRoutes, galleryRoutes, safeSlug } = require('./routes');
const ROUTES = allRoutes(BUILD_DIR);

const MIME = {
  '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain',
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent(req.url.split('?')[0]);
      let filePath = path.join(BUILD_DIR, urlPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()
          || path.resolve(filePath) === path.join(BUILD_DIR, 'index.html')) {
        // SPA fallback = VŽDY čistá šablona z paměti. build/index.html je po
        // prerenderu '/' už vykreslená homepage a její <title> a obsah by se
        // propsaly do všech dalších stránek (dřív měly podstránky tři <title>).
        res.setHeader('Content-Type', 'text/html');
        res.end(PRISTINE_SHELL || fs.readFileSync(path.join(BUILD_DIR, 'index.html')));
        return;
      }
      res.setHeader('Content-Type', MIME[path.extname(filePath)] || 'application/octet-stream');
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(PORT, () => resolve(server));
  });
}

// Neznámá adresa → stránka 404. Uloží se jako build/404.html, který Vercel
// vrací se statusem 404 (vercel.json už nepřepisuje všechno na index.html).
const NOT_FOUND_ROUTE = '/__stranka-nenalezena__';

function writeRoute(route, html) {
  if (route === NOT_FOUND_ROUTE) {
    fs.writeFileSync(path.join(BUILD_DIR, '404.html'), html, 'utf8');
    return;
  }
  const outDir = route === '/' ? BUILD_DIR : path.join(BUILD_DIR, route);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
}

// ─── Záložní režim bez prohlížeče ────────────────────────────────────────────
// Nevyrobí sice vykreslený obsah, ale zajistí to nejdůležitější pro SEO:
// každá URL má vlastní title, description, canonical a og:*. Tím nikdy
// nevznikne stav "všechny stránky jsou duplicitní homepage".

const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function setMeta(html, selectorAttr, name, value) {
  const re = new RegExp(`(<meta[^>]*${selectorAttr}="${name}"[^>]*content=")[^"]*(")`, 'i');
  if (re.test(html)) return html.replace(re, `$1${escAttr(value)}$2`);
  const tag = `<meta ${selectorAttr}="${name}" content="${escAttr(value)}" />`;
  return html.replace(/<\/head>/i, `    ${tag}\n</head>`);
}

// Vyprázdní <div id="root"> (počítá zanoření, takže si poradí i s vykreslenou
// stránkou). Pojistka pro případ, že by šablona nebyla čerstvá z CRA buildu –
// jinak by se do všech záložních stránek propsal obsah homepage.
function emptyRoot(html) {
  const open = html.match(/<div[^>]*id="root"[^>]*>/i);
  if (!open) return html;
  const start = html.indexOf(open[0]) + open[0].length;
  const re = /<div\b[^>]*>|<\/div>/gi;
  re.lastIndex = start;
  let depth = 1, m;
  while ((m = re.exec(html))) {
    depth += m[0][1] === '/' ? -1 : 1;
    if (depth === 0) return html.slice(0, start) + html.slice(m.index);
  }
  return html;
}

// Kontaktní osoby pro záložní režim (bez prohlížeče). Zdroj pravdy je
// src/data/contacts.js – při změně kontaktů upravte i tento blok a noscript
// v public/index.html. Telefon Kryštofa doplňte až se skutečným číslem.
const FALLBACK_CONTACTS_HTML = [
  '<h2>Kontaktní osoby</h2>',
  '<p><strong>Dušan Macháček</strong> – majitel<br>Telefon: <a href="tel:+420730588372">730 588 372</a><br>E-mail: <a href="mailto:info@seknuto.cz">info@seknuto.cz</a></p>',
  '<p><strong>Kryštof Borovský</strong> – HR manager<br>E-mail: <a href="mailto:krystof.borovsky@seknuto.cz">krystof.borovsky@seknuto.cz</a><br>S dotazy, požadavky nebo připomínkami se můžete obrátit i na Kryštofa.</p>',
].join('\n');

function applyFallbackMeta(shellHtml, route, meta) {
  let html = emptyRoot(shellHtml);
  if (meta.title) {
    html = html.replace(/<title[^>]*>[\s\S]*?<\/title>/i, `<title>${escHtml(meta.title)}</title>`);
  }
  if (meta.description) {
    html = setMeta(html, 'name', 'description', meta.description);
    html = setMeta(html, 'property', 'og:description', meta.description);
  }
  if (meta.title) html = setMeta(html, 'property', 'og:title', meta.title);
  if (meta.canonical) {
    html = setMeta(html, 'property', 'og:url', meta.canonical);
    const linkRe = /<link[^>]*rel="canonical"[^>]*>/i;
    const link = `<link rel="canonical" href="${escAttr(meta.canonical)}" />`;
    html = linkRe.test(html) ? html.replace(linkRe, link)
                             : html.replace(/<\/head>/i, `    ${link}\n</head>`);
  }

  // Noscript blok ze šablony popisuje homepage. Na podstránce by robot bez JS
  // četl cizí H1 a cizí text → nahradíme ho krátkým obsahem té konkrétní stránky.
  const block = [
    '<noscript>',
    '<div style="font-family:sans-serif;max-width:800px;margin:0 auto;padding:20px">',
    `<h1>${escHtml(meta.h1 || meta.title || '')}</h1>`,
    meta.intro ? `<p>${escHtml(meta.intro)}</p>` : '',
    meta.description ? `<p>${escHtml(meta.description)}</p>` : '',
    '<p>Telefon <a href="tel:+420730588372">730 588 372</a> · <a href="/">SeknuTo.cz</a></p>',
    FALLBACK_CONTACTS_HTML,
    '</div>',
    '</noscript>',
  ].filter(Boolean).join('\n');
  // Pozor: v šabloně je víc noscript bloků (např. fallback pro fonty). Nahradit
  // smíme jen ten se SEO obsahem – poznáme ho podle toho, že obsahuje <h1>.
  const seoBlockRe = /<noscript>(?:(?!<\/noscript>)[\s\S])*?<h1[\s\S]*?<\/noscript>/i;
  html = seoBlockRe.test(html)
    ? html.replace(seoBlockRe, block)
    : html.replace(/(<div id="root">)/i, `${block}\n$1`);
  return html;
}

// Čistá šablona (build/index.html PŘED prerenderem). Musíme si ji zapamatovat:
// jakmile se prerenderuje '/', je v build/index.html vykreslená homepage a ta by
// se do záložních stránek propsala jako cizí obsah.
let PRISTINE_SHELL = null;

function runFallback(routes, reason) {
  const indexPath = path.join(BUILD_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) return 0;
  let snapshot = {};
  try {
    snapshot = JSON.parse(fs.readFileSync(SNAPSHOT_PATH, 'utf8'));
  } catch (e) {
    console.warn(`[prerender] VAROVÁNÍ: seo-snapshot.json chybí nebo je poškozený (${e.message}).`);
    console.warn('[prerender] VAROVÁNÍ: podstránky dostanou meta tagy homepage → riziko duplicitního obsahu.');
    return 0;
  }
  const indexHtml = PRISTINE_SHELL || fs.readFileSync(indexPath, 'utf8');
  let done = 0;
  for (const route of routes) {
    const meta = snapshot[route];
    if (!meta) { console.warn(`[prerender] ✗ záloha: ${route} není ve snapshotu`); continue; }
    if (route === '/') continue; // homepage = původní index.html, ten je správně
    try {
      writeRoute(route, applyFallbackMeta(indexHtml, route, meta));
      done += 1;
    } catch (err) {
      console.warn(`[prerender] ✗ záloha ${route}: ${err.message}`);
    }
  }
  console.warn(`[prerender] VAROVÁNÍ: plný prerender neproběhl (${reason}).`);
  console.warn(`[prerender] Použit ZÁLOŽNÍ režim: ${done} stránek má vlastní meta tagy, ale bez vykresleného obsahu.`);
  console.warn('[prerender] Oprava: zajistit v build prostředí Chrome pro puppeteer (např. PUPPETEER_EXECUTABLE_PATH).');
  return done;
}

/**
 * Který Chrome spustit.
 *
 * Na Vercelu nelze použít běžný Chrome: build image nemá jeho systémové
 * knihovny (build log: "libnspr4.so: cannot open shared object file").
 * @sparticuz/chromium je Chromium sestavený pro Amazon Linux 2023, na kterém
 * Vercel builduje, a potřebné knihovny si nese s sebou.
 *
 *  1) PUPPETEER_EXECUTABLE_PATH – lokální vývoj a testy (vlastní Chrome)
 *  2) @sparticuz/chromium – Vercel a jiné Linuxy bez Chromu
 */
async function resolveLaunchOptions() {
  const common = ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'];
  if (process.env.PUPPETEER_EXECUTABLE_PATH) {
    return { headless: true, protocolTimeout: 120000, executablePath: process.env.PUPPETEER_EXECUTABLE_PATH, args: common };
  }
  if (process.platform !== 'linux') {
    throw new Error('Na tomto systému nastav PUPPETEER_EXECUTABLE_PATH na lokální Chrome.');
  }
  // Balíček je čistý ES modul – ze CommonJS skriptu ho načteme dynamicky.
  // Už samotný import nastaví LD_LIBRARY_PATH na přibalené knihovny.
  const { default: chromium } = await import('@sparticuz/chromium');
  return {
    headless: true,
    protocolTimeout: 120000,
    executablePath: await chromium.executablePath(),
    args: [...new Set([...chromium.args, ...common])],
  };
}

// Články blogu přibývají v administraci, statická sitemap.xml je nezná.
// Doplníme je do build/sitemap.xml (jen ty, které mají prerenderovanou stránku).
function appendBlogToSitemap() {
  const file = path.join(BUILD_DIR, 'sitemap.xml');
  if (!fs.existsSync(file)) return;
  let xml = fs.readFileSync(file, 'utf8');
  let list = [];
  try {
    list = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, 'data', 'blog.json'), 'utf8'));
  } catch (e) { /* bez seznamu nic nepřidáme */ }
  const bySlug = new Map((Array.isArray(list) ? list : []).map((p) => [String(p.slug), p]));
  const entries = blogRoutes(BUILD_DIR)
    .filter((route) => !xml.includes(`<loc>https://seknuto.cz${route}</loc>`))
    .map((route) => {
      const post = bySlug.get(route.slice('/blog/'.length)) || {};
      const date = String(post.updated_at || post.published_at || '').slice(0, 10);
      return [
        '  <url>',
        `    <loc>https://seknuto.cz${route}</loc>`,
        /^\d{4}-\d{2}-\d{2}$/.test(date) ? `    <lastmod>${date}</lastmod>` : '',
        '    <changefreq>monthly</changefreq>',
        '    <priority>0.60</priority>',
        '  </url>',
      ].filter(Boolean).join('\n');
    });
  if (!entries.length) return;
  xml = xml.replace('</urlset>', `${entries.join('\n\n')}\n\n</urlset>`);
  fs.writeFileSync(file, xml, 'utf8');
  console.log(`[prerender] sitemap.xml: +${entries.length} článků blogu`);
}

// Realizace (/nase-prace/{slug}) přibývají v administraci – do build/sitemap.xml
// je doplníme ze snapshotu galerie, ať je vyhledávač najde i bez procházení
// /nase-prace. Jen ty, které mají prerenderovanou stránku: dřív byly v sitemapě
// i URL, které robotům vracely homepage (audit B K1).
const isPrerendered = (route) => fs.existsSync(path.join(BUILD_DIR, route, 'index.html'));

function appendGalleryToSitemap() {
  const file = path.join(BUILD_DIR, 'sitemap.xml');
  if (!fs.existsSync(file)) return;
  let xml = fs.readFileSync(file, 'utf8');
  let list = [];
  try {
    list = JSON.parse(fs.readFileSync(path.join(BUILD_DIR, 'data', 'gallery.json'), 'utf8'));
  } catch (e) { /* bez snapshotu nic nepřidáme */ }
  const byKey = new Map((Array.isArray(list) ? list : [])
    .map((p) => [safeSlug(p && (p.slug || p.id)), p]));
  const entries = galleryRoutes(BUILD_DIR)
    .filter(isPrerendered)
    .filter((route) => !xml.includes(`<loc>https://seknuto.cz${route}</loc>`))
    .map((route) => {
      const p = byKey.get(route.slice('/nase-prace/'.length)) || {};
      const date = String(p.updated_at || p.created_at || '').slice(0, 10);
      return [
        '  <url>',
        `    <loc>https://seknuto.cz${route}</loc>`,
        /^\d{4}-\d{2}-\d{2}$/.test(date) ? `    <lastmod>${date}</lastmod>` : '',
        '    <changefreq>monthly</changefreq>',
        '    <priority>0.50</priority>',
        '  </url>',
      ].filter(Boolean).join('\n');
    });
  if (!entries.length) return;
  xml = xml.replace('</urlset>', `${entries.join('\n\n')}\n\n</urlset>`);
  fs.writeFileSync(file, xml, 'utf8');
  console.log(`[prerender] sitemap.xml: +${entries.length} realizací`);
}

// llms-full.txt: llms.txt + shrnutí každé prerenderované stránky (H1, URL,
// popis, úvodní odstavec). AI asistent tak dostane obsah všech služeb, měst,
// článků a realizací v jednom textovém souboru bez renderování JavaScriptu.
function writeLlmsFull(snapshot) {
  const base = path.join(BUILD_DIR, 'llms.txt');
  if (!fs.existsSync(base)) return;
  const clean = (v) => String(v || '').replace(/\s+/g, ' ').trim();
  const section = (title, routes) => {
    const items = routes
      .filter((r) => snapshot[r])
      .map((r) => {
        const m = snapshot[r];
        const url = `https://seknuto.cz${r === '/' ? '/' : r}`;
        const lines = [`### ${clean(m.h1 || m.title)}`, `URL: ${url}`];
        if (m.description) lines.push(clean(m.description));
        if (m.intro && clean(m.intro) !== clean(m.description)) lines.push(clean(m.intro));
        return lines.join('\n');
      });
    return items.length ? [`## ${title}`, ...items].join('\n\n') : '';
  };
  const routes = Object.keys(snapshot);
  const isBlog = (r) => r.startsWith('/blog/');
  const isGallery = (r) => r.startsWith('/nase-prace/');
  const isLegal = (r) => ['/gdpr', '/obchodni-podminky', '/rezervace'].includes(r);
  const parts = [
    fs.readFileSync(base, 'utf8').trim(),
    '---',
    '# Obsah stránek SeknuTo.cz (shrnutí, generováno při buildu)',
    section('Služby, města a další stránky', routes.filter((r) => !isBlog(r) && !isGallery(r) && !isLegal(r))),
    section('Články na blogu', routes.filter(isBlog)),
    section('Realizace – fotky před a po z konkrétních zakázek', routes.filter(isGallery)),
  ].filter(Boolean);
  fs.writeFileSync(path.join(BUILD_DIR, 'llms-full.txt'), `${parts.join('\n\n')}\n`, 'utf8');
  console.log(`[prerender] llms-full.txt: ${routes.length} stránek`);
}

async function run() {
  const indexPath = path.join(BUILD_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.warn('[prerender] build/index.html nenalezen – přeskakuji.');
    return;
  }
  PRISTINE_SHELL = fs.readFileSync(indexPath, 'utf8');

  let puppeteer;
  try {
    puppeteer = require('puppeteer-core');
  } catch (e) {
    failOrFallback(ROUTES, `puppeteer-core není nainstalovaný: ${e.message}`);
    return;
  }

  const server = await startServer();
  let browser;
  try {
    try {
      browser = await puppeteer.launch(await resolveLaunchOptions());
    } catch (e) {
      failOrFallback(ROUTES, `prohlížeč se nepodařilo spustit: ${e.message}`);
      return;
    }

    let ok = 0;
    const failed = [];
    const snapshot = {};
    for (const route of [...ROUTES, NOT_FOUND_ROUTE]) {
      // Chrome občas zaškobrtne (např. „Network.enable timed out" u první
      // stránky na vytíženém stroji). Kvůli jednomu záškubu nesmí spadnout
      // celý deploy – každou stránku zkusíme až třikrát.
      let done = false;
      for (let attempt = 1; attempt <= MAX_ATTEMPTS && !done; attempt += 1) {
        let page;
        try {
          page = await browser.newPage();
          // Komponenty podle tohoto příznaku vykreslí finální stav bez animací –
          // např. počítadla nesmí v HTML zůstat na „0+".
          await page.evaluateOnNewDocument(() => { window.__PRERENDER__ = true; });
          // Nečekáme na backend/analytics – ať prerender nevisí.
          await page.setRequestInterception(true);
          page.on('request', (r) => {
            const u = r.url();
            if (/\/api\//.test(u) || /google-analytics|googletagmanager|vercel\.live|vitals\.vercel/.test(u)) {
              return r.abort();
            }
            return r.continue();
          });

          await page.goto(`http://localhost:${PORT}${route}`, { waitUntil: 'networkidle2', timeout: 20000 });
          // Počkej, až React vyrenderuje obsah do #root.
          await page.waitForFunction(
            () => { const r = document.getElementById('root'); return r && r.children.length > 0; },
            { timeout: 10000 }
          ).catch(() => {});
          // Počkej, až stránka dočte data. Kostry karet při načítání mají
          // aria-busy="true" – dokud tam jsou, obsah ještě není. Pevná pauza
          // nestačila: na 2jádrovém build stroji Vercelu galerie nestihla
          // dočíst snapshot a do HTML se uložila prázdná kostra.
          await page.waitForFunction(
            () => !document.querySelector('[aria-busy="true"]'),
            { timeout: 15000 }
          ).catch(() => {});
          await new Promise((r) => setTimeout(r, 600)); // doběh helmetu / animací

          const result = await page.evaluate((isHome) => {
            // Deduplikace hlavičky: statické tagy z index.html (homepage defaults)
            // a react-helmet-async se v prerenderu sčítají → konfliktní canonical/og.
            // Helmet aplikuje korektní per-page hodnotu jako poslední, proto u
            // každého klíče (meta name/property, canonical) ponecháme jen POSLEDNÍ výskyt.
            const keyFor = (el) => {
              if (el.tagName === 'META') {
                if (el.getAttribute('name')) return 'name:' + el.getAttribute('name');
                if (el.getAttribute('property')) return 'prop:' + el.getAttribute('property');
              }
              if (el.tagName === 'LINK' && el.getAttribute('rel') === 'canonical') return 'canonical';
              return null;
            };
            const byKey = {};
            document.querySelectorAll('head meta[name], head meta[property], head link[rel="canonical"]')
              .forEach((el) => {
                const k = keyFor(el);
                if (!k) return;
                (byKey[k] = byKey[k] || []).push(el);
              });
            Object.values(byKey).forEach((list) => {
              list.slice(0, -1).forEach((el) => el.remove()); // smaž vše kromě posledního
            });

            // Stejně <title>: statický z index.html + ten od helmetu. Necháme
            // jediný s hodnotou, kterou stránka opravdu nastavila.
            const titles = Array.from(document.querySelectorAll('title'));
            if (titles.length > 1) {
              const finalTitle = document.title;
              titles.slice(1).forEach((el) => el.remove());
              titles[0].textContent = finalTitle;
            }

            // Noscript blok z index.html nese H1 a text homepage. Na prerenderované
            // stránce je obsah už vykreslený v #root, takže je blok nadbytečný – a na
            // podstránkách přímo škodí (robot bez JS by četl cizí H1 jako první).
            // Jen blok se SEO obsahem (má H1) – ostatní noscripty (fallback pro
            // fonty apod.) musí zůstat.
            // I na homepage: obsah je v #root, druhé H1 v noscriptu by audit
            // i roboti brali jako dvě H1 na stránce.
            document.querySelectorAll('body > noscript').forEach((el) => {
              if (/<h1[\s>]/i.test(el.textContent || '')) el.remove();
            });

            // Skripty, které si React vkládá sám za běhu (značka Google, Vercel
            // Analytics a Speed Insights), do HTML nepatří – u návštěvníka by se
            // načetly jednou z HTML a podruhé z Reactu.
            document
              .querySelectorAll('script[src*="googletagmanager.com"], script[src*="/_vercel/"]')
              .forEach((el) => el.remove());

            const attr = (sel, a) => { const el = document.querySelector(sel); return el ? el.getAttribute(a) : ''; };
            // H1 a úvodní odstavec si uložíme do snapshotu – z nich pak umí záložní
            // režim (bez prohlížeče) postavit krátký, ale pro danou stránku správný obsah.
            const root = document.getElementById('root');
            const h1El = root ? root.querySelector('h1') : null;
            const pEl = root
              ? Array.from(root.querySelectorAll('p')).find((e) => (e.textContent || '').trim().length > 60)
              : null;
            return {
              html: '<!doctype html>\n' + document.documentElement.outerHTML,
              meta: {
                title: document.title || '',
                description: attr('head meta[name="description"]', 'content') || '',
                canonical: attr('head link[rel="canonical"]', 'href') || '',
                h1: h1El ? (h1El.textContent || '').trim().slice(0, 160) : '',
                intro: pEl ? (pEl.textContent || '').trim().slice(0, 320) : '',
              },
            };
          }, route === '/');
          await page.close();

          writeRoute(route, result.html);
          if (route !== NOT_FOUND_ROUTE) {
            snapshot[route] = result.meta;
            ok += 1;
          }
          done = true;
          console.log(`[prerender] ✓ ${route}${attempt > 1 ? ` (pokus ${attempt})` : ''}`);
        } catch (err) {
          if (page) await page.close().catch(() => {});
          console.warn(`[prerender] ✗ ${route} (pokus ${attempt}/${MAX_ATTEMPTS}): ${err.message}`);
          if (attempt === MAX_ATTEMPTS) failed.push(route);
        }
      }
    }

    // Snapshot slouží jako záloha pro build, kde nepůjde spustit prohlížeč.
    if (ok > 0) {
      try {
        fs.writeFileSync(SNAPSHOT_PATH, JSON.stringify(snapshot, null, 2) + '\n', 'utf8');
      } catch (e) {
        console.warn(`[prerender] snapshot se nepodařilo uložit: ${e.message}`);
      }
    }

    if (failed.length) failOrFallback(failed, `${failed.length} stránek se nevykreslilo: ${failed.join(', ')}`);

    appendBlogToSitemap();
    appendGalleryToSitemap();
    writeLlmsFull(snapshot);
    console.log(`[prerender] Hotovo: ${ok}/${ROUTES.length} stránek.`);
    if (ok < ROUTES.length) {
      console.warn(`[prerender] VAROVÁNÍ: ${ROUTES.length - ok} stránek nemá plný prerender: ${failed.join(', ')}`);
    }
  } finally {
    if (browser) await browser.close().catch(() => {});
    server.close();
  }
}

run().catch((e) => {
  failOrFallback(ROUTES, `prerender selhal: ${e.message}`);
});
