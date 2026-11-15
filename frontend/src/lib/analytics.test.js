import {
  track, trackFormStart, trackLead, resetFormTracking, locationOf,
} from './analytics';

describe('analytics.track', () => {
  beforeEach(() => {
    delete window.gtag;
    resetFormTracking();
  });

  test('bez gtag nespadne a tiše nic neudělá', () => {
    expect(() => track('form_start', { form_id: 'rezervace' })).not.toThrow();
  });

  test('když gtag selže, chybu spolkne', () => {
    window.gtag = () => { throw new Error('adblock'); };
    expect(() => track('form_step', { step_number: 2 })).not.toThrow();
  });

  test('předá event i parametry do gtag', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    track('form_step', { form_id: 'rezervace', step_number: 2, step_name: 'Do kdy' });
    expect(calls).toHaveLength(1);
    expect(calls[0][0]).toBe('event');
    expect(calls[0][1]).toBe('form_step');
    expect(calls[0][2]).toMatchObject({ step_number: 2, step_name: 'Do kdy' });
  });

  test('osobní údaje se do GA nikdy nedostanou', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    track('generate_lead', {
      form_id: 'rezervace',
      service_type: 'lawn_mowing',
      customer_name: 'Jan Novák',
      customer_phone: '730588372',
      customer_email: 'jan@email.cz',
      property_address: 'Dvůr Králové',
      notes: 'za domem',
    });
    const params = calls[0][2];
    expect(params).toEqual({ form_id: 'rezervace', service_type: 'lawn_mowing' });
    const blob = JSON.stringify(params);
    ['Jan', '730588372', 'jan@email.cz', 'Dvůr', 'za domem'].forEach((pii) => {
      expect(blob).not.toContain(pii);
    });
  });

  test('prázdné hodnoty se neposílají', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    track('click_phone', { link_location: 'sticky', prazdne: '', nic: null });
    expect(calls[0][2]).toEqual({ link_location: 'sticky' });
  });
});

describe('form_start', () => {
  beforeEach(() => { resetFormTracking(); });

  test('odešle se jen jednou, i při opakovaném volání', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackFormStart();
    trackFormStart();
    trackFormStart();
    expect(calls.filter((c) => c[1] === 'form_start')).toHaveLength(1);
  });

  test('po resetu (nová poptávka) se pošle znovu', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackFormStart();
    resetFormTracking();
    trackFormStart();
    expect(calls.filter((c) => c[1] === 'form_start')).toHaveLength(2);
  });
});

describe('generate_lead', () => {
  test('nese typ služby a kanál, nic osobního', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackLead({ serviceType: 'overgrown', preferredChannel: 'whatsapp' });
    expect(calls[0][2]).toEqual({
      form_id: 'rezervace', service: 'overgrown', service_type: 'overgrown', city: 'neuvedeno',
      form_location: 'rezervace', preferred_channel: 'whatsapp', currency: 'CZK',
    });
  });

  test('nese obec a místo formuláře (audit 11/2026)', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackLead({ serviceType: 'tree_felling', city: 'Trutnov', formLocation: 'kratky-formular:kaceni-stromu-trutnov' });
    expect(calls[0][2]).toMatchObject({
      service: 'tree_felling', city: 'Trutnov', form_location: 'kratky-formular:kaceni-stromu-trutnov',
    });
  });

  test('bez REACT_APP_GADS_ID se konverze Google Ads neposílá', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackLead({ serviceType: 'x', leadId: 'abc' });
    expect(calls.filter((c) => c[1] === 'conversion')).toHaveLength(0);
  });

  test('chybějící údaje nahradí zástupnou hodnotou', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackLead({});
    expect(calls[0][2].service_type).toBe('neuvedeno');
  });

  test('value pošle jen skutečnou kladnou částku', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackLead({ value: 0 });
    trackLead({ value: undefined });
    trackLead({ value: 2500 });
    expect('value' in calls[0][2]).toBe(false);
    expect('value' in calls[1][2]).toBe(false);
    expect(calls[2][2].value).toBe(2500);
  });

  test('kontaktní formulář má vlastní form_id', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackLead({ formId: 'kontakt', serviceType: 'dotaz' });
    expect(calls[0][2].form_id).toBe('kontakt');
  });
});

describe('form_start pro víc formulářů', () => {
  beforeEach(() => { resetFormTracking('rezervace'); resetFormTracking('kontakt'); });

  test('start kontaktu nezablokuje start poptávky', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackFormStart('kontakt');
    trackFormStart('rezervace');
    trackFormStart('kontakt');
    const starts = calls.filter((c) => c[1] === 'form_start').map((c) => c[2].form_id);
    expect(starts).toEqual(['kontakt', 'rezervace']);
  });
});

describe('konverze Google Ads', () => {
  test('s ID a štítkem pošle send_to a transaction_id', () => {
    jest.resetModules();
    process.env.REACT_APP_GADS_ID = 'AW-123';
    process.env.REACT_APP_GADS_LEAD_LABEL = 'abcLabel';
    // eslint-disable-next-line global-require
    const fresh = require('./analytics');
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    fresh.trackLead({ serviceType: 'x', leadId: 'lead-1' });
    const conv = calls.find((c) => c[1] === 'conversion');
    expect(conv[2]).toMatchObject({ send_to: 'AW-123/abcLabel', transaction_id: 'lead-1', currency: 'CZK' });
    delete process.env.REACT_APP_GADS_ID;
    delete process.env.REACT_APP_GADS_LEAD_LABEL;
  });
});

describe('kliky na kontakty', () => {
  test('tel: pošle click_call i click_phone, mailto click_email', () => {
    const { initContactTracking, destroyContactTracking } = require('./analytics'); // eslint-disable-line global-require
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    initContactTracking();
    document.body.innerHTML = '<main><a href="tel:+420730588372">x</a><a href="mailto:info@seknuto.cz">m</a></main>';
    document.querySelectorAll('a').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
    document.querySelectorAll('a').forEach((a) => a.click());
    const names = calls.map((c) => c[1]);
    expect(names).toEqual(expect.arrayContaining(['click_call', 'click_phone', 'click_email']));
    destroyContactTracking();
  });
});

describe('locationOf', () => {
  const place = (html) => {
    document.body.innerHTML = html;
    return document.querySelector('a');
  };

  test('výslovný data-track-location má přednost', () => {
    expect(locationOf(place('<header><div data-track-location="hero"><a href="tel:1">x</a></div></header>'))).toBe('hero');
  });

  test('hlavičku a patičku pozná sám', () => {
    expect(locationOf(place('<header><a href="tel:1">x</a></header>'))).toBe('header');
    expect(locationOf(place('<footer><a href="https://wa.me/1">x</a></footer>'))).toBe('footer');
  });

  test('jinak použije stránku z URL', () => {
    window.history.pushState({}, '', '/kontakt');
    expect(locationOf(place('<main><a href="tel:1">x</a></main>'))).toBe('kontakt');
    window.history.pushState({}, '', '/');
    expect(locationOf(place('<main><a href="tel:1">x</a></main>'))).toBe('home');
  });
});
