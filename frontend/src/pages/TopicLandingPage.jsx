import { Link } from 'react-router-dom';
import { MessageCircle, Tag } from 'lucide-react';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import { PageHero, SectionHead, FAQ, FinalCTA, CutDivider, SlashList } from '../components/brand/Bits';
import { Arrow } from '../components/brand/Arrow';
import { SERVICES, CITIES } from '../components/brand/siteData';
import { TOPIC_PAGES } from '../data/topicPages';
import TOPIC_PHOTOS from '../data/topicPhotos.json';
import { whatsappHref } from '../config/contact';
import '../styles/pages/topic.css';

/**
 * Tematická SEO stránka (audit bod 17) – šablona podle stránek měst:
 * hero s CTA, vlastní text, fotka ze skutečné zakázky, cena po prohlídce, FAQ, CTA.
 * Obsah je v data/topicPages.js.
 *
 * CTA vede na poptávku a WhatsApp, ne na telefon – majitel hovory často
 * nestihne vzít a poptávku/zprávu vyřídí spolehlivěji.
 */
const srcSet = (variants) => Object.entries(variants).map(([w, url]) => `${url} ${w}w`).join(', ');

// H1 = přesně page.h1 (hlídá e2e/obsah.spec.js). Část za pomlčkou („cena“)
// zvýrazníme zelenou kurzívou – textový obsah nadpisu se tím nemění.
const heroTitle = (h1) => {
  const i = h1.indexOf(' – ');
  return i < 0 ? h1 : <>{h1.slice(0, i)} – <em>{h1.slice(i + 3)}</em></>;
};

