import { Link } from 'react-router-dom';
import { Tag, ArrowRight } from 'lucide-react';

/**
 * Blok „Orientační cena“ u služeb (audit 13. 11. 2026, bod 3h).
 *
 * Čísla se smí brát jen z ceníku v kódu (PricingPage). Ten záměrně žádné
 * částky nemá (pravidlo značky: žádné Kč na webu), proto tu žádné číslo není.
 * Kdyby ceník jednou dostal částky, doplňte je sem z jednoho místa – nevymýšlet.
 *
 * Text „cena předem“ bez slova „písemně“: cenu neposíláme vždy písemně
 * (rozhodnutí majitele 11/2026, viz TrustLine).
 */
export const PRICE_HINT_TEXT = 'Cenu řekneme předem po obhlídce zdarma – nebo z fotky přes WhatsApp. Bez závazku a bez skrytých poplatků.';

const PriceHint = ({ service, className = '' }) => (
  <div
    className={`rounded-2xl border border-[#3FA34D]/30 bg-[#F0FDF4] p-5 flex items-start gap-3 ${className}`}
    data-testid="price-hint"
  >
    <Tag className="w-5 h-5 text-[#2E8B3E] shrink-0 mt-0.5" aria-hidden="true" />
    <div>
      <p className="font-bold text-gray-900 mb-1">Orientační cena{service ? ` – ${service}` : ''}</p>
      <p className="text-gray-800">{PRICE_HINT_TEXT}</p>
      <Link
        to="/cenik"
        className="inline-flex items-center gap-1.5 mt-2 font-semibold text-[#2E8B3E] hover:underline"
        data-track-location="price-hint"
      >
        Jak se počítá cena – ceník
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </Link>
    </div>
  </div>
);

export default PriceHint;
