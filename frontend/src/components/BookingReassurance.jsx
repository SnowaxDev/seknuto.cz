import { REVIEWS } from '../config/contact';
import { Star, ArrowRight } from 'lucide-react';

/**
 * Jeden tenký pás důvěry nad formulářem.
 *
 * Dřív tu byly dvě velké karty (hodnocení + „co se stane po odeslání"), jenže
 * odsunuly formulář pod ohyb a zákazník musel scrollovat, aby vůbec viděl, co
 * má vyplnit. Na konverzní stránce je formulář to hlavní – všechno ostatní se
 * musí vejít do jednoho řádku, nebo tam nemá co dělat.
 *
 * Co se stane po odeslání se proto ukazuje až v posledním kroku, těsně nad
 * tlačítkem Odeslat – tam, kde na tom zákazníkovi opravdu záleží.
 *
 * Styl „Čistý řez“: jen CSS proměnné brandu, takže pás funguje na jakémkoli
 * tmavém pozadí webu (i uvnitř .b-legacy).
 */
const sep = <span style={{ color: 'var(--fg-3)', opacity: 0.6 }} aria-hidden="true">·</span>;

export const TrustStrip = () => (
  <div
    className="flex items-center justify-center gap-x-3 gap-y-1 flex-wrap text-[11px] sm:text-xs"
    style={{ color: 'var(--fg-2)' }}
    data-testid="trust-strip"
  >
    <span className="inline-flex items-center gap-1">
      <Star style={{ width: 14, height: 14, color: 'var(--g-lt)', fill: 'currentColor' }} aria-hidden="true" />
      <strong style={{ color: 'var(--fg)', fontWeight: 600 }}>
        {String(REVIEWS.rating).replace('.', ',')}/5
      </strong>
      <span className="hidden sm:inline">z {REVIEWS.count} hodnocení na</span>
      <a
        href={REVIEWS.url}
        target="_blank"
        rel="noopener noreferrer"
        className="b-link"
      >
        {REVIEWS.label}
      </a>
    </span>
    {sep}
    <span>Prohlídka zdarma</span>
    {sep}
    <span>Ozveme se do 24 hodin</span>
  </div>
);

/**
 * Tři kroky „co bude následovat" v kompaktní podobě – jen do posledního kroku
 * formuláře, ať nezabírají místo tam, kde zákazník teprve vybírá službu.
 */
const step = { display: 'inline-block', width: 12, height: 12, verticalAlign: '-2px', margin: '0 4px', color: 'var(--g-lt)' };
const Next = () => <ArrowRight style={step} aria-hidden="true" />;

export const HowItWorksCompact = () => (
  <div
    style={{
      borderRadius: 10,
      background: 'rgba(63,163,77,.12)',
      boxShadow: 'inset 0 0 0 1px rgba(63,163,77,.3)',
      padding: '8px 12px',
    }}
    data-testid="how-it-works"
  >
    <p style={{ margin: 0, fontSize: 11, lineHeight: 1.6, color: 'var(--fg-2)' }}>
      <strong style={{ color: 'var(--fg)', fontWeight: 600 }}>Co bude dál:</strong> poptávku pošlete zdarma a nezávazně
      <Next />ozveme se do 24 hodin (většinou ještě dnes)
      <Next />přijedeme na bezplatnou prohlídku a řekneme přesnou cenu předem.
    </p>
  </div>
);

export default TrustStrip;
