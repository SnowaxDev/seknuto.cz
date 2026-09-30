/**
 * Při buildu stáhne obsah z backendu (galerie, blog) do statických JSON
 * souborů v public/data/. Důvody:
 *
 *  1) Rychlost: /nase-prace čekala 8–10 s na probuzení backendu (Render free
 *     tier usíná). Statický JSON z CDN je tu okamžitě, API ho pak jen obnoví.
 *  2) SEO: prerender záměrně blokuje /api/, takže galerie i výpis blogu byly
 *     v HTML prázdné – roboti neviděli ani jeden článek či realizaci.
 *
 * Build na backendu NESMÍ záviset. Když backend neodpoví, necháme poslední
 * uložený snapshot (commitnutý v repu) a jen zalogujeme varování.
 */
const fs = require('fs');
const path = require('path');

const BACKEND = (process.env.REACT_APP_BACKEND_URL || '').replace(/\/$/, '');
const OUT_DIR = path.join(__dirname, '..', 'public', 'data');
// Backend se může probouzet i desítky sekund
const TIMEOUT_MS = Number(process.env.CONTENT_FETCH_TIMEOUT_MS || 45000);
const ATTEMPTS = 2;

const SOURCES = [
  {
    file: 'gallery.json',
    url: '/api/gallery/projects',
    // Jen publikované realizace – koncepty do veřejného souboru nepatří
    transform: (data) => (Array.isArray(data) ? data : []).filter((p) => p && p.published !== false),
  },
  {
    file: 'blog.json',
    url: '/api/blog/posts',
    // Výpis nepotřebuje celé texty článků; detail si je načte z API sám
    transform: (data) => (Array.isArray(data) ? data : [])
      .filter((p) => p && p.published !== false)
      .map(({ content, body, html, ...rest }) => rest),
  },
];

async function fetchJson(url) {
  let lastErr;
  for (let i = 1; i <= ATTEMPTS; i += 1) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, { signal: ctrl.signal, headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (e) {
      lastErr = e;
      console.warn(`[fetch-content] pokus ${i}/${ATTEMPTS} selhal (${url}): ${e.message}`);
    } finally {
      clearTimeout(timer);
    }
  }
  throw lastErr;
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  if (!BACKEND) {
    console.warn('[fetch-content] REACT_APP_BACKEND_URL není nastavené – ponechávám uložené snapshoty.');
  }
  for (const src of SOURCES) {
    const out = path.join(OUT_DIR, src.file);
    if (!BACKEND) {
      if (!fs.existsSync(out)) fs.writeFileSync(out, '[]\n');
      continue;
    }
    try {
      const data = src.transform(await fetchJson(`${BACKEND}${src.url}`));
      fs.writeFileSync(out, `${JSON.stringify(data)}\n`);
      console.log(`[fetch-content] ✓ ${src.file}: ${data.length} položek`);
    } catch (e) {
      const kept = fs.existsSync(out);
      if (!kept) fs.writeFileSync(out, '[]\n');
      console.warn(`[fetch-content] VAROVÁNÍ: ${src.file} se nepodařilo stáhnout (${e.message}) – ${kept ? 'ponechávám uložený snapshot' : 'zapisuji prázdný seznam'}.`);
    }
  }
}

main().catch((e) => {
  // Ani nečekaná chyba nesmí shodit build – obsah je bonus, ne podmínka
  console.warn('[fetch-content] VAROVÁNÍ:', e.message);
});
