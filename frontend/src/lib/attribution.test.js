import {
  captureAttribution, getLeadAttribution, parseClientId, parseSessionId, classifySource, referrerHost,
} from './attribution';

const setConsent = (analytics, marketing) =>
  localStorage.setItem('seknuto_consent_v1', JSON.stringify({ version: 1, analytics, marketing }));

const clearCookies = () => {
  document.cookie.split(';').forEach((c) => {
    const name = c.split('=')[0].trim();
    if (name) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
  });
};

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  clearCookies();
  process.env.REACT_APP_GA_ID = 'G-PCB2R0BRNX';
});

describe('GA cookies', () => {
  test('client_id z _ga', () => {
    expect(parseClientId('GA1.1.1234567890.1700000000')).toBe('1234567890.1700000000');
    expect(parseClientId('')).toBeNull();
    expect(parseClientId('rozbité')).toBeNull();
  });

  test('session_id ze starého formátu GS1', () => {
    expect(parseSessionId('GS1.1.1790000000.3.1.1790000100.0.0.0')).toBe('1790000000');
  });

  test('session_id z nového formátu GS2 (Google ho zavedl v roce 2025)', () => {
    expect(parseSessionId('GS2.1.s1790000000$o3$g1$t1790000100$j0$l0$h0')).toBe('1790000000');
  });

  test('neplatná hodnota vrátí null', () => {
    expect(parseSessionId('')).toBeNull();
    expect(parseSessionId('GS1.1.abc')).toBeNull();
  });
});

describe('zachycení původu návštěvy', () => {
  test('uloží gclid, utm a vstupní stránku', () => {
    captureAttribution('?gclid=ABC&utm_source=google&utm_campaign=podzim', '/sekani-travy-trutnov');
    expect(getLeadAttribution()).toMatchObject({
      gclid: 'ABC',
      utm_source: 'google',
      utm_campaign: 'podzim',
      landing_page: '/sekani-travy-trutnov?gclid=ABC&utm_source=google&utm_campaign=podzim',
    });
  });

  test('stránka bez parametrů nepřepíše původ reklamy', () => {
    captureAttribution('?gclid=ABC', '/');
    captureAttribution('', '/kontakt');
    const a = getLeadAttribution();
    expect(a.gclid).toBe('ABC');
    expect(a.landing_page).toBe('/?gclid=ABC');
  });

  test('nový proklik z reklamy přepíše starý', () => {
    captureAttribution('?gclid=STARY', '/');
    captureAttribution('?gclid=NOVY', '/cenik');
    expect(getLeadAttribution().gclid).toBe('NOVY');
  });

  test('bez souhlasu s marketingem nic nepřežije konec návštěvy', () => {
    captureAttribution('?gclid=ABC', '/');
    expect(localStorage.getItem('seknuto_attr_v1')).toBeNull();
  });

  test('se souhlasem se uloží na 90 dní', () => {
    setConsent(true, true);
    captureAttribution('?gclid=ABC', '/');
    const stored = JSON.parse(localStorage.getItem('seknuto_attr_v1'));
    expect(stored.data.gclid).toBe('ABC');
    const days = (stored.expires - Date.now()) / 86400000;
    expect(days).toBeGreaterThan(89);
    expect(days).toBeLessThanOrEqual(90);
  });

  test('prošlá data se nepoužijí', () => {
    localStorage.setItem('seknuto_attr_v1', JSON.stringify({ data: { gclid: 'STARE' }, expires: Date.now() - 1000 }));
    expect(getLeadAttribution().gclid).toBeUndefined();
  });
});

describe('co se posílá s formulářem', () => {
  test('připojí GA identifikátory a stav souhlasu', () => {
    setConsent(true, false);
    document.cookie = '_ga=GA1.1.555.666; path=/';
    document.cookie = '_ga_PCB2R0BRNX=GS2.1.s1790000000$o1$g1; path=/';
    expect(getLeadAttribution()).toMatchObject({
      ga_client_id: '555.666',
      ga_session_id: '1790000000',
      consent_state: 'partial',
    });
  });

  test('bez cookies a bez volby pošle jen stav souhlasu', () => {
    expect(getLeadAttribution()).toEqual({ consent_state: 'unknown', source: 'direct' });
  });
});

describe('zdroj návštěvy (audit 11/2026)', () => {
  test('uloží jen doménu refereru, ne celou adresu', () => {
    captureAttribution('', '/kaceni-stromu', 'https://www.firmy.cz/detail/13988364-seknuto?q=kaceni');
    const a = getLeadAttribution('kratky-formular:kaceni-stromu');
    expect(a.referrer).toBe('www.firmy.cz');
    expect(a.source).toBe('firmy.cz');
    expect(a.form_location).toBe('kratky-formular:kaceni-stromu');
  });

  test('gclid má přednost před organikou', () => {
    captureAttribution('?gclid=X', '/', 'https://www.google.com/');
    expect(getLeadAttribution().source).toBe('google_ads');
  });

  test('organický Google a přímý vstup', () => {
    expect(classifySource({ referrer: 'www.google.cz' })).toBe('google_organic');
    expect(classifySource({ referrer: 'search.seznam.cz' })).toBe('seznam_organic');
    expect(classifySource({})).toBe('direct');
  });

  test('vlastní web se za referer nepovažuje', () => {
    expect(referrerHost('https://seknuto.cz/cenik', 'seknuto.cz')).toBeNull();
    expect(referrerHost('', 'seknuto.cz')).toBeNull();
  });
});
