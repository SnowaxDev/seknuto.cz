import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowUp, Check, CheckCircle2, ClipboardCopy, History, KeyRound, MessageSquarePlus, RefreshCw, Sparkles, X, XCircle,
} from 'lucide-react';
import { adminClient, describeError, errorText } from './api';
import { ErrorState, Panel } from './ui';

/**
 * AI asistent (Claude Sonnet 5.5 přes backend).
 *
 * Odpovídá nad daty z databáze. Změny jen NAVRHUJE – každý návrh se ukáže
 * jako karta a zapíše se až po kliknutí na Potvrdit.
 */

const SUGGESTIONS = [
  { label: 'Jak jsme na tom tento měsíc?', text: 'Jak jsme na tom tento měsíc? Porovnej s minulým a řekni, čeho si mám všimnout.' },
  { label: 'Co čeká na reakci', text: 'Které poptávky čekají nejdéle na reakci? Seřaď je a navrhni, komu se ozvat první.' },
  { label: 'Nejvýnosnější služba', text: 'Která služba nám vydělává nejvíc na člověkohodinu a která nejmíň?' },
  { label: 'Kde máme zákazníky', text: 'Ze kterých obcí je nejvíc zákazníků a kde máme nejvyšší tržby?' },
  { label: 'Zakázka ze zprávy', fill: 'Zapiš zakázku z této zprávy od zákazníka:\n\n' },
  { label: 'Zapsat hodiny', fill: 'Zapiš práci: dnes u ' },
  { label: 'Připomínka zákazníkům', text: 'Navrhni krátkou WhatsApp zprávu pro stálé zákazníky s nabídkou podzimní údržby zahrady.' },
];

// Jednoduché formátování odpovědi: odstavce, odrážky, **tučně** – bez HTML
const inline = (s) => s.split(/(\*\*[^*]+\*\*)/g).map((part, i) => (
  part.startsWith('**') && part.endsWith('**')
    ? <strong key={i} className="font-semibold text-gray-900">{part.slice(2, -2)}</strong>
    : <Fragment key={i}>{part}</Fragment>
));

