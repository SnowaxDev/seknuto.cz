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

const { safeSlug } = require('./routes');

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
    transform: (data) => (Array.isArray(data) ? data : [])
      .filter((p) => p && p.published !== false)
      .map(stripInlineImages),
  },
  {
    file: 'blog.json',
    url: '/api/blog/posts',
    // Výpis nepotřebuje celé texty článků; detail si je načte z API sám
    transform: (data) => (Array.isArray(data) ? data : [])
      .filter((p) => p && p.published !== false)
      .map(({ content, body, html, ...rest }) => externalizeCover(rest)),
  },
];

// Starší backend vracel v seznamu i pole before_image/after_image s base64
// kopií první fotky (21 realizací ≈ 15 MB JSONu i HTML /nase-prace). Do
// snapshotu base64 nikdy nepustíme; chybějící fotku nahradí URL obrázku z API.
const isInline = (v) => typeof v === 'string' && v.startsWith('data:');

// Backend za proxy Renderu skládal URL fotek s http:// → prohlížeč je na
// https webu blokoval jako mixed content. Jiný host než lokální vždy https.
const toHttps = (v) => (typeof v === 'string' && /^http:\/\/(?!localhost[:/]|127\.0\.0\.1[:/])/i.test(v)
  ? `https://${v.slice(7)}` : v);

function stripInlineImages(p) {
  const out = { ...p };
  ['before', 'after'].forEach((kind) => {
    const arr = (out[`${kind}_images`] || []).filter((v) => !isInline(v)).map(toHttps);
    const legacy = out[`${kind}_image`];
    if (!arr.length && legacy && out.id) {
      arr.push(isInline(legacy)
        ? `${BACKEND}/api/gallery/projects/${out.id}/image/${kind}/0?w=1000`
        : toHttps(legacy));
    }
    out[`${kind}_images`] = arr;
    delete out[`${kind}_image`];
  });
  ['extra_images', 'videos'].forEach((k) => {
    if (Array.isArray(out[k])) out[k] = out[k].filter((v) => !isInline(v)).map(toHttps);
  });
  return out;
}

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

// ─── Fotky před/po na homepage (audit bod 6) ────────────────────────────────
// Homepage neměla jedinou fotku realizace. Vybereme 2–3 nejpřesvědčivější
// zakázky a jejich fotky stáhneme do public/ jako WebP ve třech šířkách – na
// homepage se tak nečeká na probouzející se backend (LCP) a srcset dá mobilu
// menší soubor.
const SHOWCASE_DIR = path.join(__dirname, '..', 'public', 'realizace');
// Do src/, ne do public/: homepage ho naimportuje při buildu, takže sekce je
// v HTML hned od prvního vykreslení – bez načítání, prázdného místa a CLS.
const SHOWCASE_FILE = path.join(__dirname, '..', 'src', 'data', 'showcase.json');
const SHOWCASE_WIDTHS = [480, 768, 1200];
const SHOWCASE_MAX = 3;
// Pořadí podle zadání: túje / živý plot, zarostlý pozemek, přerostlá tráva
const SHOWCASE_PREFERENCES = [
  /t[uú]j|živ[ýé]\s*plot|keř/i,
  /likvidac|zarostl|pozem/i,
  // jen přerostlá / hrubé sekání – běžné sekání se případně doplní na konci
  /přerostl|hrub[éý]\s*sek/i,
];

const hasPair = (p) => Array.isArray(p.before_images) && p.before_images[0]
  && Array.isArray(p.after_images) && p.after_images[0];

function pickShowcase(projects) {
  const pool = projects.filter(hasPair);
  const picked = [];
  SHOWCASE_PREFERENCES.forEach((re) => {
    const hit = pool.find((p) => !picked.includes(p) && re.test(`${p.title} ${p.category} ${p.tag || ''}`));
    if (hit) picked.push(hit);
  });
  pool.forEach((p) => { if (picked.length < SHOWCASE_MAX && !picked.includes(p)) picked.push(p); });
  return picked.slice(0, SHOWCASE_MAX);
}

// Seznam galerie posílá URL s ?w=1000 – přepíšeme na požadovanou šířku
function withWidth(url, w) {
  const u = new URL(url);
  u.searchParams.set('w', String(w));
  return u.toString();
}

async function downloadTo(url, dest) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  } finally {
    clearTimeout(timer);
  }
}

