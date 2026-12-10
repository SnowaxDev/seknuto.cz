import { useEffect, useRef, useState } from 'react';
import { BookLink } from './booking';
import { Arrow } from './Arrow';
import { prefersReducedMotion } from './useInView';

const STRIPE = ['#4aa957', '#357f40'];
const TALL = ['#1d4a24', '#24592b', '#2c6a31', '#3a7d37', '#4f8f3c'];

/* Sekce, kde scroll „poseká" trávník – rotační nůž, odletující odstřižky, volitelný zvuk */
export default function MowSection() {
  const sec = useRef(null), cv = useRef(null), pctRef = useRef(null), snd = useRef(null);
  const [done, setDone] = useState(false);
  const [sound, setSound] = useState(false);
  const AU = useRef(null);

  useEffect(() => {
    const mowSec = sec.current, mc = cv.current; if (!mowSec || !mc) return undefined;
    const mx = mc.getContext('2d'); if (!mx) return undefined;
    const RM = prefersReducedMotion(), wind = RM ? 0 : 1;
    const M = { p: 0, shown: 0, vis: false, parts: [], lastCut: null, spd: 0, spin: 0 };
    let mt = 0, raf = 0, last = performance.now(), doneState = false;

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2), r = mc.getBoundingClientRect();
      M.w = r.width; M.h = r.height; mc.width = M.w * d; mc.height = M.h * d; mx.setTransform(d, 0, 0, d, 0, 0);
      M.rows = M.w < 640 ? 4 : 6; M.rh = M.h / M.rows;
      const off = document.createElement('canvas'); off.width = M.w * d; off.height = M.h * d;
      const o = off.getContext('2d'); o.setTransform(d, 0, 0, d, 0, 0);
      for (let r2 = 0; r2 < M.rows; r2++) { o.fillStyle = STRIPE[r2 % 2]; o.fillRect(0, r2 * M.rh, M.w, M.rh + 1); }
      const nT = Math.round((M.w * M.h) / 90);
      for (let i = 0; i < nT; i++) {
        const x = Math.random() * M.w, y = Math.random() * M.h, rr = Math.floor(y / M.rh);
        o.strokeStyle = rr % 2 ? `rgba(20,60,28,${0.25 + Math.random() * 0.3})` : `rgba(170,230,170,${0.12 + Math.random() * 0.2})`;
        o.lineWidth = 1; o.beginPath(); o.moveTo(x, y); o.lineTo(x + (rr % 2 ? -1 : 1) * (2 + Math.random() * 3), y - 3 - Math.random() * 4); o.stroke();
      }
      for (let r2 = 1; r2 < M.rows; r2++) { o.fillStyle = 'rgba(0,0,0,.08)'; o.fillRect(0, r2 * M.rh - 1, M.w, 2); }
      M.lawn = off;
      const n = Math.min(3200, Math.round((M.w * M.h) / 380));
      M.blades = [];
      for (let i = 0; i < n; i++) {
        const y = Math.random() * (M.h + M.rh * 0.3), row = Math.min(M.rows - 1, Math.floor(y / M.rh));
        M.blades.push({ x: Math.random() * M.w, y, row, h: M.rh * (0.55 + Math.random() * 0.9), w: 3 + Math.random() * 5, c: Math.floor(Math.random() * 5), ph: Math.random() * 6.28, lean: (Math.random() - 0.5) * 26 });
      }
      M.blades.sort((a, b) => a.y - b.y);
    };
    const progress = () => { const r = mowSec.getBoundingClientRect(), total = r.height - window.innerHeight; return Math.max(0, Math.min(1, -r.top / total)); };
    const cutState = (p) => { const s = p * M.rows, row = Math.min(M.rows - 1, Math.floor(s)), f = p >= 1 ? 1 : s - row; const ltr = row % 2 === 0; return { row, f, ltr, cx: ltr ? f * M.w : (1 - f) * M.w }; };
    const isMown = (b, cs, p) => { if (p >= 1 || b.row < cs.row) return true; if (b.row > cs.row) return false; return cs.ltr ? b.x < cs.cx : b.x > cs.cx; };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      raf = requestAnimationFrame(frame);
      soundFrame();
      if (!M.vis) return;
      mt += dt;
      M.p = progress();
      M.shown += (M.p - M.shown) * Math.min(1, dt * 9);
      const p = Math.abs(M.p - M.shown) < 0.0005 ? M.p : M.shown;
      const cs = cutState(p), { w, h, rh } = M, d = Math.min(window.devicePixelRatio || 1, 2);
      mx.fillStyle = '#163a1c'; mx.fillRect(0, 0, w, h);
      for (let r = 0; r < M.rows; r++) {
        let x0 = 0, x1 = 0;
        if (p >= 1 || r < cs.row) { x1 = w; } else if (r === cs.row) { if (cs.ltr) { x1 = cs.cx; } else { x0 = cs.cx; x1 = w; } }
        if (x1 > x0) mx.drawImage(M.lawn, x0 * d, r * rh * d, (x1 - x0) * d, rh * d, x0, r * rh, x1 - x0, rh);
      }
      for (let ci = 0; ci < TALL.length; ci++) {
        mx.fillStyle = TALL[ci]; mx.beginPath();
        for (const b of M.blades) {
          if (b.c !== ci || isMown(b, cs, p)) continue;
          let bend = b.lean + Math.sin(mt * 1.3 + b.x * 0.01 + b.ph * 0.2) * 9 * wind;
          if (b.row === cs.row) { const dx = b.x - cs.cx; if (Math.abs(dx) < 90) bend += Math.sign(dx) * (1 - Math.abs(dx) / 90) * 30; }
          mx.moveTo(b.x - b.w / 2, b.y);
          mx.quadraticCurveTo(b.x + bend * 0.35, b.y - b.h * 0.55, b.x + bend, b.y - b.h);
          mx.quadraticCurveTo(b.x + bend * 0.35 + b.w * 0.2, b.y - b.h * 0.55, b.x + b.w / 2, b.y);
        }
        mx.fill();
      }
      const speed = M.lastCut === null ? 0 : Math.abs(cs.cx - M.lastCut) / Math.max(dt, 1e-3);
      M.spd += (Math.min(speed, 4000) - M.spd) * Math.min(1, dt * 6);
      M.spin += dt * (9 + Math.min(M.spd, 3000) * 0.02);
      if (p < 1) {
        const y0 = cs.row * rh, gx = cs.cx, hy = y0 + rh / 2, Rr = Math.min(rh * 0.34, 74), dir = cs.ltr ? 1 : -1;
        const tg = mx.createLinearGradient(gx, 0, gx - dir * 240, 0);
        tg.addColorStop(0, 'rgba(180,245,180,.30)'); tg.addColorStop(1, 'rgba(180,245,180,0)');
        mx.fillStyle = tg; mx.fillRect(Math.min(gx, gx - dir * 240), y0, 240, rh);
        if (!RM && M.lastCut !== null) {
          const spawn = Math.min(50, Math.abs(gx - M.lastCut) * 0.9);
          for (let i = 0; i < spawn; i++) {
            const an = Math.random() * Math.PI * 2;
            M.parts.push({ x: gx - dir * Rr * 0.4 + Math.cos(an) * Rr * 0.5, y: hy + Math.sin(an) * Rr * 0.6, vx: -dir * (60 + Math.random() * 240) + (Math.random() - 0.5) * 90, vy: -90 - Math.random() * 240,
              life: 0.5 + Math.random() * 0.8, a: Math.random() * 6.28, va: (Math.random() - 0.5) * 16, s: 3 + Math.random() * 6, c: Math.random() < 0.5 ? TALL[Math.floor(Math.random() * 5)] : '#6cc477' });
          }
        }
        mx.save(); mx.translate(gx, hy);
        mx.fillStyle = 'rgba(0,0,0,.38)'; mx.beginPath(); mx.arc(6, 10, Rr * 1.05, 0, 6.283); mx.fill();
        const hg = mx.createRadialGradient(-Rr * 0.3, -Rr * 0.3, Rr * 0.1, 0, 0, Rr);
        hg.addColorStop(0, '#2c3d2e'); hg.addColorStop(1, '#0c130d');
        mx.fillStyle = hg; mx.beginPath(); mx.arc(0, 0, Rr, 0, 6.283); mx.fill();
        mx.strokeStyle = '#3FA34D'; mx.lineWidth = 3; mx.beginPath(); mx.arc(0, 0, Rr - 4, 0, 6.283); mx.stroke();
        mx.fillStyle = 'rgba(200,255,200,.10)'; mx.beginPath(); mx.arc(0, 0, Rr * 0.8, 0, 6.283); mx.fill();
        mx.rotate(M.spin);
        for (let k = 0; k < 3; k++) {
          mx.globalAlpha = k === 0 ? 0.95 : 0.22; mx.fillStyle = '#e9ffe9'; mx.beginPath();
          if (mx.roundRect) mx.roundRect(-Rr * 0.76, -3.5, Rr * 1.52, 7, 3.5); else mx.rect(-Rr * 0.76, -3.5, Rr * 1.52, 7);
          mx.fill(); mx.rotate(-0.12);
        }
        mx.globalAlpha = 1; mx.rotate(0.36);
        mx.fillStyle = '#86d492'; mx.beginPath(); mx.arc(0, 0, 8, 0, 6.283); mx.fill();
        mx.fillStyle = '#0c130d'; mx.beginPath(); mx.arc(0, 0, 3, 0, 6.283); mx.fill();
        mx.restore();
        M.lastCut = gx;
      }
      for (let i = M.parts.length - 1; i >= 0; i--) {
        const q = M.parts[i]; q.life -= dt; if (q.life <= 0) { M.parts.splice(i, 1); continue; }
        q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.a += q.va * dt;
        mx.save(); mx.translate(q.x, q.y); mx.rotate(q.a); mx.globalAlpha = Math.min(1, q.life * 2); mx.fillStyle = q.c; mx.fillRect(-q.s / 2, -0.8, q.s, 1.6); mx.restore();
      }
      if (M.parts.length > 900) M.parts.splice(0, M.parts.length - 900);
      if (pctRef.current) pctRef.current.textContent = `${Math.round(p * 100)} %`;
      const isDone = p > 0.985;
      if (isDone !== doneState) { doneState = isDone; setDone(isDone); }
    };
    function soundFrame() {
      const A = AU.current; if (!A) return;
      const active = A.on && M.vis && M.p > 0 && M.p < 1, s = Math.min(M.spd, 2500), t = A.ac.currentTime;
      A.out.gain.setTargetAtTime(active ? 0.05 + s * 0.00006 : 0, t, 0.12);
      A.o1.frequency.setTargetAtTime(48 + s * 0.018, t, 0.15); A.o2.frequency.setTargetAtTime(96 + s * 0.036, t, 0.15);
      A.lp.frequency.setTargetAtTime(380 + s * 0.5, t, 0.15);
    }
    resize();
    window.addEventListener('resize', resize);
    const io = new IntersectionObserver(([e]) => { M.vis = e.isIntersecting; });
    io.observe(mowSec);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener('resize', resize); if (AU.current) { try { AU.current.ac.close(); } catch (e) { /* */ } AU.current = null; } };
  }, []);

  const toggleSound = () => {
    if (!AU.current) {
      const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
      const ac = new Ctx();
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square'; o1.frequency.value = 52; o2.frequency.value = 104;
      const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), dd = buf.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = Math.random() * 2 - 1;
      const nz = ac.createBufferSource(); nz.buffer = buf; nz.loop = true; const ng = ac.createGain(); ng.gain.value = 0.35;
      const g2 = ac.createGain(); g2.gain.value = 0.3;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 420; lp.Q.value = 2;
      const out = ac.createGain(); out.gain.value = 0;
      o1.connect(lp); o2.connect(g2).connect(lp); nz.connect(ng).connect(lp); lp.connect(out).connect(ac.destination);
      o1.start(); o2.start(); nz.start();
      AU.current = { ac, o1, o2, lp, out, on: false };
    }
    AU.current.on = !AU.current.on; if (AU.current.on) AU.current.ac.resume();
    setSound(AU.current.on);
  };

  return (
    <section className="b-mow" ref={sec} aria-label="Ukázka: sekání trávníku">
      <div className="b-mow-stick">
        <canvas ref={cv} aria-hidden="true" />
        <div className="b-mow-ui">
          <div className="b-wrap b-mow-top">
            <div>
              <span className="b-eyebrow">Scrollujte a sekejte</span>
              <h2 className="b-h2" style={{ marginTop: 14 }}>Z louky <em>trávník.</em> Za odpoledne.</h2>
            </div>
            <button type="button" ref={snd} className={`b-snd${sound ? ' on' : ''}`} aria-pressed={sound} onClick={toggleSound}>
              <i aria-hidden="true"><b /><b /><b /></i>{sound ? 'Vypnout zvuk' : 'Zapnout zvuk sekačky'}
            </button>
          </div>
          <div className="b-wrap b-mow-bottom">
            <div className="b-meter"><b ref={pctRef}>0&nbsp;%</b><span>posekáno</span></div>
            <p className={`b-mow-done${done ? ' on' : ''}`}>
              <b>Hotovo.</b> Rovné pruhy, uklizeno, odvezeno. Takhle bude vypadat i ta vaše – bez jediné kapky potu.<br />
              <BookLink className="b-btn b-btn-primary" data-cur="Chci">Chci taky takhle <Arrow /></BookLink>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
