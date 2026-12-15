import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { prefersReducedMotion } from './useInView';

/* Vlastní kurzor + magnetická tlačítka (jen jemný ukazatel, ne dotyk) */
export function CustomCursor() {
  // Systémový kurzor zůstává (vlastní šipka přes CSS, bez zpoždění). Nad prvky s data-cur
  // se u kurzoru ukáže štítek („Detail“, „Volat“) – jede přesně s myší, nic se nedotahuje.
  const tag = useRef(null);
  useEffect(() => {
    if (!window.matchMedia('(pointer:fine)').matches) return undefined;
    const html = document.documentElement; html.classList.add('b-has-cur');
    const reduce = prefersReducedMotion();
    let raf = 0, x = -100, y = -100;
    const paint = () => { raf = 0; if (tag.current) tag.current.style.transform = `translate3d(${x}px,${y}px,0)`; };
    const move = (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(paint); };
    const over = (e) => {
      const t = e.target instanceof Element ? e.target : null; if (!t || !tag.current) return;
      const d = t.closest('[data-cur]');
      if (d) tag.current.firstChild.textContent = d.getAttribute('data-cur');
      tag.current.classList.toggle('on', !!d);
    };
    const leave = () => tag.current && tag.current.classList.remove('on');
    const mag = (e) => {
      if (reduce) return;
      const el = e.target instanceof Element && e.target.closest('.magnet'); if (!el) return;
      const r = el.getBoundingClientRect();
      el.style.setProperty('--bx', `${(e.clientX - r.left - r.width / 2) * 0.18}px`);
      el.style.setProperty('--by', `${(e.clientY - r.top - r.height / 2) * 0.25}px`);
    };
    const magOut = (e) => {
      const el = e.target instanceof Element && e.target.closest('.magnet');
      if (el && !el.contains(e.relatedTarget)) { el.style.setProperty('--bx', '0px'); el.style.setProperty('--by', '0px'); }
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerover', over);
    document.documentElement.addEventListener('pointerleave', leave);
    document.addEventListener('pointermove', mag, { passive: true });
    document.addEventListener('pointerout', magOut);
    return () => {
      cancelAnimationFrame(raf); html.classList.remove('b-has-cur');
      window.removeEventListener('pointermove', move); document.removeEventListener('pointerover', over);
      document.documentElement.removeEventListener('pointerleave', leave);
      document.removeEventListener('pointermove', mag); document.removeEventListener('pointerout', magOut);
    };
  }, []);
  return <div className="b-cur-tag" ref={tag} aria-hidden="true"><span /></div>;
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
