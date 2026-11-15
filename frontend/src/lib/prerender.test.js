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
