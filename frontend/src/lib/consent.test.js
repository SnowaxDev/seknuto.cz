import {
  DENIED, readConsent, saveConsent, toGtagConsent, consentState, hasMarketingConsent,
} from './consent';

// Jest z CRA neumí přeložit ESM exporty react-router-dom v7. initGA router
// nepotřebuje – komponentě GoogleAnalytics stačí náhrada useLocation.
jest.mock('react-router-dom', () => ({ useLocation: () => ({ pathname: '/' }) }), { virtual: true });

beforeEach(() => {
  localStorage.clear();
  delete window.gtag;
  delete window.__PRERENDER__;
  window.dataLayer = [];
});

describe('consent', () => {
  test('bez uložené volby je stav neznámý a marketing zakázaný', () => {
    expect(readConsent()).toBeNull();
    expect(consentState()).toBe('unknown');
    expect(hasMarketingConsent()).toBe(false);
  });

  test('výchozí stav Consent Mode je všechno zamítnuto', () => {
    expect(DENIED).toEqual({
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  });

  test('marketing řídí všechny tři reklamní signály zároveň', () => {
    expect(toGtagConsent({ analytics: true, marketing: false })).toEqual({
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  });

  test('uložení volby pošle consent update do gtag', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    saveConsent({ analytics: true, marketing: true });
    expect(calls).toEqual([['consent', 'update', {
      analytics_storage: 'granted', ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'granted',
    }]]);
    expect(consentState()).toBe('granted');
  });

  test('odmítnutí se uloží a stav je denied', () => {
    saveConsent({ analytics: false, marketing: false });
    expect(readConsent()).toMatchObject({ analytics: false, marketing: false });
    expect(consentState()).toBe('denied');
  });

  test('částečný souhlas', () => {
    saveConsent({ analytics: true, marketing: false });
    expect(consentState()).toBe('partial');
  });

  test('poškozená hodnota v úložišti se ignoruje', () => {
    localStorage.setItem('seknuto_consent_v1', '{rozbité');
    expect(readConsent()).toBeNull();
  });
});

describe('initGA a Consent Mode', () => {
  const loadInit = () => {
    let initGA;
    jest.isolateModules(() => {
      process.env.REACT_APP_GA_ID = 'G-TEST123';
      ({ initGA } = require('../components/GoogleAnalytics'));
    });
    return initGA;
  };

  afterEach(() => {
    delete process.env.REACT_APP_GA_ID;
    document.head.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
  });

  test('consent default přijde PŘED config – jinak by první hit odešel s cookies', () => {
    loadInit()();
    const cmds = window.dataLayer.map((a) => `${a[0]}:${a[1]}`);
    const iDefault = cmds.indexOf('consent:default');
    const iConfig = cmds.findIndex((c) => c.startsWith('config:'));
    expect(iDefault).toBeGreaterThanOrEqual(0);
    expect(iDefault).toBeLessThan(iConfig);
    expect(window.dataLayer[iDefault][2]).toMatchObject(DENIED);
  });

  test('uložená volba se použije hned při startu', () => {
    localStorage.setItem('seknuto_consent_v1', JSON.stringify({ version: 1, analytics: true, marketing: false }));
    loadInit()();
    const update = window.dataLayer.find((a) => a[0] === 'consent' && a[1] === 'update');
    expect(update[2]).toMatchObject({ analytics_storage: 'granted', ad_storage: 'denied' });
  });

  test('při prerenderu se značka nenačte (jinak by se v HTML zdvojila)', () => {
    window.__PRERENDER__ = true;
    loadInit()();
    expect(document.head.querySelector('script[src*="googletagmanager"]')).toBeNull();
    expect(window.dataLayer).toHaveLength(0);
  });

  test('značka se vloží jen jednou i při opakovaném volání', () => {
    const initGA = loadInit();
    initGA();
    initGA();
    expect(document.head.querySelectorAll('script[src*="googletagmanager"]')).toHaveLength(1);
  });
});
