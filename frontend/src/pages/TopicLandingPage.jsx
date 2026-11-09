import { Link } from 'react-router-dom';
import { CheckCircle, ArrowRight, MessageCircle, Leaf, Tag } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import BeforeAfterSlider from '../components/BeforeAfterSlider';
import { TOPIC_PAGES } from '../data/topicPages';
import TOPIC_PHOTOS from '../data/topicPhotos.json';
import REALIZACE from '../data/realizace.json';
import { pickRealizace } from '../lib/realizace';
import { whatsappHref } from '../config/contact';

/**
 * Tematická SEO stránka (audit bod 17) – šablona podle stránek měst:
 * hero s CTA, vlastní text, fotka ze skutečné zakázky, cena po obhlídce, FAQ, CTA.
 * Obsah je v data/topicPages.js.
 *
 * CTA vede na poptávku a WhatsApp, ne na telefon – majitel hovory často
 * nestihne vzít a poptávku/zprávu vyřídí spolehlivěji.
 */
const srcSet = (variants) => Object.entries(variants).map(([w, url]) => `${url} ${w}w`).join(', ');

const TopicLandingPage = ({ slug }) => {
  const page = TOPIC_PAGES[slug];
  if (!page) return null;

  const photo = TOPIC_PHOTOS[page.photoTopic];
  const realizaceLinks = page.realizaceOdkazy
    ? pickRealizace(REALIZACE, { filter: page.realizaceOdkazy.filter, place: page.areaServed })
    : [];
  const bookingHref = `/rezervace?sluzba=${page.photoTopic}`;
  const waHref = whatsappHref(`Dobrý den, mám zájem o nacenění: ${page.h1}. `);

  return (
    <div className="min-h-screen pt-16" data-testid={`topic-${slug}`}>
      <SEOHead
        title={page.metaTitle}
        description={page.metaDescription}
        canonical={`https://seknuto.cz/${slug}`}
        keywords={page.keywords || ''}
        schema={[
          SCHEMAS.service({ name: page.h1, description: page.metaDescription, areaServed: page.areaServed, url: `/${slug}` }),
          SCHEMAS.faqPage(page.faq),
          SCHEMAS.breadcrumb([
            { name: 'Úvod', url: '/' },
            { name: page.h1, url: `/${slug}` },
          ]),
        ]}
      />

      {/* Hero */}
      <section className="py-12 bg-gradient-to-b from-[#F0FDF4] to-white">
        <Reveal className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white border border-[#3FA34D]/30 rounded-full px-4 py-1.5 mb-4">
            <Leaf className="w-4 h-4 text-[#3FA34D]" aria-hidden="true" />
            <span className="text-sm font-medium text-[#2E8B3E]">{page.badge}</span>
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
            {page.h1}
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto mb-8 text-base sm:text-lg">{page.lead}</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={bookingHref} data-track-location="hero">
              <Button size="lg" className="w-full bg-[#2E8B3E] hover:bg-[#256F32] text-white rounded-full px-8 h-14 text-base font-bold shadow-lg">
                Nezávazná poptávka zdarma
                <ArrowRight className="w-5 h-5 ml-2" aria-hidden="true" />
              </Button>
            </Link>
            <a href={waHref} target="_blank" rel="noopener noreferrer" data-track-location="hero">
              <Button size="lg" variant="outline" className="w-full border-2 border-[#2E8B3E] text-[#2E8B3E] hover:bg-[#F0FDF4] rounded-full px-8 h-14 text-base font-bold">
                <MessageCircle className="w-5 h-5 mr-2" aria-hidden="true" />
                Poslat fotku na WhatsApp
              </Button>
            </a>
          </div>
        </Reveal>
      </section>

      {/* Obsah */}
      <article className="max-w-3xl mx-auto px-4 py-10 space-y-10">
        {page.sections.map((section, i) => (
          <Reveal as="section" key={section.h2}>
            <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {section.h2}
            </h2>
            {(section.paragraphs || []).map((p) => (
              <p key={p.slice(0, 32)} className="text-gray-700 leading-relaxed mb-4">{p}</p>
            ))}
            {section.bullets && (
              <ul className="space-y-2">
                {section.bullets.map((b) => (
                  <li key={b.slice(0, 32)} className="flex items-start gap-3 text-gray-700">
                    <CheckCircle className="w-5 h-5 text-[#3FA34D] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
            {section.steps && (
              <ol className="space-y-3">
                {section.steps.map((step, n) => (
                  <li key={step.slice(0, 32)} className="flex items-start gap-3 text-gray-700">
                    <span className="w-7 h-7 rounded-full bg-[#3FA34D] text-white text-sm font-bold flex items-center justify-center shrink-0">{n + 1}</span>
                    <span className="pt-0.5">{step}</span>
                  </li>
                ))}
              </ol>
            )}

            {/* Cena hned u sekce, která ji vysvětluje */}
            {i === page.sections.findIndex((s) => /cen/i.test(s.h2)) && (
              <div className="mt-6 rounded-2xl border border-[#3FA34D]/30 bg-[#F0FDF4] p-5 flex items-start gap-3" data-testid="topic-price">
                <Tag className="w-5 h-5 text-[#2E8B3E] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="text-gray-800">
                  Cenu nezveřejňujeme paušálně – každá zahrada je jiná. Přesnou cenu vám řekneme <strong>předem a zdarma</strong> po bezplatné obhlídce (nebo z fotky přes WhatsApp). Bez závazku a bez skrytých poplatků.
                </p>
              </div>
            )}
          </Reveal>
        ))}

        {page.realizace && (
          <Reveal as="section" data-testid="topic-realizace">
            <h2 className="text-2xl font-bold text-gray-900 mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {page.realizace.title}
            </h2>
            <p className="text-gray-700 mb-5">{page.realizace.text}</p>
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
                  className="aspect-[3/4] rounded-2xl overflow-hidden border border-gray-100"
                />
              ))}
            </div>
          </Reveal>
        )}

        {realizaceLinks.length > 0 && (
          <Reveal as="section" data-testid="topic-realizace-links">
            <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {page.realizaceOdkazy.title}
            </h2>
            <ul className="space-y-2">
              {realizaceLinks.map((r) => (
                <li key={r.slug} className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-[#3FA34D] shrink-0 mt-0.5" aria-hidden="true" />
                  <Link to={`/nase-prace/${r.slug}`} className="font-semibold text-[#2E8B3E] hover:underline">
                    {r.title}{r.location && !r.title.includes(r.location) ? ` – ${r.location}` : ''}
                  </Link>
                </li>
              ))}
            </ul>
            <Link to="/nase-prace" className="inline-block mt-4 text-sm font-semibold text-[#1B4332] hover:underline">
              Všechny naše realizace
            </Link>
          </Reveal>
        )}

        {photo && (
          <Reveal as="figure" className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm" data-testid="topic-photo">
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
            <figcaption className="px-4 py-3 text-sm text-gray-600">
              Naše zakázka: <Link to={`/nase-prace/${photo.slug}`} className="font-semibold text-[#2E8B3E] hover:underline">{photo.title}</Link>
              {photo.location ? ` – ${photo.location}` : ''}
            </figcaption>
          </Reveal>
        )}
      </article>

      {/* FAQ */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Časté dotazy
          </h2>
          <Accordion type="single" collapsible className="space-y-3">
            {page.faq.map((item, i) => (
              <AccordionItem key={item.question} value={`faq-${i}`} className="bg-white rounded-xl border border-gray-100 px-5">
                <AccordionTrigger className="text-left font-semibold text-gray-900 text-sm py-4">{item.question}</AccordionTrigger>
                <AccordionContent className="text-sm text-gray-600 pb-4">{item.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Související stránky */}
      <nav className="py-10 bg-white border-t border-gray-100" aria-label="Související služby">
        <div className="max-w-4xl mx-auto px-4 flex flex-wrap justify-center gap-2.5">
          {page.related.map((r) => (
            <Link key={r.to} to={r.to}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-gray-200 text-sm text-gray-700 hover:border-[#3FA34D] hover:text-[#1B4332] hover:bg-[#F0FDF4] transition-all">
              <Leaf className="w-3.5 h-3.5 text-[#3FA34D]" aria-hidden="true" />
              {r.label}
            </Link>
          ))}
        </div>
      </nav>

      {/* CTA */}
      <section className="py-12 bg-[#1B4332]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Chcete znát cenu pro vaši zahradu?
          </h2>
          <p className="text-white/80 mb-8 max-w-xl mx-auto">
            Napište nám, co potřebujete. Odpovíme do 24 hodin a cenu řekneme předem – zdarma a bez závazku.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={bookingHref} data-track-location="cta">
              <Button size="lg" className="w-full bg-[#3FA34D] hover:bg-[#2d7a38] text-white rounded-full px-8 h-14 font-bold">
                Nezávazná poptávka
                <ArrowRight className="w-5 h-5 ml-2" aria-hidden="true" />
              </Button>
            </Link>
            <a href={waHref} target="_blank" rel="noopener noreferrer" data-track-location="cta">
              <Button size="lg" variant="outline" className="w-full border-2 border-white/40 bg-transparent text-white hover:bg-white/10 rounded-full px-8 h-14 font-bold">
                <MessageCircle className="w-5 h-5 mr-2" aria-hidden="true" />
                WhatsApp
              </Button>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default TopicLandingPage;
