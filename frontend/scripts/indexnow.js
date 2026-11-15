/**
 * IndexNow – oznámí vyhledávačům (Seznam, Bing, Yandex…) všechny URL ze sitemapy,
 * aby je zaindexovaly hned a nečekaly na další průchod robota.
 *
 * Spouštět ručně AŽ PO nasazení do produkce (klíčový soubor musí být online):
 *   node scripts/indexnow.js
 * Klíč je veřejný (soubor public/<klíč>.txt) – nejde o tajemství.
 */
const fs = require('fs');
const path = require('path');
const https = require('https');

const HOST = 'seknuto.cz';
const KEY = '222c8160490f63beb3c14f62c01a4539';
const SITEMAP = path.join(__dirname, '..', 'public', 'sitemap.xml');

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
  const xml = fs.readFileSync(SITEMAP, 'utf8');
  const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const body = { host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList };
  for (const endpoint of ['https://api.indexnow.org/indexnow', 'https://search.seznam.cz/indexnow']) {
    const status = await post(endpoint, body);
    // 200/202 = přijato; 403 = klíč na webu zatím není; 422 = URL nepatří k hostu
    console.log(`[indexnow] ${endpoint}: ${status} (${urlList.length} URL)`);
  }
}

if (require.main === module) main();
module.exports = { KEY };
