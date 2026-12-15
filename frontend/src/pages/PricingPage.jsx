import { Link } from 'react-router-dom';
import { ArrowRight, MessageCircle } from 'lucide-react';
import { RATING_SHORT, REVIEWS, whatsappHref } from '../config/contact';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import { PageHero, SectionHead, FAQ, FinalCTA, CutDivider, SlashList } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow } from '../components/brand/Arrow';
import '../styles/pages/pricing.css';

const steps = [
  {
    num: '01',
    title: 'Pošlete poptávku',
    description: 'Vyplňte jednoduchý formulář, zavolejte nebo napište na WhatsApp. Popište, co potřebujete – sekání, likvidaci pozemku, sezónní péči.',
  },
  {
    num: '02',
    title: 'Bezplatná prohlídka',
    description: 'Přijedeme přímo k vám, zhodnotíme stav zahrady nebo pozemku a na místě připravíme přesnou kalkulaci. Prohlídka je zcela zdarma a nezávazná.',
    free: true,
  },
  {
    num: '03',
    title: 'Cena předem',
    description: 'Přesnou cenu vždy znáte ještě před zahájením prací. Žádná překvapení, žádné skryté poplatky. Odsouhlasíte a my začneme.',
    free: true,
  },
  {
    num: '04',
    title: 'Práce hotova',
    description: 'Dorazíme v domluveném termínu, odvedeme kvalitní práci a po sobě vše uklidíme. Platíte až po dokončení – hotově nebo převodem.',
  },
];

const services = [
  { title: 'Sekání trávy', desc: 'Pravidelné i jednorázové sekání trávníků všech velikostí, s hnojením i bez.', to: '/pravidelne-sekani-travy' },
  { title: 'Stříhání keřů a kácení stromů', desc: 'Stříhání keřů, tújí a živých plotů, ořez a kácení stromů včetně odvozu větví.', to: '/strihani-keru-kaceni-stromu' },
  { title: 'Realizace zahrad', desc: 'Návrh zahrady, zakládání trávníků, výsadba zeleně a terénní úpravy na klíč.', to: '/realizace-zahrad' },
  { title: 'Pokládání trávníku', desc: 'Pokládka travního koberce i setí ze semene včetně přípravy podloží.', to: '/pokladani-travniku' },
  { title: 'Likvidace pozemků', desc: 'Kompletní vyčištění zarostlých parcel, zahrad a pozemků – křoviny, nálety, vysoká tráva.', to: '/likvidace-pozemku' },
  { title: 'Sezónní balíčky', desc: 'Jarní restart, letní údržba, podzimní příprava na zimu, zimní úklid sněhu.', to: '/sluzby' },
  { title: 'Zahradnické práce', desc: 'Pletí, výsadba, údržba záhonů, úprava terénu, odstranění kořenů.', to: '/udrzba-zahrady' },
  { title: 'Odvoz odpadu', desc: 'Nakládka a ekologická likvidace zahradního odpadu – listí, větve, tráva, zemina.', to: '/odvoz-bioodpadu' },
  { title: 'VIP Celoroční servis', desc: 'Kompletní celoroční péče o zahradu – vertikutace, hnojení, sekání, zimní úklid.', to: '/sluzby' },
];

const benefits = [
  { title: RATING_SHORT, desc: `Hodnocení od ${REVIEWS.count} zákazníků na nezávislém katalogu ${REVIEWS.label}.` },
  { title: 'Cena vždy předem', desc: 'Nikdy nezačínáme bez odsouhlasené ceny. Žádná překvapení.' },
  { title: 'Odpověď do 24 h', desc: 'Na každou poptávku odpovídáme nejpozději do druhého dne.' },
  { title: 'Dvůr Králové + 50 km', desc: 'Nově i Hradec Králové. Pokrýváme Trutnov, Vrchlabí, Hostinné, Jaroměř, Náchod, Hořice, Jičín a okolí.' },
];

const faqItems = [
  { question: 'Proč nezveřejňujete ceník?', answer: 'Každá zahrada je jiná. Cena závisí na velikosti, stavu a přístupnosti. Chceme vám dát přesnou cenu – ne orientační číslo, které pak nesedí.' },
  { question: 'Je prohlídka opravdu zdarma?', answer: 'Ano, 100% zdarma a bez závazku. Přijedeme na prohlídku (obhlídku) na místě, podíváme se a nacenujeme. Pokud se nedohodneme, nic neplatíte.' },
  { question: 'Jak rychle dostanu cenu?', answer: 'Cenu dostanete přímo při prohlídce – na místě, bez čekání.' },
];