const RichText = ({ text }) => {
  const blocks = text.split(/\n{2,}/);
  return (
    <div className="space-y-2">
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        if (lines.every((l) => /^\s*([-•*]|\d+\.)\s+/.test(l))) {
          return (
            <ul key={i} className="space-y-1">
              {lines.map((l, j) => (
                <li key={j} className="flex gap-2">
                  <span className="text-[#2E8B3E] shrink-0">•</span>
                  <span>{inline(l.replace(/^\s*([-•*]|\d+\.)\s+/, ''))}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (/^#{1,3}\s/.test(b)) return <p key={i} className="font-semibold text-gray-900">{inline(b.replace(/^#{1,3}\s/, ''))}</p>;
        return <p key={i} className="whitespace-pre-wrap">{inline(b)}</p>;
      })}
    </div>
  );
};

const PROPOSAL_ARGS = {
  customer_name: 'Zákazník', name: 'Jméno', customer_phone: 'Telefon', phone: 'Telefon', customer_email: 'E-mail', email: 'E-mail',
  property_address: 'Adresa', address: 'Adresa', service: 'Služba', status: 'Stav', scheduled_date: 'Termín', scheduled_time: 'Čas',
  final_price: 'Cena (Kč)', property_size: 'Plocha (m²)', notes: 'Poznámka', note: 'Poznámka', date: 'Datum', hours: 'Hodiny',
  workers: 'Lidí', amount: 'Částka (Kč)', category: 'Druh', label: 'Popis',
};

const ProposalCard = ({ p, onApply, onReject, busy }) => {
  const details = Object.entries(p.args || {}).filter(([k, v]) => PROPOSAL_ARGS[k] && v !== null && v !== '');
  const done = p.status === 'applied';
  const rejected = p.status === 'rejected';
  return (
    <div className={`rounded-2xl border p-3 text-sm ${done ? 'border-emerald-200 bg-emerald-50/60' : rejected ? 'border-gray-200 bg-gray-50 opacity-70' : 'border-amber-200 bg-amber-50/70'}`}
      data-testid={`ai-proposal-${p.id}`}>
      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-500 mb-1">
        {done ? 'Zapsáno' : rejected ? 'Zamítnuto' : 'Návrh změny – čeká na potvrzení'}
      </p>
      <p className="font-semibold text-gray-900">{p.summary}</p>
      {details.length > 0 && (
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-xs">
          {details.map(([k, v]) => (
            <Fragment key={k}><dt className="text-gray-500">{PROPOSAL_ARGS[k]}</dt><dd className="text-gray-800 break-words">{String(v)}</dd></Fragment>
          ))}
        </dl>
      )}
      {p.status === 'pending' && (
        <div className="flex gap-2 mt-3">
          <button type="button" onClick={() => onApply(p)} disabled={busy} data-testid="ai-proposal-apply"
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-full bg-[#1B4332] text-white text-sm font-semibold disabled:opacity-50">
            {busy ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Potvrdit a zapsat
          </button>
          <button type="button" onClick={() => onReject(p)} disabled={busy} data-testid="ai-proposal-reject"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-full border border-gray-300 bg-white text-sm font-medium text-gray-700 disabled:opacity-50">
            <X className="w-4 h-4" /> Zamítnout
          </button>
        </div>
      )}
      {done && <p className="mt-2 text-xs text-emerald-800 inline-flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" /> Uloženo do databáze</p>}
      {rejected && <p className="mt-2 text-xs text-gray-500 inline-flex items-center gap-1"><XCircle className="w-3.5 h-3.5" /> Nic se nezměnilo</p>}
    </div>
  );
};

export default function AiAssistant({ token, handle401 }) {
  const api = useMemo(() => adminClient(token), [token]);
  const [status, setStatus] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [convId, setConvId] = useState(null);
  const [items, setItems] = useState([]);
  const [proposals, setProposals] = useState({});
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [busyProposal, setBusyProposal] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  const loadList = () => api.get('/admin/ai/conversations').then((r) => setConversations(Array.isArray(r.data) ? r.data : [])).catch(() => {});

  useEffect(() => {
    api.get('/admin/ai/status').then((r) => setStatus(r.data))
      .catch((err) => { if (!handle401(err)) setStatus({ error: describeError(err) }); });
    loadList();
  }, [api]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [items, sending]);

  const openConversation = async (id) => {
    setShowHistory(false);
    try {
      const r = await api.get(`/admin/ai/conversations/${id}`);
      setConvId(id);
      setItems(r.data.ui || []);
      setProposals(Object.fromEntries((r.data.proposals || []).map((p) => [p.id, p])));
    } catch (err) { if (!handle401(err)) toast.error('Konverzaci se nepodařilo otevřít'); }
  };

  const newConversation = () => { setConvId(null); setItems([]); setProposals({}); setShowHistory(false); inputRef.current?.focus(); };

  const send = async (textArg) => {
    const text = (textArg ?? input).trim();
    if (!text || sending) return;
    setInput('');
    setItems((list) => [...list, { role: 'user', text, pending: true }]);
    setSending(true);
    try {
      const r = await api.post('/admin/ai/chat', { conversation_id: convId, message: text }, { timeout: 150000 });
      setConvId(r.data.conversation_id);
      setProposals((m) => ({ ...m, ...Object.fromEntries(r.data.proposals.map((p) => [p.id, p])) }));
      setItems((list) => [...list.map((i) => ({ ...i, pending: false })),
        { role: 'assistant', text: r.data.reply, proposal_ids: r.data.proposals.map((p) => p.id), tools: r.data.tools }]);
      if (!convId) loadList();
    } catch (err) {
      if (handle401(err)) return;
      setItems((list) => list.filter((i) => !i.pending));
      setInput(text);
      toast.error(errorText(err, 'AI teď neodpověděla – zkuste to znovu.'));
    } finally { setSending(false); }
  };

  const decide = async (p, action) => {
    setBusyProposal(p.id);
    try {
      const r = await api.post(`/admin/ai/proposals/${p.id}/${action}`);
      setProposals((m) => ({ ...m, [p.id]: r.data }));
      if (action === 'apply') toast.success('Zapsáno do databáze');
    } catch (err) {
      if (!handle401(err)) toast.error(errorText(err, 'Návrh se nepodařilo zapsat'));
    } finally { setBusyProposal(null); }
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && window.matchMedia('(min-width: 768px)').matches) {
      e.preventDefault();
      send();
    }
  };

  if (status?.error) {
    return <Panel><ErrorState error={status.error} testId="ai-error" onRetry={() => window.location.reload()} /></Panel>;
  }

  if (status && !status.configured) {
    return (
      <Panel>
        <div className="text-center py-8 px-4 max-w-md mx-auto" data-testid="ai-not-configured">
          <KeyRound className="w-9 h-9 text-gray-300 mx-auto mb-3" />
          <p className="font-semibold text-gray-900">AI asistent ještě není zapnutý</p>
          <p className="text-sm text-gray-600 mt-2">
            Na Renderu (backend) přidejte proměnnou <code className="bg-gray-100 px-1 rounded">ANTHROPIC_API_KEY</code> s klíčem
            z <a className="text-[#2E8B3E] underline" href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener noreferrer">platform.claude.com</a> a
            nasaďte službu znovu. Platí se podle použití – u běžného dotazování typicky jednotky dolarů měsíčně.
          </p>
        </div>
      </Panel>
    );
  }

  const history = (
    <div className="space-y-1">
      <button type="button" onClick={newConversation}
        className="w-full flex items-center gap-2 px-3 h-10 rounded-xl text-sm font-semibold text-[#1B4332] hover:bg-[#F0FAF2]">
        <MessageSquarePlus className="w-4 h-4" /> Nová konverzace
      </button>
      {conversations.map((c) => (
        <button key={c.id} type="button" onClick={() => openConversation(c.id)}
          className={`w-full text-left px-3 py-2 rounded-xl text-sm truncate ${c.id === convId ? 'bg-gray-100 text-gray-900 font-medium' : 'text-gray-600 hover:bg-gray-50'}`}>
          {c.title || 'Konverzace'}
        </button>
      ))}
    </div>
  );

  return (
    <div className="grid lg:grid-cols-[15rem_1fr] gap-4 md:gap-5" data-testid="ai-assistant">
      <aside className="hidden lg:block">
        <Panel title="Konverzace" bodyClass="p-2">{history}</Panel>
      </aside>

      <Panel bodyClass="p-0 flex flex-col flex-1 min-h-0" className="flex flex-col h-[calc(100svh-11.5rem)] md:h-[calc(100svh-9.5rem)] min-h-[26rem]">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-gray-100">
          <Sparkles className="w-4 h-4 text-[#2E8B3E]" />
          <p className="text-sm font-semibold text-gray-900 flex-1">AI asistent</p>
          <button type="button" onClick={() => setShowHistory((v) => !v)} className="lg:hidden p-2 -m-1 text-gray-500" aria-label="Historie konverzací">
            <History className="w-5 h-5" />
          </button>
          <button type="button" onClick={newConversation} className="p-2 -m-1 text-gray-500" aria-label="Nová konverzace" title="Nová konverzace">
            <MessageSquarePlus className="w-5 h-5" />
          </button>
        </div>
        {showHistory && <div className="lg:hidden border-b border-gray-100 p-2 max-h-72 overflow-y-auto">{history}</div>}

        <div className="flex-1 overflow-y-auto px-3 sm:px-5 py-4 space-y-4" data-testid="ai-messages">
          {items.length === 0 && (
            <div className="max-w-xl mx-auto text-center pt-4 sm:pt-10">
              <div className="w-12 h-12 rounded-2xl bg-[#F0FAF2] flex items-center justify-center mx-auto mb-3">
                <Sparkles className="w-6 h-6 text-[#2E8B3E]" />
              </div>
              <p className="font-semibold text-gray-900" style={{ fontFamily: 'Poppins, sans-serif' }}>Na co se chcete zeptat?</p>
              <p className="text-sm text-gray-500 mt-1">
                Vidím zakázky, klienty, hodiny i tržby. Umím připravit zápis zakázky ze zprávy od zákazníka –
                do databáze ho ale uložím, až ho potvrdíte.
              </p>
              <div className="flex flex-wrap justify-center gap-2 mt-5">
                {SUGGESTIONS.map((s) => (
                  <button key={s.label} type="button" data-testid="ai-suggestion"
                    onClick={() => (s.fill ? (setInput(s.fill), inputRef.current?.focus()) : send(s.text))}
                    className="text-sm px-3 py-2 rounded-full border border-gray-200 bg-white text-gray-700 hover:border-[#2E8B3E]/50">
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {items.map((m, i) => (m.role === 'user' ? (
            <div key={i} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-[#1B4332] text-white px-4 py-2.5 text-sm whitespace-pre-wrap">{m.text}</div>
            </div>
          ) : (
            <div key={i} className="flex gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#F0FAF2] flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-3.5 h-3.5 text-[#2E8B3E]" />
              </div>
              <div className="min-w-0 flex-1 space-y-2">
                {m.text && (
                  <div className="group relative rounded-2xl rounded-tl-md bg-gray-50 border border-gray-100 px-4 py-3 text-sm text-gray-700 leading-relaxed">
                    <RichText text={m.text} />
                    <button type="button" aria-label="Kopírovat odpověď" title="Kopírovat"
                      onClick={() => navigator.clipboard?.writeText(m.text).then(() => toast.success('Zkopírováno'))}
                      className="absolute top-2 right-2 p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-white opacity-100 md:opacity-0 md:group-hover:opacity-100">
                      <ClipboardCopy className="w-4 h-4" />
                    </button>
                  </div>
                )}
                {(m.proposal_ids || []).map((pid) => proposals[pid] && (
                  <ProposalCard key={pid} p={proposals[pid]} busy={busyProposal === pid}
                    onApply={(p) => decide(p, 'apply')} onReject={(p) => decide(p, 'reject')} />
                ))}
              </div>
            </div>
          )))}

          {sending && (
            <div className="flex gap-2.5 items-center text-sm text-gray-500" data-testid="ai-thinking">
              <div className="w-7 h-7 rounded-full bg-[#F0FAF2] flex items-center justify-center"><RefreshCw className="w-3.5 h-3.5 text-[#2E8B3E] animate-spin" /></div>
              Dívám se do dat…
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="border-t border-gray-100 p-3 flex items-end gap-2">
          <textarea ref={inputRef} value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKey}
            rows={Math.min(6, Math.max(1, input.split('\n').length))} placeholder="Zeptejte se nebo vložte zprávu…"
            className="flex-1 resize-none rounded-2xl border border-gray-200 px-4 py-2.5 text-sm focus:border-[#2E8B3E] focus:ring-2 focus:ring-[#2E8B3E]/15 focus:outline-none max-h-40"
            data-testid="ai-input" aria-label="Zpráva pro AI" />
          <button type="submit" disabled={!input.trim() || sending} aria-label="Odeslat" data-testid="ai-send"
            className="w-10 h-10 rounded-full bg-[#1B4332] text-white flex items-center justify-center shrink-0 disabled:opacity-40">
            <ArrowUp className="w-5 h-5" />
          </button>
        </form>
      </Panel>
    </div>
  );
}
