import { Link } from 'react-router-dom';
import BeforeAfterSlider from './BeforeAfterSlider';
import { Arrow } from './brand/Arrow';
import SHOWCASE from '../data/showcase.json';

/**
 * „Naše práce" hned pod hero – 2–3 posuvníky před/po ze skutečných zakázek.
 *
 * Data i fotky připraví build (scripts/fetch-content.js): vybere zakázky podle
 * zadání (túje/živý plot, zarostlý pozemek, přerostlá tráva) a fotky uloží do
 * public/realizace jako WebP v šířkách 480/768/1200. Import JSONu je
 * synchronní, takže sekce je v HTML hned – bez načítání a posunu layoutu.
 *
 * Když build žádné fotky nezíská, sekce se nezobrazí. Vymyšlené nebo stock
 * fotky tu nikdy nebudou – zákazník by poznal, že nejsou naše.
 *
 * Brand „Čistý řez“: tmavé karty, zelené akcenty (styly v brand.css + inline).
 * V sekci nesmí být jiné <img> než fotky posuvníků (kontroluje e2e showcase.spec.js).
 */
const srcSet = (variants) => Object.entries(variants)
  .map(([w, url]) => `${url} ${w}w`)
  .join(', ');

const SIZES = '(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw';

const card = {
  margin: 0, borderRadius: 'var(--r)', overflow: 'hidden', background: 'var(--bg-2)',
  boxShadow: 'inset 0 0 0 1px var(--line)', display: 'flex', flexDirection: 'column',
};

const RealizaceShowcase = () => {
  if (!Array.isArray(SHOWCASE) || SHOWCASE.length === 0) return null;

  return (
    <section className="b-sec" id="nase-prace" aria-labelledby="showcase-h" data-testid="showcase-section">
      <div className="b-wrap">
        <div className="b-head">
          <div>
            <span className="b-eyebrow">Skutečné zakázky</span>
            <h2 className="b-h2" id="showcase-h" style={{ marginTop: 16 }}>Naše práce.<br /><em>Před a po.</em></h2>
          </div>
          <p>Posuňte čárou a porovnejte, jak to vypadalo před a po. Stejné místo, stejný úhel – fotky přímo z našich zakázek.</p>
        </div>

        <div className={`grid gap-5 ${SHOWCASE.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : 'sm:grid-cols-2'}`}>
          {SHOWCASE.map((item, idx) => (
            <figure key={item.slug} style={card}>
              <BeforeAfterSlider
                before={item.before[768]}
                after={item.after[768]}
                beforeSrcSet={srcSet(item.before)}
                afterSrcSet={srcSet(item.after)}
                sizes={SIZES}
                width={1200}
                height={900}
                alt={item.alt}
                // První fotka se načte hned, ostatní až při scrollu (audit bod 6)
                eager={idx === 0}
                className="aspect-[4/3]"
              />
              <figcaption style={{ padding: '16px 20px 18px' }}>
                <Link
                  to={`/nase-prace/${item.slug}`}
                  style={{ font: '800 18px/1.25 Montserrat, sans-serif', letterSpacing: '-.02em', color: 'var(--fg)' }}
                >
                  {item.title}
                </Link>
                {item.location && <p className="b-small b-muted" style={{ margin: '4px 0 0' }}>{item.location}</p>}
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="b-ctas" style={{ marginTop: 30 }}>
          <Link to="/nase-prace" className="b-btn b-btn-ghost" data-testid="showcase-more">
            Další realizace <Arrow />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default RealizaceShowcase;
