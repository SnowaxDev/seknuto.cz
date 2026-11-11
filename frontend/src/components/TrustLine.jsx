import { REVIEWS } from '../config/contact';

/**
 * Prvky důvěry nad hlavním tlačítkem poptávky (audit 11/2026).
 * Hodnocení se bere z REVIEWS (Firmy.cz) – nic nevymýšlet ani nezaokrouhlovat.
 * „Cena předem“ bez slova „písemně“: cenu neposíláme vždy písemně
 * (rozhodnutí majitele 11/2026).
 */
export const TRUST_POINTS = ['Obhlídka zdarma', 'Cena předem', 'Ozveme se do 24 h'];

const ratingCz = String(REVIEWS.rating).replace('.', ',');

export const TrustLine = ({ className = '', dark = false }) => (
  <div className={`text-sm ${dark ? 'text-white/85' : 'text-gray-700'} ${className}`} data-testid="trust-line">
    <p>
      <a
        href={REVIEWS.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`font-semibold hover:underline ${dark ? 'text-white' : 'text-gray-900'}`}
      >
        {ratingCz} <span className="text-amber-500" aria-hidden="true">★</span>
        <span className="sr-only">hvězdiček</span> z {REVIEWS.count} hodnocení na {REVIEWS.label}
      </a>
    </p>
    <p className="mt-0.5">{TRUST_POINTS.join(' · ')}</p>
  </div>
);

export default TrustLine;
