// Fotky galerie nesmí jít přes http:// (mixed content na https webu)
const { toHttps: toHttpsBuild, stripInlineImages } = require('../../scripts/fetch-content');
const { toHttps, normalizeProject } = require('../data/galleryData');

const HTTP = 'http://konecnaweb.onrender.com/api/gallery/projects/p1/image/before/0?w=1000';
const HTTPS = 'https://konecnaweb.onrender.com/api/gallery/projects/p1/image/before/0?w=1000';

describe.each([['build', toHttpsBuild], ['web', toHttps]])('toHttps (%s)', (_, fn) => {
  test('převede veřejný host na https', () => expect(fn(HTTP)).toBe(HTTPS));
  test('https nechá být', () => expect(fn(HTTPS)).toBe(HTTPS));
  test('localhost nechá na http', () => {
    expect(fn('http://localhost:8001/x')).toBe('http://localhost:8001/x');
    expect(fn('http://127.0.0.1:8001/x')).toBe('http://127.0.0.1:8001/x');
  });
  test('relativní cesty a prázdné hodnoty nechá být', () => {
    expect(fn('/realizace/a.webp')).toBe('/realizace/a.webp');
    expect(fn(undefined)).toBe(undefined);
  });
});

test('snapshot galerie neobsahuje http://konecnaweb.onrender.com', () => {
  const out = stripInlineImages({
    id: 'p1', before_images: [HTTP], after_images: [HTTP], extra_images: [HTTP],
  });
  expect(JSON.stringify(out)).not.toContain('http://konecnaweb');
});

test('normalizeProject vrací fotky přes https', () => {
  const p = normalizeProject({ id: 'p1', before_images: [HTTP], after_images: [HTTP], extra_images: [HTTP] });
  expect(JSON.stringify(p)).not.toContain('http://konecnaweb');
});
