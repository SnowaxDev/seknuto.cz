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
    trackLead({ serviceType: 'overgrown', preferredChannel: 'whatsapp', leadSource: 'ai' });
    expect(calls[0][2]).toEqual({
      form_id: 'rezervace', service_type: 'overgrown', preferred_channel: 'whatsapp', lead_source: 'ai', currency: 'CZK',
    });
  });

  test('lead_source nese odpověď „Jak jste se o nás dozvěděli?“', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackLead({ serviceType: 'tree_felling', leadSource: 'google_maps' });
    trackLead({ serviceType: 'tree_felling' });
    expect(calls[0][2].lead_source).toBe('google_maps');
    expect(calls[1][2].lead_source).toBe('neuvedeno');
  });

  test('chybějící údaje nahradí zástupnou hodnotou', () => {
    const calls = [];
    window.gtag = (...args) => calls.push(args);
    trackLead({});
    expect(calls[0][2].service_type).toBe('neuvedeno');
    expect(calls[0][2].lead_source).toBe('neuvedeno');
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
