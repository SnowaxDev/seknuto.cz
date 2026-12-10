import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { trackFormStart, trackFormStep, trackLead, trackFormError, resetFormTracking } from '../../lib/analytics';
import { getLeadAttribution } from '../../lib/attribution';
import { normalizeIco } from '../../lib/ico';
import { isValidCzPhone, isValidEmail } from '../../lib/validation';

import { Arrow } from './Arrow';
import '../../styles/booking-modal.css';

/*
 * Bezplatná prohlídka – výběr termínu.
 * Všechna CTA na webu otevírají toto okno (BookLink). Odkaz má zároveň
 * href="/rezervace", takže pro roboty i bez JS vede na plnou rezervaci.
 */
const API = `${process.env.REACT_APP_BACKEND_URL || ''}/api`;
const PREVIEW = process.env.REACT_APP_PREVIEW === '1';

const BookingCtx = createContext({ open: () => {} });
export const useBooking = () => useContext(BookingCtx);

export function BookLink({ children, className = 'b-btn b-btn-primary', ...rest }) {
  const { open } = useBooking();
  return (
    <a href="/rezervace" className={className} data-cur={rest['data-cur']}
      onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); open(); }} {...rest}>
      {children}
    </a>
  );
}

const WORK = [
  ['lawn', 'Sekání trávy'], ['hedge', 'Keře, živé ploty, túje'], ['trees', 'Kácení a ořez stromů'],
  ['clearing', 'Čištění zarostlého pozemku'], ['garden', 'Realizace zahrady / trávník'],
  ['package', 'Sezónní balíček nebo VIP'], ['other', 'Něco jiného'],
];
const TIMES = { morning: 'dopoledne', afternoon: 'odpoledne', anytime: 'kdykoliv během dne' };
const DOW = ['Po', 'Út', 'St', 'Čt', 'Pá', 'So', 'Ne'];
const fmtD = (d) => d.toLocaleDateString('cs-CZ', { weekday: 'long', day: 'numeric', month: 'long' });
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const EMPTY = { name: '', phone: '', email: '', addr: '', ico: '', co: '', desc: '' };

function shake(el) {
  if (el && el.animate) el.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-6px)' }, { transform: 'translateX(6px)' }, { transform: 'translateX(0)' }], { duration: 300 });
}

