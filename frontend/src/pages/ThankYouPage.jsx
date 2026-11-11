import { Link, useLocation } from 'react-router-dom';
import { Check, MessageCircle, Phone, ArrowRight } from 'lucide-react';
import SEOHead from '../components/SEOHead';
import { TEL_HREF, PHONE_DISPLAY, whatsappHref } from '../config/contact';

/**
 * /dekujeme – děkovací stránka po úspěšně odeslané poptávce.
 *
 * Sem se přesměrovává AŽ po 2xx odpovědi API (rezervace i krátký formulář),
 * konverze generate_lead se posílá ještě před přesměrováním. Samotné
 * zobrazení stránky proto konverzí NENÍ – přímý vstup nebo obnovení stránky
 * nic nezapočítá.
 *
 * noindex: meta robots + X-Robots-Tag ve vercel.json. Do sitemapy nepatří.
 */
const ThankYouPage = () => {
  const { state } = useLocation();
  const bookingNumber = state?.bookingNumber || '';
  const photoFailed = !!state?.photoFailed;
  const waText = bookingNumber
    ? `Dobrý den, posílám doplnění k poptávce č. ${bookingNumber}: `
    : 'Dobrý den, posílám doplnění k poptávce: ';

  return (
    <div className="min-h-screen pt-28 pb-16 bg-gradient-to-b from-[#F0FDF4] to-white" data-testid="thank-you-page">
      <SEOHead
        title="Děkujeme za poptávku | SeknuTo.cz"
        description="Poptávka dorazila. Ozveme se do 24 hodin a domluvíme bezplatnou obhlídku."
        canonical="https://seknuto.cz/dekujeme"
        keywords=""
        noindex
      />
      <div className="max-w-xl mx-auto px-4 text-center">
        <div className="w-16 h-16 bg-[#3FA34D] rounded-full flex items-center justify-center mx-auto mb-4">
          <Check className="w-8 h-8 text-white" aria-hidden="true" />
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-[#222222] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
          Děkujeme, poptávka dorazila
        </h1>
        {bookingNumber && (
          <p className="text-[#4B5563] mb-1" data-testid="booking-number">
            Číslo poptávky: <strong className="text-[#222222] tracking-wide">{bookingNumber}</strong>
          </p>
        )}
        <p className="text-lg text-[#374151] mb-2">
          <strong>Ozveme se do 24 hodin</strong>, obvykle dřív.
        </p>
        <p className="text-[#4B5563] mb-6">
          Domluvíme bezplatnou obhlídku a cenu vám řekneme předem.
        </p>

        {photoFailed && (
          <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mb-6" data-testid="photo-failed">
            Poptávka je uložená, jen fotku se nepodařilo nahrát. Pošlete ji prosím přes WhatsApp.
          </p>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-8" data-track-location="dekujeme">
          <a
            href={whatsappHref(waText)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] text-[#0b3d1f] font-semibold h-12 px-6"
            data-testid="thanks-whatsapp"
          >
            <MessageCircle className="w-5 h-5" aria-hidden="true" />
            Napsat na WhatsApp
          </a>
          <a
            href={TEL_HREF}
            className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#2E8B3E] text-[#2E8B3E] font-semibold h-12 px-6"
            data-testid="thanks-call"
          >
            <Phone className="w-5 h-5" aria-hidden="true" />
            Volat {PHONE_DISPLAY}
          </a>
        </div>

        <Link
          to="/nase-prace"
          className="inline-flex items-center gap-2 text-[#2E8B3E] font-semibold hover:underline"
          data-testid="thanks-gallery"
        >
          Mezitím se podívejte na naši práci
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
};

export default ThankYouPage;
