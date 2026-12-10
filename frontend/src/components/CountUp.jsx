import { useEffect, useRef, useState } from 'react';
import { Star } from './brand/Arrow';

const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

/**
 * Animované počítadlo – hodnota najede od 0 při scrollu do viewportu.
 * Umí hodnoty s předponou/příponou: "50+", "98%", "24h", "5★", "4.9".
 * Respektuje prefers-reduced-motion (zobrazí rovnou cílovou hodnotu).
 *
 * Použití: <CountUp value="98%" /> nebo <CountUp value={50} suffix="+" />
 *
 * Brand „Čistý řez“: písma webu (Montserrat/Poppins) nemají glyf hvězdičky,
 * proto se znak „★“ vykreslí jako SVG hvězda v barvě brandu (--g). Čtečkám
 * zůstává celý text hodnoty (aria-label).
 */
const CountUp = ({ value, suffix = '', duration = 1600, className = '', ...rest }) => {
  const text = `${value}${suffix}`;
  const match = String(text).match(/^(\D*)(\d+(?:[.,]\d+)?)(.*)$/);
  const ref = useRef(null);
  const startedRef = useRef(false);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    const el = ref.current;
    if (!el || !match) return;

    const prefix = match[1];
    const target = parseFloat(match[2].replace(',', '.'));
    const rest = match[3];
    const decimals = (match[2].split(/[.,]/)[1] || '').length;
    const decimalSep = match[2].includes(',') ? ',' : '.';
    const format = (v) => {
      const s = decimals ? v.toFixed(decimals) : String(Math.round(v));
      return `${prefix}${decimalSep === ',' ? s.replace('.', ',') : s}${rest}`;
    };

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    // Při prerenderu musí v HTML zůstat finální hodnota. Jinak se uloží
    // výchozí „0+ / 0% / 0★" a přesně to pak vidí roboti i náhledy odkazů.
    if (window.__PRERENDER__ || reducedMotion || !('IntersectionObserver' in window)) {
      setDisplay(text);
      return;
    }

    // Na 0 skočíme jen tehdy, když počítadlo zatím není vidět – kdo ho má
    // na obrazovce hned po načtení, neuvidí problik z hodnoty na nulu.
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
      setDisplay(text);
      return;
    }

    setDisplay(format(0));
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || startedRef.current) return;
        startedRef.current = true;
        observer.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          setDisplay(format(target * easeOutCubic(progress)));
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text, duration]);

  const STAR = '\u2605';
  const hasStar = String(display).includes(STAR);
  if (!hasStar) {
    return (
      <span ref={ref} className={className} {...rest}>
        {display}
      </span>
    );
  }
  return (
    <span ref={ref} className={className} {...rest}>
      <span className="sr-only">{text.replace(STAR, ' z 5')}</span>
      <span aria-hidden="true">
        {String(display).split(STAR).map((part, i, arr) => (
          <span key={i}>
            {part}
            {i < arr.length - 1 && (
              <span
                className="inline-flex [&>svg]:w-full [&>svg]:h-full"
                style={{ width: '.72em', height: '.72em', marginLeft: '.08em', verticalAlign: '.02em', color: 'var(--g)' }}
              >
                <Star />
              </span>
            )}
          </span>
        ))}
      </span>
    </span>
  );
};

export default CountUp;