function BookingModal({ isOpen, onClose }) {
  const today = useMemo(() => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; }, []);
  const minD = useMemo(() => { const d = new Date(today); d.setDate(d.getDate() + 1); return d; }, [today]);
  const maxD = useMemo(() => { const d = new Date(today); d.setDate(d.getDate() + 60); return d; }, [today]);
  const [step, setStep] = useState(1);
  const [back, setBack] = useState(false);
  const [work, setWork] = useState([]);
  const [date, setDate] = useState(null);
  const [time, setTime] = useState('anytime');
  const [view, setView] = useState(() => new Date(minD.getFullYear(), minD.getMonth(), 1));
  const [f, setF] = useState(EMPTY);
  const [consent, setConsent] = useState(false);
  const [errs, setErrs] = useState({});
  const [firm, setFirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiErr, setApiErr] = useState('');
  const [sent, setSent] = useState(null);
  const panel = useRef(null), workRef = useRef(null), calRef = useRef(null), consentRef = useRef(null), doneRef = useRef(null), lastFocus = useRef(null);

  const reset = () => { setStep(1); setWork([]); setDate(null); setTime('anytime'); setF(EMPTY); setConsent(false); setErrs({}); setFirm(false); setApiErr(''); setSent(null); };

  useEffect(() => {
    if (!isOpen) return undefined;
    lastFocus.current = document.activeElement;
    trackFormStart();
    if (step === 4) reset();
    document.body.classList.add('bk-lock');
    const t = setTimeout(() => { const el = panel.current && panel.current.querySelector('.bk-step.on input, .bk-step.on button'); el && el.focus(); }, 450);
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panel.current) {
        const fs = [...panel.current.querySelectorAll('button:not([disabled]),input,textarea,summary,[tabindex="0"]')].filter((el) => el.offsetParent !== null);
        const a = fs[0], z = fs[fs.length - 1];
        if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); document.body.classList.remove('bk-lock'); lastFocus.current && lastFocus.current.focus && lastFocus.current.focus(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const workLabels = WORK.filter((w) => work.includes(w[0])).map((w) => w[1]);
  const go = (n, isBack = false) => { setBack(isBack); setStep(n); const b = panel.current && panel.current.querySelector('.bk-body'); if (b) b.scrollTop = 0; };
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.value }));

  const validate = () => {
    if (step === 1 && !work.length) { shake(workRef.current); return false; }
    if (step === 2 && !date) { shake(calRef.current); return false; }
    if (step === 3) {
      const e = {
        name: f.name.trim().length < 2, phone: !isValidCzPhone(f.phone),
        email: !isValidEmail(f.email), addr: f.addr.trim().length < 5,
        ico: !!f.ico.trim() && !normalizeIco(f.ico),
      };
      setErrs(e);
      if (e.ico) setFirm(true);
      const first = Object.keys(e).find((k) => e[k]);
      if (first) trackFormError(first);
      if (first) { const el = panel.current.querySelector(`#bk-${first}`); el && el.focus(); return false; }
      if (!consent) { setErrs({ ...e, consent: true }); shake(consentRef.current); return false; }
    }
    return true;
  };

  const submit = async () => {
    const ico = f.ico.trim() ? normalizeIco(f.ico) : '';
    let coupon = '';
    try { coupon = localStorage.getItem('seknuto_coupon') || ''; } catch (e) { /* ignore */ }
    const data = {
      service: 'custom_order', property_size: 100, condition: 'normal', additional_services: [],
      preferred_date: iso(date), preferred_time: time, alternative_date: null,
      customer_name: f.name.trim(), customer_phone: f.phone.trim(), customer_email: f.email.trim(), property_address: f.addr.trim(),
      notes: `[BEZPLATNÁ PROHLÍDKA]\nTypy prací: ${workLabels.join(', ')}${f.desc.trim() ? `\nPopis: ${f.desc.trim()}` : ''}`,
      estimated_price: 0, gdpr_consent: true, preferred_channel: 'phone', coupon_code: coupon, voucher_fixed_discount: 0, ico: ico || null, company: f.co.trim() || null,
      attribution: getLeadAttribution(),
    };
    setLoading(true); setApiErr('');
    try {
      if (PREVIEW) await new Promise((r) => setTimeout(r, 900));
      else await axios.post(`${API}/bookings`, data);
      // generate_lead až po potvrzení serveru – klik na tlačítko není konverze
      if (!PREVIEW) trackLead({ serviceType: 'custom_order', preferredChannel: 'phone' });
      try { localStorage.removeItem('seknuto_coupon'); localStorage.removeItem('active_voucher'); } catch (e) { /* ignore */ }
      resetFormTracking();
      setSent(data); go(4);
      setTimeout(() => doneRef.current && doneRef.current.focus(), 50);
    } catch (e) {
      trackFormError('submit_failed');
      setApiErr('Odeslání se nepovedlo. Zkuste to prosím znovu, nebo zavolejte na 730 588 372.');
    } finally { setLoading(false); }
  };

  const next = () => {
    if (step === 4) return onClose();
    if (!validate()) return undefined;
    if (step < 3) { trackFormStep(step + 1, ['', 'Typ prací', 'Termín', 'Kontakt'][step + 1]); return go(step + 1); }
    return submit();
  };

  // kalendář
  const y = view.getFullYear(), mo = view.getMonth();
  const first = (new Date(y, mo, 1).getDay() + 6) % 7, days = new Date(y, mo + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < first; i++) cells.push(<button type="button" key={`b${i}`} className="blank" tabIndex={-1} aria-hidden="true" />);
  for (let d = 1; d <= days; d++) {
    const dt = new Date(y, mo, d), off = dt < minD || dt > maxD || dt.getDay() === 0;
    const sel = date && +dt === +date, td = +dt === +today;
    cells.push(
      <button type="button" key={d} className={`${sel ? 'sel' : ''} ${td ? 'today' : ''}`} disabled={off}
        aria-label={`${fmtD(dt)}${off ? ' – nelze vybrat' : ''}`} aria-pressed={!!sel} onClick={() => setDate(dt)}>{d}</button>,
    );
  }

  const sumRow = (label, v, ph) => <div><dt>{label}</dt><dd className={v ? '' : 'empty'}>{v || ph}</dd></div>;

  return (
    <div className={`bk${isOpen ? ' open' : ''}`} role="dialog" aria-modal="true" aria-labelledby="bkTitle" aria-hidden={!isOpen}>
      <div className="bk-bg" onClick={onClose} />
      <div className="bk-panel" ref={panel}>
        <aside className="bk-side">
          <span className="eyebrow">Bezplatná prohlídka</span>
          <h2 id="bkTitle">Vyberte<br /><em>termín.</em></h2>
          <p>Přijedeme, projdeme zahradu a na místě řekneme cenu. Nic neplatíte a k ničemu se nezavazujete.</p>
          <dl className="bk-sum" aria-live="polite">
            {sumRow('Práce', workLabels.join(', '), 'zatím nevybráno')}
            {sumRow('Termín', date ? `${fmtD(date)}, ${TIMES[time]}` : '', 'zatím nevybráno')}
            {sumRow('Kde', f.addr.trim(), 'doplníte v kroku 3')}
          </dl>
          <div className="bk-perks"><span>Zdarma</span><span>Bez závazku</span><span>Cena předem</span></div>
        </aside>
        <div className="bk-main">
          <div className="bk-top">
            <div className="bk-steps" aria-hidden="true">{[1, 2, 3].map((k) => <i key={k} className={k <= Math.min(step, 3) ? 'on' : ''} />)}</div>
            <button type="button" className="bk-x" onClick={onClose} aria-label="Zavřít okno">×</button>
          </div>
          <form className="bk-body" noValidate onSubmit={(e) => { e.preventDefault(); next(); }}>
            <section className={`bk-step${step === 1 ? ' on' : ''}${back ? ' back' : ''}`}>
              <h3>S čím potřebujete pomoct?</h3>
              <p className="hint">Vyberte jednu nebo víc věcí. Upřesníme to spolu na místě.</p>
              <div className="opts" ref={workRef}>
                {WORK.map(([v, l]) => (
                  <label className="opt" key={v}>
                    <input type="checkbox" checked={work.includes(v)} onChange={(e) => setWork((s) => (e.target.checked ? [...s, v] : s.filter((x) => x !== v)))} />
                    <span className="box" />{l}
                  </label>
                ))}
              </div>
              <div className="fld"><label htmlFor="bk-desc">Pár slov o zahradě <span style={{ color: 'var(--fg-3)' }}>(nepovinné)</span></label>
                <textarea id="bk-desc" value={f.desc} onChange={set('desc')} placeholder="Např. cca 600 m², tráva nesekaná od června, túje podél plotu…" /></div>
            </section>

            <section className={`bk-step${step === 2 ? ' on' : ''}${back ? ' back' : ''}`}>
              <h3>Kdy se můžeme stavit?</h3>
              <p className="hint">Vyberte den a část dne. Neděle nejezdíme.</p>
              <div className="cal-h">
                <b>{view.toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric' })}</b>
                <div className="cal-nav">
                  <button type="button" aria-label="Předchozí měsíc" disabled={y === minD.getFullYear() && mo === minD.getMonth()} onClick={() => setView(new Date(y, mo - 1, 1))}>‹</button>
                  <button type="button" aria-label="Další měsíc" disabled={new Date(y, mo + 1, 1) > maxD} onClick={() => setView(new Date(y, mo + 1, 1))}>›</button>
                </div>
              </div>
              <div className="cal" ref={calRef} role="grid" aria-label="Kalendář">
                {DOW.map((d) => <span className="dw" key={d}>{d}</span>)}{cells}
              </div>
              <div className="slots" role="radiogroup" aria-label="Část dne">
                {[['morning', 'Dopoledne', '8:00–12:00'], ['afternoon', 'Odpoledne', '12:00–17:00'], ['anytime', 'Kdykoliv', 'Přizpůsobíme se']].map(([v, l, s]) => (
                  <button type="button" key={v} className={`slot${time === v ? ' sel' : ''}`} role="radio" aria-checked={time === v} onClick={() => setTime(v)}><b>{l}</b><small>{s}</small></button>
                ))}
              </div>
              <p className="note">Termín je předběžný – zavoláme vám a přesný čas spolu potvrdíme.</p>
            </section>

            <section className={`bk-step${step === 3 ? ' on' : ''}${back ? ' back' : ''}`}>
              <h3>Kam máme přijet?</h3>
              <p className="hint">Kontakt potřebujeme, abychom mohli termín potvrdit.</p>
              <div className="row2">
                <div className={`fld${errs.name ? ' err' : ''}`}><label htmlFor="bk-name">Jméno a příjmení <b>*</b></label><input id="bk-name" autoComplete="name" placeholder="Jan Novák" value={f.name} onChange={set('name')} aria-invalid={!!errs.name} /><span className="msg">Vyplňte jméno.</span></div>
                <div className={`fld${errs.phone ? ' err' : ''}`}><label htmlFor="bk-phone">Telefon <b>*</b></label><input id="bk-phone" type="tel" autoComplete="tel" placeholder="+420 …" value={f.phone} onChange={set('phone')} aria-invalid={!!errs.phone} /><span className="msg">Zadejte platné telefonní číslo.</span></div>
              </div>
              <div className={`fld${errs.email ? ' err' : ''}`}><label htmlFor="bk-email">E-mail <b>*</b></label><input id="bk-email" type="email" autoComplete="email" placeholder="jan@email.cz" value={f.email} onChange={set('email')} aria-invalid={!!errs.email} /><span className="msg">Zadejte platný e-mail.</span></div>
              <div className={`fld${errs.addr ? ' err' : ''}`}><label htmlFor="bk-addr">Adresa pozemku <b>*</b></label><input id="bk-addr" autoComplete="street-address" placeholder="Ulice 123, Dvůr Králové n. L." value={f.addr} onChange={set('addr')} aria-invalid={!!errs.addr} /><span className="msg">Vyplňte adresu, kam máme přijet.</span></div>
              <details className="firm" open={firm} onToggle={(e) => setFirm(e.currentTarget.open)}><summary>Objednávám na firmu</summary>
                <div className="row2">
                  <div className={`fld${errs.ico ? ' err' : ''}`}><label htmlFor="bk-ico">IČO</label><input id="bk-ico" inputMode="numeric" placeholder="Nepovinné" value={f.ico} onChange={set('ico')} /><span className="msg">IČO má 8 číslic.</span></div>
                  <div className="fld"><label htmlFor="bk-co">Název firmy</label><input id="bk-co" placeholder="Nepovinné" value={f.co} onChange={set('co')} /></div>
                </div>
              </details>
              <label className={`consent${errs.consent && !consent ? ' err' : ''}`} ref={consentRef}>
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} /><span className="box" />
                <span>Souhlasím se zpracováním osobních údajů pro účely vyřízení poptávky. <b style={{ color: 'var(--g)' }}>*</b></span>
              </label>
              {apiErr && <p className="note" role="alert" style={{ color: '#ff8a8d' }}>{apiErr}</p>}
            </section>

            <section className={`bk-step bk-done${step === 4 ? ' on' : ''}`} tabIndex={-1} ref={doneRef}>
              <div className="ok"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></div>
              <h3>Máme to.<br /><em>Ozveme se.</em></h3>
              <p>Děkujeme! Zavoláme vám, obvykle ještě týž den, a termín prohlídky spolu potvrdíme.</p>
              {sent && <div className="term"><small>Předběžný termín</small><b>{fmtD(date)}, {TIMES[time]}</b></div>}
              {PREVIEW && sent && <details className="dev"><summary>Náhled: data pro POST /api/bookings (v náhledu se nic neodesílá)</summary><pre>{JSON.stringify(sent, null, 2)}</pre></details>}
            </section>
          </form>
          <div className="bk-foot">
            <button type="button" className="bk-back" hidden={step === 1 || step === 4} onClick={() => go(step - 1, true)}><Arrow left className="ia" /> Zpět</button>
            <button type="button" className={`b-btn b-btn-primary sm${loading ? ' loading' : ''}`} disabled={loading} onClick={next}>
              <span className="lbl">{step === 3 ? 'Odeslat poptávku' : step === 4 ? 'Zavřít' : 'Pokračovat'}</span>
              {step !== 4 && <Arrow />}<i className="spin" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function BookingProvider({ children }) {
  const [isOpen, setOpen] = useState(false);
  const open = useCallback(() => setOpen(true), []);
  const close = useCallback(() => setOpen(false), []);
  const value = useMemo(() => ({ open, close }), [open, close]);
  return (
    <BookingCtx.Provider value={value}>
      {children}
      <BookingModal isOpen={isOpen} onClose={close} />
    </BookingCtx.Provider>
  );
}
