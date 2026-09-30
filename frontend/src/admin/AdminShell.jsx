import { useEffect, useState } from 'react';
import { Leaf, LogOut, MoreHorizontal, X } from 'lucide-react';

/**
 * Rám administrace.
 *
 * Desktop: levý panel s navigací ve skupinách.
 * Mobil: horní lišta + spodní lišta s nejčastějšími záložkami a „Více“
 * (vysouvací panel se zbytkem). Aktivní záložka je v adrese (#objednavky),
 * takže funguje tlačítko Zpět a obnovení stránky.
 */

const Badge = ({ n, tone = 'amber' }) => (n > 0 ? (
  <span className={`ml-auto min-w-[1.25rem] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center ${
    tone === 'blue' ? 'bg-sky-500 text-white' : 'bg-amber-400 text-[#1B4332]'}`}>
    {n > 99 ? '99+' : n}
  </span>
) : null);

const NavButton = ({ item, active, onSelect, badge }) => (
  <button type="button" onClick={() => onSelect(item.id)} data-testid={`admin-tab-${item.id}`}
    aria-current={active ? 'page' : undefined}
    className={`w-full flex items-center gap-3 px-3 h-10 rounded-xl text-sm font-medium transition-colors ${
      active ? 'bg-white/10 text-white' : 'text-[#B7D3C2] hover:bg-white/5 hover:text-white'}`}>
    <item.icon className={`w-[18px] h-[18px] ${active ? 'text-[#7ED39A]' : ''}`} aria-hidden="true" />
    <span className="truncate">{item.label}</span>
    {badge}
  </button>
);

