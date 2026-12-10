import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { ALL_SERVICES, CITIES, BLOG_LINKS, PHONE, PHONE_HREF, EMAIL, WA_HREF } from './siteData';
import { KRYSTOF, toTelHref, emailWithBreak } from '../../data/contacts';
import { HOURS, hoursText } from '../../config/business';
import { openConsentSettings } from '../../lib/consent';

export default function SiteFooter() {
  return (
    <footer className="b-ftr" data-testid="footer">
      <div className="b-wrap">
        <div className="b-ftr-grid">
          <div>
            <Link to="/" className="b-brand" data-testid="footer-logo" aria-label="SeknuTo.cz – úvod">
              <img src="/logo192.png" alt="" width="40" height="40" loading="lazy" />
              <span>Seknu<span className="to">To</span><span className="cz">.cz</span></span>
            </Link>
            <p style={{ margin: '18px 0 22px', maxWidth: 340 }}>Zahradnické služby a sekání trávy ve Dvoře Králové nad Labem a okolí do 50 km. Bezplatná prohlídka, cena předem.</p>
            <address data-testid="footer-business-info">
              <strong style={{ color: 'var(--fg)' }}>Dušan Macháček</strong>
              <a href={PHONE_HREF} className="tel" data-testid="footer-phone">{PHONE}</a>
              <a href={`mailto:${EMAIL}`} data-testid="footer-email">{EMAIL}</a>
              <a href={WA_HREF} target="_blank" rel="noopener noreferrer" data-testid="footer-whatsapp" style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}><MessageCircle size={16} aria-hidden="true" /> Napsat na WhatsApp</a>
              <span>Fibichova 1294, 544 01 Dvůr Králové nad Labem</span>
              <span>IČO: 24889229</span>
            </address>
            <address data-testid="footer-krystof" style={{ marginTop: 18 }}>
              <strong style={{ color: 'var(--fg)' }}>{KRYSTOF.name}</strong>
              <span>{KRYSTOF.role}</span>
              {KRYSTOF.phone && <a href={toTelHref(KRYSTOF.phone)}>{KRYSTOF.phoneDisplay}</a>}
              <a href={`mailto:${KRYSTOF.email}`}>{emailWithBreak(KRYSTOF.email)}</a>
            </address>
          </div>
          <div>
            <h2>Služby</h2>
            <ul>
              {ALL_SERVICES.map((s) => <li key={s.to}><Link to={s.to}>{s.name}</Link></li>)}
              <li><Link to="/sluzby" style={{ color: 'var(--g-lt)' }}>Všechny služby</Link></li>
            </ul>
          </div>
          <div>
            <h2>Kde sekáme</h2>
            <ul>
              {CITIES.map((c) => <li key={c.to}><Link to={c.to}>Sekání trávy {c.name}</Link></li>)}
              <li><Link to="/zahradnik-dvur-kralove">Zahradník Dvůr Králové</Link></li>
              <li><Link to="/travni-koberec-hradec-kralove">Travní koberec Hradec Králové</Link></li>
              <li><Link to="/kaceni-stromu-hradec-kralove">Kácení stromů Hradec Králové</Link></li>
              <li><Link to="/kaceni-stromu-trutnov">Kácení stromů Trutnov</Link></li>
            </ul>
          </div>
          <div>
            <h2>SeknuTo.cz</h2>
            <ul>
              <li><Link to="/rezervace">Bezplatná prohlídka</Link></li>
              <li><Link to="/cenik">Ceník a jak to funguje</Link></li>
              <li><Link to="/nase-prace">Naše práce</Link></li>
              <li><Link to="/blog">Zahradní blog</Link></li>
              <li><Link to="/o-nas">O nás</Link></li>
              <li><Link to="/kontakt">Kontakt</Link></li>
            </ul>
            <h2 style={{ marginTop: 28 }}>Rady z blogu</h2>
            <ul>
              {BLOG_LINKS.map((b) => <li key={b.to}><Link to={b.to}>{b.name}</Link></li>)}
            </ul>
            <h2 style={{ marginTop: 28 }}>Pracovní doba</h2>
            <ul>
              {HOURS.map((h) => (
                <li key={h.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                  <span>{h.label}</span><span style={{ color: h.opens ? 'var(--fg)' : undefined, whiteSpace: 'nowrap' }}>{hoursText(h)}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} SeknuTo.cz · Zahradnické služby Dvůr Králové nad Labem</span>
          <span style={{ display: 'flex', gap: 18, flexWrap: 'wrap' }}>
            <Link to="/gdpr">Ochrana osobních údajů</Link>
            <Link to="/obchodni-podminky">Obchodní podmínky</Link>
            <button type="button" onClick={openConsentSettings} className="b-ftr-btn" data-testid="footer-cookie-settings">Nastavení cookies</button>
          </span>
        </div>
      </div>
    </footer>
  );
}
