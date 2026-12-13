// Strukturovaná data: jedna entita firmy (audit B V3)
import { SCHEMAS, BUSINESS_ID, withBusinessEntity } from './SEOHead';

const fs = require('fs');
const path = require('path');

describe('JSON-LD firmy', () => {
  test('jediná entita LocalBusiness s platnými typy schema.org', () => {
    const b = SCHEMAS.localBusiness;
    expect(b['@id']).toBe('https://seknuto.cz/#business');
    expect(b['@type']).toEqual(['LocalBusiness', 'HomeAndConstructionBusiness']);
    expect(JSON.stringify(b)).not.toMatch(/LawnCareService|#organization|aggregateRating/);
  });

  test('bez HR manažera (employee)', () => {
    expect(SCHEMAS.localBusiness.employee).toBeUndefined();
    expect(JSON.stringify(SCHEMAS.localBusiness)).not.toMatch(/HR manager|krystof/i);
  });

  test('Service, článek i realizace odkazují na stejné @id', () => {
    const svc = SCHEMAS.service({ name: 'Kácení stromů', description: 'x', url: '/kaceni-stromu' });
    expect(svc.provider['@id']).toBe(BUSINESS_ID);
    const post = SCHEMAS.blogPost({ title: 't', description: 'd', slug: 's', datePublished: '2026-10-13' });
    expect(post.publisher['@id']).toBe(BUSINESS_ID);
    const work = SCHEMAS.galleryProject({
      title: 'Kácení sakury – Kašov', slug: 'abc', category: 'Kácení stromů', location: 'Kašov',
      images: [{ url: 'https://x/a.jpg', caption: 'Kácení sakury – stav před prací' }, 'data:image/png;base64,xx'],
    });
    expect(work['@type']).toBe('CreativeWork');
    expect(work.creator['@id']).toBe(BUSINESS_ID);
    expect(work.about.provider['@id']).toBe(BUSINESS_ID);
    expect(work.about.areaServed.name).toBe('Kašov');
    expect(work.image).toEqual([{ '@type': 'ImageObject', contentUrl: 'https://x/a.jpg', url: 'https://x/a.jpg', caption: 'Kácení sakury – stav před prací' }]);
  });

  test('firma je na každé indexované stránce právě jednou', () => {
    const crumbs = SCHEMAS.breadcrumb([{ name: 'Úvod', url: '/' }]);
    const count = (list) => list.filter((s) => s['@id'] === BUSINESS_ID).length;
    expect(count(withBusinessEntity(crumbs))).toBe(1);
    expect(count(withBusinessEntity([SCHEMAS.localBusiness, crumbs]))).toBe(1);
    expect(count(withBusinessEntity(SCHEMAS.localLanding({ cityName: 'Kuks' })))).toBe(1);
    expect(count(withBusinessEntity(null, { noindex: true }))).toBe(0);
  });

  test('index.html nemá druhou entitu Organization', () => {
    const html = fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'index.html'), 'utf8');
    expect(html).not.toMatch(/"@type":\s*"Organization"|#organization|krystof\.borovsky@seknuto\.cz"\s*\}/);
    expect(html).toContain('"publisher": { "@id": "https://seknuto.cz/#business" }');
  });
});
