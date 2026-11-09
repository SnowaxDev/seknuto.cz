/**
 * IndexNow – oznámí vyhledávačům (Seznam, Bing, Yandex…) všechny URL ze sitemapy,
 * aby je zaindexovaly hned a nečekaly na další průchod robota.
 *
 * Spouštět ručně AŽ PO nasazení do produkce (klíčový soubor musí být online):
 *   node scripts/indexnow.js                    – všechny URL ze sitemapy
 *   node scripts/indexnow.js --realizace /kaceni-stromu …
 *                                               – jen vybrané (nové/změněné) URL;
 *                                                 --realizace přidá všechny detaily
 *                                                 /nase-prace/… ze snapshotu galerie
 * Sitemapa se bere z build/ (obsahuje i blog a realizace), jinak z public/.
 * Klíč je veřejný (soubor public/<klíč>.txt) – nejde o tajemství.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const HOST = 'seknuto.cz';
const KEY = '222c8160490f63beb3c14f62c01a4539';
const BUILD_SITEMAP = path.join(__dirname, '..', 'build', 'sitemap.xml');
const SITEMAP = fs.existsSync(BUILD_SITEMAP) ? BUILD_SITEMAP : path.join(__dirname, '..', 'public', 'sitemap.xml');

// Argumenty → absolutní URL na seknuto.cz (cizí hosty IndexNow odmítne 422)
function urlsFromArgs(args) {
  const out = [];
  args.forEach((a) => {
    if (a === '--realizace') {
      const { galleryRoutes } = require('./routes');
      const dir = fs.existsSync(path.join(__dirname, '..', 'build', 'data', 'gallery.json'))
        ? path.join(__dirname, '..', 'build') : path.join(__dirname, '..', 'public');
      galleryRoutes(dir).forEach((r) => out.push(`https://${HOST}${r}`));
    } else if (a.startsWith('/')) out.push(`https://${HOST}${a}`);
    else if (a.startsWith(`https://${HOST}/`)) out.push(a);
  });
  return [...new Set(out)];
}

function post(endpoint, body) {
  return new Promise((resolve) => {
    const data = JSON.stringify(body);
    const req = https.request(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(data) },
    }, (res) => { res.resume(); resolve(res.statusCode); });
    req.on('error', (e) => resolve(e.message));
    req.end(data);
  });
}

async function main() {
  const args = process.argv.slice(2);
  const urlList = args.length
    ? urlsFromArgs(args)
    : [...fs.readFileSync(SITEMAP, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (!urlList.length) { console.log('[indexnow] žádné URL k odeslání'); return; }
  const body = { host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList };
  for (const endpoint of ['https://api.indexnow.org/indexnow', 'https://search.seznam.cz/indexnow']) {
    const status = await post(endpoint, body);
    // 200/202 = přijato; 403 = klíč na webu zatím není; 422 = URL nepatří k hostu
    console.log(`[indexnow] ${endpoint}: ${status} (${urlList.length} URL)`);
  }
}

if (require.main === module) main();
module.exports = { KEY, urlsFromArgs };
