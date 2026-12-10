import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarCheck, MessageCircle } from 'lucide-react';
import { WHATSAPP_HREF } from '../config/contact';
import { BookLink } from './brand/booking';

/**
 * Mobilní lišta přilepená dole.
 *
 * Záměrně tu NENÍ tlačítko „Zavolat". Telefon není kanál, který bychom
 * zvládali spolehlivě obsluhovat – zmeškaný hovor vypadá navenek hůř než
 * žádné tlačítko a v reklamě by se za něj platilo zbytečně. Zákazníka proto
 * posíláme tam, kde poptávka neuteče: bezplatná prohlídka (sdílené okno
 * výběru termínu, odkaz vede na /rezervace) nebo WhatsApp.
 * Telefonní číslo zůstává v hlavičce, patičce i na kontaktech pro ty, kdo
 * opravdu chtějí volat.
 *
 * Na /rezervace se lišta neukazuje vůbec – tam je poptávkový formulář
 * samotným obsahem stránky a lišta by překrývala jeho tlačítka.
 */
const StickyContactBar = () => {
  const { pathname } = useLocation();

  const hidden = pathname.startsWith('/admin') || pathname.startsWith('/rezervace');

  // Uvolnit místo pod obsahem, ať lišta nepřekrývá patičku.
  useEffect(() => {
    const cls = 'has-sticky-bar';
    document.body.classList.toggle(cls, !hidden);
    return () => document.body.classList.remove(cls);
  }, [hidden]);

  if (hidden) return null;

  // Barvy přebíjí inline styl – základ (.sticky-contact-bar v index.css) je světlý
  const bar = {
    background: 'rgba(18, 21, 18, 0.94)',
    borderTop: '1px solid var(--line)',
    boxShadow: '0 -10px 30px -12px rgba(0, 0, 0, 0.6)',
    gap: 8,
  };
  const btn = { minHeight: 48, padding: '0 14px', fontSize: 15, gap: 8 };

  return (
    <div
      className="sticky-contact-bar md:hidden"
      style={bar}
      data-track-location="sticky_bar"
      data-testid="sticky-contact-bar"
    >
      <BookLink
        className="b-btn b-btn-primary sm"
        style={{ ...btn, flex: '1 1 auto', minWidth: 0 }}
        data-testid="sticky-booking"
      >
        <CalendarCheck aria-hidden="true" />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>Prohlídka zdarma</span>
      </BookLink>
      <a
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className="b-btn b-btn-ghost sm"
        style={{ ...btn, flex: 'none' }}
        aria-label="Napsat na WhatsApp"
        data-testid="sticky-whatsapp"
      >
        <MessageCircle aria-hidden="true" />
        WhatsApp
      </a>
    </div>
  );
};

export default StickyContactBar;
