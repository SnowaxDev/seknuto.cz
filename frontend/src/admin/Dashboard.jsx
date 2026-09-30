import { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import {
  AlertTriangle, CalendarDays, CheckCircle2, ChevronRight, Clock, Info, MapPin, MessageSquare,
  RefreshCw, Sparkles, Ticket, Tag, TrendingUp, Wallet, Users, Target, Hourglass,
} from 'lucide-react';
import { adminClient } from './api';
import { czk, czkShort, monthLabel, num, pct, plural, relativeDay } from './format';
import { BarRow, Empty, KpiTile, Panel, Segmented, Skeleton, StatusPill, STATUS } from './ui';
import { mapsHref, waHref } from './links';

const PERIODS = [
  { value: 'month', label: 'Tento měsíc' },
  { value: '30d', label: '30 dní' },
  { value: '90d', label: '90 dní' },
  { value: 'year', label: 'Letos' },
  { value: 'all', label: 'Vše' },
];

const SERIES = [
  { value: 'revenue', label: 'Tržby' },
  { value: 'completed', label: 'Zakázky' },
  { value: 'leads', label: 'Poptávky' },
];

const ALERT_STYLE = {
  serious: { icon: AlertTriangle, cls: 'border-red-200 bg-red-50 text-red-900', iconCls: 'text-red-600' },
  warning: { icon: AlertTriangle, cls: 'border-amber-200 bg-amber-50 text-amber-900', iconCls: 'text-amber-600' },
  info: { icon: Info, cls: 'border-sky-200 bg-sky-50 text-sky-900', iconCls: 'text-sky-600' },
};
const ALERT_TARGET = { stale_pending: 'bookings', unscheduled: 'bookings', no_logs: 'bookings', conversion_errors: 'bookings', new_messages: 'contact' };

const MonthTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-white border border-gray-200 rounded-xl shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-gray-900 capitalize">{monthLabel(d.month, true)}</p>
      <p className="text-gray-700 mt-0.5"><b className="text-gray-900">{czk(d.revenue)}</b> tržby</p>
      <p className="text-gray-500">{d.completed} {plural(d.completed, 'zakázka', 'zakázky', 'zakázek')} · {d.leads} {plural(d.leads, 'poptávka', 'poptávky', 'poptávek')}</p>
    </div>
  );
};