// Stáhne fotky před/po jedné zakázky ve třech šířkách. Vrací položku pro
// showcase.json / topicPhotos.json, nebo null, když se stažení nepovede.
const downloaded = new Map();
async function downloadProject(p) {
  const key = String(p.slug || p.id).replace(/[^a-z0-9-]/gi, '-').toLowerCase();
  if (downloaded.has(key)) return downloaded.get(key);
  fs.mkdirSync(SHOWCASE_DIR, { recursive: true });
  const src = {};
  try {
    for (const kind of ['before', 'after']) {
      src[kind] = {};
      for (const w of SHOWCASE_WIDTHS) {
        const file = `${key}-${kind}-${w}.webp`;
        await downloadTo(withWidth(p[`${kind}_images`][0], w), path.join(SHOWCASE_DIR, file));
        src[kind][w] = `/realizace/${file}`;
      }
    }
  } catch (e) {
    console.warn(`[fetch-content] fotky „${p.title}" se nepodařilo stáhnout (${e.message}) – přeskakuji.`);
    downloaded.set(key, null);
    return null;
  }
  const item = {
    slug: p.slug || p.id,
    title: p.title,
    category: p.category || '',
    location: p.location || '',
    // Popisný alt: služba + obec (audit bod 6)
    alt: [p.title, p.location].filter(Boolean).join(' – '),
    before: src.before,
    after: src.after,
  };
  downloaded.set(key, item);
  return item;
}

async function buildShowcase(projects) {
  const picked = pickShowcase(projects);
  if (!picked.length) {
    console.warn('[fetch-content] VAROVÁNÍ: žádná realizace nemá fotku před i po – sekce na homepage se nezobrazí.');
    return;
  }
  const items = [];
  for (const p of picked) {
    const item = await downloadProject(p);
    if (item) items.push(item);
  }
  if (items.length) {
    fs.writeFileSync(SHOWCASE_FILE, `${JSON.stringify(items)}\n`);
    console.log(`[fetch-content] ✓ showcase.json: ${items.length} realizace s fotkami (${SHOWCASE_WIDTHS.join('/')} px)`);
  }
}

// ─── Fotky pro tematické stránky (audit bod 17) ─────────────────────────────
// /strihani-tuji-cena a /travni-koberec-hradec-kralove ukážou skutečnou
// zakázku z galerie, pokud k tématu nějaká je. Jinak sekce s fotkou chybí.
const TOPIC_PHOTOS_FILE = path.join(__dirname, '..', 'src', 'data', 'topicPhotos.json');
const TOPIC_PATTERNS = {
  tuje: /t[uú]j|živ[ýé]\s*plot/i,
  'travni-koberec': /travn[íi]\s*koberec|pokl[aá]d(?:k|án)/i,
  kaceni: /k[aá]cen|strom/i,
  cisteni: /[čc]i[sš]t[eě]n|[úu]klid|list[íi]|zarostl/i,
  sekani: /sek[aá]n|tr[aá]v/i,
  'pravidelna-udrzba': /sek[aá]n|[úu]držb/i,
  zahradnik: /zahrad|sek[aá]n|pozem/i,
  stromy: /strom|[řr]ez/i,
};

// Témata, kde rozhoduje nejdřív NÁZEV zakázky. Kategorie „Stříhání keřů
// a stromů" obsahuje „strom", takže /kaceni-stromu ukazovala tújový plot.
const TOPIC_TITLE_FIRST = {
  kaceni: /k[aá]cen/i,
};

function pickTopicProject(pool, topic) {
  const titleRe = TOPIC_TITLE_FIRST[topic];
  const byTitle = titleRe && pool.find((p) => titleRe.test(p.title || ''));
  if (byTitle) return byTitle;
  const re = TOPIC_PATTERNS[topic];
  return pool.find((p) => re.test(`${p.title} ${p.category} ${p.tag || ''}`));
}

function pickTopicPhotos(projects) {
  const pool = projects.filter(hasPair);
  const out = {};
  Object.keys(TOPIC_PATTERNS).forEach((topic) => {
    const hit = pickTopicProject(pool, topic);
    if (hit) out[topic] = hit;
  });
  return out;
}

async function buildTopicPhotos(projects) {
  const out = {};
  for (const [topic, p] of Object.entries(pickTopicPhotos(projects))) {
    const item = await downloadProject(p);
    if (item) out[topic] = item;
  }
  fs.writeFileSync(TOPIC_PHOTOS_FILE, `${JSON.stringify(out)}\n`);
  console.log(`[fetch-content] ✓ topicPhotos.json: ${Object.keys(out).join(', ') || 'žádné téma nemá fotky'}`);
}

// ─── Plné texty článků (audit bod 13) ───────────────────────────────────────
// Detail článku se načítal jen z API, takže ho prerender neuměl vygenerovat a
// robot bez JS dostal index.html s titulkem homepage. Uložíme každý článek
// zvlášť; prerender z nich udělá samostatné stránky s vlastním title a H1.
const BLOG_DIR = path.join(OUT_DIR, 'blog');

// Starší obálky článků jsou v databázi uložené jako base64 (~300 kB). V HTML
// z prerenderu se opakovaly 4× (img, og:image, twitter:image, JSON-LD) a článek
// měl 1,25 MB. Uložíme je jako soubory a v datech necháme jen cestu.
const BLOG_IMG_DIR = path.join(__dirname, '..', 'public', 'blog-img');
const DATA_URI = /^data:image\/(jpeg|jpg|png|webp);base64,([\s\S]+)$/i;

