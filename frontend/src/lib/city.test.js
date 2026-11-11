import { cityOf } from './city';

describe('cityOf – obec pro měření bez adresy', () => {
  test('pozná obec i bez diakritiky a s ulicí', () => {
    expect(cityOf('Fibichova 1294, Dvur Kralove')).toBe('Dvůr Králové nad Labem');
    expect(cityOf('Trutnov')).toBe('Trutnov');
    expect(cityOf('svoboda nad upou 12')).toBe('Svoboda nad Úpou');
  });

  test('Hradec Králové nezamění za Dvůr Králové', () => {
    expect(cityOf('Hradec Králové, Pražská 5')).toBe('Hradec Králové');
  });

  test('neznámou obec ani ulici nikdy nepošle jako text', () => {
    expect(cityOf('Horní Dolní 15')).toBe('jina-obec');
    expect(cityOf('')).toBe('neuvedeno');
  });
});
