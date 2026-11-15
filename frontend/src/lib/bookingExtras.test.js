import { treeDetailsNote, notesWithTreeDetails, fitWithin } from './bookingExtras';

describe('kácení – údaje místo m²', () => {
  test('odpovědi se složí do čitelného řádku pro admin', () => {
    expect(treeDetailsNote({ tree_count: '2-3', tree_height: '10-15', tree_near: ['dum', 'plot'] }))
      .toBe('[KÁCENÍ] Počet: 2–3 · Výška: 10–15 m · Kolem: U domu / stavby, U plotu / souseda · → pravděpodobně rizikové kácení');
  });

  test('nic nevyplněno = žádný řádek (otázky jsou nepovinné)', () => {
    expect(treeDetailsNote({ tree_near: [] })).toBe('');
  });

  test('údaje jdou před poznámku zákazníka, u jiné služby se nepřidávají', () => {
    const tree = { service: 'tree_felling', tree_count: '1', tree_near: ['volno'], notes: 'Smrk u branky' };
    expect(notesWithTreeDetails(tree)).toBe('[KÁCENÍ] Počet: 1 strom · Kolem: Volný prostor\nSmrk u branky');
    expect(notesWithTreeDetails({ ...tree, service: 'lawn_mowing' })).toBe('Smrk u branky');
  });
});

describe('zmenšení fotky', () => {
  test('delší strana nejvýš 1600 px, poměr stran zůstane', () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
    expect(fitWithin(3000, 4000)).toEqual({ width: 1200, height: 1600 });
  });
  test('malou fotku nezvětšujeme', () => {
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });
});
