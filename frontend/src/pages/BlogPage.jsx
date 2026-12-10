import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Calendar, Clock, User } from 'lucide-react';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import DOMPurify from 'dompurify';
import { PageHero, SectionHead, FinalCTA, CutDivider } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow, PhoneIcon } from '../components/brand/Arrow';
import { PHONE, PHONE_HREF, SERVICES } from '../components/brand/siteData';
import '../styles/pages/blog.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const fmtDate = (d, long = false) => {
  if (!d) return '';
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return '';
  return long
    ? dt.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric' })
    : dt.toLocaleDateString('cs-CZ');
};

// Obrázek s náhradou – když se nenačte (blokovaný hosting apod.), zůstane pruhovaný placeholder
const CoverImg = ({ src, alt, eager = false }) => {
  const [bad, setBad] = useState(!src);
  if (bad) return <div className="b-ph absolute inset-0" aria-hidden="true">SeknuTo.cz</div>;
  return (
    <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => { if (!window.__PRERENDER__) setBad(true); }}
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
  );
};

// Karta článku (seznam i související články)
const PostCard = ({ post, headingTag: H = 'h2' }) => (
  <Link
    to={`/blog/${post.slug}`}
    className="b-card hover group flex flex-col"
    style={{ padding: 0, overflow: 'hidden', height: '100%' }}
    data-testid={`blog-post-${post.id}`}
  >
    <div className="b-media aspect-video" style={{ borderRadius: 0 }}>
      <CoverImg src={post.cover_image} alt={post.title} />
    </div>
    <div className="flex flex-col gap-3" style={{ padding: '20px 22px 24px', flex: 1 }}>
      <div className="b-small flex flex-wrap items-center gap-x-4 gap-y-1">
        {fmtDate(post.published_at) && (
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
            <time dateTime={post.published_at}>{fmtDate(post.published_at)}</time>
          </span>
        )}
        <span className="flex items-center gap-1 b-num">
          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          {post.read_time || 3} min čtení
        </span>
      </div>
      {post.category && <span className="b-tag" style={{ alignSelf: 'flex-start' }}>{post.category}</span>}
      <H className="b-h3" style={{ fontSize: 20, margin: 0 }}>{post.title}</H>
      {post.excerpt && <p className="b-muted line-clamp-3" style={{ margin: 0, fontSize: 15 }}>{post.excerpt}</p>}
      <span className="b-link" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>
        Číst článek <Arrow className="ia" />
      </span>
    </div>
  </Link>
);

