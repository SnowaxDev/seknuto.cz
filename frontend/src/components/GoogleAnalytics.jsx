import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { DENIED, readConsent, toGtagConsent } from '../lib/consent';

// Google Analytics Measurement ID - nastavte v .env jako REACT_APP_GA_ID
const GA_MEASUREMENT_ID = process.env.REACT_APP_GA_ID;

let initialized = false;
// Měl návštěvník analytiku povolenou už při načtení? (pak page_view po souhlasu neopakujeme)
let analyticsGrantedAtLoad = false;

// Initialize Google Analytics
export const initGA = () => {
  if (!GA_MEASUREMENT_ID) {
    return; // Tiše ignorovat pokud GA není nakonfigurováno
  }
  // Při prerenderu značku nenačítáme: <script> přidaný do <head> by se uložil
  // do HTML každé stránky a React by ho u návštěvníka přidal znovu – značka
  // Google by se pak načítala dvakrát.
  if (window.__PRERENDER__ || initialized) return;
  initialized = true;

  // Initialize gtag
  window.dataLayer = window.dataLayer || [];
  window.gtag = function() {
    window.dataLayer.push(arguments);
  };

  // Consent Mode v2: výchozí stav MUSÍ přijít před 'config', jinak by první
  // hit odešel ještě se zapnutými cookies. wait_for_update dá liště čas.
  window.gtag('consent', 'default', { ...DENIED, wait_for_update: 500 });
  const stored = readConsent();
  if (stored) window.gtag('consent', 'update', toGtagConsent(stored));
  analyticsGrantedAtLoad = !!stored?.analytics;
  // Jediný posluchač i při opakovaném načtení modulu (HMR, testy)
  window.removeEventListener('seknuto:consent', window.__seknutoGaOnConsent);
  window.__seknutoGaOnConsent = onConsent;
  window.addEventListener('seknuto:consent', onConsent);

  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID, {
    send_page_view: false // We'll send page views manually for SPA
  });

  // Load gtag script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
};

// ─── Page view ───────────────────────────────────────────────────────────────
// Audit 11/2026: 70 % relací mělo v GA vstupní stránku „(not set)“. Příčiny:
//  1) page_view šel přes opakované gtag('config') s UA parametrem page_path a
//     titulkem z ručního seznamu (většina stránek = „SeknuTo.cz“);
//  2) po kliknutí na „Přijmout“ se page_view znovu neposlal – relace s cookies
//     tak začala až klikem/scrollem, bez page_view → (not set).
// Teď: event page_view s page_location a skutečným titulkem (počkáme, až ho
// react-helmet nastaví) a po udělení souhlasu page_view aktuální stránky znovu.

const TITLE_WAIT_MS = 1500;
let lastSentTitle = null;
let pending = null; // { timer, observer, send }

const sendPageView = (title) => {
  if (!GA_MEASUREMENT_ID || typeof window.gtag !== 'function') return;
  lastSentTitle = title;
  window.gtag('event', 'page_view', {
    page_location: window.location.href,
    page_path: window.location.pathname,
    page_title: title,
  });
};

const flushPending = () => {
  if (pending) pending.send();
};

export const trackPageView = () => {
  if (!GA_MEASUREMENT_ID || typeof window === 'undefined' || window.__PRERENDER__) return;
  flushPending(); // předchozí stránka se nesmí ztratit, i když titulek nedorazil
  const prevTitle = lastSentTitle ?? document.title;
  let done = false;
  const send = () => {
    if (done) return;
    done = true;
    clearTimeout(timer);
    observer?.disconnect();
    pending = null;
    sendPageView(document.title);
  };
  // Titulek nastaví react-helmet až po vykreslení (u lazy stránek i po stažení
  // chunku). Čekáme na jeho změnu, nejdéle TITLE_WAIT_MS.
  const titleEl = document.querySelector('title');
  const observer = titleEl && typeof MutationObserver !== 'undefined'
    ? new MutationObserver(() => { if (document.title && document.title !== prevTitle) send(); })
    : null;
  observer?.observe(document.head, { childList: true, subtree: true, characterData: true });
  const timer = setTimeout(send, TITLE_WAIT_MS);
  pending = { send };
};

// Návštěvník odchází dřív, než titulek dorazil → odeslat hned
if (typeof window !== 'undefined') {
  window.addEventListener('pagehide', flushPending);
  document.addEventListener?.('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPending();
  });
}

// Po udělení souhlasu s analytikou pošleme page_view aktuální stránky znovu –
// teprve s ním GA založí relaci se vstupní stránkou (jinak „(not set)“).
const onConsent = (e) => {
  const choice = e?.detail;
  if (!choice?.analytics || analyticsGrantedAtLoad) return;
  analyticsGrantedAtLoad = true;
  if (pending) return; // page_view ještě neodešel – odejde už s cookies
  sendPageView(document.title);
};
// Track custom events
export const trackEvent = (action, category, label, value) => {
  if (!GA_MEASUREMENT_ID || !window.gtag) return;
  
  window.gtag('event', action, {
    event_category: category,
    event_label: label,
    value: value
  });
};

// Predefined events for SeknuTo.cz
export const gaEvents = {
  // Booking funnel
  bookingStarted: () => trackEvent('booking_started', 'booking', 'form_opened'),
  bookingStepCompleted: (step) => trackEvent('booking_step_completed', 'booking', `step_${step}`),
  bookingSubmitted: (service, price) => trackEvent('booking_submitted', 'booking', service, price),
  
  // Lead generation
  newsletterSubscribed: () => trackEvent('newsletter_signup', 'lead', 'popup'),
  couponApplied: (code) => trackEvent('coupon_applied', 'conversion', code),
  
  // Contact
  phoneClicked: () => trackEvent('phone_click', 'contact', 'header'),
  whatsappClicked: () => trackEvent('whatsapp_click', 'contact', 'float_button'),
  contactFormSubmitted: () => trackEvent('contact_form', 'lead', 'submitted'),
  
  // Navigation
  ctaClicked: (location) => trackEvent('cta_click', 'navigation', location),
  serviceViewed: (service) => trackEvent('service_view', 'engagement', service),
};

// React component for automatic page tracking
const GoogleAnalytics = () => {
  const location = useLocation();

  useEffect(() => {
    initGA();
  }, []);

  useEffect(() => {
    trackPageView();
  }, [location.pathname]);

  return null; // This component doesn't render anything
};

export default GoogleAnalytics;
