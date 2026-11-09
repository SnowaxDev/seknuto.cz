import {
  findProject, serviceOf, cityOf, seoTitle, seoDescription, photoAlt, pickRealizace, isTreeFelling,
} from './realizace';
import { SCHEMAS } from '../components/SEOHead';
import REALIZACE from '../data/realizace.json';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { galleryRoutes, STATIC_ROUTES } = require('../../scripts/routes');

const SMRK = {
  id: 'd2e3', slug: 'rizikove-zkraceni-smrku-se-zachovanim-stromu-hradec-kralove',
  title: 'Rizikové zkrácení smrku se zachováním stromu – Hradec Králové',
  category: 'Kácení stromů', location: 'Hradec Králové',
  description: 'Vzrostlý smrk v hustě zastavěné zahradě byl už příliš vysoký a hrozil budovám kolem.',
  updated_at: '2026-11-03T21:23:42+00:00',
};
const SAKURA = { id: 'f00-1', slug: null, title: 'Kácení sakury', category: 'Stříhání keřů a stromů', location: 'Kašov', description: '', updated_at: '2026-06-14' };
const TUJE = { id: 't1', slug: 'strih-vysokeho-tujoveho-plotu', title: 'Střih vysokého tújového plotu', category: 'Stříhání keřů a stromů', location: 'Lipnice', description: 'Zákazník potřeboval upravit vzrostlý tújový plot.' };
const TRUTNOV = { id: 'x', title: 'Hrubé sekání přerostlé zahrady', category: 'Sekání', location: 'Trutnov', description: 'Hrubé sekání.' };

describe('detail realizace – SEO', () => {
  test('najde realizaci podle slugu i podle id (starší bez slugu)', () => {
    expect(findProject([SMRK, SAKURA], SMRK.slug)).toBe(SMRK);
    expect(findProject([SMRK, SAKURA], 'f00-1')).toBe(SAKURA);
    expect(findProject([SMRK], 'neexistuje')).toBeNull();
  });

  test('služba podle názvu má přednost před kategorií', () => {
    expect(serviceOf(SAKURA).to).toBe('/kaceni-stromu');
    expect(serviceOf(TUJE).to).toBe('/strihani-tuji-cena');
    expect(serviceOf(TRUTNOV).to).toBe('/sekani-prerostle-travy');
  });

  test('odkaz na město: kácení v Hradci, stránka města, jinak Dvůr Králové a okolí', () => {
    expect(cityOf(SMRK).to).toBe('/kaceni-stromu-hradec-kralove');
    expect(cityOf(TRUTNOV).to).toBe('/sekani-travy-trutnov');
    expect(cityOf(SAKURA).to).toBe('/zahradnik-dvur-kralove');
    // Každý odkaz vede na existující prerenderovanou stránku
    [SMRK, SAKURA, TUJE, TRUTNOV].forEach((p) => {
      expect(STATIC_ROUTES).toContain(serviceOf(p).to);
      expect(STATIC_ROUTES).toContain(cityOf(p).to);
    });
  });

  test('title: realizace + místo (+ služba), max. 65 znaků, místo se neopakuje', () => {
    expect(seoTitle(SAKURA)).toBe('Kácení sakury – Kašov | Kácení stromů | SeknuTo.cz');
    expect(seoTitle(TRUTNOV)).toBe('Hrubé sekání přerostlé zahrady – Trutnov | SeknuTo.cz');
    // Dlouhý název se zkrátí, místo i značka zůstanou (SEOHead značku jinak připojí)
    expect(seoTitle(SMRK)).toBe('Rizikové zkrácení smrku… – Hradec Králové | SeknuTo.cz');
    [SMRK, SAKURA, TUJE, TRUTNOV].forEach((p) => {
      expect(seoTitle(p).length).toBeLessThanOrEqual(65);
      expect(seoTitle(p)).toContain('SeknuTo.cz');
    });
  });

  test('description začíná službou a místem, max. 160 znaků, i bez popisu', () => {
    expect(seoDescription(SMRK)).toMatch(/^Kácení stromů – Hradec Králové\. Vzrostlý smrk/);
    const d = seoDescription(SAKURA);
    expect(d).toMatch(/^Kácení stromů – Kašov\./);
    [SMRK, SAKURA, TUJE].forEach((p) => expect(seoDescription(p).length).toBeLessThanOrEqual(160));
  });

  test('alt fotky říká co, kde a jaký stav', () => {
    expect(photoAlt(SAKURA, 'before')).toBe('Kácení sakury – Kašov (před)');
    expect(photoAlt(SAKURA, 'after', 1)).toBe('Kácení sakury – Kašov (po 2)');
  });

  test('schema Service: areaServed = obec realizace, provider = SeknuTo', () => {
    const s = SCHEMAS.realizace({ title: SMRK.title, slug: SMRK.slug, serviceType: 'Kácení stromů', serviceUrl: '/kaceni-stromu', place: 'Hradec Králové', images: ['https://x/1.jpg', 'data:image/png;base64,AA'] });
    expect(s['@type']).toBe('Service');
    expect(s.areaServed).toEqual({ '@type': 'City', name: 'Hradec Králové' });
    expect(s.provider).toMatchObject({ '@id': 'https://seknuto.cz/#organization', name: 'SeknuTo.cz' });
    expect(s.image).toEqual(['https://x/1.jpg']);
    expect(s.url).toBe(`https://seknuto.cz/nase-prace/${SMRK.slug}`);
  });
});

describe('realizace v prerenderu a sitemapě', () => {
  const tmp = (list) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gal-'));
    fs.mkdirSync(path.join(dir, 'data'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'data', 'gallery.json'), JSON.stringify(list));
    return dir;
  };

  test('všechny publikované realizace (slug, jinak id), bez konceptů a duplicit', () => {
    const dir = tmp([SMRK, SAKURA, { ...TUJE, published: false }, SMRK, { id: '../../etc' }]);
    expect(galleryRoutes(dir)).toEqual([`/nase-prace/${SMRK.slug}`, '/nase-prace/f00-1', '/nase-prace/etc']);
  });

  test('bez snapshotu galerie žádné detaily', () => {
    expect(galleryRoutes(fs.mkdtempSync(path.join(os.tmpdir(), 'empty-')))).toEqual([]);
  });
});

describe('odkazy na realizace kácení', () => {
  test('jen kácení, místní zakázky první, nejvýš 4', () => {
    const list = [TUJE, SAKURA, SMRK, TRUTNOV];
    expect(pickRealizace(list, { filter: 'kaceni', place: 'Hradec Králové' }).map((p) => p.title))
      .toEqual([SMRK.title, SAKURA.title]);
    expect(pickRealizace(list, { filter: 'neznamy' })).toEqual([]);
  });

  test('index z galerie obsahuje rizikové zkrácení smrku v Hradci Králové', () => {
    const smrk = REALIZACE.find((p) => /smrk/i.test(p.title) && /Hradec Králové/.test(p.location));
    expect(smrk).toBeDefined();
    expect(isTreeFelling(smrk)).toBe(true);
  });
});

test('alt neopakuje místo, které už je v názvu', () => {
  expect(photoAlt(SMRK, 'before')).toBe(`${SMRK.title} (před)`);
});
