import { SCHEMAS, SAME_AS } from '../components/SEOHead';

const lb = SCHEMAS.localBusiness;

describe('LocalBusiness JSON-LD', () => {
  test('typy: LocalBusiness + HomeAndConstructionBusiness, LawnCareService zůstává', () => {
    expect(lb['@type']).toEqual(expect.arrayContaining(['LocalBusiness', 'HomeAndConstructionBusiness', 'LawnCareService']));
  });

  test('popis začíná kácením stromů, ne trávníkem', () => {
    expect(lb.description).toMatch(/^Kácení stromů/);
    const i = (w) => lb.description.indexOf(w);
    expect(i('túj')).toBeGreaterThan(-1);
    expect(i('likvidace zarostlých pozemků')).toBeGreaterThan(-1);
    expect(i('sekání trávy')).toBeGreaterThan(i('likvidace zarostlých pozemků'));
  });

  test('knowsAbout podle zadání', () => {
    expect(lb.knowsAbout).toEqual([
      'kácení stromů', 'rizikové kácení', 'ořez stromů', 'stříhání tújí',
      'likvidace zarostlých pozemků', 'údržba zahrad a areálů', 'úklid sněhu',
    ]);
  });

  test('katalog služeb bez cen v Kč, s odkazy na stránky', () => {
    const items = lb.hasOfferCatalog.itemListElement;
    expect(items.length).toBeGreaterThan(5);
    expect(items[0].itemOffered.name).toBe('Kácení stromů');
    const blob = JSON.stringify(lb.hasOfferCatalog);
    expect(blob).not.toMatch(/\d\s*Kč/);
    expect(blob).not.toMatch(/"price"/);
    items.forEach((it) => expect(it.itemOffered.url).toMatch(/^https:\/\/seknuto\.cz\//));
  });

  test('sameAs obsahuje Google mapu a Firmy.cz', () => {
    expect(lb.sameAs).toBe(SAME_AS);
    expect(SAME_AS).toContain('https://www.google.com/maps?cid=15627454026095645111');
    expect(SAME_AS.some((u) => u.startsWith('https://www.firmy.cz/detail/'))).toBe(true);
  });

  test('žádné vymyšlené aggregateRating', () => {
    expect(lb.aggregateRating).toBeUndefined();
  });
});
