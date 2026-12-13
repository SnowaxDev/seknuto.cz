import { normalizeProject, projectHeading, projectDescription, fixText } from './galleryData';

const api = require('./__fixtures__/gallery.json');

describe('texty realizací', () => {
  test('opraví překlepy z administrace (audit D P2-11)', () => {
    expect(fixText('Pokladní pásového trávníku')).toBe('Pokládka travního koberce');
    expect(fixText('Zakladní likvidace a úklid pozemků')).toBe('Základní likvidace a úklid pozemků');
    expect(fixText('Hrubý střih zanedbané tujové zdi, Střih a tvarování tuje')).toBe('Hrubý střih zanedbané tújové zdi, Střih a tvarování túje');
    expect(fixText('Firma putuje po okolí')).toBe('Firma putuje po okolí');
  });

  test('odrážky ze služeb bez pomlčky', () => {
    expect(normalizeProject({ id: 'a', services: ['- Ořez jabloně', '', 'Úklid'] }).services).toEqual(['Ořez jabloně', 'Úklid']);
  });

  test('titulek s obcí, když ji název neobsahuje', () => {
    expect(projectHeading({ title: 'Kácení sakury', location: 'Kašov' })).toBe('Kácení sakury – Kašov');
    expect(projectHeading({ title: 'Rizikové zkrácení smrku – Hradec Králové', location: 'Hradec Králové' }))
      .toBe('Rizikové zkrácení smrku – Hradec Králové');
    expect(projectHeading({ title: 'Střih plotu – Dvůr Králové', location: 'Dvůr Králové n. L.' })).toBe('Střih plotu – Dvůr Králové');
    expect(projectHeading({ title: 'Základní úklid', location: '' })).toBe('Základní úklid');
  });

  test('každá realizace má vlastní titulek i popis do 160 znaků (i bez popisu)', () => {
    const projects = api.map(normalizeProject);
    const headings = projects.map(projectHeading);
    const descriptions = projects.map(projectDescription);
    expect(new Set(headings).size).toBe(projects.length);
    expect(new Set(descriptions).size).toBe(projects.length);
    descriptions.forEach((d) => expect(d.length).toBeLessThanOrEqual(160));
  });
});

test('popis bez dvojité tečky po zkratce „n. L.“', () => {
  expect(projectDescription({ title: 'Pokládka', location: 'Dvůr Králové n. L.', description: 'Text.' }))
    .toBe('Realizace SeknuTo.cz: Pokládka – Dvůr Králové n. L. Text.');
});
