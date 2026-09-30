import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CalendarDays, Clock, Minus, Plus, Play, Square, Trash2, Users, Wallet, RefreshCw } from 'lucide-react';
import { adminClient, errorText } from './api';
import { czk, dayLabel, num, todayIso } from './format';
import { Field, inputCls } from './ui';

const COST_CATEGORIES = [
  ['material', 'Materiál'], ['dump', 'Skládka / odvoz'], ['fuel', 'PHM a doprava'],
  ['rental', 'Půjčovna techniky'], ['subcontract', 'Subdodávka'], ['other', 'Ostatní'],
];

// Stopky přežijí zavření telefonu – začátek je v localStorage
const timerKey = (id) => `seknuto_timer_${id}`;
const readTimer = (id) => { try { return Number(localStorage.getItem(timerKey(id))) || null; } catch { return null; } };
const writeTimer = (id, v) => { try { v ? localStorage.setItem(timerKey(id), String(v)) : localStorage.removeItem(timerKey(id)); } catch { /* private mode */ } };

const Stepper = ({ value, onChange, min = 1, max = 20, label }) => (
  <div className="flex items-center h-10 rounded-xl border border-gray-200 bg-white overflow-hidden" role="group" aria-label={label}>
    <button type="button" className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30"
      onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Méně">
      <Minus className="w-4 h-4" />
    </button>
    <span className="flex-1 text-center text-sm font-semibold tabular-nums">{value}</span>
    <button type="button" className="w-10 h-full flex items-center justify-center text-gray-600 hover:bg-gray-50 disabled:opacity-30"
      onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label="Více">
      <Plus className="w-4 h-4" />
    </button>
  </div>
);

const Metric = ({ label, value, strong }) => (
  <div className="rounded-xl bg-white border border-gray-200/70 px-3 py-2">
    <p className="text-[11px] text-gray-500">{label}</p>
    <p className={`text-sm tabular-nums ${strong ? 'font-bold text-[#1B4332]' : 'font-semibold text-gray-900'}`}>{value}</p>
  </div>
);