// Jak se tvoří cena u hlavních služeb – bez částek (pravidlo značky: žádné Kč
// na webu), s odkazem na stránku služby. Kácení první: přes sitelink „Ceník“
// sem z Google Ads chodí hlavně lidé, kteří hledají „kácení stromů cena“.
const servicePricing = [
  {
    title: 'Kácení stromů',
    to: '/kaceni-stromu',
    text: 'Cenu určuje hlavně výška a průměr kmene a to, co je kolem – dům, plot, vedení nebo záhon. Rizikové kácení po částech trvá déle než položení celého stromu. Záleží i na tom, jestli dřevo necháte na místě, nebo ho odvezeme.',
  },
  {
    title: 'Stříhání tújí a živých plotů',
    to: '/strihani-tuji-cena',
    text: 'Počítá se délka a výška plotu, o kolik se zkracuje a jak je plot přístupný z obou stran. V ceně je i úklid a odvoz ořezaných větví.',
  },
  {
    title: 'Likvidace zarostlých pozemků',
    to: '/likvidace-pozemku',
    text: 'Rozhoduje plocha, hustota a výška porostu – jiná je vysoká tráva, jiné husté křoviny a nálety. Do ceny se promítá i množství biomasy na odvoz.',
  },
  {
    title: 'Sekání trávy',
    to: '/sekani-travy-cena',
    text: 'Hlavní je plocha a stav trávníku: pravidelně sekaný trávník je rychlejší než přerostlý. Pravidelná péče vychází výhodněji než jednorázové sekání.',
  },
];

const priceFactors = [
  'Velikost plochy',
  'Stav trávy (pravidelně sekáno vs. přerostlé)',
  'Typ služby (sekání, hnojení, vertikutace, odvoz)',
  'Frekvence (jednorázově vs. pravidelně)',
  'Přístupnost pozemku',
];

const packages = [
  { title: 'Jarní balíček', desc: 'Vertikutace, hnojení a první sekání sezóny', season: 'březen–květen' },
  { title: 'Letní balíček', desc: 'Pravidelné sekání po celé léto a hnojení', season: 'červen–srpen' },
  { title: 'Podzimní balíček', desc: 'Vertikutace, podzimní hnojení a úklid listí', season: 'září–listopad' },
  { title: 'VIP Celoroční servis', desc: 'Kompletní péče po celý rok – nemusíte na nic myslet', season: 'celý rok' },
];

const cardCol = { display: 'flex', flexDirection: 'column', width: '100%' };
const inlineArrow = { width: 16, height: 16, flex: 'none' };