export default function AdminShell({ groups, mobilePrimary, active, onSelect, badges = {}, onLogout, notice, children }) {
  const [moreOpen, setMoreOpen] = useState(false);
  const all = groups.flatMap((g) => g.items);
  const current = all.find((i) => i.id === active) || all[0];
  const primary = mobilePrimary.map((id) => all.find((i) => i.id === id)).filter(Boolean);
  const moreHasBadge = all.some((i) => !mobilePrimary.includes(i.id) && badges[i.id]?.n > 0);

  useEffect(() => { setMoreOpen(false); }, [active]);

  const renderBadge = (id) => (badges[id] ? <Badge n={badges[id].n} tone={badges[id].tone} /> : null);

  return (
    <div className="min-h-screen bg-[#F4F6F4] md:flex" data-testid="admin-dashboard">
      {/* ── Desktop: boční panel ─────────────────────────────────────── */}
      <aside className="hidden md:flex md:flex-col w-60 shrink-0 bg-[#15372A] h-screen sticky top-0">
        <div className="px-5 h-16 flex items-center gap-2.5 border-b border-white/10">
          <div className="w-8 h-8 rounded-xl bg-[#2E8B3E] flex items-center justify-center">
            <Leaf className="w-[18px] h-[18px] text-white" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="text-white font-bold text-sm" style={{ fontFamily: 'Poppins, sans-serif' }}>SeknuTo<span className="text-[#7ED39A]">.cz</span></p>
            <p className="text-[#7ED39A] text-[11px]">Administrace</p>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-5" aria-label="Administrace">
          {groups.map((g) => (
            <div key={g.label || 'main'}>
              {g.label && <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#7FA893]">{g.label}</p>}
              <div className="space-y-0.5">
                {g.items.map((item) => (
                  <NavButton key={item.id} item={item} active={item.id === active} onSelect={onSelect} badge={renderBadge(item.id)} />
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="p-3 border-t border-white/10">
          <button type="button" onClick={() => onLogout()} data-testid="admin-logout-btn"
            className="w-full flex items-center gap-3 px-3 h-10 rounded-xl text-sm font-medium text-[#B7D3C2] hover:bg-white/5 hover:text-white">
            <LogOut className="w-[18px] h-[18px]" aria-hidden="true" /> Odhlásit se
          </button>
        </div>
      </aside>

      {/* ── Obsah ───────────────────────────────────────────────────── */}
      <div className="flex-1 min-w-0">
        <header className="sticky top-0 z-30 bg-[#F4F6F4]/90 backdrop-blur border-b border-gray-200/70">
          <div className="h-14 md:h-16 px-4 md:px-8 flex items-center gap-3 max-w-[1400px]">
            <div className="md:hidden w-8 h-8 rounded-xl bg-[#1B4332] flex items-center justify-center shrink-0">
              <Leaf className="w-4 h-4 text-white" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-bold text-gray-900 text-base md:text-lg truncate" style={{ fontFamily: 'Poppins, sans-serif' }}>{current.label}</h1>
              {current.subtitle && <p className="hidden md:block text-xs text-gray-500 truncate">{current.subtitle}</p>}
            </div>
            <button type="button" onClick={() => onLogout()} className="md:hidden p-2 text-gray-500" aria-label="Odhlásit se">
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </header>

        <main className="px-3 sm:px-4 md:px-8 py-4 md:py-6 pb-28 md:pb-10 max-w-[1400px]">
          {notice}
          {children}
        </main>
      </div>

      {/* ── Mobil: spodní lišta ──────────────────────────────────────── */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-gray-200 pb-[env(safe-area-inset-bottom)]" aria-label="Hlavní navigace">
        <div className="grid" style={{ gridTemplateColumns: `repeat(${primary.length + 1}, minmax(0, 1fr))` }}>
          {primary.map((item) => {
            const on = item.id === active;
            const b = badges[item.id]?.n;
            return (
              <button key={item.id} type="button" onClick={() => onSelect(item.id)} data-testid={`admin-mtab-${item.id}`}
                aria-current={on ? 'page' : undefined}
                className={`relative flex flex-col items-center justify-center h-16 text-[11px] font-medium ${on ? 'text-[#1B4332]' : 'text-gray-500'}`}>
                <span className={`flex items-center justify-center w-12 h-7 rounded-full mb-0.5 ${on ? 'bg-[#DDF1E2]' : ''}`}>
                  <item.icon className="w-5 h-5" aria-hidden="true" />
                </span>
                {item.short || item.label}
                {b > 0 && <span className="absolute top-1.5 right-[calc(50%-1.6rem)] min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-amber-400 text-[10px] font-bold text-[#1B4332] flex items-center justify-center">{b > 9 ? '9+' : b}</span>}
              </button>
            );
          })}
          <button type="button" onClick={() => setMoreOpen(true)} data-testid="admin-mtab-more"
            className="relative flex flex-col items-center justify-center h-16 text-[11px] font-medium text-gray-500">
            <span className="flex items-center justify-center w-12 h-7 mb-0.5"><MoreHorizontal className="w-5 h-5" aria-hidden="true" /></span>
            Více
            {moreHasBadge && <span className="absolute top-2 right-[calc(50%-1rem)] w-2 h-2 rounded-full bg-amber-400" />}
          </button>
        </div>
      </nav>

      {/* ── Mobil: „Více“ ────────────────────────────────────────────── */}
      {moreOpen && (
        <div className="md:hidden fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Další sekce">
          <button type="button" className="absolute inset-0 bg-black/40" onClick={() => setMoreOpen(false)} aria-label="Zavřít" />
          <div className="absolute bottom-0 inset-x-0 bg-white rounded-t-3xl p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-3">
              <p className="font-semibold text-gray-900" style={{ fontFamily: 'Poppins, sans-serif' }}>Všechny sekce</p>
              <button type="button" onClick={() => setMoreOpen(false)} className="p-2 -mr-2 text-gray-500" aria-label="Zavřít"><X className="w-5 h-5" /></button>
            </div>
            {groups.map((g) => (
              <div key={g.label || 'main'} className="mb-3">
                {g.label && <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-400 mb-1.5">{g.label}</p>}
                <div className="grid grid-cols-3 gap-2">
                  {g.items.map((item) => {
                    const on = item.id === active;
                    const b = badges[item.id]?.n;
                    return (
                      <button key={item.id} type="button" onClick={() => onSelect(item.id)} data-testid={`admin-more-${item.id}`}
                        className={`relative flex flex-col items-center gap-1.5 rounded-2xl border p-3 text-xs font-medium ${
                          on ? 'border-[#2E8B3E] bg-[#F0FAF2] text-[#1B4332]' : 'border-gray-200 text-gray-700'}`}>
                        <item.icon className="w-5 h-5" aria-hidden="true" />
                        {item.short || item.label}
                        {b > 0 && <span className="absolute top-1.5 right-1.5 min-w-[1.1rem] h-[1.1rem] px-1 rounded-full bg-amber-400 text-[10px] font-bold text-[#1B4332] flex items-center justify-center">{b}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
