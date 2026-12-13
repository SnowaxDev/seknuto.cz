import { useEffect, useState } from 'react';
import { Loader2, MessageCircle, Phone, RotateCcw } from 'lucide-react';
import { TEL_HREF, PHONE_DISPLAY, whatsappHref } from '../config/contact';
import { SLOW_HINT_MS, submitErrorText } from '../lib/leadSubmit';

/**
 * Vrátí true, když odesílání trvá déle než `delay` ms – pak zákazníkovi
 * řekneme, že se pořád něco děje (backend se může probouzet).
 */
export const useSlowHint = (active, delay = SLOW_HINT_MS) => {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    if (!active) { setSlow(false); return undefined; }
    const t = setTimeout(() => setSlow(true), delay);
    return () => clearTimeout(t);
  }, [active, delay]);
  return slow;
};

export const SlowHint = ({ show, className = '' }) => (
  show ? (
    <p className={`flex items-center gap-2 text-xs text-gray-600 ${className}`} role="status" aria-live="polite" data-testid="submit-slow-hint">
      <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
      Odesíláme… může to trvat pár sekund.
    </p>
  ) : null
);

/**
 * Chyba odeslání: co se stalo, „Zkusit znovu" (posílá stejné client_request_id,
 * takže se nic nezdvojí) a přímý kontakt – telefon a WhatsApp.
 * Kliky na tel:/wa.me měří globální listener v lib/analytics.js.
 */
export const SubmitErrorPanel = ({
  kind,
  title = 'Odeslání se nepodařilo',
  onRetry,
  retrying = false,
  whatsappText,
  trackLocation,
  testId = 'submit-error',
}) => (
  <div className="p-4 rounded-xl border-2 border-red-200 bg-red-50" role="alert" data-testid={testId}>
    <p className="text-sm font-semibold text-red-800">{title}</p>
    <p className="text-xs text-red-700 mt-1">{submitErrorText(kind)}</p>
    <div className="flex flex-col sm:flex-row gap-2 mt-3" data-track-location={trackLocation}>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-semibold bg-white border-2 border-red-300 text-red-800 rounded-lg py-2.5 px-3 disabled:opacity-60"
          data-testid={`${testId}-retry`}
        >
          {retrying
            ? <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            : <RotateCcw className="w-4 h-4" aria-hidden="true" />}
          {retrying ? 'Odesíláme…' : 'Zkusit znovu'}
        </button>
      )}
      <a
        href={TEL_HREF}
        className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-semibold bg-[#3FA34D] text-white rounded-lg py-2.5 px-3"
        data-testid={`${testId}-call`}
      >
        <Phone className="w-4 h-4" aria-hidden="true" />
        Zavolat {PHONE_DISPLAY}
      </a>
      <a
        href={whatsappHref(whatsappText)}
        target="_blank"
        rel="noopener noreferrer"
        className="flex-1 inline-flex items-center justify-center gap-1.5 text-sm font-semibold bg-[#25D366] text-[#0b3d1f] rounded-lg py-2.5 px-3"
        data-testid={`${testId}-whatsapp`}
      >
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
        WhatsApp
      </a>
    </div>
  </div>
);

export default SubmitErrorPanel;
