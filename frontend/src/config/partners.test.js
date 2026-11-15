import { PARTNERS, CLIENT_TYPES, partnersWithQuote } from './partners';

describe('partneři na homepage', () => {
  test('každý partner má název a reference vždy jméno autora', () => {
    PARTNERS.forEach((p) => {
      expect(typeof p.name).toBe('string');
      expect(p.name.trim()).not.toBe('');
      if (p.quote) expect(String(p.person || '').trim()).not.toBe('');
      if (p.logo) expect(p.logo).toMatch(/^\/partners\//);
    });
  });

  test('reference se zobrazí jen se jménem autora', () => {
    expect(partnersWithQuote().every((p) => p.person)).toBe(true);
  });

  test('bez partnerů pruh ukazuje typy zákazníků', () => {
    expect(CLIENT_TYPES.length).toBeGreaterThanOrEqual(5);
  });
});