function externalizeCover(post) {
  const m = post && typeof post.cover_image === 'string' && post.cover_image.match(DATA_URI);
  const slug = post && safeSlug(post.slug);
  if (!m || !slug) return post;
  const ext = m[1].toLowerCase() === 'jpg' ? 'jpeg' : m[1].toLowerCase();
  const file = `${slug}.${ext === 'jpeg' ? 'jpg' : ext}`;
  fs.mkdirSync(BLOG_IMG_DIR, { recursive: true });
  fs.writeFileSync(path.join(BLOG_IMG_DIR, file), Buffer.from(m[2], 'base64'));
  return { ...post, cover_image: `/blog-img/${file}` };
}

async function fetchBlogPosts(list) {
  fs.mkdirSync(BLOG_DIR, { recursive: true });
  let ok = 0;
  for (const item of list) {
    const slug = safeSlug(item.slug);
    if (!slug) continue;
    try {
      const post = externalizeCover(await fetchJson(`${BACKEND}/api/blog/posts/${encodeURIComponent(item.slug)}`));
      fs.writeFileSync(path.join(BLOG_DIR, `${slug}.json`), `${JSON.stringify(post)}\n`);
      ok += 1;
    } catch (e) {
      console.warn(`[fetch-content] článek „${item.slug}" se nepodařilo stáhnout (${e.message}).`);
    }
  }
  console.log(`[fetch-content] ✓ články: ${ok}/${list.length}`);
}

// ─── Detaily realizací (audit B K1) ─────────────────────────────────────────
// /nase-prace/{slug} je v sitemapě, ale bez prerenderu dostal robot HTML
// homepage. Uložíme detail každé realizace (všechny fotky, služby, rozsah);
// prerender z něj vykreslí samostatnou stránku s vlastním title, H1 a textem.
// Klíč souboru = slug, nebo id u realizací bez slugu – stejně jako v odkazech.
const GALLERY_DIR = path.join(OUT_DIR, 'gallery');

async function fetchGalleryDetails(list) {
  fs.rmSync(GALLERY_DIR, { recursive: true, force: true });
  fs.mkdirSync(GALLERY_DIR, { recursive: true });
  let ok = 0;
  for (const item of list) {
    const key = safeSlug(item && (item.slug || item.id));
    if (!key) continue;
    let detail = null;
    try {
      const data = await fetchJson(`${BACKEND}/api/gallery/projects/${encodeURIComponent(item.slug || item.id)}`);
      if (data && typeof data === 'object' && !Array.isArray(data) && data.title) detail = data;
    } catch (e) {
      console.warn(`[fetch-content] realizace „${key}" – detail nestažen (${e.message}), použiji data ze seznamu.`);
    }
    // Ze seznamu vezmeme fotky, když je detail nemá (starší backend), a počty
    const merged = stripInlineImages({ ...item, ...(detail || {}) });
    ['before_images', 'after_images'].forEach((k) => {
      if (!merged[k] || !merged[k].length) merged[k] = item[k] || [];
    });
    fs.writeFileSync(path.join(GALLERY_DIR, `${key}.json`), `${JSON.stringify(merged)}\n`);
    ok += 1;
  }
  console.log(`[fetch-content] ✓ detaily realizací: ${ok}/${list.length}`);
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
      if (src.file === 'gallery.json') {
        try {
          await fetchGalleryDetails(data);
        } catch (e) {
          console.warn(`[fetch-content] VAROVÁNÍ: detaily realizací se nepodařilo uložit (${e.message}).`);
        }
        try {
          await buildShowcase(data);
        } catch (e) {
          console.warn(`[fetch-content] VAROVÁNÍ: fotky pro homepage se nepodařilo připravit (${e.message}).`);
        }
        try {
          await buildTopicPhotos(data);
        } catch (e) {
          console.warn(`[fetch-content] VAROVÁNÍ: fotky pro tematické stránky se nepodařilo připravit (${e.message}).`);
        }
      }
      if (src.file === 'blog.json') await fetchBlogPosts(data);
    } catch (e) {
      const kept = fs.existsSync(out);
      if (!kept) fs.writeFileSync(out, '[]\n');
      console.warn(`[fetch-content] VAROVÁNÍ: ${src.file} se nepodařilo stáhnout (${e.message}) – ${kept ? 'ponechávám uložený snapshot' : 'zapisuji prázdný seznam'}.`);
    }
  }
}

if (require.main === module) {
  main().catch((e) => {
    // Ani nečekaná chyba nesmí shodit build – obsah je bonus, ne podmínka
    console.warn('[fetch-content] VAROVÁNÍ:', e.message);
  });
}

module.exports = { toHttps, pickShowcase, pickTopicPhotos, pickTopicProject, withWidth, externalizeCover, stripInlineImages };
