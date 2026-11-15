import { mapsHref, waHref, waNumber } from '../links';

test('WhatsApp číslo s předvolbou bez mezer', () => {
  expect(waNumber('730 588 372')).toBe('420730588372');
  expect(waNumber('+420 730 588 372')).toBe('420730588372');
  expect(waNumber('00420730588372')).toBe('420730588372');
  expect(waHref('730588372', 'Dobrý den')).toBe('https://wa.me/420730588372?text=Dobr%C3%BD%20den');
});

test('navigace na adresu přes Mapy.cz', () => {
  expect(mapsHref('Náměstí 1, Dvůr Králové')).toContain('q=N%C3%A1m%C4%9Bst%C3%AD');
});
