import { useState, useEffect } from 'react';
import axios from 'axios';
import { ArrowRight, Images, PlayCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import Reveal from '../components/Reveal';
import { normalizeProject } from '../data/galleryData';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Karta projektu s interaktivním PŘED/PO sliderem, proklik na detail
const BeforeAfterCard = ({ project, priority = false }) => {
  const photoCount = project.photo_count || 0;
  const videoCount = project.video_count || 0;

  return (
    <div
      className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 group lift-hover"
      data-testid={`gallery-card-${project.id}`}
    >
      <div className="relative">
        <BeforeAfterSlider
          before={project.before_images[0]}
          after={project.after_images[0]}
          alt={project.title}
          className="aspect-[4/3]"
          priority={priority}
        />

        {/* Tag */}
        <span className={`absolute top-3 right-3 text-xs font-semibold px-2.5 py-1 rounded-full pointer-events-none ${project.tagColor}`}>
          {project.tag}
        </span>

        {/* Počet fotek a videí */}
        <div className="absolute top-3 left-3 flex gap-1.5 pointer-events-none">
          {photoCount > 2 && (
            <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-black/50 text-white backdrop-blur-sm">
              <Images className="w-3.5 h-3.5" /> {photoCount}
            </span>
          )}
          {videoCount > 0 && (
            <span className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-[#3FA34D]/90 text-white backdrop-blur-sm">
              <PlayCircle className="w-3.5 h-3.5" /> video
            </span>
          )}
        </div>
      </div>

      <Link to={`/nase-prace/${project.slug}`} className="block p-4 hover:bg-gray-50 transition-colors">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="font-bold text-gray-900 mb-1 text-sm group-hover:text-[#3FA34D] transition-colors truncate" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {project.title}
            </h3>
            <p className="text-xs text-gray-500">{project.location} · {project.date}</p>
          </div>
          <span className="shrink-0 flex items-center gap-1 text-xs font-bold text-[#3FA34D]">
            Detail <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </Link>
    </div>
  );
};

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

  return (
    <div className="min-h-screen" data-testid="gallery-page">
      <SEOHead
        title="Realizace před a po – kácení, túje, pozemky | SeknuTo.cz"
        description="Realizace před a po ze skutečných zakázek: kácení stromů, stříhání tújí a živých plotů, likvidace zarostlých pozemků i sekání. Dvůr Králové a okolí."
        canonical="https://seknuto.cz/nase-prace"
        keywords="sekání trávy před a po, realizace zahrad Dvůr Králové, ukázky sekání trávy, fotky trávníku, zahradnické práce výsledky"
        schema={SCHEMAS.breadcrumb([
          { name: 'Úvod', url: '/' },
          { name: 'Naše práce', url: '/nase-prace' },
        ])}
      />
      {/* Hero */}
      <section className="pt-28 pb-12 bg-gradient-to-br from-[#F0FDF4] via-white to-[#F8FAFC]">
        <Reveal className="max-w-6xl mx-auto px-4 md:px-8 text-center">
          <span className="inline-block text-xs font-semibold tracking-widest text-[#3FA34D] uppercase mb-4 bg-[#3FA34D]/10 px-4 py-1.5 rounded-full">
            Naše práce
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-[#1B4332] mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Ukázky realizací
          </h1>
          <p className="text-[#4B5563] text-lg max-w-2xl mx-auto">
            Prohlédněte si, jak proměňujeme zahrady a trávníky. Přejeďte čárou po fotce a porovnejte stav před a po – kliknutím na projekt zobrazíte všechny fotky i videa.
          </p>
        </Reveal>
      </section>

      {/* Filter */}
      <section className="py-6 bg-white border-b border-gray-100 sticky top-16 z-30">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-semibold transition-all ${
                  activeCategory === cat
                    ? 'bg-[#3FA34D] text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                data-testid={`filter-${cat}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          {loading ? (
            /* Postupné načítání – kostra karet, ať zákazník hned vidí strukturu */
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6" aria-busy="true" aria-label="Načítání ukázek">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                  <div className="aspect-[4/3] bg-gray-200 animate-pulse" />
                  <div className="p-4 space-y-2">
                    <div className="h-4 w-2/3 bg-gray-200 rounded animate-pulse" />
                    <div className="h-3 w-1/3 bg-gray-100 rounded animate-pulse" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-lg font-semibold text-gray-700 mb-1">Ukázky se teď nepodařilo načíst</p>
              <p className="text-gray-500 mb-6">Zkuste to prosím za chvíli, nebo nás rovnou nezávazně kontaktujte.</p>
              <Link to="/rezervace">
                <Button className="bg-[#3FA34D] hover:bg-[#2d7a38] text-white rounded-full px-8 h-11 font-semibold">
                  Nezávazná poptávka
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-lg font-semibold text-gray-700 mb-1">Připravujeme ukázky našich realizací</p>
              <p className="text-gray-500 mb-6">Fotky před/po brzy doplníme. Mezitím nám můžete napsat nezávaznou poptávku.</p>
              <Link to="/rezervace">
                <Button className="bg-[#3FA34D] hover:bg-[#2d7a38] text-white rounded-full px-8 h-11 font-semibold">
                  Nezávazná poptávka
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {filtered.map((project, idx) => (
                  <Reveal key={project.id} delay={(idx % 2) * 90} variant="reveal-scale">
                    <BeforeAfterCard project={project} priority={idx === 0} />
                  </Reveal>
                ))}
              </div>
              {filtered.length === 0 && (
                <div className="text-center py-20 text-gray-400">
                  <p className="text-lg">Žádné realizace v této kategorii</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* O realizacích – stálý text stránky s odkazy na služby */}
      <section className="py-12 bg-white" data-testid="gallery-about">
        <div className="max-w-3xl mx-auto px-4 text-[#374151] leading-relaxed space-y-6">
          <div>
            <h2 className="text-2xl font-bold text-[#1B4332] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Skutečné zakázky, žádné fotky z fotobanky
            </h2>
            <p>
              Všechny fotky v galerii pocházejí z našich vlastních zakázek ve Dvoře Králové nad Labem a okolí.
              Fotky před a po pořizujeme sami přímo na místě – posuvníkem na fotce uvidíte, jak se zahrada nebo
              pozemek po naší práci změnil.
            </p>
            <p className="mt-3">
              Galerii průběžně doplňujeme o nové zakázky. U každé realizace najdete, co jsme dělali a kde – od malých
              předzahrádek ve městě přes zahrady rodinných domů a chalup až po velké zarostlé parcely, sady a firemní
              areály. Kliknutím na zakázku otevřete detail s dalšími fotkami, případně videem. Fotky si můžete prohlédnout i podle druhu práce pomocí filtru nahoře.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1B4332] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Co v galerii najdete
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li><Link to="/sekani-prerostle-travy" className="font-semibold text-[#2E8B3E] hover:underline">Sekání přerostlé trávy</Link> a pravidelně sekané trávníky.</li>
              <li><Link to="/likvidace-pozemku" className="font-semibold text-[#2E8B3E] hover:underline">Vyčištěné zarostlé pozemky</Link> – křoviny, nálety, buřeň.</li>
              <li><Link to="/strihani-keru-kaceni-stromu" className="font-semibold text-[#2E8B3E] hover:underline">Stříhání tújí a živých plotů</Link> a ořez keřů.</li>
              <li><Link to="/kaceni-stromu" className="font-semibold text-[#2E8B3E] hover:underline">Kácení stromů</Link> a úklid po něm.</li>
              <li><Link to="/cisteni-zahrady" className="font-semibold text-[#2E8B3E] hover:underline">Jarní a podzimní úklid zahrad</Link>.</li>
              <li><Link to="/pokladani-travniku" className="font-semibold text-[#2E8B3E] hover:underline">Pokládku travního koberce</Link> a <Link to="/realizace-zahrad" className="font-semibold text-[#2E8B3E] hover:underline">realizace zahrad</Link>.</li>
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1B4332] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Jak taková zakázka probíhá
            </h2>
            <ol className="list-decimal pl-5 space-y-1.5">
              <li>Pošlete poptávku nebo fotku zahrady – ozveme se do 24 hodin.</li>
              <li>Přijedeme na bezplatnou obhlídku, projdeme pozemek a řekneme přesnou cenu.</li>
              <li>V domluvený termín práci uděláme, odpad naložíme a odvezeme.</li>
              <li>Pozemek předáme uklizený a platíte až po dokončení – hotově nebo převodem.</li>
            </ol>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#1B4332] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Chcete podobnou proměnu?
            </h2>
            <p>
              Pošlete nám fotku své zahrady přes WhatsApp nebo nezávaznou poptávku. Odpovíme do 24 hodin, přijedeme
              na bezplatnou obhlídku a cenu vám řekneme předem. Pracujeme ve Dvoře Králové nad Labem a v okolí do
              50 km – v Hradci Králové, Trutnově, Jaroměři, Náchodě, Vrchlabí, Hostinném, Hořicích i Jičíně.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-[#1B4332]">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Chcete takový výsledek i vy?
          </h2>
          <p className="text-[#A7C4B2] mb-6">Rezervujte si termín ještě dnes a svěřte péči o trávník profesionálům.</p>
          <Link to="/rezervace">
            <Button className="bg-[#3FA34D] hover:bg-[#2d7a38] text-white rounded-full px-8 h-12 font-semibold">
              Objednat sekání
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}
