/**
 * SEO + GEO audit prerenderovaného webu (build/).
 *
 * SEO  – title, description, canonical, H1, obrázky, odkazy, strukturovaná
 *        data, sitemap, robots.
 * GEO  – připravenost pro AI vyhledávače (ChatGPT, Perplexity, Google AI
 *        Overviews): přístup AI crawlerů, llms.txt, jednotné údaje o firmě
 *        (NAP), úplnost LocalBusiness, FAQ a „odpověďové“ nadpisy.
 *
 * Spuštění: node scripts/seo-geo-audit.js [--json report.json]
 * Kontroluje HTML, které vidí roboti bez JavaScriptu – tedy výsledek prerenderu.
 */
const fs = require('fs');
const path = require('path');
const { allRoutes } = require('./routes');

const BUILD = path.join(__dirname, '..', 'build');
const SITE = 'https://seknuto.cz';
const PHONE_RE = /730\s?588\s?372|\+?420\s?730\s?588\s?372/;
const AI_BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'];

const results = [];
const add = (area, level, page, check, detail = '') => results.push({ area, level, page, check, detail });

const read = (route) => {
  const file = route === '/' ? path.join(BUILD, 'index.html') : path.join(BUILD, route, 'index.html');
  return fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
};
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`${name}\\s*=\\s*"([^"]*)"`, 'i'));
  return m ? m[1] : null;
};
const decode = (s) => String(s || '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const stripTags = (html) => decode(html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
const metaContent = (html, key, val) => {
  const tag = (html.match(new RegExp(`<meta[^>]*${key}="${val}"[^>]*>`, 'i')) || [])[0];
  return tag ? decode(attr(tag, 'content')) : null;
};
const mainHtml = (html) => {
  const m = html.match(/<main[\s\S]*?<\/main>/i);
  return m ? m[0] : html;
};
const flattenLd = (node, out = []) => {
  if (Array.isArray(node)) node.forEach((n) => flattenLd(n, out));
  else if (node && typeof node === 'object') {
    out.push(node);
    Object.values(node).forEach((v) => { if (v && typeof v === 'object') flattenLd(v, out); });
  }
  return out;
};
const types = (n) => [].concat(n['@type'] || []);

const routes = allRoutes(BUILD);
const routeSet = new Set(routes);
const pages = {};
const titles = new Map();
const descs = new Map();

// ─── Stránky ────────────────────────────────────────────────────────────────
for (const route of routes) {
  const html = read(route);
  if (!html) { add('SEO', 'fail', route, 'Stránka existuje v buildu', 'chybí index.html'); continue; }
  const page = { route, html };
  pages[route] = page;
  const isUtility = ['/rezervace', '/gdpr', '/obchodni-podminky'].includes(route);

  // Title a description
  const titleTags = html.match(/<title[^>]*>[\s\S]*?<\/title>/gi) || [];
  const title = titleTags[0] ? decode(titleTags[0].replace(/<[^>]+>/g, '').trim()) : '';
  page.title = title;
  if (titleTags.length !== 1) add('SEO', 'fail', route, 'Právě jeden <title>', `${titleTags.length}×`);
  if (!title) add('SEO', 'fail', route, 'Title vyplněný');
  else if (title.length > 65) add('SEO', 'warn', route, 'Délka title ≤ 65 znaků', `${title.length} znaků – Google zkrátí: „${title}“`);
  else if (title.length < 25) add('SEO', 'warn', route, 'Délka title ≥ 25 znaků', `${title.length}: „${title}“`);
  if (titles.has(title)) add('SEO', 'fail', route, 'Unikátní title', `stejný jako ${titles.get(title)}`); else titles.set(title, route);

  const desc = metaContent(html, 'name', 'description') || '';
  page.desc = desc;
  if (!desc) add('SEO', 'fail', route, 'Meta description');
  else if (desc.length > 165) add('SEO', 'warn', route, 'Délka description ≤ 165', `${desc.length} znaků`);
  else if (desc.length < 70) add('SEO', 'warn', route, 'Délka description ≥ 70', `${desc.length} znaků: „${desc}“`);
  if (desc && descs.has(desc)) add('SEO', 'fail', route, 'Unikátní description', `stejná jako ${descs.get(desc)}`); else descs.set(desc, route);

  // Canonical a sociální sítě
  const canonTag = (html.match(/<link[^>]*rel="canonical"[^>]*>/gi) || []);
  const canonical = canonTag[0] ? attr(canonTag[0], 'href') : null;
  const expected = route === '/' ? SITE : SITE + route;
  if (canonTag.length !== 1) add('SEO', 'fail', route, 'Právě jeden canonical', `${canonTag.length}×`);
  else if (canonical.replace(/\/$/, '') !== expected) add('SEO', 'fail', route, 'Canonical odkazuje na sebe', canonical);
  const ogUrl = metaContent(html, 'property', 'og:url');
  if (ogUrl && canonical && ogUrl.replace(/\/$/, '') !== canonical.replace(/\/$/, '')) add('SEO', 'warn', route, 'og:url = canonical', ogUrl);
  for (const og of ['og:title', 'og:description', 'og:image']) {
    if (!metaContent(html, 'property', og)) add('SEO', 'warn', route, `Meta ${og}`);
  }
  const ogImage = metaContent(html, 'property', 'og:image');
  if (ogImage && !/^https:\/\//.test(ogImage)) add('SEO', 'fail', route, 'og:image je absolutní URL', ogImage.slice(0, 60));
  const robots = metaContent(html, 'name', 'robots') || '';
  if (/noindex/i.test(robots)) add('SEO', 'fail', route, 'Stránka není noindex', robots);
  if (!/<html[^>]*lang="cs"/i.test(html)) add('SEO', 'fail', route, 'html lang="cs"');

  // Nadpisy
  const body = mainHtml(html);
  const h1s = (html.match(/<h1[\s>][\s\S]*?<\/h1>/gi) || []).filter((h) => !/<noscript/i.test(h));
  const rootH1 = (html.split('id="root"')[1] || '').match(/<h1[\s>]/gi) || [];
  if (rootH1.length !== 1) add('SEO', 'fail', route, 'Právě jeden H1', `${rootH1.length}×`);
  page.h1 = h1s[0] ? stripTags(h1s[0]) : '';
  const levels = (body.match(/<h[1-6][\s>]/gi) || []).map((h) => Number(h[2]));
  for (let i = 1; i < levels.length; i += 1) {
    if (levels[i] > levels[i - 1] + 1) {
      add('SEO', 'warn', route, 'Hierarchie nadpisů bez přeskoku', `H${levels[i - 1]} → H${levels[i]}`);
      break;
    }
  }

  // Obsah
  const text = stripTags(body);
  page.words = text.split(/\s+/).filter(Boolean).length;
  // Detail realizace je fotopříběh jedné zakázky – text je jen popis z
  // administrace. Doplňovat ho šablonovou vatou by byl duplicitní obsah.
  const isRealizace = route.startsWith('/nase-prace/');
  if (!isUtility && !isRealizace && page.words < 300) add('SEO', 'warn', route, 'Dost textu (≥ 300 slov v <main>)', `${page.words} slov`);

  // Obrázky
  const imgs = body.match(/<img[^>]*>/gi) || [];
  const noAlt = imgs.filter((t) => attr(t, 'alt') === null && !/aria-hidden="true"/.test(t));
  const noSize = imgs.filter((t) => !attr(t, 'width') || !attr(t, 'height'));
  if (noAlt.length) add('SEO', 'fail', route, 'Obrázky mají alt', `${noAlt.length} bez alt`);
  if (noSize.length) add('SEO', 'warn', route, 'Obrázky mají width/height (CLS)', `${noSize.length} z ${imgs.length}`);

  // Interní odkazy
  const hrefs = [...html.matchAll(/<a\b[^>]*href="([^"#?]*)[^"]*"/gi)].map((m) => m[1]).filter((h) => h.startsWith('/') && !h.startsWith('//'));
  page.links = new Set(hrefs.map((h) => (h.length > 1 ? h.replace(/\/$/, '') : h)));
  for (const h of page.links) {
    const ok = routeSet.has(h) || /^\/(blog|nase-prace|poukaz)\//.test(h) || h === '/admin'
      || fs.existsSync(path.join(BUILD, h));
    if (!ok) add('SEO', 'fail', route, 'Interní odkazy vedou na existující stránku', h);
  }

  // Strukturovaná data
  const ldBlocks = [...html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  const nodes = [];
  for (const raw of ldBlocks) {
    try { flattenLd(JSON.parse(raw), nodes); } catch (e) { add('SEO', 'fail', route, 'JSON-LD je platný JSON', e.message); }
  }
  page.ld = nodes;
  const topTypes = ldBlocks.map((raw) => { try { return types(JSON.parse(raw)); } catch { return []; } }).flat();
  page.topTypes = topTypes;
  const lb = topTypes.filter((t) => t === 'LocalBusiness').length;
  if (lb > 1) add('SEO', 'fail', route, 'Nejvýš jeden LocalBusiness', `${lb}×`);
  if (/AggregateRating|"Review"/.test(ldBlocks.join(''))) add('SEO', 'fail', route, 'Bez Review/AggregateRating z cizího zdroje');
  const faq = nodes.filter((n) => types(n).includes('FAQPage'));
  page.faqCount = faq.reduce((a, f) => a + [].concat(f.mainEntity || []).length, 0);
  const visibleFaqOk = faq.every((f) => [].concat(f.mainEntity || []).every((q) => text.includes(String(q.name).slice(0, 30))));
  if (faq.length && !visibleFaqOk) add('SEO', 'warn', route, 'FAQ ze strukturovaných dat je i viditelně na stránce');
  if (route !== '/' && !topTypes.includes('BreadcrumbList') && !isUtility) add('SEO', 'warn', route, 'Drobečková navigace (BreadcrumbList)');

  // NAP na každé stránce
  if (!PHONE_RE.test(stripTags(html))) add('GEO', 'warn', route, 'Telefon firmy je na stránce');
  const otherPhones = (stripTags(html).match(/(?:\+420\s?)?\b[67]\d{2}\s?\d{3}\s?\d{3}\b/g) || [])
    .filter((p) => !PHONE_RE.test(p));
  if (otherPhones.length) add('GEO', 'warn', route, 'Jen jedno telefonní číslo firmy', [...new Set(otherPhones)].join(', '));
  page.questionHeadings = (body.match(/<h[2-3][^>]*>[^<]*\?<\/h[2-3]>/gi) || []).length;
}

// ─── Duplicitní obsah (šablonové stránky měst a služeb) ─────────────────────
// Stránky, které se z velké části shodují, bere Google jako „doorway pages“.
const shingles = (html) => {
  const words = stripTags(mainHtml(html)).toLowerCase().split(/\s+/);
  const set = new Set();
  for (let i = 0; i < words.length - 4; i += 1) set.add(words.slice(i, i + 5).join(' '));
  return set;
};
const comparable = Object.values(pages).filter((p) => /^\/(sekani-travy-|travni-koberec|strihani-tuji|kaceni-stromu|cisteni-zahrady|pravidelne-sekani|zahradnik-|hrabani-listi|uklid-snehu|rez-ovocnych|udrzba-zelene)/.test(p.route)
  || ['/likvidace-pozemku', '/sekani-prerostle-travy', '/strihani-keru-kaceni-stromu', '/vertikutace-travniku',
    '/realizace-zahrad', '/pokladani-travniku', '/udrzba-zahrady', '/odvoz-bioodpadu'].includes(p.route));
comparable.forEach((p) => { p.shingles = shingles(p.html); });
for (let i = 0; i < comparable.length; i += 1) {
  for (let j = i + 1; j < comparable.length; j += 1) {
    const a = comparable[i].shingles;
    const b = comparable[j].shingles;
    let same = 0;
    a.forEach((x) => { if (b.has(x)) same += 1; });
    const pct = Math.round((100 * same) / Math.max(1, Math.min(a.size, b.size)));
    if (pct >= 60) add('SEO', 'warn', comparable[i].route, 'Obsah se neshoduje s jinou stránkou (< 60 %)', `${pct} % shodné s ${comparable[j].route}`);
  }
}

// ─── Sitemap a robots ──────────────────────────────────────────────────────
const sitemap = fs.existsSync(path.join(BUILD, 'sitemap.xml')) ? fs.readFileSync(path.join(BUILD, 'sitemap.xml'), 'utf8') : '';
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].replace(SITE, '') || '/');
if (!sitemap) add('SEO', 'fail', 'sitemap.xml', 'Sitemap existuje');
for (const r of routes) if (!locs.includes(r) && r !== '/rezervace') add('SEO', 'warn', 'sitemap.xml', 'Stránka je v sitemapě', r);
for (const l of locs) if (!routeSet.has(l.replace(/\/$/, '') || '/')) add('SEO', 'fail', 'sitemap.xml', 'Sitemap obsahuje jen existující stránky', l);
const noLastmod = (sitemap.match(/<url>(?:(?!<\/url>)[\s\S])*<\/url>/g) || []).filter((u) => !/<lastmod>/.test(u)).length;
if (noLastmod) add('GEO', 'warn', 'sitemap.xml', 'Všechny URL mají lastmod (čerstvost pro AI)', `${noLastmod} bez data`);

const robotsTxt = fs.existsSync(path.join(BUILD, 'robots.txt')) ? fs.readFileSync(path.join(BUILD, 'robots.txt'), 'utf8') : '';
if (!/Sitemap:\s*https:\/\/seknuto\.cz\/sitemap\.xml/i.test(robotsTxt)) add('SEO', 'fail', 'robots.txt', 'Odkaz na sitemap');
if (/^\s*Disallow:\s*\/\s*$/m.test(robotsTxt)) add('SEO', 'fail', 'robots.txt', 'Neblokuje celý web');
for (const bot of AI_BOTS) {
  const block = robotsTxt.split(/\n(?=User-agent:)/).find((b) => new RegExp(`User-agent:\\s*${bot}\\b`, 'i').test(b));
  if (block && /Disallow:\s*\/\s*$/m.test(block)) add('GEO', 'fail', 'robots.txt', `AI crawler ${bot} povolen`, 'zakázán');
}

// ─── GEO: llms.txt ─────────────────────────────────────────────────────────
const llms = fs.existsSync(path.join(BUILD, 'llms.txt')) ? fs.readFileSync(path.join(BUILD, 'llms.txt'), 'utf8') : '';
if (!llms) add('GEO', 'fail', 'llms.txt', 'llms.txt existuje');
else {
  const links = [...llms.matchAll(/\((https:\/\/seknuto\.cz[^)]*)\)/g)].map((m) => m[1].replace(SITE, '') || '/');
  for (const l of links) if (!routeSet.has(l)) add('GEO', 'fail', 'llms.txt', 'Odkazy v llms.txt vedou na existující stránky', l);
  const linked = new Set(links);
  // Články a jednotlivé realizace nemusí být všechny – llms.txt má výběr
  const important = routes.filter((r) => !/^\/blog\/|^\/nase-prace\/|gdpr|obchodni/.test(r));
  const missing = important.filter((r) => !linked.has(r));
  if (missing.length) add('GEO', 'warn', 'llms.txt', 'llms.txt odkazuje na všechny důležité stránky', missing.join(', '));
  if (!PHONE_RE.test(llms) || !/info@seknuto\.cz/.test(llms)) add('GEO', 'fail', 'llms.txt', 'Kontakt v llms.txt');
}

// ─── GEO: entita firmy ─────────────────────────────────────────────────────
const home = pages['/'];
const business = home && home.ld.find((n) => types(n).includes('LocalBusiness'));
if (!business) add('GEO', 'fail', '/', 'LocalBusiness na homepage');
else {
  const need = {
    name: business.name, telephone: business.telephone, url: business.url, image: business.image,
    'address.streetAddress': business.address && business.address.streetAddress,
    'address.addressLocality': business.address && business.address.addressLocality,
    'address.postalCode': business.address && business.address.postalCode,
    'geo (souřadnice)': business.geo && business.geo.latitude, openingHoursSpecification: business.openingHoursSpecification,
    areaServed: business.areaServed, priceRange: business.priceRange, sameAs: business.sameAs, email: business.email,
  };
  for (const [k, v] of Object.entries(need)) if (!v || (Array.isArray(v) && !v.length)) add('GEO', 'fail', '/', `LocalBusiness: ${k}`);
  if (business.priceRange && /^Kč$/.test(business.priceRange.trim())) add('GEO', 'warn', '/', 'LocalBusiness.priceRange říká něco užitečného', `„${business.priceRange}“`);
  if (!business.hasOfferCatalog) add('GEO', 'warn', '/', 'LocalBusiness: nabídka služeb (hasOfferCatalog)');
}
const org = home && home.ld.find((n) => types(n).includes('Organization'));
if (!org) add('GEO', 'warn', '/', 'Organization (entita firmy pro AI)');
if (org && business && org.telephone !== business.telephone) add('GEO', 'fail', '/', 'Stejný telefon v Organization i LocalBusiness');

// Pracovní doba: JSON-LD vs. llms.txt
if (business && llms) {
  const spec = [].concat(business.openingHoursSpecification || []);
  const weekday = spec.find((s) => [].concat(s.dayOfWeek).includes('Monday'));
  if (weekday) {
    const opens = weekday.opens.replace(/^0/, '');
    if (!llms.includes(`${opens}–${weekday.closes}`)) add('GEO', 'warn', 'llms.txt', 'Pracovní doba v llms.txt odpovídá JSON-LD', `JSON-LD ${weekday.opens}–${weekday.closes}`);
  }
}

// FAQ a „odpověďové“ nadpisy – AI odpovědi rády citují hotové otázky a odpovědi
const contentPages = Object.values(pages).filter((p) => !['/rezervace', '/gdpr', '/obchodni-podminky', '/kontakt', '/blog', '/nase-prace', '/o-nas'].includes(p.route) && !p.route.startsWith('/blog/') && !p.route.startsWith('/nase-prace/'));
const noFaq = contentPages.filter((p) => !p.faqCount);
if (noFaq.length) add('GEO', 'warn', '(více)', 'Obsahové stránky mají FAQ', noFaq.map((p) => p.route).join(', '));

// ─── Výstup ─────────────────────────────────────────────────────────────────
const summary = {};
for (const r of results) summary[`${r.area}:${r.level}`] = (summary[`${r.area}:${r.level}`] || 0) + 1;
const totalChecks = routes.length * 22 + 25;
// Chyba = −5 bodů, varování = −1 bod
const score = (area) => {
  const fail = summary[`${area}:fail`] || 0;
  const warn = summary[`${area}:warn`] || 0;
  return Math.max(0, 100 - fail * 5 - warn);
};
const out = {
  routes: routes.length,
  score: { SEO: score('SEO'), GEO: score('GEO') },
  summary,
  pages: Object.values(pages).map((p) => ({ route: p.route, title: p.title, titleLen: p.title.length, descLen: p.desc.length,
    h1: p.h1, words: p.words, schema: p.topTypes, faq: p.faqCount, questionHeadings: p.questionHeadings })),
  results,
  totalChecks,
};

if (require.main === module) {
  const jsonArg = process.argv.indexOf('--json');
  if (jsonArg > 0) fs.writeFileSync(process.argv[jsonArg + 1], JSON.stringify(out, null, 2));
  console.log(`\nSEO + GEO audit · ${routes.length} stránek`);
  console.log(`Skóre  SEO ${out.score.SEO}/100 · GEO ${out.score.GEO}/100`);
  for (const area of ['SEO', 'GEO']) {
    for (const level of ['fail', 'warn']) {
      const rows = results.filter((r) => r.area === area && r.level === level);
      if (!rows.length) continue;
      console.log(`\n${area} – ${level === 'fail' ? 'CHYBY' : 'varování'} (${rows.length})`);
      rows.forEach((r) => console.log(`  ${r.page.padEnd(32)} ${r.check}${r.detail ? ` — ${r.detail}` : ''}`));
    }
  }
  const fails = results.filter((r) => r.level === 'fail').length;
  process.exitCode = process.argv.includes('--strict') && fails ? 1 : 0;
}

module.exports = out;
