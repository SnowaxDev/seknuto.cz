// Výběr zakázek pro „Naše práce" na homepage (scripts/fetch-content.js)
const { pickShowcase, pickTopicPhotos, withWidth } = require('../../scripts/fetch-content');

const img = (id, kind) => `https://api.example/api/gallery/projects/${id}/image/${kind}/0?w=1000`;
const project = (id, title, category, withPair = true) => ({
  id, title, category,
  before_images: withPair ? [img(id, 'before')] : [],
  after_images: withPair ? [img(id, 'after')] : [],
});

describe('výběr fotek na homepage', () => {
  test('dá přednost túji, pozemku a přerostlé trávě – v tomto pořadí', () => {
    const picked = pickShowcase([
      project('a', 'Sekání zahrady', 'Sekání'),
      project('b', 'Sekání přerostlé trávy', 'Sekání'),
      project('c', 'Likvidace zarostlého pozemku', 'Pozemky'),
      project('d', 'Stříhání tújí', 'Keře'),
    ]);
    expect(picked.map((p) => p.id)).toEqual(['d', 'c', 'b']);
  });

  test('zakázku bez fotky před i po nevybere', () => {
    const picked = pickShowcase([
      project('x', 'Stříhání tújí', 'Keře', false),
      project('y', 'Sekání trávy', 'Sekání'),
    ]);
    expect(picked.map((p) => p.id)).toEqual(['y']);
  });

  test('doplní do tří i zakázkami mimo preference', () => {
    const picked = pickShowcase([
      project('1', 'Výsadba', 'Zahrady'), project('2', 'Pokládka trávníku', 'Trávník'),
      project('3', 'Hnojení', 'Trávník'), project('4', 'Realizace', 'Zahrady'),
    ]);
    expect(picked).toHaveLength(3);
  });

  test('bez použitelných zakázek nic', () => {
    expect(pickShowcase([])).toEqual([]);
  });

  test('šířku obrázku přepíše v URL', () => {
    expect(withWidth(img('a', 'before'), 480)).toBe('https://api.example/api/gallery/projects/a/image/before/0?w=480');
  });
});

describe('obálky článků z base64', () => {
  const fs = require('fs');
  const path = require('path');
  const { externalizeCover } = require('../../scripts/fetch-content');

  test('base64 obálka se uloží jako soubor a v datech zůstane jen cesta', () => {
    const png = Buffer.from('89504e470d0a1a0a', 'hex').toString('base64');
    const out = externalizeCover({ slug: 'test-obalka', cover_image: `data:image/png;base64,${png}` });
    expect(out.cover_image).toBe('/blog-img/test-obalka.png');
    const file = path.join(__dirname, '..', '..', 'public', 'blog-img', 'test-obalka.png');
    expect(fs.readFileSync(file).toString('hex')).toBe('89504e470d0a1a0a');
    fs.unlinkSync(file);
  });

  test('URL obálky zůstane beze změny', () => {
    const post = { slug: 'a', cover_image: 'https://example.com/x.jpg' };
    expect(externalizeCover(post)).toBe(post);
  });
});

describe('snapshot galerie bez base64', () => {
  const { stripInlineImages } = require('../../scripts/fetch-content');
  const B64 = 'data:image/jpeg;base64,AAAA';

  test('zastaralá pole s base64 zmizí, URL fotek zůstanou', () => {
    const out = stripInlineImages({ id: 'p1', before_image: B64, after_image: B64, before_images: ['https://a/b'], after_images: ['https://a/c'] });
    expect(JSON.stringify(out)).not.toContain('data:image');
    expect(out.before_images).toEqual(['https://a/b']);
  });

  test('projekt jen se starým polem dostane URL obrázku z API', () => {
    const out = stripInlineImages({ id: 'p2', before_image: B64, after_image: B64 });
    expect(out.before_images[0]).toMatch(/\/api\/gallery\/projects\/p2\/image\/before\/0\?w=1000$/);
    expect(JSON.stringify(out)).not.toContain('data:image');
  });
});

describe('fotky pro tematické stránky', () => {
  test('/kaceni-stromu: zakázka s „Kácení" v názvu vyhraje nad stříháním tújí', () => {
    const picked = pickTopicPhotos([
      project('tuje', 'Střih tújového plotu', 'Stříhání keřů a stromů'),
      project('sakura', 'Kácení sakury', 'Zahradní práce'),
    ]);
    expect(picked.kaceni.id).toBe('sakura');
    expect(picked.tuje.id).toBe('tuje');
  });

  test('bez kácení v názvu se použije obecný vzor jako dřív', () => {
    const picked = pickTopicPhotos([
      project('tuje', 'Střih tújového plotu', 'Stříhání keřů a stromů'),
    ]);
    expect(picked.kaceni.id).toBe('tuje');
  });
});
