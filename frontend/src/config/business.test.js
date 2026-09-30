import {
  HOURS, PRICES, hoursSummary, hoursText, openingHoursSchema, publishedPrices, STATS,
} from './business';
import { RATING_SHORT, RATING_LONG } from './contact';

describe('pracovní doba', () => {
  test('shrnutí vynechá zavřené dny', () => {
    expect(hoursSummary()).toBe('Po–Pá 8:00–18:00 · So 9:00–15:00');
  });

  test('zavřený den se zobrazí jako Zavřeno', () => {
    expect(hoursText(HOURS.find((h) => h.short === 'Ne'))).toBe('Zavřeno');
  });

  test('strukturovaná data odpovídají tomu, co vidí zákazník', () => {
    const schema = openingHoursSchema();
    expect(schema).toHaveLength(HOURS.filter((h) => h.opens).length);
    expect(schema[0]).toMatchObject({ '@type': 'OpeningHoursSpecification', opens: '08:00', closes: '18:00' });
    expect(schema[1].dayOfWeek).toBe('Saturday');
  });
});

describe('ceník', () => {
  test('bez cen od majitele se tabulka nezobrazí', () => {
    expect(PRICES.every((p) => p.from === null)).toBe(true);
    expect(publishedPrices()).toEqual([]);
  });

  test('zobrazí se jen řádky s kladnou cenou', () => {
    const backup = PRICES.map((p) => p.from);
    PRICES[0].from = 5;
    PRICES[1].from = 0;
    expect(publishedPrices().map((p) => p.service)).toEqual(['Sekání trávy']);
    PRICES.forEach((p, i) => { p.from = backup[i]; });
  });
});

describe('tvrzení na webu', () => {
  test('hodnocení je vždy se zdrojem', () => {
    expect(RATING_SHORT).toBe('4,7/5 na Firmy.cz');
    expect(RATING_LONG).toBe('4,7/5 z 11 hodnocení na Firmy.cz');
  });

  test('počítadla neobsahují nedoložené „98 % úspěšnost" ani „5★"', () => {
    const values = STATS.map((s) => s.value).join(' ');
    expect(values).not.toContain('98%');
    expect(values).not.toMatch(/(^|\s)5★/);
  });
});
