import { SCHEMAS } from '../components/SEOHead';
import { TOPIC_PAGES } from '../data/topicPages';
import { REVIEWS, GOOGLE_BUSINESS_URL } from '../config/contact';

// Jednoduchá kontrola strukturovaných dat (audit 11/2026). Finální ověření:
// https://search.google.com/test/rich-results
const roundTrip = (o) => JSON.parse(JSON.stringify(o));

describe('LocalBusiness (homepage)', () => {
  const b = roundTrip(SCHEMAS.localBusiness);

  test('je validní JSON a má typ LandscapingBusiness i LocalBusiness', () => {
    expect(b['@context']).toBe('https://schema.org');
    expect(b['@type']).toEqual(expect.arrayContaining(['LocalBusiness', 'LandscapingBusiness']));
    expect(b['@id']).toBe('https://seknuto.cz/#business');
  });

  test('NAP odpovídá patičce', () => {
    expect(b.name).toBe('SeknuTo.cz');
    expect(b.telephone).toBe('+420730588372');
    expect(b.email).toBe('info@seknuto.cz');
    expect(b.address).toMatchObject({
      streetAddress: 'Fibichova 1294', postalCode: '544 01', addressLocality: 'Dvůr Králové nad Labem', addressCountry: 'CZ',
    });
    expect(b.identifier.value).toBe('24889229');
  });

  test('geo, oblast 50 km, logo, otevírací doba', () => {
    expect(b.geo).toMatchObject({ latitude: 50.4317, longitude: 15.8141 });
    const circle = b.areaServed.find((a) => a['@type'] === 'GeoCircle');
    expect(circle.geoRadius).toBe(50000);
    expect(b.logo).toMatch(/^https:\/\/seknuto\.cz\//);
    expect(b.openingHoursSpecification.length).toBeGreaterThan(0);
  });

  test('sameAs obsahuje Firmy.cz a profil Google', () => {
    expect(b.sameAs).toEqual(expect.arrayContaining([REVIEWS.url, GOOGLE_BUSINESS_URL]));
  });

  test('aggregateRating z cizího webu tu není (pravidla Google)', () => {
    expect(b.aggregateRating).toBeUndefined();
  });
});

describe('Service, FAQPage, BreadcrumbList', () => {
  test('Service odkazuje na LocalBusiness přes @id', () => {
    const s = roundTrip(SCHEMAS.service({ name: 'Kácení stromů Trutnov', description: 'x', areaServed: 'Trutnov', url: '/kaceni-stromu-trutnov' }));
    expect(s['@type']).toBe('Service');
    expect(s.provider['@id']).toBe('https://seknuto.cz/#business');
    expect(s.areaServed).toEqual(expect.arrayContaining([{ '@type': 'City', name: 'Trutnov' }]));
    expect(s.url).toBe('https://seknuto.cz/kaceni-stromu-trutnov');
  });

  test.each(Object.keys(TOPIC_PAGES))('FAQPage stránky %s má otázky s odpověďmi', (slug) => {
    const f = roundTrip(SCHEMAS.faqPage(TOPIC_PAGES[slug].faq));
    expect(f['@type']).toBe('FAQPage');
    expect(f.mainEntity.length).toBeGreaterThanOrEqual(4);
    f.mainEntity.forEach((q) => {
      expect(q['@type']).toBe('Question');
      expect(q.name).toBeTruthy();
      expect(q.acceptedAnswer.text).toBeTruthy();
    });
  });

  test('BreadcrumbList číslování od 1 a absolutní URL', () => {
    const bc = roundTrip(SCHEMAS.breadcrumb([{ name: 'Úvod', url: '/' }, { name: 'Kácení', url: '/kaceni-stromu' }]));
    expect(bc.itemListElement.map((i) => i.position)).toEqual([1, 2]);
    expect(bc.itemListElement[1].item).toBe('https://seknuto.cz/kaceni-stromu');
  });
});
