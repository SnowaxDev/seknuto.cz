import { useState, useEffect } from 'react';
import axios from 'axios';
import { Images, PlayCircle, MapPin, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import Reveal from '../components/Reveal';
import { PageHero, SectionHead, FinalCTA, CutDivider } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow } from '../components/brand/Arrow';
import { SERVICES, WA_HREF } from '../components/brand/siteData';
import { normalizeProject } from '../data/galleryData';
import '../styles/pages/gallery.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Karta projektu s interaktivním PŘED/PO sliderem, proklik na detail
const BeforeAfterCard = ({ project, priority = false }) => {
  const photoCount = project.photo_count || 0;
  const videoCount = project.video_count || 0;
  const meta = [project.location, project.date].filter(Boolean);

  return (
    <article
      className="b-card hover"
      style={{ padding: 0, overflow: 'hidden', height: '100%', display: 'flex', flexDirection: 'column' }}
      data-testid={`gallery-card-${project.id}`}
    >
      <div className="b-media" style={{ borderRadius: 0 }}>
        <BeforeAfterSlider
          before={project.before_images[0]}
          after={project.after_images[0]}
          alt={`${project.title}${project.location ? ` – ${project.location}` : ''}`}
          className="aspect-[4/3]"
          priority={priority}
        />

        {/* Počet fotek a videí */}
        {(photoCount > 2 || videoCount > 0) && (
          <div className="absolute flex gap-1.5 pointer-events-none" style={{ bottom: 14, left: 14, zIndex: 3 }}>
            {photoCount > 2 && (
              <span className="b-pill flex items-center gap-1" style={{ background: 'rgba(10,16,11,.7)', color: '#fff', padding: '6px 11px', fontSize: 13, boxShadow: 'none' }}>
                <Images className="w-3.5 h-3.5" aria-hidden="true" /> {photoCount}<span className="sr-only"> fotek</span>
              </span>
            )}
            {videoCount > 0 && (
              <span className="b-pill flex items-center gap-1" style={{ background: 'var(--g)', color: '#fff', padding: '6px 11px', fontSize: 13, boxShadow: 'none' }}>
                <PlayCircle className="w-3.5 h-3.5" aria-hidden="true" /> video
              </span>
            )}
          </div>
        )}
      </div>

      <Link
        to={`/nase-prace/${project.slug}`}
        className="flex flex-col gap-3"
        style={{ padding: '20px 22px 22px', flex: 1 }}
        aria-label={`Detail realizace: ${project.title}`}
      >
        {project.tag && <span className="b-tag" style={{ alignSelf: 'flex-start' }}>{project.tag}</span>}
        <h3 className="b-h3" style={{ fontSize: 20, margin: 0 }}>{project.title}</h3>
        {meta.length > 0 && (
          <p className="b-small b-muted flex flex-wrap items-center gap-x-3 gap-y-1" style={{ margin: 0 }}>
            {project.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" aria-hidden="true" /> {project.location}</span>}
            {project.date && <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" aria-hidden="true" /> {project.date}</span>}
          </p>
        )}
        <span className="b-link" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
          Zobrazit detail <Arrow className="ia" />
        </span>
      </Link>
    </article>
  );
};

// Stálý obsah stránky – typy prací s odkazy na služby (interní prolinkování)
const GALLERY_TOPICS = [
  { to: '/sekani-prerostle-travy', name: 'Sekání přerostlé trávy', text: 'Sekání přerostlé trávy a pravidelně sekané trávníky.' },
  { to: '/likvidace-pozemku', name: 'Vyčištěné zarostlé pozemky', text: 'Křoviny, nálety, buřeň – pozemek do čista.' },
  { to: '/strihani-keru-kaceni-stromu', name: 'Stříhání tújí a živých plotů', text: 'Stříhání tújí a živých plotů a ořez keřů.' },
  { to: '/kaceni-stromu', name: 'Kácení stromů', text: 'Kácení stromů a úklid po něm.' },
  { to: '/cisteni-zahrady', name: 'Jarní a podzimní úklid zahrad', text: 'Jarní a podzimní úklid zahrad.' },
  { to: '/pokladani-travniku', name: 'Pokládka travního koberce', text: 'Pokládka travního koberce na připravený podklad.' },
];

const GALLERY_STEPS = [
  'Pošlete poptávku nebo fotku zahrady – ozveme se do 24 hodin.',
  'Přijedeme na bezplatnou prohlídku, projdeme pozemek a řekneme přesnou cenu.',
  'V domluvený termín práci uděláme, odpad naložíme a odvezeme.',
  'Pozemek předáme uklizený a platíte až po dokončení – hotově nebo převodem.',
];

const GALLERY_CACHE_KEY = 'seknuto_gallery_v1';
const readGalleryCache = () => {
  try {
    const c = JSON.parse(localStorage.getItem(GALLERY_CACHE_KEY));
    return Array.isArray(c) ? c : null;
  } catch { return null; }
};

export default function GalleryPage() {
  // Z cache ukážeme galerii OKAMŽITĚ (opakovaná návštěva = bez čekání),
  // na pozadí ji pak necháme z API aktualizovat.
  const cached = readGalleryCache();
  const [projects, setProjects] = useState(cached || []);
  const [loading, setLoading] = useState(!cached);
  const [error, setError] = useState(false);
  const [activeCategory, setActiveCategory] = useState('Vše');

  useEffect(() => {
    let cancelled = false;
    let haveData = !!cached;

    // 1) Statický snapshot z buildu (public/data/gallery.json) je na CDN a je tu
    //    hned – galerie se ukáže do vteřiny i když backend teprve vstává.
    //    Prerender z něj vykreslí realizace do HTML pro vyhledávače.
    const loadSnapshot = async () => {
      try {
        const r = await fetch('/data/gallery.json', { cache: 'no-cache' });
        if (!r.ok) return;
        const snap = await r.json();
        if (cancelled || !Array.isArray(snap) || !snap.length || haveData) return;
        haveData = true;
        setProjects(snap.map(normalizeProject));
        setLoading(false);
      } catch { /* snapshot je jen zrychlení, nic se neděje */ }
      finally {
        // Při prerenderu API nevoláme – bez tohohle by prázdný snapshot nechal
        // v HTML navždy kostru karet místo informace, že ukázky připravujeme.
        if (window.__PRERENDER__ && !cancelled) setLoading(false);
      }
    };

    // 2) Aktuální data z API – přepíšou snapshot, jakmile backend odpoví.
    // Zobrazujeme VÝHRADNĚ vlastní nahrané realizace. Žádné ukázkové/stock fotky –
    // při prázdnu nebo chybě raději nic (resp. hláška), ať web nepůsobí falešně.
    // Backend (Render free) se může uspat → pár pokusů, ať přežijeme studený start.
    const load = async () => {
      const delays = [0, 3000, 6000, 12000]; // 4 pokusy, ~25 s celkem
      for (let i = 0; i < delays.length; i++) {
        if (delays[i]) await new Promise(res => setTimeout(res, delays[i]));
        if (cancelled) return;
        try {
          const r = await axios.get(`${API}/gallery/projects`, { timeout: 30000 });
          if (cancelled) return;
          const data = (Array.isArray(r.data) ? r.data : []).map(normalizeProject);
          haveData = true;
          setProjects(data);
          setError(false);
          setLoading(false);
          try { localStorage.setItem(GALLERY_CACHE_KEY, JSON.stringify(data)); } catch { /* plno / privátní režim */ }
          return;
        } catch {
          // zkusíme znovu; error nastavíme až po vyčerpání pokusů
        }
      }
      // Když máme cache nebo snapshot, necháme je být (žádná chyba); jinak hláška.
      if (!cancelled) { setLoading(false); if (!haveData) setError(true); }
    };

    loadSnapshot();
    // Při prerenderu je /api/ zablokované – stačí snapshot, retry by jen zdržoval
    if (!window.__PRERENDER__) load();
    return () => { cancelled = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Build dynamic categories from loaded projects
  const categories = ['Vše', ...new Set(projects.map(p => p.category || p.tag).filter(Boolean))];

  const filtered = activeCategory === 'Vše'
    ? projects
    : projects.filter(p => (p.category === activeCategory) || (p.tag === activeCategory));

  const empty = (title, text) => (
    <div className="b-card" style={{ textAlign: 'center', padding: 'clamp(40px,6vw,72px) 24px' }}>
      <h3 className="b-h3" style={{ marginBottom: 8 }}>{title}</h3>
      <p className="b-muted" style={{ maxWidth: 520, margin: '0 auto 24px' }}>{text}</p>
      <BookLink className="b-btn b-btn-primary">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
    </div>
  );

  return (
    <div data-testid="gallery-page">
      <SEOHead
        title="Realizace před a po – kácení, túje, pozemky | SeknuTo.cz"
        description="Realizace před a po ze skutečných zakázek: kácení stromů, stříhání tújí a živých plotů, likvidace zarostlých pozemků i sekání. Dvůr Králové a okolí."
        canonical="https://seknuto.cz/nase-prace"
        keywords="sekání trávy před a po, realizace zahrad Dvůr Králové, ukázky sekání trávy, fotky trávníku, zahradnické práce výsledky"
        schema={SCHEMAS.breadcrumb([
          { name: 'Domů', url: '/' },
          { name: 'Naše práce', url: '/nase-prace' },
        ])}
      />

      <PageHero
        crumbs={[{ name: 'Naše práce', to: '/nase-prace' }]}
        keyword="Realizace před a po – Dvůr Králové a okolí"
        title={<>Výsledek, <em>který je vidět.</em></>}
        lead="Prohlédněte si, jak proměňujeme zahrady a trávníky. Přejeďte čárou po fotce a porovnejte stav před a po – kliknutím na projekt zobrazíte všechny fotky i videa."
        facts={[['Zdarma', 'prohlídka'], ['Předem', 'cena'], ['50 km', 'dojezd']]}
      />

      <section className="b-sec" aria-labelledby="realizace-h">
        <div className="b-wrap">
          <SectionHead
            id="realizace-h"
            eyebrow="Realizace"
            title={<>Před. Po. <em>Rozdíl.</em></>}
            text="Jen naše vlastní zakázky – žádné fotky z fotobanky. Vyberte si typ práce, který vás zajímá."
          />

          {/* Filtr kategorií */}
          {!loading && !error && projects.length > 0 && categories.length > 2 && (
            <div className="b-chips" role="group" aria-label="Filtr podle typu práce" style={{ marginBottom: 32 }}>
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`b-chip${activeCategory === cat ? ' on' : ''}`}
                  aria-pressed={activeCategory === cat}
                  data-testid={`filter-${cat}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {loading ? (
            /* Postupné načítání – kostra karet, ať zákazník hned vidí strukturu */
            <div className="b-grid-2" aria-busy="true" aria-label="Načítání ukázek">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="b-card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div className="aspect-[4/3] animate-pulse" style={{ background: 'var(--bg-3)' }} />
                  <div style={{ padding: 22 }} className="space-y-2">
                    <div className="h-4 w-2/3 rounded animate-pulse" style={{ background: 'var(--bg-3)' }} />
                    <div className="h-3 w-1/3 rounded animate-pulse" style={{ background: 'var(--bg-3)' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            empty('Ukázky se teď nepodařilo načíst', 'Zkuste to prosím za chvíli, nebo nás rovnou nezávazně kontaktujte.')
          ) : projects.length === 0 ? (
            empty('Připravujeme ukázky našich realizací', 'Fotky před/po brzy doplníme. Mezitím si můžete objednat bezplatnou prohlídku.')
          ) : (
            <>
              <div className="b-grid-2">
                {filtered.map((project, idx) => (
                  <Reveal key={project.id} delay={(idx % 2) * 90} variant="reveal-scale">
                    <BeforeAfterCard project={project} priority={idx === 0} />
                  </Reveal>
                ))}
              </div>
              {filtered.length === 0 && (
                <p className="b-muted" style={{ textAlign: 'center', padding: '60px 0' }}>Žádné realizace v této kategorii</p>
              )}
            </>
          )}
        </div>
      </section>

      <CutDivider />

      <section className="b-sec b-alt" data-testid="gallery-about" aria-labelledby="about-h">
        <div className="b-wrap">
          <div className="b-split" style={{ alignItems: 'start' }}>
            <div>
              <span className="b-eyebrow">Bez fotobanky</span>
              <h2 className="b-h2" id="about-h" style={{ marginTop: 14 }}>Skutečné zakázky, <em>žádné fotky z fotobanky.</em></h2>
            </div>
            <div className="b-prose">
              <p>
                Všechny fotky v galerii pocházejí z našich vlastních zakázek ve Dvoře Králové nad Labem a okolí.
                Fotky před a po pořizujeme sami přímo na místě – posuvníkem na fotce uvidíte, jak se zahrada nebo
                pozemek po naší práci změnil.
              </p>
              <p>
                Galerii průběžně doplňujeme o nové zakázky. U každé realizace najdete, co jsme dělali a kde – od malých
                předzahrádek ve městě přes zahrady rodinných domů a chalup až po velké zarostlé parcely, sady a firemní
                areály. Kliknutím na zakázku otevřete detail s dalšími fotkami, případně videem. Fotky si můžete prohlédnout i podle druhu práce pomocí filtru nahoře.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="b-sec" aria-labelledby="co-najdete-h">
        <div className="b-wrap">
          <SectionHead
            id="co-najdete-h"
            eyebrow="Typy prací"
            title={<>Co v galerii <em>najdete.</em></>}
            text="Proklikněte se na službu, která vás zajímá – u každé najdete postup, co je v ceně, i časté otázky."
          />
          <div className="b-grid-3">
            {GALLERY_TOPICS.map((t, i) => (
              <Reveal key={t.to} delay={(i % 3) * 80} variant="reveal-cut">
                <Link to={t.to} className="b-card b-cut-card hover" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <span className="b-bignum" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="b-h3" style={{ margin: 0 }}>{t.name}</h3>
                  <p className="b-muted" style={{ margin: 0 }}>{t.text}</p>
                  <span className="b-link" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>Více o službě <Arrow className="ia" /></span>
                </Link>
              </Reveal>
            ))}
          </div>
          <p className="b-muted" style={{ marginTop: 28 }}>
            Větší proměny od návrhu po hotovou zahradu najdete u služby{' '}
            <Link to="/realizace-zahrad" className="b-link">realizace zahrad</Link>.
          </p>
        </div>
      </section>

      <CutDivider />

      <section className="b-sec b-slant" aria-labelledby="postup-h">
        <div className="b-wrap">
          <SectionHead
            id="postup-h"
            eyebrow="Postup"
            title={<>Jak taková zakázka <em>probíhá.</em></>}
          />
          <ol className="b-grid-4" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
            {GALLERY_STEPS.map((step, i) => (
              <li key={i} className="b-card">
                <span className="b-bignum" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <p style={{ margin: '12px 0 0' }}>{step}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="b-sec tight" aria-labelledby="sluzby-h">
        <div className="b-wrap">
          <SectionHead
            id="sluzby-h"
            eyebrow="Kde pracujeme"
            title={<>Chcete podobnou <em>proměnu?</em></>}
            text="Pošlete nám fotku své zahrady přes WhatsApp nebo nezávaznou poptávku. Odpovíme do 24 hodin, přijedeme na bezplatnou prohlídku a cenu vám řekneme předem."
          />
          <p className="b-muted" style={{ maxWidth: 760 }}>
            Pracujeme ve Dvoře Králové nad Labem a v okolí do 50 km – v Hradci Králové, Trutnově, Jaroměři, Náchodě,
            Vrchlabí, Hostinném, Hořicích i Jičíně.
          </p>
          <div className="b-ctas" style={{ marginTop: 24 }}>
            <BookLink className="b-btn b-btn-primary magnet">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
            <a className="b-btn b-btn-ghost magnet" href={WA_HREF} target="_blank" rel="noopener noreferrer">Poslat fotku přes WhatsApp</a>
          </div>
          <div className="b-chips" style={{ marginTop: 32 }}>
            {SERVICES.map(sv => <Link key={sv.to} className="b-chip" to={sv.to}>{sv.name}</Link>)}
            <Link className="b-chip" to="/sluzby">Všechny služby</Link>
          </div>
        </div>
      </section>

      <FinalCTA q="Líbí se vám výsledky?" title={<>Vaše zahrada<br /><em>je další.</em></>} />
    </div>
  );
}
