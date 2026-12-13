import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ClipboardList, MessageCircle, Phone } from 'lucide-react';
import { WHATSAPP_HREF, TEL_HREF, PHONE_DISPLAY } from '../config/contact';

/**
 * Mobilní lišta přilepená dole: poptávka, Zavolat a WhatsApp.
 *
 * Tlačítko „Zavolat" tu dřív záměrně chybělo a telefon byl na mobilu schovaný
 * v hamburger menu. Jenže velká část zákazníků na mobilu chce prostě zavolat –
 * a když tlačítko nenajdou, odejdou ke konkurenci. Proto je tu jedním ťuknutím
 * (tel: odkaz). Klik měří globální listener v lib/analytics.js jako
 * click_phone s location „sticky_bar" (podle data-track-location).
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

  return (
    <div
      className="sticky-contact-bar md:hidden"
      data-track-location="sticky_bar"
      data-testid="sticky-contact-bar"
    >
      <Link
        to="/rezervace"
        className="flex-1 flex items-center justify-center gap-2 bg-[#2E8B3E] text-white font-semibold rounded-xl min-h-[48px] px-4 active:bg-[#256F32]"
        data-testid="sticky-booking"
      >
        <ClipboardList className="w-5 h-5 shrink-0" aria-hidden="true" />
        {/* Na běžných telefonech (pod 470 px) by se tři tlačítka nevešla */}
        <span className="whitespace-nowrap"><span className="hidden min-[470px]:inline">Nezávazná </span>poptávka</span>
      </Link>
      <a
        href={TEL_HREF}
        className="flex items-center justify-center gap-1.5 bg-white border-2 border-[#2E8B3E] text-[#1B4332] font-semibold rounded-xl min-h-[48px] px-3 shrink-0 active:bg-[#F0FDF4]"
        aria-label={`Zavolat ${PHONE_DISPLAY}`}
        data-testid="sticky-call"
      >
        <Phone className="w-5 h-5" aria-hidden="true" />
        Zavolat
      </a>
      <a
        href={WHATSAPP_HREF}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-center gap-1.5 bg-[#25D366] text-[#0b3d1f] font-semibold rounded-xl min-h-[48px] px-3 shrink-0"
        aria-label="Napsat na WhatsApp"
        data-testid="sticky-whatsapp"
      >
        <MessageCircle className="w-5 h-5" aria-hidden="true" />
        <span className="hidden min-[400px]:inline">WhatsApp</span>
      </a>
    </div>
  );
};

export default StickyContactBar;
