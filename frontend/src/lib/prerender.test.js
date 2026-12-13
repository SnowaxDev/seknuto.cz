// Pojistky prerenderu (scripts/routes.js, scripts/verify-prerender.js)
const fs = require('fs');
const os = require('os');
const path = require('path');
const { blogRoutes, STATIC_ROUTES } = require('../../scripts/routes');

const tmpBuild = (posts, withFiles) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'build-'));
  fs.mkdirSync(path.join(dir, 'data', 'blog'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'data', 'blog.json'), JSON.stringify(posts));
  withFiles.forEach((slug) => fs.writeFileSync(path.join(dir, 'data', 'blog', `${slug}.json`), '{}'));
  return dir;
};

describe('routy pro prerender', () => {
  test('článek blogu se prerenderuje jen se staženým textem', () => {
    const dir = tmpBuild([{ slug: 'jak-sekat' }, { slug: 'bez-textu' }], ['jak-sekat']);
    expect(blogRoutes(dir)).toEqual(['/blog/jak-sekat']);
  });

  test('slug s podivnými znaky neunikne z build/', () => {
    const dir = tmpBuild([{ slug: '../../etc/passwd' }], []);
    expect(blogRoutes(dir)).toEqual([]);
  });

  test('bez blog.json žádné články, statické stránky zůstávají', () => {
    expect(blogRoutes(fs.mkdtempSync(path.join(os.tmpdir(), 'empty-')))).toEqual([]);
    expect(STATIC_ROUTES).toEqual(expect.arrayContaining(['/', '/gdpr', '/obchodni-podminky', '/blog']));
  });
});

describe('tematické stránky (audit bod 17)', () => {
  const { TOPIC_PAGES, topicText } = require('../data/topicPages');

  test.each(Object.keys(TOPIC_PAGES))('%s má aspoň 400 slov vlastního textu, FAQ a je v prerenderu', (slug) => {
    const page = TOPIC_PAGES[slug];
    expect(topicText(page).split(/\s+/).filter(Boolean).length).toBeGreaterThanOrEqual(400);
    expect(page.faq.length).toBeGreaterThanOrEqual(4);
    expect(page.metaTitle).not.toEqual(page.h1);
    expect(STATIC_ROUTES).toContain(`/${slug}`);
  });

  test('stránky nesdílejí odstavce', () => {
    const [a, b] = Object.values(TOPIC_PAGES).map((p) => new Set(topicText(p).split(/(?<=\.)\s+/)));
    const shared = [...a].filter((sentence) => sentence.length > 40 && b.has(sentence));
    expect(shared).toEqual([]);
  });
});

describe('obrázek pro sdílení', () => {
  const { absoluteImage } = require('../components/SEOHead');
  test('relativní cesta → absolutní URL, base64 → výchozí obrázek', () => {
    expect(absoluteImage('/blog-img/a.jpg')).toBe('https://seknuto.cz/blog-img/a.jpg');
    expect(absoluteImage('data:image/jpeg;base64,xxx')).toBe('https://seknuto.cz/og-image.jpg');
    expect(absoluteImage('https://cdn.example/x.jpg')).toBe('https://cdn.example/x.jpg');
  });
});

describe('detaily realizací (audit B K1)', () => {
  const { galleryRoutes, allRoutes } = require('../../scripts/routes');
  const galleryBuild = (projects) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'build-'));
    fs.mkdirSync(path.join(dir, 'data'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'data', 'gallery.json'), JSON.stringify(projects));
    return dir;
  };

  test('každá publikovaná realizace má vlastní routu – slug, jinak UUID jako v odkazech', () => {
    const dir = galleryBuild([
      { id: 'd2e38eec-60fe-4e68-945f-0fab4f315bac', slug: 'rizikove-zkraceni-smrku', title: 'Smrk' },
      { id: 'fb25a820-1814-4c18-aad6-f34f81d60b12', title: 'Živý plot' },
      { id: 'x', slug: 'koncept', title: 'Koncept', published: false },
      { id: 'sample-1', title: 'Ukázka' },
      { id: '../../etc/passwd', title: 'Útok' },
    ]);
    expect(galleryRoutes(dir)).toEqual([
      '/nase-prace/rizikove-zkraceni-smrku',
      '/nase-prace/fb25a820-1814-4c18-aad6-f34f81d60b12',
      '/nase-prace/etcpasswd',
    ]);
    expect(allRoutes(dir)).toEqual(expect.arrayContaining(['/nase-prace', '/nase-prace/rizikove-zkraceni-smrku']));
  });

  test('bez snapshotu galerie žádné detaily', () => {
    expect(galleryRoutes(fs.mkdtempSync(path.join(os.tmpdir(), 'empty-')))).toEqual([]);
  });
});

describe('vercel.json: neznámé adresy vracejí 404 (audit B K2)', () => {
  const config = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'vercel.json'), 'utf8'));
  const afterFs = config.routes.slice(config.routes.findIndex((r) => r.handle === 'filesystem') + 1);

  test('/blog/* a /nase-prace/* se nepřepisují na index.html (žádné soft-404)', () => {
    afterFs.filter((r) => r.dest === '/index.html').forEach((r) => {
      expect(r.src).not.toMatch(/blog|nase-prace/);
      // Co se přepisuje na SPA, musí mít noindex (admin, poukaz)
      expect(r.headers && r.headers['X-Robots-Tag']).toMatch(/noindex/);
    });
  });

  test('poslední pravidlo vrací 404.html se stavem 404', () => {
    expect(afterFs[afterFs.length - 1]).toEqual({ src: '^/.*$', status: 404, dest: '/404.html' });
  });
});

describe('kontrola po buildu', () => {
  test('canonical homepage s lomítkem, podstránky bez', () => {
    const { canonicalFor } = require('../../scripts/verify-prerender');
    expect(canonicalFor('/')).toBe('https://seknuto.cz/');
    expect(canonicalFor('/nase-prace/x')).toBe('https://seknuto.cz/nase-prace/x');
  });
});

describe('llms.txt (audit B S4)', () => {
  const llms = fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'llms.txt'), 'utf8');

  test.each([
    'čištění zarostlých pozemků', 'likvidace náletových dřevin', 'štěpkování',
    'kácení stromů včetně rizikového kácení',
  ])('obsahuje doslova „%s“', (phrase) => {
    expect(llms.toLowerCase()).toContain(phrase);
  });

  test('odkazuje na všechny stránky služeb a měst a na žádnou neexistující', () => {
    const links = [...llms.matchAll(/https:\/\/seknuto\.cz(\/[^)\s]*)/g)].map((m) => m[1]);
    STATIC_ROUTES.filter((r) => !['/gdpr', '/obchodni-podminky'].includes(r))
      .forEach((r) => expect(links).toContain(r));
    links.forEach((l) => expect(STATIC_ROUTES).toContain(l));
  });

  test('bez HR kontaktu', () => {
    expect(llms).not.toMatch(/HR manager|krystof/i);
  });
});
