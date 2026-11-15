import { AlertTriangle, ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';

/**
 * Stavební prvky nového adminu. Jeden vzhled pro všechny obrazovky:
 * bílé panely se zaoblením 2xl, jemný rámeček, tmavě zelená jen pro akce.
 */

export const Panel = ({ title, subtitle, action, children, className = '', bodyClass = 'p-4 sm:p-5', ...rest }) => (
  <section className={`min-w-0 bg-white rounded-2xl border border-gray-200/70 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${className}`} {...rest}>
    {(title || action) && (
      <header className="flex items-start justify-between gap-x-3 gap-y-2 flex-wrap px-4 sm:px-5 pt-4 sm:pt-5">
        <div className="min-w-0">
          {title && <h3 className="font-semibold text-gray-900 text-[15px] leading-tight" style={{ fontFamily: 'Poppins, sans-serif' }}>{title}</h3>}
          {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </header>
    )}
    <div className={bodyClass}>{children}</div>
  </section>
);

// Změna proti předchozímu období. `goodWhenUp` = růst je dobře (tržby), jinak
// neutrální šedá – barva nese význam dobře/špatně, proto s ikonou a textem.
export const Delta = ({ value, goodWhenUp = true }) => {
  if (value === null || value === undefined) return null;
  const up = value > 0;
  const flat = Math.abs(value) < 0.5;
  const Icon = flat ? Minus : up ? ArrowUpRight : ArrowDownRight;
  const good = flat ? null : (up === goodWhenUp);
  const cls = good === null ? 'text-gray-500 bg-gray-100' : good ? 'text-emerald-700 bg-emerald-50' : 'text-red-700 bg-red-50';
  return (
    <span className={`inline-flex items-center gap-0.5 text-[11px] font-semibold rounded-full px-1.5 py-0.5 ${cls}`}
      title="Proti předchozímu stejně dlouhému období">
      <Icon className="w-3 h-3" aria-hidden="true" />
      {`${up ? '+' : ''}${Math.round(value)} %`}
    </span>
  );
};

export const KpiTile = ({ label, value, hint, delta, goodWhenUp, icon: Icon, testId, onClick, compact = false }) => {
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} data-testid={testId}
      className={`min-w-0 text-left bg-white rounded-2xl border border-gray-200/70 p-4 shadow-[0_1px_2px_rgba(16,24,40,0.04)] ${onClick ? 'hover:border-[#2E8B3E]/40 transition-colors' : ''}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-gray-500">{label}</span>
        {Icon && <Icon className="w-4 h-4 text-gray-400" aria-hidden="true" />}
      </div>
      <div className="mt-2 flex items-baseline gap-2 flex-wrap">
        <span className={`${compact ? 'text-base leading-snug' : 'text-2xl'} font-bold text-gray-900 tabular-nums break-words`} style={{ fontFamily: 'Poppins, sans-serif' }}>{value}</span>
        <Delta value={delta} goodWhenUp={goodWhenUp} />
      </div>
      {hint && <p className="text-[11px] text-gray-500 mt-1 leading-snug">{hint}</p>}
    </Tag>
  );
};

export const Segmented = ({ options, value, onChange, size = 'sm', testIdPrefix }) => (
  <div className="inline-flex bg-gray-100 rounded-full p-0.5" role="tablist">
    {options.map((o) => (
      <button key={o.value} role="tab" aria-selected={value === o.value}
        onClick={() => onChange(o.value)}
        data-testid={testIdPrefix ? `${testIdPrefix}-${o.value}` : undefined}
        className={`${size === 'sm' ? 'text-xs px-3 py-1' : 'text-sm px-4 py-1.5'} rounded-full font-medium transition-all whitespace-nowrap ${
          value === o.value ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-800'}`}>
        {o.label}
      </button>
    ))}
  </div>
);

export const STATUS = {
  pending: { label: 'Čeká', dot: 'bg-amber-500', pill: 'bg-amber-50 text-amber-800 border-amber-200' },
  confirmed: { label: 'Potvrzeno', dot: 'bg-sky-500', pill: 'bg-sky-50 text-sky-800 border-sky-200' },
  completed: { label: 'Hotovo', dot: 'bg-emerald-600', pill: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  cancelled: { label: 'Zrušeno', dot: 'bg-gray-400', pill: 'bg-gray-50 text-gray-600 border-gray-200' },
};

export const StatusPill = ({ status }) => {
  const s = STATUS[status] || STATUS.pending;
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full border ${s.pill}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} aria-hidden="true" />{s.label}
    </span>
  );
};

export const Empty = ({ icon: Icon, title, text, action }) => (
  <div className="text-center py-8 px-4">
    {Icon && <Icon className="w-8 h-8 text-gray-300 mx-auto mb-2" aria-hidden="true" />}
    <p className="text-sm font-medium text-gray-700">{title}</p>
    {text && <p className="text-xs text-gray-500 mt-1 max-w-sm mx-auto">{text}</p>}
    {action && <div className="mt-3">{action}</div>}
  </div>
);

export const Skeleton = ({ className = '' }) => (
  <div className={`animate-pulse bg-gray-100 rounded-xl ${className}`} aria-hidden="true" />
);

// Vodorovný pruh s hodnotou – pro žebříčky (služby, zdroje, obce).
// Jedna řada = jedna barva; hodnota je vždy vypsaná textem.
export const BarRow = ({ label, value, max, display, sub }) => (
  <div className="py-1.5">
    <div className="flex items-baseline justify-between gap-3 text-sm">
      <span className="text-gray-800 truncate">{label}</span>
      <span className="font-semibold text-gray-900 tabular-nums whitespace-nowrap">{display ?? value}</span>
    </div>
    <div className="mt-1 h-1.5 rounded-full bg-gray-100 overflow-hidden">
      <div className="h-full rounded-full bg-[#2E8B3E]" style={{ width: `${max ? Math.max(2, (100 * value) / max) : 0}%` }} />
    </div>
    {sub && <p className="text-[11px] text-gray-500 mt-0.5">{sub}</p>}
  </div>
);

export const Field = ({ label, children, hint }) => (
  <label className="block">
    <span className="block text-xs font-medium text-gray-600 mb-1">{label}</span>
    {children}
    {hint && <span className="block text-[11px] text-gray-400 mt-0.5">{hint}</span>}
  </label>
);

export const inputCls = 'w-full h-10 px-3 rounded-xl border border-gray-200 bg-white text-sm focus:border-[#2E8B3E] focus:ring-2 focus:ring-[#2E8B3E]/15 focus:outline-none';

// Chybová obrazovka s vysvětlením (viz describeError v api.js)
export const ErrorState = ({ error, onRetry, testId = 'error-state' }) => (
  <div className="text-center py-8 px-4" data-testid={testId}>
    <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" aria-hidden="true" />
    <p className="text-sm font-semibold text-gray-900">{error?.title || 'Něco se nepovedlo'}</p>
    {error?.hint && <p className="text-xs text-gray-600 mt-1 max-w-md mx-auto">{error.hint}</p>}
    {error?.code && <p className="text-[11px] text-gray-400 mt-1">Kód {error.code}</p>}
    {onRetry && <button type="button" onClick={onRetry} className="mt-3 text-sm font-semibold text-[#2E8B3E]">Zkusit znovu</button>}
  </div>
);