export default function Dashboard({ token, handle401, onNavigate }) {
  const api = useMemo(() => adminClient(token), [token]);
  const [period, setPeriod] = useState('month');
  const [series, setSeries] = useState('revenue');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const load = () => {
    setLoading(true);
    setError(false);
    api.get('/admin/insights', { params: { period } })
      .then((r) => setData(r.data))
      .catch((err) => { if (!handle401(err)) setError(true); })
      .finally(() => setLoading(false));
  };
  useEffect(load, [period]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) {
    return (
      <Panel>
        <Empty icon={AlertTriangle} title="Přehled se nepodařilo načíst"
          text="Backend možná právě startuje (Render ho po nečinnosti uspává). Zkuste to za pár vteřin."
          action={<button onClick={load} className="text-sm font-semibold text-[#2E8B3E]">Zkusit znovu</button>} />
      </Panel>
    );
  }

  const k = data?.kpis;
  const d = data?.deltas || {};
  const monthly = data?.monthly || [];
  const maxService = Math.max(1, ...(data?.services || []).map((s) => s.revenue || 0));
  const maxSource = Math.max(1, ...(data?.sources || []).map((s) => s.leads));
  const periodLabel = PERIODS.find((p) => p.value === period)?.label.toLowerCase();

  return (
    <div className="space-y-4 md:space-y-5" data-testid="dashboard">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="overflow-x-auto -mx-1 px-1 max-w-full">
          <Segmented options={PERIODS} value={period} onChange={setPeriod} testIdPrefix="period" />
        </div>
        <button onClick={load} className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-900" aria-label="Obnovit">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Obnovit
        </button>
      </div>

      {/* Upozornění – co chce dnes akci */}
      {data?.alerts?.length > 0 && (
        <div className="grid gap-2 md:grid-cols-2" data-testid="dashboard-alerts">
          {data.alerts.map((a) => {
            const st = ALERT_STYLE[a.level] || ALERT_STYLE.info;
            const Icon = st.icon;
            return (
              <button key={a.kind} type="button" onClick={() => onNavigate(ALERT_TARGET[a.kind] || 'bookings')}
                className={`flex items-start gap-3 text-left rounded-2xl border px-4 py-3 ${st.cls}`}>
                <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${st.iconCls}`} aria-hidden="true" />
                <span className="text-sm flex-1">{a.text}</span>
                <ChevronRight className="w-4 h-4 shrink-0 mt-0.5 opacity-50" aria-hidden="true" />
              </button>
            );
          })}
        </div>
      )}

      {/* KPI */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" data-testid="dashboard-kpis">
        {!k ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-[104px]" />) : (
          <>
            <KpiTile label="Tržby" value={czk(k.revenue)} delta={d.revenue} icon={TrendingUp}
              hint={`dokončené zakázky · ${periodLabel}`} testId="kpi-revenue" />
            <KpiTile label="Dokončené zakázky" value={num(k.completed)} delta={d.completed} icon={CheckCircle2}
              hint={k.avg_order ? `Ø ${czk(k.avg_order)} na zakázku` : 'zatím žádná'} />
            <KpiTile label="Nové poptávky" value={num(k.leads)} delta={d.leads} icon={MessageSquare}
              hint={k.lead_to_job !== null ? `${pct(k.lead_to_job)} z nich už je hotových` : undefined} />
            <KpiTile label="Čeká na reakci" value={num(data.pending_count)} icon={Hourglass}
              hint="poptávky ve stavu Čeká" onClick={() => onNavigate('bookings')} testId="kpi-pending" />
            <KpiTile label="Zisk po nákladech" value={czk(k.profit)} icon={Wallet}
              hint={k.costs ? `náklady ${czk(k.costs)}` : 'zapisujte náklady u zakázek'} />
            <KpiTile label="Na člověkohodinu" value={k.revenue_per_man_hour ? czk(k.revenue_per_man_hour) : '–'} icon={Clock}
              hint={k.man_hours ? `${num(k.man_hours, 1)} člověkohodin odpracováno` : 'zapisujte hodiny u zakázek'} testId="kpi-per-hour" />
            <KpiTile label="Úspěšnost poptávek" value={pct(k.win_rate)} icon={Target}
              hint="dokončené z uzavřených (hotovo + zrušeno)" />
            <KpiTile label="Stálí zákazníci" value={pct(data.customers.repeat_rate)} icon={Users}
              hint={`${data.customers.repeat} z ${data.customers.with_completed} objednali víckrát`} />
          </>
        )}
      </div>

      <div className="grid gap-4 md:gap-5 lg:grid-cols-5">
        {/* Agenda */}
        <Panel className="lg:col-span-2" title="Naplánováno" subtitle="Termíny na 14 dní dopředu"
          action={<button onClick={() => onNavigate('bookings')} className="text-xs font-semibold text-[#2E8B3E]">Objednávky</button>}
          bodyClass="p-2 sm:p-3" data-testid="dashboard-agenda">
          {!data ? <Skeleton className="h-40 m-2" /> : data.agenda.length === 0 ? (
            <Empty icon={CalendarDays} title="Nic naplánovaného"
              text="Termín nastavíte v detailu objednávky v části Evidence práce." />
          ) : (
            <ul className="divide-y divide-gray-100">
              {data.agenda.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-2 py-2.5">
                  <div className={`w-14 shrink-0 text-center rounded-xl py-1.5 ${a.overdue ? 'bg-red-50 text-red-700' : 'bg-[#F0FAF2] text-[#1B4332]'}`}>
                    <p className="text-[11px] font-semibold leading-tight">{relativeDay(a.date)}</p>
                    {a.time && <p className="text-[11px] tabular-nums">{a.time}</p>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-gray-900 truncate">{a.customer_name}</p>
                    <p className="text-xs text-gray-500 truncate">{a.service_label}{a.address ? ` · ${a.address}` : ''}</p>
                  </div>
                  <div className="flex gap-1 shrink-0">
                    {a.phone && (
                      <a href={waHref(a.phone)} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[#128C7E] hover:bg-[#25D366]/10">
                        <MessageSquare className="w-4 h-4" />
                      </a>
                    )}
                    {a.address && (
                      <a href={mapsHref(a.address)} target="_blank" rel="noopener noreferrer" aria-label="Navigovat"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-gray-600 hover:bg-gray-100">
                        <MapPin className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        {/* Vývoj po měsících – jedna míra najednou, jedna osa */}
        <Panel className="lg:col-span-3" title="Posledních 12 měsíců"
          action={<Segmented options={SERIES} value={series} onChange={setSeries} testIdPrefix="series" />}>
          {!data ? <Skeleton className="h-56" /> : (
            <div style={{ width: '100%', height: 232 }} aria-label="Graf po měsících">
              <ResponsiveContainer>
                <BarChart data={monthly} margin={{ top: 8, right: 4, bottom: 0, left: 0 }} barCategoryGap="22%">
                  <CartesianGrid stroke="#EEF0EE" vertical={false} />
                  <XAxis dataKey="month" tickFormatter={(m) => monthLabel(m)} tick={{ fontSize: 11, fill: '#6B7280' }} tickLine={false} axisLine={{ stroke: '#E5E7EB' }} />
                  <YAxis tickFormatter={series === 'revenue' ? czkShort : (v) => num(v)} allowDecimals={false}
                    tick={{ fontSize: 11, fill: '#6B7280' }} tickLine={false} axisLine={false} width={56} />
                  <Tooltip content={<MonthTooltip />} cursor={{ fill: 'rgba(46,139,62,0.06)' }} />
                  <Bar dataKey={series} fill="#2E8B3E" radius={[4, 4, 0, 0]} maxBarSize={28} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-4 md:gap-5 lg:grid-cols-3">
        <Panel title="Služby" subtitle={`Tržby podle služby · ${periodLabel}`}>
          {!data ? <Skeleton className="h-40" /> : data.services.length === 0 ? (
            <Empty title="Zatím žádná data" />
          ) : data.services.slice(0, 7).map((s) => (
            <BarRow key={s.service} label={s.label} value={s.revenue} max={maxService} display={czk(s.revenue)}
              sub={`${s.completed} ${plural(s.completed, 'zakázka', 'zakázky', 'zakázek')} · ${s.leads} ${plural(s.leads, 'poptávka', 'poptávky', 'poptávek')}`} />
          ))}
        </Panel>

        <Panel title="Odkud chodí poptávky" subtitle="Podle značek z reklam a odkazů (UTM, Google Ads)">
          {!data ? <Skeleton className="h-40" /> : data.sources.length === 0 ? (
            <Empty title="V tomto období žádné poptávky" />
          ) : data.sources.map((s) => (
            <BarRow key={s.source} label={s.source} value={s.leads} max={maxSource}
              display={`${s.leads}`} sub={`úspěšnost ${pct(s.win_rate)} · tržby ${czk(s.revenue)}`} />
          ))}
        </Panel>

        <Panel title="Stav všech objednávek" subtitle="Kolik jich je v jaké fázi">
          {!data ? <Skeleton className="h-40" /> : (
            <ul className="space-y-2.5">
              {Object.keys(STATUS).map((st) => (
                <li key={st} className="flex items-center justify-between">
                  <StatusPill status={st} />
                  <span className="text-sm font-semibold tabular-nums">{num(data.status_counts[st])}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="grid grid-cols-3 gap-2 mt-5">
            {[
              { id: 'vouchers', icon: Ticket, label: 'Poukaz' },
              { id: 'coupons', icon: Tag, label: 'Kupón' },
              { id: 'ai', icon: Sparkles, label: 'Zeptat se AI' },
            ].map((q) => (
              <button key={q.id} type="button" onClick={() => onNavigate(q.id)} data-testid={`quick-${q.id}`}
                className="flex flex-col items-center gap-1 rounded-xl border border-gray-200 py-2.5 text-xs font-medium text-gray-700 hover:border-[#2E8B3E]/50">
                <q.icon className="w-4 h-4 text-[#2E8B3E]" aria-hidden="true" />{q.label}
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
