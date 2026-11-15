import { isValidCzPhone, isValidEmail, formatCzPhone, serviceFromParam } from './validation';

describe('isValidCzPhone', () => {
  test.each([
    '730588372',
    '730 588 372',
    '+420730588372',
    '+420 730 588 372',
    '00420730588372',
    '603 289 190',
    '(730) 588-372',
  ])('přijme běžně psané číslo: %s', (v) => {
    expect(isValidCzPhone(v)).toBe(true);
  });

  test.each([
    ['', 'prázdné'],
    ['123', 'příliš krátké'],
    ['73058837', 'o číslici méně'],
    ['7305883721', 'o číslici víc'],
    ['230588372', 'pevná linka, ne mobil'],
    ['abcdefghi', 'písmena'],
    [null, 'null'],
    [undefined, 'undefined'],
  ])('odmítne %s (%s)', (v) => {
    expect(isValidCzPhone(v)).toBe(false);
  });
});

describe('formatCzPhone', () => {
  test('rozdělí číslice na trojčíslí při psaní', () => {
    expect(formatCzPhone('7')).toBe('7');
    expect(formatCzPhone('730')).toBe('730');
    expect(formatCzPhone('7305')).toBe('730 5');
    expect(formatCzPhone('730588372')).toBe('730 588 372');
  });

  test('scénář z mobilu: zákazník napíše jen číslice', () => {
    // Na numerické klávesnici mezera není – formátování musí vzniknout samo
    let value = '';
    for (const digit of '730588372') value = formatCzPhone(value + digit);
    expect(value).toBe('730 588 372');
    expect(isValidCzPhone(value)).toBe(true);
  });

  test('zachová předvolbu a znormalizuje 00420', () => {
    expect(formatCzPhone('+420730588372')).toBe('+420 730 588 372');
    expect(formatCzPhone('00420730588372')).toBe('+420 730 588 372');
  });

  test('vyčistí vložené číslo z kontaktů', () => {
    expect(formatCzPhone('+420 730-588-372')).toBe('+420 730 588 372');
    expect(formatCzPhone('730 588 372')).toBe('730 588 372');
  });

  test('nepustí víc než devět číslic', () => {
    expect(formatCzPhone('7305883721234')).toBe('730 588 372');
  });

  test('mazání nenechá viset mezeru na konci', () => {
    expect(formatCzPhone('730 ')).toBe('730');
    expect(formatCzPhone('')).toBe('');
  });

  test('cizí předvolbu nechá být', () => {
    expect(formatCzPhone('+49170123456')).toBe('+49170123456');
  });
});

describe('isValidEmail', () => {
  test('prázdný e-mail neprojde – pole je povinné', () => {
    expect(isValidEmail('')).toBe(false);
    expect(isValidEmail('   ')).toBe(false);
    expect(isValidEmail(undefined)).toBe(false);
  });

  test('vyplněný e-mail musí dávat smysl', () => {
    expect(isValidEmail('jan@email.cz')).toBe(true);
    expect(isValidEmail('neplatny')).toBe(false);
    expect(isValidEmail('bez@tecky')).toBe(false);
    expect(isValidEmail('a b@email.cz')).toBe(false);
  });
});

describe('serviceFromParam (?sluzba=)', () => {
  test('mapuje kampaňové parametry na službu', () => {
    expect(serviceFromParam('listi')).toBe('overgrown');
    expect(serviceFromParam('sekani')).toBe('lawn_mowing');
    expect(serviceFromParam('pozemek')).toBe('land_clearing');
    expect(serviceFromParam('kaceni')).toBe('tree_felling');
    expect(serviceFromParam('tuje')).toBe('tree_shrub_care');
  });

  test('nezáleží na velikosti písmen', () => {
    expect(serviceFromParam('LISTI')).toBe('overgrown');
  });

  test('neznámý nebo chybějící parametr nic nepředvybere', () => {
    expect(serviceFromParam('neexistuje')).toBeNull();
    expect(serviceFromParam('')).toBeNull();
    expect(serviceFromParam(undefined)).toBeNull();
  });
});
