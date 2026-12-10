import { useState, useRef, useCallback, useEffect } from 'react';
import { ChevronsLeftRight } from 'lucide-react';

/**
 * Interaktivní porovnání PŘED/PO – tažením čáry po obrázku se odkrývá výsledek.
 * Funguje myší i dotykem (pointer events) a klávesnicí (šipky).
 * Brand „Čistý řez“: tmavé pozadí, zelený úchyt, štítky jako na úvodní stránce.
 * Když se fotka nenačte, zůstane pruhovaný zelený placeholder (b-ph).
 *
 * Volitelně beforeSrcSet/afterSrcSet + sizes: mobil si stáhne menší variantu.
 * width/height určují poměr stran obrázku (prohlížeč si rezervuje místo → CLS 0).
 */
const tagBase = {
  position: 'absolute', top: 14, zIndex: 3, padding: '7px 12px', borderRadius: 999,
  font: '600 13px/1 Poppins, sans-serif', letterSpacing: '.08em', color: '#fff',
  backdropFilter: 'blur(6px)', pointerEvents: 'none',
};

const BeforeAfterSlider = ({
  before, after, alt = '', className = '', showLabels = true, priority = false,
  beforeSrcSet, afterSrcSet, sizes, width, height, eager = false,
}) => {
  const containerRef = useRef(null);
  const draggingRef = useRef(false);
  const [position, setPosition] = useState(50); // % zleva
  const [failed, setFailed] = useState({ before: !before, after: !after });
  // Nová data (snapshot → API) = nové URL fotek → zkusit je načíst znovu
  useEffect(() => { setFailed({ before: !before, after: !after }); }, [before, after]);
  // Při prerenderu fotky z API neodstraňujeme – <img> s altem musí zůstat v HTML pro vyhledávače
  const markFailed = (kind) => { if (!window.__PRERENDER__) setFailed(f => ({ ...f, [kind]: true })); };

  const updateFromClientX = useCallback((clientX) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
    setPosition((x / rect.width) * 100);
  }, []);

  // Myš/pero: táhne se hned. Dotyk: rozhodne až směr pohybu – svislý tah nechá
  // stránku scrollovat (touch-action: pan-y), vodorovný posouvá čáru, ťuknutí
  // přeskočí čáru na místo dotyku. Na mobilu tak slider neblokuje scroll stránky.
  const touchRef = useRef(null);

  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch') {
      touchRef.current = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
      return;
    }
    draggingRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e) => {
    const t = touchRef.current;
    if (t && e.pointerId === t.id && !draggingRef.current) {
      const dx = Math.abs(e.clientX - t.x);
      const dy = Math.abs(e.clientY - t.y);
      if (dx > 6 || dy > 6) {
        t.moved = true;
        if (dx > dy) {
          draggingRef.current = true;
          e.currentTarget.setPointerCapture?.(e.pointerId);
        } else {
          touchRef.current = null; // svislý tah = scroll stránky
          return;
        }
      }
    }
    if (draggingRef.current) updateFromClientX(e.clientX);
  };

  const handlePointerUp = (e) => {
    const t = touchRef.current;
    if (t && e && e.type === 'pointerup' && !t.moved) updateFromClientX(e.clientX);
    touchRef.current = null;
    draggingRef.current = false;
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); setPosition(p => Math.max(0, p - 5)); }
    if (e.key === 'ArrowRight') { e.preventDefault(); setPosition(p => Math.min(100, p + 5)); }
  };

  const bothFailed = failed.before && failed.after;

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden select-none cursor-ew-resize ${className}`}
      style={{ background: 'var(--bg-3)', touchAction: 'pan-y' }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onKeyDown={handleKeyDown}
      onClick={e => e.stopPropagation()}
      role="slider"
      tabIndex={0}
      aria-label={`Porovnání před a po${alt ? ` – ${alt}` : ''}`}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(position)}
      data-testid="before-after-slider"
    >
      {bothFailed && (
        <div className="b-ph absolute inset-0" aria-hidden="true">Fotka se připravuje</div>
      )}

      {/* PO – podklad */}
      {!failed.after && (
        <img
          src={after}
          srcSet={afterSrcSet}
          sizes={sizes}
          width={width}
          height={height}
          alt={`Po – ${alt}`}
          className="absolute inset-0 w-full h-full object-cover"
          draggable={false}
          loading={priority || eager ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : 'auto'}
          decoding="async"
          onError={() => markFailed('after')}
        />
      )}
      {/* PŘED – ořezává se podle pozice čáry */}
      {!failed.before && (
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={before}
            srcSet={beforeSrcSet}
            sizes={sizes}
            width={width}
            height={height}
            alt={`Před – ${alt}`}
            className="absolute inset-0 w-full h-full object-cover"
            draggable={false}
            loading={priority || eager ? 'eager' : 'lazy'}
            decoding="async"
            onError={() => markFailed('before')}
          />
        </div>
      )}

      {/* Dělicí čára s úchytem */}
      <div
        className="absolute top-0 bottom-0 pointer-events-none"
        style={{ left: `${position}%`, width: 0, zIndex: 2 }}
      >
        <div
          className="absolute top-0 bottom-0"
          style={{ left: -1, width: 2, background: '#fff', boxShadow: '0 0 18px rgba(0,0,0,.4)' }}
        />
        <div
          className="absolute flex items-center justify-center"
          style={{
            top: '50%', left: 0, width: 48, height: 48, borderRadius: '50%',
            transform: 'translate(-50%,-50%) rotate(-12deg)', background: 'var(--g)', color: '#fff',
            boxShadow: '0 8px 28px rgba(0,0,0,.35)',
          }}
        >
          <ChevronsLeftRight className="w-5 h-5" style={{ transform: 'rotate(12deg)' }} />
        </div>
      </div>

      {/* Štítky */}
      {showLabels && (
        <>
          <span style={{ ...tagBase, left: 14, background: 'rgba(10,16,11,.7)' }}>PŘED</span>
          <span style={{ ...tagBase, right: 14, background: 'var(--g)' }}>PO</span>
        </>
      )}
    </div>
  );
};

export default BeforeAfterSlider;
