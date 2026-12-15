import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { X, ChevronLeft, ChevronRight, MapPin, Calendar, Ruler, Clock, CheckCircle2 } from 'lucide-react';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import Reveal from '../components/Reveal';
import { PageHero, SectionHead, FinalCTA, CutDivider } from '../components/brand/Bits';
import { Arrow } from '../components/brand/Arrow';
import { SERVICES } from '../components/brand/siteData';
import { normalizeProject, parseVideo } from '../data/galleryData';
import '../styles/pages/gallery.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Štítky a barvy podle typu fotky
const PHOTO_LABEL = { before: 'PŘED', after: 'PO', extra: 'FOTO' };
const PHOTO_BADGE_BG = { before: 'rgba(10,16,11,.75)', after: 'var(--g)', extra: 'var(--bg-3)' };
const badgeStyle = (type, small = false) => ({
  position: 'absolute', zIndex: 2, pointerEvents: 'none', color: '#fff', borderRadius: 999,
  font: `600 ${small ? 12 : 13}px/1 Poppins, sans-serif`, letterSpacing: small ? '.06em' : '.08em',
  padding: small ? '6px 9px' : '7px 12px', background: PHOTO_BADGE_BG[type] || PHOTO_BADGE_BG.extra,
});

// Náhled fotky – při chybě načtení zůstane pruhovaný placeholder
const Thumb = ({ url, alt }) => {
  const [bad, setBad] = useState(false);
  if (bad) return <div className="b-ph absolute inset-0" style={{ fontSize: 12 }} aria-hidden="true">Fotka</div>;
  return (
    <img src={url} alt={alt} loading="lazy" decoding="async" onError={() => { if (!window.__PRERENDER__) setBad(true); }}
      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" />
  );
};

// Lightbox – vlastní vrstva nad hlavičkou i mobilní lištou (portál do <body>, třída „site“ kvůli brand proměnným).
// Mobil: nahoře štítek + zavřít, uprostřed fotka, dole ovládání (předchozí / počet / další),
// listování i tažením prstem do stran. Scroll stránky je po dobu otevření zamčený.
const PhotoLightbox = ({ photos, index, onClose, onPrev, onNext }) => {
  const closeRef = useRef(null);
  const swipeRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onPrev();
      if (e.key === 'ArrowRight') onNext();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose, onPrev, onNext]);

  useEffect(() => {
    const prevFocus = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      document.body.style.overflow = prevOverflow;
      if (prevFocus && prevFocus.focus) prevFocus.focus({ preventScroll: true });
    };
  }, []);

  const photo = photos[index];
  if (!photo) return null;
  const many = photos.length > 1;

  const onTouchStart = (e) => { const t = e.touches[0]; swipeRef.current = { x: t.clientX, y: t.clientY }; };
  const onTouchEnd = (e) => {
    const s = swipeRef.current; swipeRef.current = null;
    if (!s || !many) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - s.x; const dy = t.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? onNext : onPrev)();
  };

  return createPortal(
    <div
      role="dialog" aria-modal="true" aria-label="Fotka z realizace"
      className="site gd-lb" onClick={onClose} data-testid="photo-lightbox"
      onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}
    >
      <div className="gd-lb-top">
        <span style={{ ...badgeStyle(photo.type), position: 'static' }}>{photo.label}</span>
        <button ref={closeRef} type="button" aria-label="Zavřít" onClick={onClose} className="gd-lb-btn">
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>
      <div className="gd-lb-stage">
        <img src={photo.url} alt={photo.label} className="gd-lb-img" onClick={e => e.stopPropagation()} />
      </div>
      <div className="gd-lb-bar" onClick={e => e.stopPropagation()}>
        {many && (
          <button type="button" aria-label="Předchozí fotka" onClick={onPrev} className="gd-lb-btn gd-lb-prev">
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>
        )}
        <span className="b-num gd-lb-count" aria-live="polite">{index + 1} / {photos.length}</span>
        {many && (
          <button type="button" aria-label="Další fotka" onClick={onNext} className="gd-lb-btn gd-lb-next">
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>,
    document.body
  );
};

