/**
 * Seznam veřejných rout pro prerender, kontrolu po buildu i sitemapu.
 *
 * Statické stránky jsou vyjmenované výslovně, aby kontrola odhalila i stránku,
 * která se vůbec nevygenerovala. Články blogu a realizace přibývají
 * v administraci, proto se berou ze snapshotů, které před buildem stáhne
 * scripts/fetch-content.js (build/data/blog.json + build/data/blog/{slug}.json,
 * build/data/gallery.json).
 */
const fs = require('fs');
const path = require('path');

// Pořadí = priorita prerenderu. Statické SEO stránky (služby, města) první,
// datově náročné /nase-prace a /blog až na konec – kdyby některá zdržovala,
// důležité stránky už jsou hotové.
const STATIC_ROUTES = [
  '/',
  '/sluzby',
  '/cenik',
  '/rezervace',
  '/o-nas',
  '/kontakt',
  '/gdpr',
  '/obchodni-podminky',
  // Služby (samostatné SEO landing stránky)
  '/likvidace-pozemku',
  '/sekani-prerostle-travy',
  '/strihani-keru-kaceni-stromu',
  '/vertikutace-travniku',
  '/realizace-zahrad',
  '/pokladani-travniku',
  '/udrzba-zahrady',
  '/odvoz-bioodpadu',
  // Tematické stránky (audit bod 17)
  '/travni-koberec-hradec-kralove',
  '/strihani-tuji-cena',
  '/kaceni-stromu',
  '/kaceni-stromu-hradec-kralove',
  '/cisteni-zahrady',
  '/sekani-travy-cena',
  '/pravidelne-sekani-travy',
  '/zahradnik-dvur-kralove',
  '/hrabani-listi',
  '/uklid-snehu',
  '/rez-ovocnych-stromu',
  '/udrzba-zelene-pro-firmy',
  // Města
  '/sekani-travy-hradec-kralove',
  '/sekani-travy-trutnov',
  '/sekani-travy-vrchlabi',
  '/sekani-travy-jaromer',
  '/sekani-travy-nachod',
  '/sekani-travy-hostinne',
  '/sekani-travy-horice',
  '/sekani-travy-jicin',
  '/sekani-travy-ceska-skalice',
  '/sekani-travy-nova-paka',
  '/sekani-travy-upice',
  '/sekani-travy-hronov',
  '/sekani-travy-smirice',
  // Datově náročné (fetch z backendu) – až na konec
  '/nase-prace',
  '/blog',
];

const safeSlug = (slug) => String(slug || '').replace(/[^a-z0-9-]/gi, '');

// Články, které mají v buildu uložený plný text – jen z těch umí prerender
// udělat stránku s obsahem. Článek bez snapshotu se dál vykreslí klientsky.
function blogRoutes(buildDir) {
  let list = [];
  try {
    list = JSON.parse(fs.readFileSync(path.join(buildDir, 'data', 'blog.json'), 'utf8'));
  } catch (e) {
    return [];
  }
  if (!Array.isArray(list)) return [];
  return list
    .map((p) => safeSlug(p && p.slug))
    .filter((slug) => slug && fs.existsSync(path.join(buildDir, 'data', 'blog', `${slug}.json`)))
    .map((slug) => `/blog/${slug}`);
}

// Publikované realizace ze snapshotu galerie (build/data/gallery.json, stáhne
// ho fetch-content.js z /api/gallery/projects). Adresa je slug, u starších
// realizací bez slugu id – stejně jako odkazy na /nase-prace.
function galleryProjects(buildDir) {
  let list = [];
  try {
    list = JSON.parse(fs.readFileSync(path.join(buildDir, 'data', 'gallery.json'), 'utf8'));
  } catch (e) {
    return [];
  }
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  return list
    .filter((p) => p && p.published !== false)
    .map((p) => ({ ...p, routeSlug: safeSlug(p.slug || p.id) }))
    .filter((p) => p.routeSlug && !seen.has(p.routeSlug) && seen.add(p.routeSlug));
}

function galleryRoutes(buildDir) {
  return galleryProjects(buildDir).map((p) => `/nase-prace/${p.routeSlug}`);
}

function allRoutes(buildDir) {
  return [...STATIC_ROUTES, ...blogRoutes(buildDir), ...galleryRoutes(buildDir)];
}

module.exports = { STATIC_ROUTES, blogRoutes, galleryProjects, galleryRoutes, allRoutes, safeSlug };
