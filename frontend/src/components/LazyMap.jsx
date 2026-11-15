import { useState } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';
import { GOOGLE_BUSINESS_URL } from '../config/contact';

/**
 * Mapa sídla, která nic nestahuje, dokud o ni návštěvník nestojí.
 *
 * Iframe Google Map má přes 1 MB skriptů a nastavuje cookies Googlu – načíst
 * ho hned by zhoršilo rychlost /kontakt i soulad s cookie lištou. Proto se
 * mapa vloží až po kliknutí; do té doby je tu lehký zástupný blok s adresou.
 */
const ADDRESS = 'Fibichova 1294, 544 01 Dvůr Králové nad Labem';
const EMBED = `https://maps.google.com/maps?q=${encodeURIComponent(`SeknuTo.cz, ${ADDRESS}`)}&z=14&output=embed`;
const OPEN = GOOGLE_BUSINESS_URL || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`;

const LazyMap = () => {
  const [show, setShow] = useState(false);

  return (
    <div className="rounded-2xl overflow-hidden border border-gray-100 bg-[#F0FDF4] aspect-[4/3] sm:aspect-[16/9] relative" data-testid="lazy-map">
      {show ? (
        <iframe
          title="Mapa – SeknuTo.cz, Dvůr Králové nad Labem"
          src={EMBED}
          className="absolute inset-0 w-full h-full border-0"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
          data-testid="lazy-map-iframe"
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6">
          <MapPin className="w-10 h-10 text-[#3FA34D] mb-3" aria-hidden="true" />
          <p className="font-semibold text-[#222222]">{ADDRESS}</p>
          <p className="text-sm text-[#4B5563] mb-4">Působíme do 50 km od Dvora Králové nad Labem</p>
          <div className="flex flex-wrap gap-3 justify-center">
            <button
              type="button"
              onClick={() => setShow(true)}
              className="rounded-full bg-[#2E8B3E] hover:bg-[#256F32] text-white font-semibold px-5 h-11"
              data-testid="lazy-map-show"
            >
              Zobrazit mapu
            </button>
            <a
              href={OPEN}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-[#2E8B3E] text-[#2E8B3E] font-semibold px-5 h-11"
            >
              Otevřít v Mapách Google
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
            </a>
          </div>
          <p className="text-xs text-gray-500 mt-3">Mapa se načte z Google až po kliknutí.</p>
        </div>
      )}
    </div>
  );
};

export default LazyMap;
