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

describe('page_view (audit 11/2026 – vstupní stránka „(not set)“)', () => {
  const load = () => {
    let mod;
    jest.isolateModules(() => {
      process.env.REACT_APP_GA_ID = 'G-TEST123';
      mod = require('../components/GoogleAnalytics');
    });
    return mod;
  };
  const pageViews = () => window.dataLayer.filter((a) => a[0] === 'event' && a[1] === 'page_view');

  beforeEach(() => {
    jest.useFakeTimers();
    document.title = 'SeknuTo.cz – Sekání trávy Dvůr Králové nad Labem';
    if (!document.querySelector('title')) document.head.appendChild(document.createElement('title'));
  });
  afterEach(() => {
    jest.useRealTimers();
    delete process.env.REACT_APP_GA_ID;
    document.head.querySelectorAll('script[src*="googletagmanager"]').forEach((s) => s.remove());
  });

  test('page_view jde jako event s page_location, ne opakovaným config', async () => {
    const { initGA, trackPageView } = load();
    initGA();
    trackPageView();
    jest.advanceTimersByTime(2000);
    expect(pageViews()).toHaveLength(1);
    expect(pageViews()[0][2]).toMatchObject({ page_location: window.location.href });
    expect(window.dataLayer.filter((a) => a[0] === 'config')).toHaveLength(1);
  });

  test('titulek se vezme až po nastavení stránkou (react-helmet), ne z index.html', async () => {
    const { initGA, trackPageView } = load();
    initGA();
    trackPageView();
    document.title = 'Kácení stromů Dvůr Králové – i rizikové | SeknuTo.cz';
    await Promise.resolve(); // MutationObserver se doručí v mikroúloze
    expect(pageViews()).toHaveLength(1);
    expect(pageViews()[0][2].page_title).toBe('Kácení stromů Dvůr Králové – i rizikové | SeknuTo.cz');
  });

  test('po souhlasu s analytikou odejde page_view aktuální stránky znovu', () => {
    const { initGA, trackPageView } = load();
    initGA();
    trackPageView();
    jest.advanceTimersByTime(2000);
    saveConsent({ analytics: true, marketing: true });
    expect(pageViews()).toHaveLength(2);
    // druhý souhlas (změna v nastavení) už page_view neopakuje
    saveConsent({ analytics: true, marketing: false });
    expect(pageViews()).toHaveLength(2);
  });

  test('kdo měl souhlas uložený z dřívějška, nedostane page_view dvakrát', () => {
    localStorage.setItem('seknuto_consent_v1', JSON.stringify({ version: 1, analytics: true, marketing: true }));
    const { initGA, trackPageView } = load();
    initGA();
    trackPageView();
    jest.advanceTimersByTime(2000);
    saveConsent({ analytics: true, marketing: true });
    expect(pageViews()).toHaveLength(1);
  });
});
