import { act } from 'react';
import { createRoot } from 'react-dom/client';
import StickyContactBar from './StickyContactBar';
import Header from './Header';
import { SubmitErrorPanel } from './LeadSubmitStatus';
import { initContactTracking, destroyContactTracking } from '../lib/analytics';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// react-router v7 má jen ESM „exports", které CRA Jest neumí rozřešit –
// pro tyto komponenty stačí Link a aktuální cesta.
let mockPath = '/';
jest.mock('react-router-dom', () => {
  // eslint-disable-next-line global-require
  const React = require('react');
  return {
    Link: ({ to, children, ...rest }) => React.createElement('a', { href: to, ...rest }, children),
    useLocation: () => ({ pathname: mockPath }),
  };
}, { virtual: true });
// Alias „@/lib/utils" v shadcn tlačítku Jest bez craco aliasu nezná
jest.mock('./ui/button', () => {
  // eslint-disable-next-line global-require
  const React = require('react');
  return { Button: ({ children, ...rest }) => React.createElement('button', rest, children) };
});

let container;
let root;

const render = (ui, path = '/') => {
  mockPath = path;
  act(() => {
    root.render(ui);
  });
};

beforeEach(() => {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
  window.dataLayer = [];
  window.gtag = (...args) => window.dataLayer.push(args);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  destroyContactTracking();
  delete window.gtag;
});

const q = (id) => container.querySelector(`[data-testid="${id}"]`);

describe('Mobilní „Zavolat"', () => {
  test('sticky lišta má tel: odkaz vedle poptávky a WhatsAppu', () => {
    render(<StickyContactBar />);
    expect(q('sticky-booking')).not.toBeNull();
    expect(q('sticky-whatsapp')).not.toBeNull();
    const call = q('sticky-call');
    expect(call.getAttribute('href')).toBe('tel:+420730588372');
    expect(call.textContent).toContain('Zavolat');
  });

  test('na /rezervace se lišta neukazuje', () => {
    render(<StickyContactBar />, '/rezervace');
    expect(q('sticky-contact-bar')).toBeNull();
  });

  test('hlavička má na mobilu ikonu telefonu mimo hamburger menu', () => {
    render(<Header />);
    const call = q('header-mobile-call');
    expect(call.getAttribute('href')).toBe('tel:+420730588372');
    expect(call.getAttribute('aria-label')).toBe('Zavolat 730 588 372');
    expect(q('mobile-nav')).toBeNull(); // menu je zavřené, telefon přesto vidět
  });

  test('klik na Zavolat v liště posílá click_phone s lokalitou sticky_bar', () => {
    initContactTracking();
    render(<StickyContactBar />);
    const call = q('sticky-call');
    // jsdom navigaci na tel: neumí – zastavíme ji, listener běží v capture fázi
    call.addEventListener('click', (e) => e.preventDefault());
    act(() => { call.click(); });
    const phoneEvents = JSON.stringify(window.dataLayer);
    expect(phoneEvents).toContain('click_phone');
    expect(phoneEvents).toContain('sticky_bar');
  });
});

describe('SubmitErrorPanel', () => {
  test('nabízí Zkusit znovu, telefon a WhatsApp', () => {
    const onRetry = jest.fn();
    render(<SubmitErrorPanel kind="timeout" onRetry={onRetry} trackLocation="kontakt" />);
    expect(q('submit-error').textContent).toContain('pomaleji');
    expect(q('submit-error-call').getAttribute('href')).toBe('tel:+420730588372');
    expect(q('submit-error-whatsapp').getAttribute('href')).toContain('wa.me/420730588372');
    act(() => { q('submit-error-retry').click(); });
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  test('během opakovaného odesílání je Zkusit znovu zablokované', () => {
    render(<SubmitErrorPanel kind="network" onRetry={() => {}} retrying />);
    expect(q('submit-error-retry').disabled).toBe(true);
  });
});