// Tabulky z administrace obalíme posuvným kontejnerem – na mobilu se posouvají
// vodorovně uvnitř sloupce místo přetečení stránky (tabindex = posun i klávesnicí).
const withTableWrap = (html) => String(html || '')
  .replace(/<table\b/gi, '<div class="blog-table" tabindex="0" role="region" aria-label="Tabulka"><table')
  .replace(/<\/table>/gi, '</table></div>');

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
    <div data-testid="blog-list-page">
      <SEOHead
        title="Zahradní blog – Tipy a rady pro váš trávník | SeknuTo.cz"
        description="Rady od profesionálních zahradníků ze Dvora Králové nad Labem. Jak pečovat o trávník, kdy vertikutovat, jak hnojit trávu a jak udržovat zahradu po celý rok."
        canonical="https://seknuto.cz/blog"
        keywords="zahradní blog, tipy pro trávník, kdy vertikutovat trávník, jak hnojit trávu, péče o zahradu Dvůr Králové"
        schema={SCHEMAS.breadcrumb([
          { name: 'Domů', url: '/' },
          { name: 'Blog', url: '/blog' },
        ])}
      />

      <PageHero
        crumbs={[{ name: 'Blog', to: '/blog' }]}
        keyword="Zahradní blog – tipy pro vaši zahradu"
        title={<>Rady, které na zahradě <em>fungují.</em></>}
        lead="Rady od profesionálů – jak pečovat o trávník, zahradu a zeleň po celý rok."
      />

      <section className="b-sec" aria-labelledby="clanky-h">
        <div className="b-wrap">
          <SectionHead
            id="clanky-h"
            eyebrow="Články"
            title={<>Tipy <em>pro vaši zahradu.</em></>}
            text="Praktické návody z naší každodenní práce na zahradách v Dvoře Králové a okolí."
          />
          {loading ? (
            <div className="b-grid-3" aria-busy="true" aria-label="Načítání článků">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="b-card" style={{ padding: 0, overflow: 'hidden' }}>
                  <div className="aspect-video animate-pulse" style={{ background: 'var(--bg-3)' }} />
                  <div style={{ padding: 22 }} className="space-y-2">
                    <div className="h-4 w-2/3 rounded animate-pulse" style={{ background: 'var(--bg-3)' }} />
                    <div className="h-3 w-full rounded animate-pulse" style={{ background: 'var(--bg-3)' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : posts.length === 0 ? (
            <div className="b-card" style={{ textAlign: 'center', padding: 'clamp(40px,6vw,72px) 24px' }}>
              <h3 className="b-h3" style={{ marginBottom: 8 }}>Zatím žádné články</h3>
              <p className="b-muted" style={{ margin: 0 }}>Brzy přidáme první tipy pro vaši zahradu.</p>
            </div>
          ) : (
            <div className="b-grid-3">
              {posts.map((post, idx) => (
                <Reveal key={post.id} delay={(idx % 3) * 100} variant="reveal-scale" className="h-full">
                  <PostCard post={post} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <CutDivider />

      <section className="b-sec b-slant" data-testid="garden-calendar" aria-labelledby="kalendar-h">
        <div className="b-wrap">
          <SectionHead
            id="kalendar-h"
            eyebrow="Kalendář"
            title={<>Kalendář péče <em>o zahradu.</em></>}
            text="Co a kdy na zahradě dělat, aby byl trávník hustý a zahrada upravená. Rady vycházejí z naší práce ve Dvoře Králové nad Labem a v podhůří Krkonoš, kde jaro přichází o něco později než v nížině. Termíny berte jako orientační – rozhoduje hlavně počasí, teplota půdy a stav vaší zahrady."
          />
          <dl className="b-grid-3" style={{ margin: 0 }}>
            {GARDEN_CALENDAR.map((m, i) => (
              <Reveal key={m.season} delay={(i % 3) * 80} variant="reveal-cut">
                <div className="b-card" style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <dt className="b-h3" style={{ margin: 0, fontSize: 20 }}>{m.season}</dt>
                  <dd style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 14, flex: 1 }}>
                    <span className="b-muted">{m.text}</span>
                    <Link to={m.to} className="b-link" style={{ marginTop: 'auto', alignSelf: 'flex-start' }}>{m.link} <Arrow className="ia" /></Link>
                  </dd>
                </div>
              </Reveal>
            ))}
          </dl>
          <div className="b-prose" style={{ marginTop: 44 }}>
            <p>
              Na blogu postupně přidáváme podrobnější návody k péči o trávník, živé ploty, stromy i celou zahradu.
              Píšeme z vlastní praxe na zahradách v našem kraji. Pokud vás zajímá téma, o kterém jsme ještě nepsali,
              napište nám – rádi poradíme i bez objednávky. Odpovídáme do 24 hodin, nejrychleji přes WhatsApp.
            </p>
            <p>
              Nechcete na nic z toho myslet? Domluvte si s námi{' '}
              <Link to="/udrzba-zahrady">celoroční údržbu zahrady</Link>{' '}
              – prohlídka i nacenění jsou zdarma.
            </p>
          </div>
        </div>
      </section>

      <CutDivider />

      <section className="b-sec tight" aria-labelledby="blog-sluzby-h">
        <div className="b-wrap">
          <SectionHead
            id="blog-sluzby-h"
            eyebrow="Nechcete to dělat sami?"
            title={<>Postaráme se <em>za vás.</em></>}
            text="Bezplatná prohlídka, cena předem a bez skrytých poplatků."
          />
          <div className="b-chips">
            {SERVICES.map(sv => <Link key={sv.to} className="b-chip" to={sv.to}>{sv.name}</Link>)}
          </div>
        </div>
      </section>

      <FinalCTA />
    </div>
  );
}

// Stálý obsah blogu – sezónní rady s odkazy na služby
const GARDEN_CALENDAR = [
  { season: 'Březen–duben', text: 'Jarní úklid: shrabat listí a stařinu, ostříhat suché trvalky, vyčistit záhony. Jakmile trávník oschne, je čas na vertikutaci a první hnojení.', link: 'Jarní úklid zahrady', to: '/cisteni-zahrady' },
  { season: 'Duben–květen', text: 'Tráva roste nejrychleji – sekat ideálně jednou týdně a ubírat jen třetinu výšky. Nejlepší období i na pokládku travního koberce.', link: 'Pravidelné sekání trávy', to: '/pravidelne-sekani-travy' },
  { season: 'Květen–červen', text: 'Hlavní řez tújí a živých plotů po jarním růstu. Pozor na hnízdící ptáky v hustých keřích.', link: 'Stříhání tújí', to: '/strihani-tuji-cena' },
  { season: 'Červenec–srpen', text: 'Za sucha sekat výš a méně často, zalévat vydatně a raději méně často. V srpnu druhý, lehčí řez živých plotů.', link: 'Stříhání keřů a živých plotů', to: '/strihani-keru-kaceni-stromu' },
  { season: 'Září–říjen', text: 'Podzimní vertikutace a hnojení, dosev holých míst, průběžné hrabání listí. Poslední seč na kratší výšku před zimou.', link: 'Vertikutace trávníku', to: '/vertikutace-travniku' },
  { season: 'Listopad–březen', text: 'Období vegetačního klidu je nejvhodnější na kácení stromů a zmlazovací řez. Dobrá doba i na vyčištění zarostlého pozemku, dokud nevyroste nová vegetace.', link: 'Kácení stromů', to: '/kaceni-stromu' },
];

// ─── BLOG DETAIL PAGE ─────────────────────────────────────────────────────────
export function BlogDetailPage() {
  const { slug } = useParams();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const navigate = useNavigate();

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

  // Odkazy v textu článku (HTML z administrace) na vlastní stránky – např. na služby –
  // otevřeme přes router, bez znovunačtení celého webu. Externí odkazy nechá prohlížeč.
  const onContentClick = (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    let url;
    try { url = new URL(a.getAttribute('href'), window.location.href); } catch { return; }
    if (url.origin !== window.location.origin && !/^https?:\/\/(www\.)?seknuto\.cz$/i.test(url.origin)) return;
    e.preventDefault();
    navigate(`${url.pathname}${url.search}${url.hash}`);
  };

  if (loading) return (
    <div className="b-sec" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }} aria-busy="true">
      <div className="w-8 h-8 border-4 rounded-full animate-spin" style={{ borderColor: 'var(--g)', borderTopColor: 'transparent' }} />
      <span className="sr-only">Načítání článku</span>
    </div>
  );

  if (notFound || !post) return (
    <div data-testid="blog-detail-page">
      <SEOHead noindex title="Článek nenalezen | SeknuTo.cz" description="Tento článek neexistuje nebo byl odstraněn. Další tipy na péči o trávník, vertikutaci, hnojení a údržbu zahrady najdete na našem zahradním blogu SeknuTo.cz." canonical="https://seknuto.cz/blog" />
      <PageHero
        crumbs={[{ name: 'Blog', to: '/blog' }, { name: 'Nenalezeno' }]}
        keyword="Zahradní blog"
        title={<>Článek <em>nenalezen.</em></>}
        ctas={false}
        grass={false}
      >
        <div className="b-ctas">
          <Link to="/blog" className="b-btn b-btn-primary"><Arrow left /> Zpět na blog</Link>
        </div>
      </PageHero>
    </div>
  );

  const plain = post.content?.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() || '';
  const description = post.excerpt || plain.substring(0, 155) || `${post.title} – zahradní tip od SeknuTo.cz`;
  const related = Array.isArray(post.related) ? post.related.filter(r => r && r.slug && r.title) : [];

  return (
    <div data-testid="blog-detail-page">
      <SEOHead
        title={post.title}
        description={description}
        canonical={`https://seknuto.cz/blog/${post.slug}`}
        image={post.cover_image || undefined}
        keywords={`${post.title}, zahradní blog, tipy pro zahradu Dvůr Králové${post.category ? `, ${post.category}` : ''}`}
        schema={[
          SCHEMAS.breadcrumb([
            { name: 'Domů', url: '/' },
            { name: 'Blog', url: '/blog' },
            { name: post.title, url: `/blog/${post.slug}` },
          ]),
          SCHEMAS.blogPost({
            title: post.title,
            description: post.excerpt || plain.substring(0, 155) || '',
            slug: post.slug,
            datePublished: post.published_at,
            dateModified: post.updated_at || post.published_at,
            image: post.cover_image,
          }),
        ]}
      />

      <PageHero
        crumbs={[{ name: 'Blog', to: '/blog' }, { name: post.title }]}
        keyword={post.category || 'Zahradní blog'}
        title={post.title}
        ctas={false}
        grass={false}
      >
        <div className="b-small flex flex-wrap items-center gap-x-6 gap-y-2" style={{ marginTop: 22, fontSize: 15 }}>
          <span className="flex items-center gap-1.5">
            <User className="w-4 h-4" style={{ color: 'var(--g)' }} aria-hidden="true" /> {post.author || 'SeknuTo.cz'}
          </span>
          {fmtDate(post.published_at, true) && (
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4" style={{ color: 'var(--g)' }} aria-hidden="true" />
              <time dateTime={post.published_at}>{fmtDate(post.published_at, true)}</time>
            </span>
          )}
          <span className="flex items-center gap-1.5 b-num">
            <Clock className="w-4 h-4" style={{ color: 'var(--g)' }} aria-hidden="true" /> {post.read_time || 3} min čtení
          </span>
        </div>
      </PageHero>

      <section className="b-sec tight">
        <div className="b-wrap">
          <article style={{ maxWidth: 760, margin: '0 auto' }}>
            {post.cover_image && (
              <Reveal>
                <div className="b-media aspect-video blog-cover" style={{ marginBottom: 40 }}>
                  <CoverImg src={post.cover_image} alt={`${post.title} – zahradní tipy SeknuTo.cz`} eager />
                </div>
              </Reveal>
            )}

            {/* Render content as HTML */}
            <div
              className="b-prose"
              onClick={onContentClick}
              dangerouslySetInnerHTML={{ __html: withTableWrap(DOMPurify.sanitize(post.content)) }}
              data-testid="blog-content"
            />

            {/* CTA na konci článku */}
            <aside className="b-card blog-cta" style={{ marginTop: 56, padding: 'clamp(28px,4vw,44px)' }} aria-labelledby="blog-cta-h">
              <span className="b-eyebrow">Bezplatná prohlídka</span>
              <h2 className="b-h3" id="blog-cta-h" style={{ marginTop: 14 }}>Nechcete to řešit sami? <em>Nechte to na nás.</em></h2>
              <p className="b-muted" style={{ margin: '10px 0 22px' }}>
                Přijedeme, prohlédneme zahradu a cenu řekneme předem – bez skrytých poplatků. Do 50 km od Dvora Králové nad Labem.
              </p>
              <div className="b-ctas">
                <BookLink className="b-btn b-btn-primary magnet">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
                <a className="b-btn b-btn-ghost magnet" href={PHONE_HREF}><PhoneIcon width="18" height="18" /> {PHONE}</a>
              </div>
            </aside>

            <div style={{ marginTop: 32 }}>
              <Link to="/blog" className="b-link"><Arrow left className="ia" /> Zpět na blog</Link>
            </div>
          </article>
        </div>
      </section>

      {/* Související články (pokud je backend posílá) */}
      {related.length > 0 && (
        <section className="b-sec b-alt" aria-labelledby="related-h">
          <div className="b-wrap">
            <SectionHead id="related-h" eyebrow="Čtěte dál" title={<>Související <em>články.</em></>} />
            <div className="b-grid-3">
              {related.slice(0, 3).map(r => <PostCard key={r.slug} post={r} headingTag="h3" />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