const TopicLandingPage = ({ slug }) => {
  const page = TOPIC_PAGES[slug];
  if (!page) return null;

  const photo = TOPIC_PHOTOS[page.photoTopic];
  const bookingHref = `/rezervace?sluzba=${page.photoTopic}`;
  const waHref = whatsappHref(`Dobrý den, mám zájem o nacenění: ${page.h1}. `);
  const priceIdx = page.sections.findIndex((s) => /cen/i.test(s.h2));
  const relatedTo = new Set(page.related.map((r) => r.to));
  const moreServices = SERVICES.filter((s) => !relatedTo.has(s.to) && s.to !== `/${slug}`);
  const cities = CITIES.filter((c) => c.to !== `/${slug}`);

  return (
    <div className="topic-page" data-testid={`topic-${slug}`}>
      <SEOHead
        title={page.metaTitle}
        description={page.metaDescription}
        canonical={`https://seknuto.cz/${slug}`}
        keywords={page.keywords || ''}
        schema={[
          SCHEMAS.service({ name: page.h1, description: page.metaDescription, areaServed: page.areaServed, url: `/${slug}` }),
          SCHEMAS.faqPage(page.faq),
          SCHEMAS.breadcrumb([
            { name: 'Domů', url: '/' },
            { name: page.h1, url: `/${slug}` },
          ]),
        ]}
      />

      <PageHero
        crumbs={[{ name: page.h1 }]}
        eyebrow={page.badge}
        title={heroTitle(page.h1)}
        lead={page.lead}
        ctas={false}
      >
        <div className="b-ctas" data-track-location="hero">
          {/* Plná rezervace s předvybranou službou (?sluzba=…) – okno prohlídky předvýběr neumí */}
          <Link className="b-btn b-btn-primary magnet" to={bookingHref}>Bezplatná prohlídka – vybrat termín <Arrow /></Link>
          <a className="b-btn b-btn-ghost magnet" href={waHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={18} aria-hidden="true" /> Poslat fotku na WhatsApp
          </a>
        </div>
        <div className="b-facts" style={{ marginTop: 44 }}>
          {[['Zdarma', 'prohlídka i nacenění'], ['24 h', 'odpověď na poptávku'], ['Předem', 'cena bez skrytých poplatků']].map(([b, t]) => (
            <div className="b-fact" key={t}><b>{b}</b><span>{t}</span></div>
          ))}
        </div>
      </PageHero>

      {/* Obsah */}
      <section className="b-sec" aria-label={page.h1}>
        <div className="b-wrap topic-layout grid gap-14 lg:grid-cols-[minmax(0,1fr)_340px]">
          <article className="b-prose" style={{ maxWidth: 780 }}>
            {page.sections.map((section, i) => (
              <Reveal as="section" key={section.h2}>
                <h2 style={i === 0 ? { marginTop: 0 } : undefined}>{section.h2}</h2>
                {(section.paragraphs || []).map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
                {section.bullets && <SlashList items={section.bullets} />}
                {section.steps && (
                  <ol style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 12 }}>
                    {section.steps.map((step, n) => (
                      <li key={step.slice(0, 32)} className="b-card topic-step" style={{ display: 'flex', gap: 16, alignItems: 'flex-start', margin: 0, padding: '16px 20px' }}>
                        <span className="b-num" style={{ font: '900 22px/1.2 Montserrat', color: 'var(--g)', minWidth: 30 }}>{String(n + 1).padStart(2, '0')}</span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {/* Cena hned u sekce, která ji vysvětluje */}
                {i === priceIdx && (
                  <div className="b-card" style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginTop: 20, boxShadow: 'inset 0 0 0 1.5px var(--g)' }} data-testid="topic-price">
                    <Tag size={20} style={{ color: 'var(--g)', flexShrink: 0, marginTop: 3 }} aria-hidden="true" />
                    <p style={{ margin: 0 }}>
                      Cenu nezveřejňujeme paušálně – každá zahrada je jiná. Přesnou cenu vám řekneme <strong>předem a zdarma</strong> po bezplatné prohlídce (nebo z fotky přes WhatsApp). Bez závazku a bez skrytých poplatků.
                    </p>
                  </div>
                )}
              </Reveal>
            ))}

            {page.realizace && (
              <Reveal as="section" data-testid="topic-realizace">
                <h2>{page.realizace.title}</h2>
                <p>{page.realizace.text}</p>
                <div className="grid sm:grid-cols-2 gap-4">
                  {page.realizace.items.map((it) => (
                    <BeforeAfterSlider
                      key={it.name}
                      before={`/reference/${it.name}-pred-768.webp`}
                      after={`/reference/${it.name}-po-768.webp`}
                      beforeSrcSet={`/reference/${it.name}-pred-480.webp 480w, /reference/${it.name}-pred-768.webp 768w`}
                      afterSrcSet={`/reference/${it.name}-po-480.webp 480w, /reference/${it.name}-po-768.webp 768w`}
                      sizes="(min-width: 640px) 360px, 100vw"
                      width={768}
                      height={1024}
                      alt={it.alt}
                      className="aspect-[3/4] b-media"
                    />
                  ))}
                </div>
              </Reveal>
            )}

            {photo && (
              <Reveal as="figure" className="b-media" style={{ margin: '40px 0 0' }} data-testid="topic-photo">
                <BeforeAfterSlider
                  before={photo.before[768]}
                  after={photo.after[768]}
                  beforeSrcSet={srcSet(photo.before)}
                  afterSrcSet={srcSet(photo.after)}
                  sizes="(min-width: 768px) 720px, 100vw"
                  width={1200}
                  height={900}
                  alt={photo.alt}
                  className="aspect-[4/3]"
                />
                <figcaption className="b-small b-muted" style={{ padding: '12px 16px' }}>
                  Naše zakázka: <Link to={`/nase-prace/${photo.slug}`} className="b-link">{photo.title}</Link>
                  {photo.location ? ` – ${photo.location}` : ''}
                </figcaption>
              </Reveal>
            )}
          </article>

          {/* Boční výzva – cena předem, prohlídka zdarma */}
          <aside className="topic-aside lg:sticky lg:top-28 self-start" aria-label="Nezávazná poptávka">
            <div className="b-card">
              <span className="b-eyebrow">Cena předem</span>
              <h2 className="b-h3" style={{ marginTop: 14 }}>Chcete znát cenu <em>pro vaši zahradu?</em></h2>
              <p className="b-muted" style={{ marginTop: 10 }}>
                Napište nám, co potřebujete. Odpovíme do 24 hodin a cenu řekneme předem – zdarma a bez závazku.
              </p>
              <div style={{ display: 'grid', gap: 10, marginTop: 20 }} data-track-location="cta">
                <Link className="b-btn b-btn-primary block" to={bookingHref}>Bezplatná prohlídka – vybrat termín <Arrow /></Link>
                <a className="b-btn b-btn-ghost block" href={waHref} target="_blank" rel="noopener noreferrer">
                  <MessageCircle size={18} aria-hidden="true" /> WhatsApp
                </a>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <FAQ
        alt
        headingId="topic-faq"
        items={page.faq.map((f) => ({ q: f.question, a: f.answer }))}
        title={<>{page.h1}: <em>časté dotazy.</em></>}
        text="Nenašli jste odpověď? Napište nám na WhatsApp nebo pošlete nezávaznou poptávku."
      />

      <CutDivider />

      {/* Související stránky – interní prolinkování */}
      <nav className="b-sec" aria-labelledby="related-h">
        <div className="b-wrap">
          <SectionHead
            id="related-h"
            eyebrow="Související"
            title={<>Mohlo by vás <em>zajímat.</em></>}
            text="Služby rádi spojíme do jedné návštěvy – jedna prohlídka, jedna cena předem."
          />
          <div className="b-chips">
            {page.related.map((r) => <Link key={r.to} className="b-chip on" to={r.to}>{r.label}</Link>)}
            {moreServices.map((s) => <Link key={s.to} className="b-chip" to={s.to}>{s.name}</Link>)}
            {!relatedTo.has('/sluzby') && <Link className="b-chip" to="/sluzby">Všechny služby</Link>}
          </div>
          <h3 className="b-h3" style={{ marginTop: 48, marginBottom: 18 }}>Kde působíme</h3>
          <div className="b-chips">
            {cities.map((c) => <Link key={c.to} className="b-chip" to={c.to}>Sekání trávy {c.name}</Link>)}
          </div>
        </div>
      </nav>

      <FinalCTA
        q="Chcete znát cenu pro vaši zahradu?"
        sub="Prohlídka a cenová nabídka zdarma · Odpověď do 24 hodin · Dvůr Králové nad Labem a okolí do 50 km"
      />
    </div>
  );
};

export default TopicLandingPage;
