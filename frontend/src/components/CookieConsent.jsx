import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { readConsent, saveConsent } from '../lib/consent';

/**
 * Cookie lišta (Google Consent Mode v2).
 *
 * Tři volby na jedné úrovni – „Přijmout vše", „Odmítnout", „Nastavení".
 * Odmítnutí musí být stejně snadné jako přijetí; schovat ho do nastavení by
 * nebylo v souladu s pokyny ÚOOÚ ani EDPB.
 *
 * Záměrně malá lišta, ne modální okno: neblokuje obsah ani LCP a na mobilu
 * sedí NAD sticky lištou Poptávka / WhatsApp (viz .cookie-consent v index.css).
 */
const CookieConsent = () => {
  const [open, setOpen] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);

  useEffect(() => {
    // Do prerenderovaného HTML lišta nepatří – každý by ji tam viděl i po volbě
    if (window.__PRERENDER__) return undefined;

    const stored = readConsent();
    if (stored) {
      setAnalytics(stored.analytics);
      setMarketing(stored.marketing);
    } else {
      // Až po vykreslení obsahu, ať lišta nesoupeří o LCP s hlavním nadpisem
      const t = window.setTimeout(() => setOpen(true), 800);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, []);

  // Odkaz „Nastavení cookies" v patičce otevře lištu i po uložené volbě
  useEffect(() => {
    const reopen = () => {
      const stored = readConsent();
      if (stored) { setAnalytics(stored.analytics); setMarketing(stored.marketing); }
      setShowSettings(true);
      setOpen(true);
    };
    window.addEventListener('seknuto:open-consent', reopen);
    return () => window.removeEventListener('seknuto:open-consent', reopen);
  }, []);

  const decide = (choice) => {
    saveConsent(choice);
    setOpen(false);
    setShowSettings(false);
  };

  if (!open) return null;

  // Tmavý brand. Pozice (nad sticky lištou na mobilu, vlevo dole na desktopu)
  // zůstává z .cookie-consent v index.css – inline se přebíjí jen vzhled.
  const panel = {
    background: 'var(--bg-2)',
    border: '1px solid var(--line)',
    boxShadow: '0 20px 50px -18px rgba(0, 0, 0, 0.75)',
    color: 'var(--fg)',
    borderRadius: 'var(--r)',
  };
  const row = { display: 'flex', alignItems: 'flex-start', gap: 8, fontSize: 12, lineHeight: 1.45, color: 'var(--fg-2)', cursor: 'pointer' };
  const check = { marginTop: 2, accentColor: 'var(--g)', flex: 'none' };
  const strong = { color: 'var(--fg)', fontWeight: 600 };
  const btn = { flex: '1 1 7rem', minHeight: 42, padding: '0 14px', fontSize: 14 };

  return (
    <div
      className="cookie-consent"
      style={panel}
      role="dialog"
      aria-live="polite"
      aria-label="Nastavení cookies"
      data-testid="cookie-consent"
    >
      <div style={{ maxWidth: '48rem', margin: '0 auto' }}>
        <p style={{ margin: 0, fontSize: 13, lineHeight: 1.45, color: 'var(--fg-2)' }}>
          Cookies používáme k měření návštěvnosti a vyhodnocení reklamy. Bez souhlasu se
          nic takového neukládá.{' '}
          <Link to="/gdpr#cookies" className="b-link" style={{ fontWeight: 500 }}>Více informací</Link>
        </p>

        {showSettings && (
          <div style={{ marginTop: 10, display: 'grid', gap: 8 }} data-testid="cookie-settings">
            <label style={{ ...row, color: 'var(--fg-3)', cursor: 'default' }}>
              <input type="checkbox" checked disabled style={check} />
              <span><strong style={{ color: 'var(--fg-2)', fontWeight: 600 }}>Nezbytné</strong> – chod webu a uložení této volby. Vždy zapnuté.</span>
            </label>
            <label style={row}>
              <input
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                style={check}
                data-testid="consent-analytics"
              />
              <span><strong style={strong}>Analytické</strong> – Google Analytics: kolik lidí web navštíví a co je zajímá.</span>
            </label>
            <label style={row}>
              <input
                type="checkbox"
                checked={marketing}
                onChange={(e) => setMarketing(e.target.checked)}
                style={check}
                data-testid="consent-marketing"
              />
              <span><strong style={strong}>Marketingové</strong> – Google Ads: vyhodnocení, která reklama přivedla poptávku.</span>
            </label>
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
          <button
            type="button"
            onClick={() => decide({ analytics: true, marketing: true })}
            className="b-btn b-btn-primary sm"
            style={btn}
            data-testid="consent-accept"
          >
            Přijmout vše
          </button>
          <button
            type="button"
            onClick={() => decide({ analytics: false, marketing: false })}
            className="b-btn b-btn-ghost sm"
            style={btn}
            data-testid="consent-reject"
          >
            Odmítnout
          </button>
          {showSettings ? (
            <button
              type="button"
              onClick={() => decide({ analytics, marketing })}
              className="b-btn b-btn-ghost sm"
              style={{ ...btn, boxShadow: 'inset 0 0 0 1.5px var(--g)', color: 'var(--g-lt)' }}
              data-testid="consent-save"
            >
              Uložit volbu
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              className="b-btn sm"
              style={{ ...btn, background: 'transparent', color: 'var(--fg-2)', textDecoration: 'underline', textUnderlineOffset: 3 }}
              data-testid="consent-settings"
            >
              Nastavení
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CookieConsent;
