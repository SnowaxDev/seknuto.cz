// Výběr zakázek pro „Naše práce" na homepage (scripts/fetch-content.js)
const { pickShowcase, withWidth } = require('../../scripts/fetch-content');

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