export default function GalleryDetailPage() {
  const { slug } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setNotFound(false);
      setProject(null);
      try {
        // 1) Detail endpoint (slug nebo id)
        const r = await axios.get(`${API}/gallery/projects/${slug}`);
        if (!r.data || typeof r.data !== 'object' || Array.isArray(r.data) || !r.data.title) throw new Error('invalid response');
        if (!cancelled) setProject(normalizeProject(r.data));
      } catch {
        try {
          // 2) Fallback: najdi projekt v seznamu (funguje i se starším backendem)
          const r = await axios.get(`${API}/gallery/projects`);
          if (!Array.isArray(r.data)) throw new Error('invalid response');
          const found = r.data.find(p => p.slug === slug || p.id === slug);
          if (!found) throw new Error('not found');
          if (!cancelled) setProject(normalizeProject(found));
        } catch {
          try {
            // 3) Backend spí / neodpovídá: statický snapshot z buildu (public/data/gallery.json)
            //    – aspoň první dvojice fotek a popis, ať odkaz z Googlu nekončí „nenalezeno".
            const res = await fetch('/data/gallery.json', { cache: 'no-cache' });
            const snap = res.ok ? await res.json() : [];
            const found = Array.isArray(snap) ? snap.find(p => p && (p.slug === slug || p.id === slug)) : null;
            if (!found) throw new Error('not found');
            if (!cancelled) setProject(normalizeProject(found));
          } catch {
            // Žádné ukázkové/stock fotky – když realizace není, ukážeme „nenalezeno".
            if (!cancelled) setNotFound(true);
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [slug]);

  if (loading) {
    return (
      <div className="b-sec" style={{ minHeight: '70vh', display: 'grid', placeItems: 'center' }} aria-busy="true">
        <div className="w-8 h-8 border-4 border-t-transparent rounded-full animate-spin" style={{ borderColor: 'var(--g)', borderTopColor: 'transparent' }} />
        <span className="sr-only">Načítání realizace</span>
      </div>
    );
  }

  if (notFound || !project) {
    return (
      <div data-testid="gallery-detail-page">
        <SEOHead noindex title="Realizace nenalezena | SeknuTo.cz" description="Tato realizace neexistuje nebo byla odstraněna. Prohlédněte si další ukázky naší práce před a po – sekání trávy, keře i údržba zahrad v okolí Dvora Králové." canonical="https://seknuto.cz/nase-prace" />
        <PageHero
          crumbs={[{ name: 'Naše práce', to: '/nase-prace' }, { name: 'Nenalezeno' }]}
          keyword="Naše práce"
          title={<>Projekt <em>nenalezen.</em></>}
          lead="Tato realizace neexistuje nebo byla odstraněna."
          ctas={false}
          grass={false}
        >
          <div className="b-ctas">
            <Link to="/nase-prace" className="b-btn b-btn-primary"><Arrow left /> Zpět na naše práce</Link>
          </div>
        </PageHero>
      </div>
    );
  }

  const beforeImages = project.before_images;
  const afterImages = project.after_images;
  const extraImages = project.extra_images;

  // Dvojice PŘED/PO pro slidery; nepárové fotky a fotky navíc se zobrazí samostatně
  const pairCount = Math.min(beforeImages.length, afterImages.length);
  const extraPhotos = [
    ...beforeImages.slice(pairCount).map(url => ({ url, type: 'before' })),
    ...afterImages.slice(pairCount).map(url => ({ url, type: 'after' })),
    ...extraImages.map(url => ({ url, type: 'extra' })),
  ];

  // Všechny fotky pro lightbox (PŘED, PO, pak další)
  const allPhotos = [
    ...beforeImages.map(url => ({ url, type: 'before', label: 'PŘED' })),
    ...afterImages.map(url => ({ url, type: 'after', label: 'PO' })),
    ...extraImages.map(url => ({ url, type: 'extra', label: 'FOTO' })),
  ];

  const openLightbox = (url) => {
    const idx = allPhotos.findIndex(p => p.url === url);
    if (idx >= 0) setLightboxIndex(idx);
  };

  // Pro og:image a schema jen veřejné http URL (nahrané fotky jsou base64)
  const ogImage = [...afterImages, ...beforeImages].find(u => typeof u === 'string' && u.startsWith('http'));

  const plainDesc = (project.description || '').replace(/\s+/g, ' ').trim();
  const metaDesc = plainDesc.length >= 70
    ? (plainDesc.length > 158 ? `${plainDesc.slice(0, 155).replace(/\s+\S*$/, '')}…` : plainDesc)
    : `${project.title}${project.location ? ` – ${project.location}` : ''}. Fotky před a po z realizace SeknuTo.cz. Bezplatná prohlídka, cena předem, bez skrytých poplatků.`;
  // Místo v titulku: odliší dvě zakázky se stejným názvem (např. dva „Úklidy zanedbaného
  // pozemku") – stejný <title> by Google bral jako duplicitu. Bereme jen poslední
  // část lokality („Dvůr Králové n. L. – Vorlech" → „Vorlech"), ať je titulek krátký.
  const place = (project.location || '').split(/\s+[–-]\s+/).pop().trim();
  const seoTitle = place && !project.title.includes(place)
    ? `${project.title} – ${place} | SeknuTo.cz`
    : `${project.title} – před a po | SeknuTo.cz`;
  const related = Array.isArray(project.related) ? project.related.filter(r => r && (r.slug || r.id) && r.title) : [];
  const meta = [
    project.location && [MapPin, project.location, 'Místo'],
    project.date && [Calendar, project.date, 'Termín'],
    project.area && [Ruler, project.area, 'Plocha'],
    project.duration && [Clock, project.duration, 'Doba práce'],
  ].filter(Boolean);

  return (
    <div data-testid="gallery-detail-page">
      <SEOHead
        title={seoTitle}
        description={metaDesc}
        canonical={`https://seknuto.cz/nase-prace/${project.slug}`}
        image={ogImage}
        schema={[
          SCHEMAS.breadcrumb([
            { name: 'Domů', url: '/' },
            { name: 'Naše práce', url: '/nase-prace' },
            { name: project.title, url: `/nase-prace/${project.slug}` },
          ]),
          SCHEMAS.galleryProject({
            title: project.title,
            description: project.description,
            slug: project.slug,
            images: [...afterImages, ...beforeImages, ...extraImages],
            videos: project.videos,
            uploadDate: project.created_at?.slice(0, 10),
          }),
        ]}
      />

      <PageHero
        crumbs={[{ name: 'Naše práce', to: '/nase-prace' }, { name: project.title }]}
        keyword={`Realizace${project.tag ? ` – ${project.tag}` : ''}${project.location ? `, ${project.location}` : ''}`}
        title={project.title}
        lead={project.description || undefined}
        ctas={false}
        grass={false}
      >
        {project.tag && <span className="b-tag" style={{ marginTop: 22 }}>{project.tag}</span>}
        {meta.length > 0 && (
          <ul className="flex flex-wrap gap-x-6 gap-y-2" style={{ marginTop: 18, listStyle: 'none', padding: 0 }}>
            {meta.map(([Icon, text, label], i) => (
              <li key={i} className="flex items-center gap-1.5" style={{ color: 'var(--fg-2)', fontSize: 15 }}>
                <Icon className="w-4 h-4" style={{ color: 'var(--g)' }} aria-hidden="true" />
                <span className="sr-only">{label}: </span>{text}
              </li>
            ))}
          </ul>
        )}
        {project.services.length > 0 && (
          <div className="b-chips" style={{ marginTop: 22 }}>
            {project.services.map((sv, i) => (
              <span key={i} className="b-chip"><CheckCircle2 className="w-4 h-4" style={{ color: 'var(--g)' }} aria-hidden="true" /> {sv}</span>
            ))}
          </div>
        )}
      </PageHero>

      {/* Hlavní porovnání */}
      <section className="b-sec tight" aria-label="Porovnání před a po">
        <div className="b-wrap">
          <Reveal variant="reveal-scale">
            <div className="b-media">
              <BeforeAfterSlider
                before={beforeImages[0]}
                after={afterImages[0]}
                alt={project.title}
                className="aspect-[16/10]"
                priority
              />
            </div>
            <p className="b-small" style={{ textAlign: 'center', marginTop: 12 }}>
              Přejeďte čárou po fotce a porovnejte stav před a po
            </p>
          </Reveal>
        </div>
      </section>

      {/* Videa a prohlídky */}
      {project.videos.length > 0 && (
        <section className="b-sec tight" aria-labelledby="video-h">
          <div className="b-wrap">
            <Reveal>
              <SectionHead id="video-h" eyebrow="Video" title={<>Video <em>z realizace.</em></>} />
              <div className={project.videos.length > 1 ? 'b-grid-2' : ''}>
                {project.videos.map((url, i) => {
                  const video = parseVideo(url);
                  return (
                    <div key={i} className="b-media aspect-video" style={{ background: '#000' }}>
                      {video.type === 'file' ? (
                        <video src={video.src} controls preload="metadata" className="w-full h-full" />
                      ) : (
                        <iframe
                          src={video.src}
                          title={`Video ${i + 1} – ${project.title}`}
                          className="w-full h-full"
                          style={{ border: 0 }}
                          loading="lazy"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Další dvojice před/po */}
      {pairCount > 1 && (
        <section className="b-sec tight" aria-labelledby="pairs-h">
          <div className="b-wrap">
            <Reveal>
              <SectionHead id="pairs-h" eyebrow="Před a po" title={<>Další <em>porovnání.</em></>} />
              <div className="b-grid-2">
                {Array.from({ length: pairCount - 1 }, (_, i) => i + 1).map(i => (
                  <div key={i} className="b-media">
                    <BeforeAfterSlider
                      before={beforeImages[i]}
                      after={afterImages[i]}
                      alt={`${project.title} – porovnání ${i + 1}`}
                      className="aspect-[4/3]"
                    />
                  </div>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Fotky navíc (bez dvojice) */}
      {extraPhotos.length > 0 && (
        <section className="b-sec tight" aria-labelledby="extra-h">
          <div className="b-wrap">
            <Reveal>
              <SectionHead id="extra-h" eyebrow="Fotky" title={<>Další <em>fotky.</em></>} />
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 gd-grid gd-grid-43">
                {extraPhotos.map((photo, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => openLightbox(photo.url)}
                    className="b-media relative aspect-[4/3] group"
                    aria-label={`Zvětšit fotku ${PHOTO_LABEL[photo.type]} ${i + 1}`}
                  >
                    <Thumb url={photo.url} alt={`${project.title} – ${PHOTO_LABEL[photo.type].toLowerCase()} ${i + 1}`} />
                    <span style={{ ...badgeStyle(photo.type), bottom: 10, left: 10 }}>{PHOTO_LABEL[photo.type]}</span>
                  </button>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Všechny fotky */}
      {allPhotos.length > 2 && (
        <section className="b-sec tight" aria-labelledby="all-h">
          <div className="b-wrap">
            <Reveal>
              <SectionHead id="all-h" eyebrow="Galerie" title={<>Všechny fotky <em className="b-num">({allPhotos.length})</em></>} />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 gd-grid gd-grid-sq">
                {allPhotos.map((photo, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setLightboxIndex(i)}
                    className="b-media relative aspect-square group"
                    aria-label={`Zvětšit fotku ${i + 1} z ${allPhotos.length}`}
                  >
                    <Thumb url={photo.url} alt={`${project.title} – ${photo.label.toLowerCase()} ${i + 1}`} />
                    <span style={{ ...badgeStyle(photo.type, true), bottom: 8, left: 8 }}>{photo.label}</span>
                  </button>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* Související realizace (pokud je backend posílá) */}
      {related.length > 0 && (
        <section className="b-sec b-alt" aria-labelledby="related-h">
          <div className="b-wrap">
            <SectionHead id="related-h" eyebrow="Další práce" title={<>Podobné <em>realizace.</em></>} />
            <div className="b-grid-3">
              {related.slice(0, 3).map(r => {
                const img = (r.after_images && r.after_images[0]) || r.after_image;
                return (
                  <Link key={r.slug || r.id} to={`/nase-prace/${r.slug || r.id}`} className="b-card hover" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="b-media aspect-[4/3]" style={{ borderRadius: 0 }}>
                      {img ? <Thumb url={img} alt={r.title} /> : <div className="b-ph absolute inset-0" aria-hidden="true">SeknuTo</div>}
                    </div>
                    <div style={{ padding: '18px 20px 20px' }}>
                      {(r.tag || r.category) && <span className="b-tag">{r.tag || r.category}</span>}
                      <h3 className="b-h3" style={{ fontSize: 19, marginTop: 10 }}>{r.title}</h3>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      <section className="b-sec tight" aria-labelledby="detail-sluzby-h">
        <div className="b-wrap">
          <SectionHead
            id="detail-sluzby-h"
            eyebrow="Co děláme"
            title={<>Chcete podobnou <em>proměnu?</em></>}
            text="Přijedeme na bezplatnou prohlídku, navrhneme řešení a cenu řekneme předem – bez skrytých poplatků."
          />
          <div className="b-chips">
            {SERVICES.map(sv => <Link key={sv.to} className="b-chip" to={sv.to}>{sv.name}</Link>)}
          </div>
          <div style={{ marginTop: 36 }}>
            <Link to="/nase-prace" className="b-btn b-btn-ghost"><Arrow left /> Všechny naše práce</Link>
          </div>
        </div>
      </section>

      <CutDivider />

      <FinalCTA
        q="Chcete takový výsledek i vy?"
        title={<>Vaše zahrada<br /><em>je další.</em></>}
        sub="Bezplatná prohlídka · Cena předem, bez skrytých poplatků · Do 50 km od Dvora Králové nad Labem"
      />

      {/* Lightbox */}
      {lightboxIndex !== null && (
        <PhotoLightbox
          photos={allPhotos}
          index={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onPrev={() => setLightboxIndex(i => (i - 1 + allPhotos.length) % allPhotos.length)}
          onNext={() => setLightboxIndex(i => (i + 1) % allPhotos.length)}
        />
      )}
    </div>
  );
}