export default function JobPanel({ bookingId, token, handle401, onChanged }) {
  const api = useMemo(() => adminClient(token), [token]);
  const [job, setJob] = useState(null);
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState({ date: todayIso(), hours: '', workers: 2, note: '' });
  const [cost, setCost] = useState({ category: 'dump', amount: '', label: '' });
  const [timerStart, setTimerStart] = useState(() => readTimer(bookingId));
  const [, tick] = useState(0);

  useEffect(() => {
    let alive = true;
    api.get(`/admin/bookings/${bookingId}/job`)
      .then((r) => { if (alive) setJob(r.data); })
      .catch((err) => { if (!handle401?.(err)) toast.error('Nepodařilo se načíst evidenci práce'); });
    return () => { alive = false; };
  }, [api, bookingId, handle401]);

  useEffect(() => {
    if (!timerStart) return undefined;
    const id = setInterval(() => tick((x) => x + 1), 30000);
    return () => clearInterval(id);
  }, [timerStart]);

  const run = async (fn, okText) => {
    setBusy(true);
    try {
      const r = await fn();
      setJob(r.data);
      if (okText) toast.success(okText);
      onChanged?.(r.data);
      return true;
    } catch (err) {
      if (!handle401?.(err)) toast.error(errorText(err));
      return false;
    } finally { setBusy(false); }
  };

  const saveSchedule = (patch) => run(
    () => api.patch(`/admin/bookings/${bookingId}/schedule`, {
      scheduled_date: job.scheduled_date, scheduled_time: job.scheduled_time, ...patch,
    }), patch.scheduled_date === null ? 'Termín odebrán' : 'Termín uložen');

  const addLog = async (e) => {
    e?.preventDefault();
    const ok = await run(() => api.post(`/admin/bookings/${bookingId}/work-logs`, log), 'Práce zapsána');
    if (ok) setLog((l) => ({ ...l, hours: '', note: '' }));
  };

  const addCost = async (e) => {
    e.preventDefault();
    const ok = await run(() => api.post(`/admin/bookings/${bookingId}/costs`, cost), 'Náklad zapsán');
    if (ok) setCost((c) => ({ ...c, amount: '', label: '' }));
  };

  const startTimer = () => { const t = Date.now(); writeTimer(bookingId, t); setTimerStart(t); };
  const stopTimer = () => {
    const hours = Math.max(0.25, Math.round(((Date.now() - timerStart) / 3600000) * 4) / 4);
    writeTimer(bookingId, null);
    setTimerStart(null);
    setLog((l) => ({ ...l, date: todayIso(), hours: String(hours).replace('.', ',') }));
    toast.info(`Stopky: ${String(hours).replace('.', ',')} h – zkontrolujte počet lidí a uložte.`);
  };
  const elapsed = timerStart ? Math.floor((Date.now() - timerStart) / 60000) : 0;

  if (!job) {
    return <div className="flex justify-center py-6"><RefreshCw className="w-5 h-5 animate-spin text-[#2E8B3E]" /></div>;
  }
  const m = job.metrics;

  return (
    <div className="mt-4 rounded-2xl border border-gray-200/70 bg-gray-50/60 p-3 sm:p-4 space-y-4" data-testid={`job-panel-${bookingId}`}>
      {/* Termín */}
      <div>
        <p className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
          <CalendarDays className="w-3.5 h-3.5" /> Termín realizace
        </p>
        <div className="grid grid-cols-[1fr_7rem_auto] gap-2">
          <input type="date" className={inputCls} value={job.scheduled_date || ''} aria-label="Datum realizace"
            onChange={(e) => saveSchedule({ scheduled_date: e.target.value || null })} data-testid="job-schedule-date" />
          <input className={inputCls} placeholder="čas" value={job.scheduled_time}
            onChange={(e) => setJob({ ...job, scheduled_time: e.target.value })}
            onBlur={() => job.scheduled_date && saveSchedule({})} aria-label="Čas" />
          {job.scheduled_date && (
            <button type="button" className="h-10 px-3 rounded-xl text-xs text-gray-500 hover:text-red-600"
              onClick={() => saveSchedule({ scheduled_date: null, scheduled_time: '' })}>Zrušit</button>
          )}
        </div>
      </div>

      {/* Výsledky */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" data-testid="job-metrics">
        <Metric label="Odpracováno" value={`${num(m.man_hours, 1)} čh`} />
        <Metric label="Náklady" value={czk(m.costs_total)} />
        <Metric label="Zisk" value={czk(m.profit)} />
        <Metric label="Na člověkohodinu" value={m.profit_per_man_hour !== null ? czk(m.profit_per_man_hour) : '–'} strong />
      </div>
      {m.man_hours > 0 && !m.revenue && (
        <p className="text-[11px] text-amber-700">Zadejte cenu zakázky – bez ní nejde spočítat výnosnost.</p>
      )}

      {/* Záznam práce */}
      <form onSubmit={addLog} className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-gray-700 flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> Zapsat práci</p>
          {timerStart ? (
            <button type="button" onClick={stopTimer} data-testid="job-timer-stop"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-red-50 text-red-700 border border-red-200">
              <Square className="w-3 h-3" /> Stop · {Math.floor(elapsed / 60)} h {elapsed % 60} min
            </button>
          ) : (
            <button type="button" onClick={startTimer} data-testid="job-timer-start"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-white text-[#1B4332] border border-gray-200">
              <Play className="w-3 h-3" /> Spustit stopky
            </button>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-[1fr_6rem_8rem] gap-2">
          <Field label="Datum"><input type="date" className={inputCls} value={log.date} required
            onChange={(e) => setLog({ ...log, date: e.target.value })} /></Field>
          <Field label="Hodin na místě"><input className={inputCls} inputMode="decimal" placeholder="např. 3,5" required
            value={log.hours} onChange={(e) => setLog({ ...log, hours: e.target.value })} data-testid="job-log-hours" /></Field>
          <Field label="Počet lidí"><Stepper value={log.workers} onChange={(v) => setLog({ ...log, workers: v })} label="Počet lidí" /></Field>
        </div>
        <div className="flex gap-2">
          <input className={inputCls} placeholder="Poznámka (nepovinné)" value={log.note}
            onChange={(e) => setLog({ ...log, note: e.target.value })} />
          <button type="submit" disabled={busy} data-testid="job-log-save"
            className="h-10 px-4 rounded-xl bg-[#1B4332] text-white text-sm font-semibold hover:bg-[#143628] disabled:opacity-50 whitespace-nowrap">
            Uložit
          </button>
        </div>
      </form>

      {job.work_logs.length > 0 && (
        <ul className="divide-y divide-gray-200/70 rounded-xl bg-white border border-gray-200/70" data-testid="job-logs">
          {[...job.work_logs].sort((a, b) => (a.date < b.date ? 1 : -1)).map((l) => (
            <li key={l.id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="text-gray-500 w-14 shrink-0 tabular-nums">{dayLabel(l.date)}</span>
              <span className="font-semibold tabular-nums">{num(l.hours, 2)} h</span>
              <span className="inline-flex items-center gap-1 text-gray-600"><Users className="w-3.5 h-3.5" />{l.workers}</span>
              <span className="text-gray-500 truncate flex-1">{l.note}</span>
              <button type="button" aria-label="Smazat záznam" className="text-gray-400 hover:text-red-600 p-1"
                onClick={() => window.confirm('Smazat záznam práce?') && run(() => api.delete(`/admin/bookings/${bookingId}/work-logs/${l.id}`))}>
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Náklady */}
      <form onSubmit={addCost} className="space-y-2">
        <p className="text-xs font-semibold text-gray-700 flex items-center gap-1.5"><Wallet className="w-3.5 h-3.5" /> Náklady na zakázku</p>
        <div className="grid grid-cols-2 sm:grid-cols-[10rem_7rem_1fr_auto] gap-2">
          <select className={inputCls} value={cost.category} onChange={(e) => setCost({ ...cost, category: e.target.value })} aria-label="Druh nákladu">
            {COST_CATEGORIES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <input className={inputCls} inputMode="numeric" placeholder="Kč" required value={cost.amount}
            onChange={(e) => setCost({ ...cost, amount: e.target.value })} aria-label="Částka" data-testid="job-cost-amount" />
          <input className={`${inputCls} col-span-2 sm:col-span-1`} placeholder="Popis (nepovinné)" value={cost.label}
            onChange={(e) => setCost({ ...cost, label: e.target.value })} />
          <button type="submit" disabled={busy} className="col-span-2 sm:col-span-1 h-10 px-4 rounded-xl bg-white border border-gray-200 text-sm font-semibold hover:border-[#2E8B3E]/50 disabled:opacity-50">
            Přidat
          </button>
        </div>
      </form>
      {job.costs.length > 0 && (
        <ul className="divide-y divide-gray-200/70 rounded-xl bg-white border border-gray-200/70">
          {job.costs.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-3 py-2 text-sm">
              <span className="flex-1 truncate text-gray-700">{c.label}</span>
              <span className="font-semibold tabular-nums">{czk(c.amount)}</span>
              <button type="button" aria-label="Smazat náklad" className="text-gray-400 hover:text-red-600 p-1"
                onClick={() => window.confirm('Smazat náklad?') && run(() => api.delete(`/admin/bookings/${bookingId}/costs/${c.id}`))}>
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
