import { seasonForMonth, pragueMonth } from './season';

test('říjen až únor je zimní sezóna, březen až září letní', () => {
  expect([10, 11, 12, 1, 2].map(seasonForMonth)).toEqual(Array(5).fill('winter'));
  expect([3, 4, 5, 6, 7, 8, 9].map(seasonForMonth)).toEqual(Array(7).fill('summer'));
});

test('měsíc se počítá v pražském čase', () => {
  // 30. 9. 23:30 UTC je v Praze už 1. 10.
  expect(pragueMonth(new Date('2026-09-30T23:30:00Z'))).toBe(10);
  expect(pragueMonth(new Date('2026-02-28T22:59:00Z'))).toBe(2);
});
