import {
  isValidCzPhone, isValidPhone, isValidEmail, formatCzPhone, serviceFromParam,
  validateContact, emailOrNull, CONTACT_ERRORS,
} from './validation';

describe('isValidCzPhone', () => {
  test.each([
    '730588372',
    '730 588 372',
    '+420730588372',
    '+420 730 588 372',
    '00420730588372',
    '603 289 190',
    '(730) 588-372',
    // pevné linky – dřív je formulář odmítal a poptávka se ztratila
    '230588372',
    '495 123 456',
    '+420 499 320 111',
    '00420 571 123 456',
    // zahraniční čísla s předvolbou
    '+49 170 1234567',
    '+421 905 123 456',
    '0049 170 1234567',
    '+44 20 7946 0958',
  ])('přijme běžně psané číslo: %s', (v) => {
    expect(isValidCzPhone(v)).toBe(true);
  });

  test.each([
    ['', 'prázdné'],
    ['123', 'příliš krátké'],
    ['73058837', 'o číslici méně'],
    ['7305883721', 'o číslici víc'],
    ['030588372', 'české číslo nezačíná nulou'],
    ['130588372', 'české číslo nezačíná jedničkou'],
    ['+42073058837', '+420 s osmi číslicemi'],
    ['+4207305883721', '+420 s deseti číslicemi'],
    ['+4912345', 'zahraniční, příliš krátké'],
    ['+491234567890123456', 'zahraniční, příliš dlouhé'],
    ['+0123456789', 'předvolba nezačíná nulou'],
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

  test('0049… převede na +49… a neořízne na devět číslic', () => {
    expect(formatCzPhone('00491701234567')).toBe('+491701234567');
    expect(isValidPhone(formatCzPhone('00491701234567'))).toBe(true);
  });

  test('pevnou linku naformátuje stejně jako mobil', () => {
    expect(formatCzPhone('495123456')).toBe('495 123 456');
  });
});

describe('isValidEmail', () => {
  test('prázdný e-mail sám o sobě není platná adresa', () => {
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

describe('validateContact – stačí telefon, nebo e-mail', () => {
  test('telefon bez e-mailu projde', () => {
    expect(validateContact({ phone: '730 588 372', email: '' })).toEqual({});
    expect(validateContact({ phone: '730 588 372', email: '', channel: 'phone' })).toEqual({});
    expect(validateContact({ phone: '495 123 456', email: '   ', channel: 'whatsapp' })).toEqual({});
  });

  test('e-mail bez telefonu projde (kontaktní formulář, volba e-mail)', () => {
    expect(validateContact({ phone: '', email: 'jan@email.cz' })).toEqual({});
    expect(validateContact({ phone: '', email: 'jan@email.cz', channel: 'email' })).toEqual({});
  });

  test('bez telefonu i e-mailu chyba', () => {
    expect(validateContact({ phone: '', email: '' })).toEqual({ phone: CONTACT_ERRORS.missingBoth });
    expect(validateContact({})).toEqual({ phone: CONTACT_ERRORS.missingBoth });
  });

  test('volba telefon/WhatsApp vyžaduje telefon, e-mail ne', () => {
    expect(validateContact({ phone: '', email: 'jan@email.cz', channel: 'phone' }))
      .toEqual({ phone: CONTACT_ERRORS.phoneForCall });
    expect(validateContact({ phone: '', email: 'jan@email.cz', channel: 'whatsapp' }))
      .toEqual({ phone: CONTACT_ERRORS.phoneForWhatsapp });
  });

  test('volba e-mail vyžaduje e-mail', () => {
    expect(validateContact({ phone: '730588372', email: '', channel: 'email' }))
      .toEqual({ email: CONTACT_ERRORS.emailForChannel });
  });

  test('vyplněné, ale chybné pole se hlásí, i když je nepovinné', () => {
    expect(validateContact({ phone: '730588372', email: 'neplatny' }))
      .toEqual({ email: CONTACT_ERRORS.emailInvalid });
    expect(validateContact({ phone: '123', email: 'jan@email.cz' }))
      .toEqual({ phone: CONTACT_ERRORS.phoneInvalid });
  });
});

describe('emailOrNull', () => {
  test('prázdný e-mail posíláme jako null', () => {
    expect(emailOrNull('')).toBeNull();
    expect(emailOrNull('  ')).toBeNull();
    expect(emailOrNull(undefined)).toBeNull();
    expect(emailOrNull(' jan@email.cz ')).toBe('jan@email.cz');
  });
});

describe('serviceFromParam (?sluzba=)', () => {
  test('mapuje kampaňové parametry na službu', () => {
    expect(serviceFromParam('listi')).toBe('overgrown');
    expect(serviceFromParam('sekani')).toBe('lawn_mowing');
    expect(serviceFromParam('pozemek')).toBe('land_clearing');
    expect(serviceFromParam('kaceni')).toBe('tree_shrub_care');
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
