import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { DENIED, readConsent, toGtagConsent } from '../lib/consent';

// Google Analytics Measurement ID - nastavte v .env jako REACT_APP_GA_ID
const GA_MEASUREMENT_ID = process.env.REACT_APP_GA_ID;
// Google Ads (AW-…) – nepovinné. Když je nastavené, konverze z poptávky jde
// do Ads přímo (send_to), nejen přes import z GA4. Viz docs/MERENI.md.
const GADS_ID = process.env.REACT_APP_GADS_ID;
// Značka se načítá s ID, které je k dispozici (GA4 má přednost)
const TAG_ID = GA_MEASUREMENT_ID || GADS_ID;

let initialized = false;

// Initialize Google Analytics
export const initGA = () => {
  if (!TAG_ID) {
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

  window.gtag('js', new Date());
  if (GA_MEASUREMENT_ID) {
    window.gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false // We'll send page views manually for SPA
    });
  }
  // Ads tag: bez souhlasu (ad_storage denied) posílá jen anonymní pingy
  // podle Consent Mode v2; gclid si s url_passthrough předá i bez cookies.
  if (GADS_ID) {
    window.gtag('config', GADS_ID, { url_passthrough: true });
  }

  // Load gtag script
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${TAG_ID}`;
  document.head.appendChild(script);
};

// Track page views
export const trackPageView = (path, title) => {
  if (!GA_MEASUREMENT_ID || !window.gtag) return;
  
  window.gtag('config', GA_MEASUREMENT_ID, {
    page_path: path,
    page_title: title
  });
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
    // Track page view on route change
    const pageTitles = {
      '/': 'Domů - SeknuTo.cz',
      '/sluzby': 'Služby - SeknuTo.cz',
      '/cenik': 'Ceník - SeknuTo.cz',
      '/rezervace': 'Rezervace - SeknuTo.cz',
      '/o-nas': 'O nás - SeknuTo.cz',
      '/kontakt': 'Kontakt - SeknuTo.cz',
    };
    
    trackPageView(location.pathname, pageTitles[location.pathname] || 'SeknuTo.cz');
  }, [location]);

  return null; // This component doesn't render anything
};

export default GoogleAnalytics;
