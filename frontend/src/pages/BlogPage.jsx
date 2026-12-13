import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Clock, ArrowRight, ArrowLeft, User, ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import DOMPurify from 'dompurify';
import { cleanBlogContent } from '../data/blogContent';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// ─── BLOG LIST PAGE ───────────────────────────────────────────────────────────
// Když API vrátí obálku jako base64 a snapshot z buildu ji má jako soubor,
// necháme soubor (menší, cacheovaný, neblokuje stránku).
function keepFileCovers(fresh, snapshot) {
  const bySlug = new Map((snapshot || []).map((p) => [p && p.slug, p]));
  return fresh.map((p) => {
    const snap = bySlug.get(p && p.slug);
    return p && snap && String(p.cover_image || '').startsWith('data:') && snap.cover_image
      && !String(snap.cover_image).startsWith('data:')
      ? { ...p, cover_image: snap.cover_image }
      : p;
  });
}

export function BlogListPage() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    let haveApi = false;

    // Statický snapshot z buildu: výpis je tu hned a prerender z něj dá do HTML
    // odkazy na všechny články (jinak je roboti bez JS vůbec nenašli).
    fetch('/data/blog.json', { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : []))
      .then(snap => {
        if (cancelled || haveApi || !Array.isArray(snap) || !snap.length) return;
        setPosts(snap);
        setLoading(false);
      })
      .catch(() => {})
      // Při prerenderu API nevoláme, takže tady musí skončit i načítání
      .finally(() => { if (window.__PRERENDER__ && !cancelled) setLoading(false); });

    // Při prerenderu je /api/ zablokované – stačí snapshot
    if (window.__PRERENDER__) return () => { cancelled = true; };

    axios.get(`${API}/blog/posts`)
      .then(r => {
        if (cancelled) return;
        haveApi = true;
        // Obálky ze snapshotu jsou soubory; API u starších článků vrací base64
        setPosts((prev) => keepFileCovers(Array.isArray(r.data) ? r.data : [], prev));
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <div className="min-h-screen" data-testid="blog-list-page">
      <SEOHead
        title="Zahradní blog – Tipy a rady pro váš trávník | SeknuTo.cz"
        description="Rady od profesionálních zahradníků ze Dvora Králové nad Labem. Jak pečovat o trávník, kdy vertikutovat, jak hnojit trávu a jak udržovat zahradu po celý rok."
        canonical="https://seknuto.cz/blog"
        keywords="zahradní blog, tipy pro trávník, kdy vertikutovat trávník, jak hnojit trávu, péče o zahradu Dvůr Králové"
        schema={SCHEMAS.breadcrumb([
          { name: 'Úvod', url: '/' },
          { name: 'Blog', url: '/blog' },
        ])}
      />
      {/* Hero */}
      <section className="pt-28 pb-12 bg-gradient-to-br from-[#F0FDF4] via-white to-[#F8FAFC]">
        <Reveal className="max-w-6xl mx-auto px-4 md:px-8 text-center">
          <span className="inline-block text-xs font-semibold tracking-widest text-[#3FA34D] uppercase mb-4 bg-[#3FA34D]/10 px-4 py-1.5 rounded-full">
            Zahradní blog
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-[#1B4332] mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Tipy pro vaši zahradu
          </h1>
          <p className="text-[#4B5563] text-lg max-w-2xl mx-auto">
            Rady od profesionálů – jak pečovat o trávník, zahradu a zeleň po celý rok.
          </p>
        </Reveal>
      </section>

      {/* Posts grid */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          {loading ? (
            <div className="flex justify-center py-20" aria-busy="true" aria-label="Načítání článků">
              <div className="w-8 h-8 border-4 border-[#3FA34D] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : posts.length === 0 ? (
            <div className="text-center py-20 text-gray-400">
              <p className="text-lg mb-2">Zatím žádné články</p>
              <p className="text-sm">Brzy přidáme první tipy pro vaši zahradu.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post, idx) => (
                <Reveal key={post.id} delay={(idx % 3) * 100} variant="reveal-scale" className="h-full">
                <Link
                  to={`/blog/${post.slug}`}
                  className="block h-full bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 group"
                  data-testid={`blog-post-${post.id}`}
                >
                  {post.cover_image && (
                    <div className="aspect-video overflow-hidden">
                      <img
                        src={post.cover_image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  {!post.cover_image && (
                    <div className="aspect-video bg-gradient-to-br from-[#1B4332] to-[#3FA34D] flex items-center justify-center">
                      <span className="text-white/20 text-6xl font-bold">SeknuTo</span>
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-center gap-3 text-xs text-gray-400 mb-3">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(post.published_at).toLocaleDateString('cs-CZ')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {post.read_time || 3} min čtení
                      </span>
                    </div>
                    {post.category && (
                      <span className="text-xs font-semibold text-[#3FA34D] bg-[#3FA34D]/10 px-2 py-0.5 rounded-full mb-2 inline-block">
                        {post.category}
                      </span>
                    )}
                    <h2 className="font-bold text-gray-900 mb-2 group-hover:text-[#3FA34D] transition-colors leading-snug" style={{ fontFamily: 'Poppins, sans-serif' }}>
                      {post.title}
                    </h2>
                    <p className="text-sm text-gray-500 line-clamp-2 mb-4">{post.excerpt}</p>
                    <span className="text-sm font-semibold text-[#3FA34D] flex items-center gap-1">
                      Číst dál <ChevronRight className="w-4 h-4" />
                    </span>
                  </div>
                </Link>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Kalendář péče o zahradu – stálý obsah stránky (rady + odkazy na služby) */}
      <section className="py-12 bg-white" data-testid="garden-calendar">
        <div className="max-w-3xl mx-auto px-4 text-[#374151] leading-relaxed">
          <h2 className="text-2xl font-bold text-[#1B4332] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Kalendář péče o zahradu
          </h2>
          <p className="mb-6">
            Co a kdy na zahradě dělat, aby byl trávník hustý a zahrada upravená. Rady vycházejí z naší práce ve Dvoře
            Králové nad Labem a v podhůří Krkonoš, kde jaro přichází o něco později než v nížině. Termíny berte
            jako orientační – rozhoduje hlavně počasí, teplota půdy a stav vaší zahrady.
          </p>
          <dl className="space-y-4">
            {GARDEN_CALENDAR.map((m) => (
              <div key={m.season} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <dt className="font-bold text-[#1B4332] mb-1">{m.season}</dt>
                <dd>
                  {m.text}{' '}
                  <Link to={m.to} className="font-semibold text-[#2E8B3E] hover:underline">{m.link}</Link>
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-6">
            Na blogu postupně přidáváme podrobnější návody k péči o trávník, živé ploty, stromy i celou zahradu.
            Píšeme z vlastní praxe na zahradách v našem kraji. Pokud vás zajímá téma, o kterém jsme ještě nepsali,
            napište nám – rádi poradíme i bez objednávky. Odpovídáme do 24 hodin, nejrychleji přes WhatsApp.
          </p>
          <p className="mt-4">
            Nechcete na nic z toho myslet? Domluvte si s námi{' '}
            <Link to="/udrzba-zahrady" className="font-semibold text-[#2E8B3E] hover:underline">celoroční údržbu zahrady</Link>{' '}
            – obhlídka i nacenění jsou zdarma.
          </p>
        </div>
      </section>
    </div>
  );
}

// Stálý obsah blogu – sezónní rady s odkazy na služby
const GARDEN_CALENDAR = [
  { season: 'Březen – duben', text: 'Jarní úklid: shrabat listí a stařinu, ostříhat suché trvalky, vyčistit záhony. Jakmile trávník oschne, je čas na vertikutaci a první hnojení.', link: 'Jarní úklid zahrady', to: '/cisteni-zahrady' },
  { season: 'Duben – květen', text: 'Tráva roste nejrychleji – sekat ideálně jednou týdně a ubírat jen třetinu výšky. Nejlepší období i na pokládku travního koberce.', link: 'Pravidelné sekání trávy', to: '/pravidelne-sekani-travy' },
  { season: 'Květen – červen', text: 'Hlavní řez tújí a živých plotů po jarním růstu. Pozor na hnízdící ptáky v hustých keřích.', link: 'Stříhání tújí', to: '/strihani-tuji-cena' },
  { season: 'Červenec – srpen', text: 'Za sucha sekat výš a méně často, zalévat vydatně a raději méně často. V srpnu druhý, lehčí řez živých plotů.', link: 'Stříhání keřů a živých plotů', to: '/strihani-keru-kaceni-stromu' },
  { season: 'Září – říjen', text: 'Podzimní vertikutace a hnojení, dosev holých míst, průběžné hrabání listí. Poslední seč na kratší výšku před zimou.', link: 'Vertikutace trávníku', to: '/vertikutace-travniku' },
  { season: 'Listopad – březen', text: 'Období vegetačního klidu je nejvhodnější na kácení stromů a zmlazovací řez. Dobrá doba i na vyčištění zarostlého pozemku, dokud nevyroste nová vegetace.', link: 'Kácení stromů', to: '/kaceni-stromu' },
];

// ─── BLOG DETAIL PAGE ─────────────────────────────────────────────────────────
export function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let haveSnapshot = false;
    setLoading(true);
    setNotFound(false);

    // Článek z buildu je tu hned a prerender z něj vytvoří stránku s vlastním
    // title a H1 (dřív robot bez JS dostal titulek homepage).
    const snapshot = fetch(`/data/blog/${encodeURIComponent(slug)}.json`, { cache: 'no-cache' })
      .then(r => (r.ok ? r.json() : null))
      .then(data => {
        if (cancelled || !data || !data.title) return;
        haveSnapshot = true;
        setPost(data);
        setLoading(false);
      })
      .catch(() => {});

    if (window.__PRERENDER__) {
      snapshot.finally(() => {
        if (cancelled || haveSnapshot) return;
        setNotFound(true);
        setLoading(false);
      });
      return () => { cancelled = true; };
    }

    axios.get(`${API}/blog/posts/${slug}`)
      .then(r => { if (!cancelled) setPost((prev) => keepFileCovers([r.data], prev ? [prev] : [])[0]); })
      .catch(() => { if (!cancelled && !haveSnapshot) setNotFound(true); })
      .finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center" aria-busy="true" aria-label="Načítání článku">
      <div className="w-8 h-8 border-4 border-[#3FA34D] border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (notFound) return (
    <div className="min-h-screen flex items-center justify-center flex-col gap-4 pt-16">
      <SEOHead
        title="Článek nenalezen | SeknuTo.cz"
        description="Tento článek na blogu SeknuTo.cz neexistuje nebo byl odstraněn. Další rady najdete na blogu."
        canonical="https://seknuto.cz/blog"
        keywords=""
        noindex
      />
      <h1 className="text-2xl font-bold text-gray-900">Článek nenalezen</h1>
      <Link to="/blog"><Button className="bg-[#3FA34D] hover:bg-[#2d7a38] rounded-full">Zpět na blog</Button></Link>
    </div>
  );

  return (
    <div className="min-h-screen" data-testid="blog-detail-page">
      <SEOHead
        type="article"
        title={post.title}
        description={post.excerpt || post.content?.replace(/<[^>]+>/g, '').substring(0, 155) || `${post.title} – zahradní tip od SeknuTo.cz`}
        canonical={`https://seknuto.cz/blog/${post.slug}`}
        image={post.cover_image || undefined}
        keywords={`${post.title}, zahradní blog, tipy pro zahradu Dvůr Králové${post.category ? `, ${post.category}` : ''}`}
        schema={[
          SCHEMAS.breadcrumb([
            { name: 'Úvod', url: '/' },
            { name: 'Blog', url: '/blog' },
            { name: post.title, url: `/blog/${post.slug}` },
          ]),
          SCHEMAS.blogPost({
            title: post.title,
            description: post.excerpt || post.content?.replace(/<[^>]+>/g, '').substring(0, 155) || '',
            slug: post.slug,
            datePublished: post.published_at,
            dateModified: post.updated_at || post.published_at,
            image: post.cover_image,
          }),
        ]}
      />
      {/* Cover */}
      <Reveal>
      {post.cover_image ? (
        <div className="relative h-64 md:h-80 overflow-hidden mt-16">
          <img src={post.cover_image} alt={`${post.title} – zahradní tipy SeknuTo.cz`} className="w-full h-full object-cover" fetchpriority="high" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1B4332]/80 to-transparent" />
          <div className="absolute bottom-8 left-0 right-0 max-w-3xl mx-auto px-4">
            <span className="text-xs font-semibold text-[#52B788] uppercase tracking-wide">{post.category}</span>
            <h1 className="text-3xl md:text-4xl font-bold text-white mt-1 leading-tight" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {post.title}
            </h1>
          </div>
        </div>
      ) : (
        <div className="pt-28 pb-8 bg-gradient-to-br from-[#1B4332] to-[#2D6A4F]">
          <div className="max-w-3xl mx-auto px-4">
            <span className="text-xs font-semibold text-[#52B788] uppercase tracking-wide">{post.category}</span>
            <h1 className="text-3xl md:text-4xl font-bold text-white mt-1" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {post.title}
            </h1>
          </div>
        </div>
      )}
      </Reveal>

      {/* Content */}
      <article className="max-w-3xl mx-auto px-4 py-10">
        <div className="flex items-center gap-4 text-sm text-gray-400 mb-8 pb-6 border-b border-gray-100">
          <span className="flex items-center gap-1.5">
            <User className="w-4 h-4" /> {post.author || 'SeknuTo.cz'}
          </span>
          <span className="flex items-center gap-1.5">
            <Calendar className="w-4 h-4" /> {new Date(post.published_at).toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="w-4 h-4" /> {post.read_time || 3} min čtení
          </span>
        </div>

        {/* Render content as HTML */}
        <div
          className="prose prose-green max-w-none text-gray-700 leading-relaxed
            [&_h2]:font-bold [&_h2]:text-2xl [&_h2]:text-[#1B4332] [&_h2]:mt-8 [&_h2]:mb-4
            [&_h3]:font-semibold [&_h3]:text-xl [&_h3]:text-[#2D6A4F] [&_h3]:mt-6 [&_h3]:mb-3
            [&_p]:mb-4 [&_ul]:my-4 [&_ul]:pl-6 [&_li]:mb-2 [&_li]:list-disc
            [&_strong]:text-[#1B4332] [&_a]:text-[#3FA34D] [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(cleanBlogContent(post.content)) }}
          data-testid="blog-content"
        />

        <div className="mt-12 pt-8 border-t border-gray-100 flex items-center justify-between flex-wrap gap-4">
          <Link to="/blog" className="flex items-center gap-2 text-[#3FA34D] font-semibold hover:text-[#2d7a38]">
            <ArrowLeft className="w-4 h-4" /> Zpět na blog
          </Link>
          <Link to="/rezervace">
            <Button className="bg-[#3FA34D] hover:bg-[#2d7a38] rounded-full px-6">
              Objednat sekání <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </article>
    </div>
  );
}