const PricingPage = () => (
  <div data-testid="pricing-page">
    <SEOHead
      title="Ceník zahradnických prací Dvůr Králové | SeknuTo.cz"
      description="Jak se počítá cena kácení stromů, stříhání tújí, likvidace pozemku a sekání trávy. Cenu řekneme předem po prohlídce zdarma, z fotky na WhatsApp do 24 h."
      canonical="https://seknuto.cz/cenik"
      keywords="cena sekání trávy, cena pokládky travního koberce, travní koberec cena za m2, cena stříhání keřů, cena kácení stromu, cena realizace zahrady, kalkulace zahradník, bezplatná prohlídka zahrady, zahradnické služby Dvůr Králové"
      schema={[
        SCHEMAS.breadcrumb([
          { name: 'Domů', url: '/' },
          { name: 'Ceník', url: '/cenik' },
        ]),
        SCHEMAS.faqPage(faqItems),
      ]}
    />

    {/* H1 musí znít přesně „Ceník zahradnických prací Dvůr Králové“ (e2e test obsah.spec.js) */}
    <PageHero
      crumbs={[{ name: 'Ceník', to: '/cenik' }]}
      keyword="Ceník zahradnických prací"
      title={<em>Dvůr Králové</em>}
      lead="Každá zahrada je jiná. Proto nabízíme bezplatnou prohlídku na místě, kde vám sdělíme přesnou cenu ještě před zahájením prací. Bez skrytých poplatků."
      facts={[['Zdarma', 'prohlídka i kalkulace'], ['Předem', 'cena bez skrytých poplatků'], ['24 h', 'odpověď na poptávku']]}
    >
      <div className="b-chips" style={{ marginTop: 28 }}>
        <span className="b-chip">{RATING_SHORT}</span>
        <span className="b-chip">Bez skrytých poplatků</span>
        <span className="b-chip">Odpověď do 24 h</span>
      </div>
    </PageHero>

    {/* Jak se počítá cena u jednotlivých služeb */}
    <section className="b-sec" aria-labelledby="cena-sluzby-h" data-testid="pricing-by-service">
      <div className="b-wrap">
        <SectionHead
          id="cena-sluzby-h"
          eyebrow="Cena podle služby"
          title={<>Jak se počítá cena <em>u jednotlivých služeb.</em></>}
          text="Pevný ceník nedává smysl – dva stromy stejné výšky můžou být úplně jiná práce. Tady je, podle čeho cenu stanovujeme."
        />
        <div className="b-grid-2">
          {servicePricing.map((item, idx) => (
            <Reveal key={item.to} delay={(idx % 2) * 100} variant="reveal-scale" className="flex">
              <article className="b-card hover" style={cardCol}>
                <span className="b-tag" style={{ alignSelf: 'flex-start' }}>Cena po prohlídce</span>
                <h3 className="b-h3" style={{ marginTop: 18 }}>{item.title}</h3>
                <p className="b-muted" style={{ marginTop: 12, fontSize: 15 }}>{item.text}</p>
                <div style={{ marginTop: 'auto', paddingTop: 20 }}>
                  <Link to={item.to} className="b-link">{item.title} – více informací</Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <Reveal variant="reveal-cut">
          <div
            className="b-card"
            style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 18, boxShadow: 'inset 0 0 0 1.5px var(--g)' }}
            data-track-location="cenik-fotka"
          >
            <p className="b-h3" style={{ margin: 0, fontSize: 'clamp(18px,2vw,22px)' }}>
              Pošlete fotku přes WhatsApp, <em>cenu řekneme do 24 h.</em>
            </p>
            <a
              href={whatsappHref('Dobrý den, posílám fotku a prosím o cenu. Služba a lokalita: ')}
              target="_blank"
              rel="noopener noreferrer"
              className="b-btn b-btn-primary magnet"
              data-testid="pricing-whatsapp"
            >
              <MessageCircle aria-hidden="true" />
              Poslat fotku na WhatsApp
            </a>
          </div>
        </Reveal>
      </div>
    </section>

    <CutDivider />

    {/* Postup – 4 kroky */}
    <section className="b-sec b-alt b-slant" aria-labelledby="postup-h">
      <div className="b-wrap">
        <SectionHead
          id="postup-h"
          eyebrow="Jak zjistíte cenu"
          title={<>4 jednoduché kroky.<br /><em>Žádná překvapení.</em></>}
          text="Poptávka, bezplatná prohlídka, cena předem a teprve potom práce. Platíte až po dokončení."
        />
        <div className="b-grid-4">
          {steps.map((step, idx) => (
            <Reveal key={step.num} delay={(idx % 4) * 90} variant="reveal-scale" className="flex" data-testid={`step-${step.num}`}>
              <article className="b-card b-cut-card" style={cardCol}>
                <span className="b-bignum">{step.num}</span>
                <span className="b-small" style={{ marginTop: 22, letterSpacing: '.14em', textTransform: 'uppercase', color: 'inherit', opacity: 0.7 }}>Krok {step.num}</span>
                <h3 className="b-h3" style={{ marginTop: 8 }}>{step.title}</h3>
                <p className="b-muted" style={{ marginTop: 12, fontSize: 15 }}>{step.description}</p>
                {step.free && <div style={{ marginTop: 'auto', paddingTop: 18 }}><span className="b-tag">Zdarma</span></div>}
              </article>
            </Reveal>
          ))}
        </div>
        <div className="b-ctas" style={{ marginTop: 44 }}>
          <BookLink className="b-btn b-btn-primary magnet">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
        </div>
      </div>
    </section>

    {/* Co pro vás uděláme */}
    <section className="b-sec" aria-labelledby="sluzby-h">
      <div className="b-wrap">
        <SectionHead
          id="sluzby-h"
          eyebrow="Služby"
          title={<>Co vše pro vás <em>uděláme.</em></>}
          text="Kompletní zahradnické služby od jednorázového sekání po celoroční péči. Cenu vždy stanovíme individuálně po prohlídce."
        />
        <div className="b-grid-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 80} variant="reveal-scale" className="flex">
              <Link to={s.to} className="b-card b-cut-card" data-cur="Detail" style={cardCol}>
                <h3 className="b-h3">{s.title}</h3>
                <p className="b-muted" style={{ marginTop: 12, fontSize: 15 }}>{s.desc}</p>
                <span style={{ marginTop: 'auto', paddingTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, font: '600 14px/1.2 Poppins' }}>
                  <span>Cena po bezplatné prohlídce</span>
                  <ArrowRight style={inlineArrow} aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    <CutDivider />

    {/* Co ovlivňuje cenu */}
    <section className="b-sec b-alt b-slant" aria-labelledby="faktory-h">
      <div className="b-wrap">
        <div className="b-split" style={{ alignItems: 'start' }}>
          <Reveal variant="reveal-left">
            <span className="b-eyebrow">Co ovlivňuje cenu</span>
            <h2 className="b-h2" id="faktory-h" style={{ marginTop: 16 }}>Pět věcí, které <em>rozhodují.</em></h2>
            <p className="b-lead" style={{ marginTop: 22 }}>
              Proto cenu neřekneme od stolu. Na prohlídce projdeme všechno, co ji ovlivňuje, a kalkulaci připravíme přesně na vaši zahradu.
            </p>
          </Reveal>
          <Reveal delay={120}>
            <div className="b-card">
              <SlashList items={priceFactors} />
            </div>
          </Reveal>
        </div>

        {/* Sezónní balíčky */}
        <div style={{ marginTop: 'clamp(64px,8vw,110px)' }}>
          <SectionHead
            id="balicky-h"
            eyebrow="Sezónní balíčky"
            title={<>Celý rok. <em>Jedna domluva.</em></>}
            text="Kombinace služeb podle ročního období. Rozsah i cenu domluvíme na prohlídce."
          />
          <div className="b-grid-4">
            {packages.map((pkg, i) => (
              <Reveal key={pkg.title} delay={(i % 4) * 80} variant="reveal-scale" className="flex">
                <article className="b-card hover" style={cardCol}>
                  <span className="b-tag" style={{ alignSelf: 'flex-start' }}>{pkg.season}</span>
                  <h3 className="b-h3" style={{ marginTop: 20 }}>{pkg.title}</h3>
                  <p className="b-muted" style={{ marginTop: 10, fontSize: 15 }}>{pkg.desc}</p>
                  <div style={{ marginTop: 'auto', paddingTop: 22 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', paddingTop: 18, borderTop: '1px solid var(--line)' }}>
                      <span className="b-small">Cena po prohlídce</span>
                      <BookLink className="b-btn b-btn-ghost sm">Poptat balíček <Arrow /></BookLink>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
          <p style={{ marginTop: 28 }}>
            <Link to="/sluzby" className="b-link">Detail všech balíčků a služeb</Link>
          </p>
        </div>
      </div>
    </section>

    {/* FAQ */}
    <FAQ
      items={faqItems.map((f) => ({ q: f.question, a: f.answer }))}
      eyebrow="Časté dotazy o cenách"
      title={<>Na co se <em>ptáte.</em></>}
      text="Nenašli jste odpověď? Zavolejte na 730 588 372 nebo napište na WhatsApp."
      headingId="faq-cena"
    />

    <CutDivider />

    {/* Proč my */}
    <section className="b-sec tight" aria-labelledby="proc-h">
      <div className="b-wrap">
        <SectionHead id="proc-h" eyebrow="Proč SeknuTo.cz" title={<>Férově. <em>Předem.</em></>} />
        <div className="b-grid-4">
          {benefits.map((b, i) => (
            <Reveal key={b.title} delay={(i % 4) * 80} variant="reveal-scale" className="flex">
              <div className="b-card" style={{ width: '100%' }}>
                <h3 className="b-h3">{b.title}</h3>
                <p className="b-muted" style={{ marginTop: 10, fontSize: 15 }}>{b.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    <FinalCTA
      q="Chcete vědět, kolik bude stát vaše zahrada?"
      title={<>Přijedeme.<br /><em>Naceníme.</em></>}
      sub="Objednejte bezplatnou prohlídku. Přijedeme, nacenujeme a domluvíme se. Zdarma a nezávazně."
    />
  </div>
);

export default PricingPage;
