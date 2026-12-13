import {
  HOURS, PRICE_POLICY, hoursSummary, hoursText, openingHoursSchema, STATS,
} from './business';
import { TOPIC_PAGES, topicText } from '../data/topicPages';

const fs = require('fs');
const path = require('path');

// Částka v Kč za jednotku nebo „od … Kč“ – na webu nesmí být (ceny jen po obhlídce)
const PRICE_RE = /\d[\d\s.,–-]*\s*Kč|od\s+\d+\s*Kč/;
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
  test('ceny se nezveřejňují – vždy po bezplatné obhlídce', () => {
    expect(PRICE_POLICY).toMatch(/po bezplatné obhlídce/);
  });

  test('tematické stránky neobsahují žádné částky v Kč', () => {
    Object.entries(TOPIC_PAGES).forEach(([slug, page]) => {
      const text = topicText(page);
      expect({ slug, hit: (text.match(PRICE_RE) || [null])[0] }).toEqual({ slug, hit: null });
    });
  });

  test('llms.txt neobsahuje žádné částky v Kč', () => {
    const llms = fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'llms.txt'), 'utf8');
    expect(llms).not.toMatch(PRICE_RE);
  });
});

describe('tvrzení na webu', () => {
  test('hodnocení je vždy se zdrojem', () => {
    expect(RATING_SHORT).toBe('4,5/5 na Firmy.cz');
    expect(RATING_LONG).toBe('4,5/5 z 17 hodnocení na Firmy.cz');
  });

  test('llms.txt uvádí stejné hodnocení jako web (Firmy.cz)', () => {
    const llms = fs.readFileSync(path.join(__dirname, '..', '..', 'public', 'llms.txt'), 'utf8');
    expect(llms).toContain(RATING_LONG);
    expect(llms).not.toMatch(/4,8\s*\/\s*5/);
  });

  test('žádný vlastní aggregateRating v JSON-LD (self-serving review markup)', () => {
    const root = path.join(__dirname, '..', '..');
    ['public/index.html', 'src/components/SEOHead.jsx'].forEach((f) => {
      expect(fs.readFileSync(path.join(root, f), 'utf8')).not.toMatch(/aggregateRating|"Review"|'Review'/);
    });
  });

  test('počítadla neobsahují nedoložené „98 % úspěšnost" ani „5★"', () => {
    const values = STATS.map((s) => s.value).join(' ');
    expect(values).not.toContain('98%');
    expect(values).not.toMatch(/(^|\s)5★/);
  });
});
