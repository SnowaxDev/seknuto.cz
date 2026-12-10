import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { prefersReducedMotion } from './useInView';

/* Vlastní kurzor + magnetická tlačítka (jen jemný ukazatel, ne dotyk) */
export function CustomCursor() {
  const cur = useRef(null), dot = useRef(null), txt = useRef(null);
  useEffect(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer:fine)').matches) return undefined;
    const html = document.documentElement; html.classList.add('b-has-cur');
    const C = { x: -100, y: -100, rx: -100, ry: -100 };
    let raf = 0, last = performance.now();
    const move = (e) => { C.x = e.clientX; C.y = e.clientY; };
    const down = () => cur.current && cur.current.classList.add('down');
    const up = () => cur.current && cur.current.classList.remove('down');
    const over = (e) => {
      const t = e.target instanceof Element ? e.target : null; if (!t || !cur.current) return;
      const d = t.closest('[data-cur]'), l = t.closest('a,button,label,summary,.b-chip');
      cur.current.classList.toggle('big', !!d); cur.current.classList.toggle('hov', !d && !!l);
      if (d && txt.current) txt.current.textContent = d.getAttribute('data-cur');
      // magnetická tlačítka
    };
    const mag = (e) => {
      const el = e.target instanceof Element && e.target.closest('.magnet'); if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--bx', `${(e.clientX - r.left - r.width / 2) * 0.18}px`);
      el.style.setProperty('--by', `${(e.clientY - r.top - r.height / 2) * 0.25}px`);
    };
    const magOut = (e) => {
      const el = e.target instanceof Element && e.target.closest('.magnet');
      if (el && !el.contains(e.relatedTarget)) { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); }
    };
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      C.rx += (C.x - C.rx) * Math.min(1, dt * 14); C.ry += (C.y - C.ry) * Math.min(1, dt * 14);
      if (cur.current) cur.current.style.transform = `translate3d(${C.rx}px,${C.ry}px,0)`;
      if (dot.current) dot.current.style.transform = `translate3d(${C.x}px,${C.y}px,0)`;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerdown', down);
    window.addEventListener('pointerup', up);
    document.addEventListener('pointerover', over);
    document.addEventListener('pointermove', mag);
    document.addEventListener('pointerout', magOut);
    return () => {
      cancelAnimationFrame(raf); html.classList.remove('b-has-cur');
      window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', down); window.removeEventListener('pointerup', up);
      document.removeEventListener('pointerover', over); document.removeEventListener('pointermove', mag); document.removeEventListener('pointerout', magOut);
    };
  }, []);
  return (
    <>
      <div className="b-cur" ref={cur} aria-hidden="true"><span ref={txt} /></div>
      <div className="b-cur-dot" ref={dot} aria-hidden="true" />
    </>
  );
}

/* Česká typografie: nezlomitelné mezery po jednopísmenných slovech, mezi číslem a jednotkou,
   v telefonu a před pomlčkou. Mění jen nodeValue textových uzlů, Reactu strukturu nebourá. */
const NB = ' ';
function fixText(t) {
  return t
    .replace(/(?<=^|[\s(„ ])([vkszouaiVKSZOUAI])[ \t\n]+/g, `$1${NB}`)
    .replace(/(\d)\s+(km|%|m²|m2|h|Kč|×|let|min)(?=[\s.,;:)!?]|$)/g, `$1${NB}$2`)
    .replace(/(\d{3})\s(\d{3})\s(\d{3})/g, `$1${NB}$2${NB}$3`)
    .replace(/(\d+)×\s/g, `$1×${NB}`)
    .replace(/\b(n\.)\s(L\.)/g, `$1${NB}$2`)
    .replace(/\s–\s/g, `${NB}– `);
}
function walk(root) {
  if (!root) return;
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement && n.parentElement.closest('script,style,textarea,pre,code,input,[contenteditable]') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  let n;
  while ((n = w.nextNode())) { const o = n.nodeValue, t = fixText(o); if (t !== o) n.nodeValue = t; }
}
export function CzechTypo({ rootSelector = '.site' }) {
  useEffect(() => {
    const root = document.querySelector(rootSelector); if (!root) return undefined;
    walk(root);
    let pending = false;
    const mo = new MutationObserver((muts) => {
      if (pending) return; pending = true;
      requestAnimationFrame(() => {
        pending = false;
        muts.forEach((m) => {
          if (m.type === 'characterData') { const o = m.target.nodeValue, t = fixText(o); if (t !== o) m.target.nodeValue = t; }
          else m.addedNodes.forEach((a) => (a.nodeType === 3 ? (() => { const t = fixText(a.nodeValue); if (t !== a.nodeValue) a.nodeValue = t; })() : a.nodeType === 1 && walk(a)));
        });
      });
    });
    mo.observe(root, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, [rootSelector]);
  return null;
}

/* Přechod mezi stránkami: zelený šikmý řez odjede z obrazovky */
export function RouteCut() {
  const { pathname } = useLocation();
  const ref = useRef(null), first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return undefined; }
    const el = ref.current; if (!el || prefersReducedMotion()) return undefined;
    el.style.transition = 'none'; el.className = 'b-pt in';
    void el.offsetWidth; el.style.transition = '';
    const t1 = setTimeout(() => { el.className = 'b-pt out'; }, 60);
    const t2 = setTimeout(() => { el.className = 'b-pt'; el.style.transition = 'none'; }, 700);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [pathname]);
  return <div className="b-pt" ref={ref} aria-hidden="true" />;
}
