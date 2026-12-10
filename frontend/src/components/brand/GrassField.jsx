import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './useInView';

const PAL = ['#0b4d32', '#1c6b33', '#27622f', '#2f8a3c', '#3FA34D', '#5cb868', '#86d492'];

/**
 * Plátno s trávou: roste po načtení, vlní se ve větru a uhýbá kurzoru.
 * delay – kdy začne růst (ms); s auto=true roste až po zobrazení ve viewportu.
 */
export default function GrassField({ delay = 250, auto = false, className = 'b-grass', density = 2.1 }) {
  const ref = useRef(null);
  useEffect(() => {
    const c = ref.current; if (!c) return undefined;
    const x = c.getContext('2d'); if (!x) return undefined;
    const RM = prefersReducedMotion();
    const wind = RM ? 0 : 1;
    const cursorOn = !RM;
    const m = { x: -9999, y: -9999 };
    let w = 0, h = 0, buckets = [], vis = true, t = 0, gs = null, raf = 0, last = performance.now();

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2), r = c.getBoundingClientRect();
      w = r.width; h = r.height; c.width = w * d; c.height = h * d; x.setTransform(d, 0, 0, d, 0, 0);
      const n = Math.min(900, Math.round(w / density));
      const b = [];
      for (let i = 0; i < n; i++) {
        const depth = Math.random();
        b.push({ x: Math.random() * w, h: h * (0.25 + depth * 0.75) * (0.55 + Math.random() * 0.45),
          w: 3 + depth * 6, c: Math.min(PAL.length - 1, Math.floor(depth * PAL.length * 0.9 + Math.random() * 1.6)),
          ph: Math.random() * 6.28, off: 0, depth, lean: (Math.random() - 0.5) * 18 });
      }
      b.sort((a, z) => a.depth - z.depth);
      buckets = PAL.map((_, ci) => b.filter((q) => q.c === ci));
    };
    const host = c.parentElement;
    const onMove = (e) => { const r = c.getBoundingClientRect(); m.x = e.clientX - r.left; m.y = e.clientY - r.top; };
    const onLeave = () => { m.x = -9999; };
    host && host.addEventListener('pointermove', onMove);
    host && host.addEventListener('pointerleave', onLeave);
    window.addEventListener('resize', resize);
    resize();

    const io = new IntersectionObserver(([en]) => {
      vis = en.isIntersecting;
      if (vis && auto && gs === null) gs = t;
    });
    io.observe(c);
    let timer = 0;
    if (!auto) timer = setTimeout(() => { if (gs === null) gs = t; }, RM ? 0 : delay);

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      raf = requestAnimationFrame(frame);
      if (!vis) return;
      t += dt;
      x.clearRect(0, 0, w, h);
      const R = 150, G = gs === null ? 0 : (RM ? 1 : Math.min(1, (t - gs) / 1.9));
      if (G <= 0) return;
      for (let ci = 0; ci < PAL.length; ci++) {
        x.fillStyle = PAL[ci]; x.beginPath();
        for (const b of buckets[ci]) {
          const wd = Math.sin(t * 1.4 + b.x * 0.012 + b.ph * 0.3) * 10 * wind * (0.4 + b.depth) + Math.sin(t * 0.5 + b.x * 0.003) * 8 * wind;
          let target = 0;
          if (cursorOn) {
            const dx = b.x - m.x, tipY = h - b.h;
            if (Math.abs(dx) < R && m.y > tipY - 60) { const f = 1 - Math.abs(dx) / R; target = Math.sign(dx || 1) * f * f * 70 * (0.5 + b.depth); }
          }
          b.off += (target - b.off) * Math.min(1, dt * 7);
          const k = Math.max(0, Math.min(1, G * 1.8 - (b.x / w) * 0.8 - b.depth * 0.05)); if (k <= 0) continue;
          const e = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * 0.08, bh = b.h * e;
          const bend = (b.lean + wd + b.off) * e, bx = b.x, by = h, tx = bx + bend, ty = h - bh + Math.abs(b.off) * 0.25;
          x.moveTo(bx - b.w / 2, by);
          x.quadraticCurveTo(bx - b.w * 0.15 + bend * 0.35, by - bh * 0.55, tx, ty);
          x.quadraticCurveTo(bx + b.w * 0.15 + bend * 0.35, by - bh * 0.55, bx + b.w / 2, by);
        }
        x.fill();
      }
      const g = x.createLinearGradient(0, h * 0.55, 0, h); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(6,20,10,.55)');
      x.fillStyle = g; x.fillRect(0, 0, w, h);
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); clearTimeout(timer); io.disconnect();
      window.removeEventListener('resize', resize);
      host && host.removeEventListener('pointermove', onMove);
      host && host.removeEventListener('pointerleave', onLeave);
    };
  }, [delay, auto, density]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}
