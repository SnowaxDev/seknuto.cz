import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle, MapPin, MessageCircle, Shield } from 'lucide-react';
import { WHATSAPP_HREF, PHONE_DISPLAY, REVIEWS, FIRMY_REVIEWS } from '../config/contact';
import { STATS } from '../config/business';
import { IS_WINTER } from '../config/season';
import RealizaceShowcase from '../components/RealizaceShowcase';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import ContactPersons from '../components/ContactPersons';
import CountUp from '../components/CountUp';
import PartnersSection from '../components/PartnersSection';
import GrassField from '../components/brand/GrassField';
import MowSection from '../components/brand/MowSection';
import { Bands, CutDivider, SectionHead } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow, PhoneIcon, Star } from '../components/brand/Arrow';
import { prefersReducedMotion } from '../components/brand/useInView';
import { PHONE, PHONE_HREF } from '../components/brand/siteData';
import '../styles/home.css';

/* ---------- sezónní obsah (src/config/season.js) ---------- */
const SUMMER_MORE_SERVICES = [
  { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
  { to: '/kaceni-stromu', label: 'Kácení stromů' },
  { to: '/strihani-tuji-cena', label: 'Stříhání tújí' },
  { to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' },
  { to: '/vertikutace-travniku', label: 'Vertikutace' },
  { to: '/pokladani-travniku', label: 'Travní koberec' },
  { to: '/realizace-zahrad', label: 'Realizace zahrad' },
  { to: '/udrzba-zahrady', label: 'Údržba zahrady' },
  { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
  { to: '/hrabani-listi', label: 'Hrabání listí' },
  { to: '/uklid-snehu', label: 'Úklid sněhu' },
  { to: '/zahradnik-dvur-kralove', label: 'Zahradník Dvůr Králové' },
];

// Říjen–únor: dopředu to, co se v sezóně poptává (kácení, túje, listí, sníh)
const WINTER_MORE_SERVICES = [
  { to: '/kaceni-stromu', label: 'Kácení stromů' },
  { to: '/kaceni-stromu', label: 'Rizikové kácení po částech', key: 'rizikove' },
  { to: '/strihani-tuji-cena', label: 'Stříhání tújí' },
  { to: '/rez-ovocnych-stromu', label: 'Řez ovocných stromů' },
  { to: '/hrabani-listi', label: 'Hrabání listí' },
  { to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' },
  { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
  { to: '/uklid-snehu', label: 'Úklid sněhu' },
  { to: '/udrzba-zelene-pro-firmy', label: 'Údržba zeleně pro firmy' },
  { to: '/realizace-zahrad', label: 'Realizace zahrad' },
  { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
  { to: '/zahradnik-dvur-kralove', label: 'Zahradník Dvůr Králové' },
];

const MORE_SERVICES = IS_WINTER ? WINTER_MORE_SERVICES : SUMMER_MORE_SERVICES;

// Texty hero podle sezóny. H1 se kontroluje v e2e (obsah.spec.js) – měnit jen spolu s testem.
const HERO = IS_WINTER ? {
  badge: 'Podzim a zima: sezóna kácení a ořezu',
  h1: 'Kácení stromů a',
  h1Accent: 'likvidace zarostlých pozemků',
  intro: 'Kácení stromů klasicky i rizikově po částech u domu a plotu, stříhání tújí a živých plotů, likvidace zarostlých pozemků a odvoz větví i dřeva. Mimo vegetační období je na to nejlepší čas – stromy jsou bez listí a zahrada odpočívá.',
  title: 'Kácení stromů a údržba zahrad Dvůr Králové | SeknuTo.cz',
  description: 'Kácení stromů i rizikové po částech, stříhání tújí, likvidace zarostlých pozemků a odvoz dřeva ve Dvoře Králové a okolí do 50 km. Prohlídka zdarma, cena předem.',
  servicesLead: 'Na podzim a v zimě kácíme, stříháme túje a čistíme zarostlé pozemky. Sekání trávy samozřejmě zůstává – od jara zase naplno.',
  words: ['pokácíme.', 'ostříháme.', 'vyčistíme.', 'odvezeme.', 'sekneme.'],
} : {
  badge: 'Mladý tým s chutí do práce',
  h1: 'Perfektní sekání',
  h1Accent: 'vašeho trávníku',
  intro: 'Sekání, údržba zahrad, likvidace zarostlých pozemků – rychle a za férové ceny. Spoléhejte na mladý, energický tým z Dvora Králové nad Labem.',
  title: 'Sekání trávy a zahradnické služby Dvůr Králové | SeknuTo.cz',
  description: 'Sekání trávy, údržba zahrad, stříhání keřů a likvidace zarostlých pozemků ve Dvoře Králové nad Labem a okolí do 50 km. Prohlídka zdarma, cena vždy předem.',
  servicesLead: 'Kompletní zahradnické služby od sekání trávníků po likvidaci zarostlých pozemků. Profesionální přístup a férovost.',
  words: ['sekneme.', 'ostříháme.', 'pokácíme.', 'vyčistíme.', 'odvezeme.'],
};

const SUMMER_SERVICES = [
  {
    title: 'Sekání trávy',
    page: '/pravidelne-sekani-travy',
    description: 'Profesionální sekání trávníků všech velikostí. Pravidelná údržba nebo jednorázová služba.',
    features: ['Sekání bez hnojení', 'Sekání s hnojením NPK', 'Hrubé sekání přerostlé trávy'],
  },
  {
    title: 'Stříhání keřů a kácení stromů',
    page: '/strihani-keru-kaceni-stromu',
    description: 'Stříhání a tvarování keřů, tújí a živých plotů, ořez a kácení stromů.',
    features: ['Stříhání keřů, tújí a živých plotů', 'Ořez a tvarování stromů', 'Kácení stromů a odvoz větví'],
  },
  {
    title: 'Likvidace a čištění pozemků',
    page: '/likvidace-pozemku',
    description: 'Kompletní vyčištění zarostlých pozemků, parcel a zahrad – křoviny, nálety, přerostlá vegetace.',
    features: ['Kácení křovin a náletů', 'Sekání a mulčování vysoké trávy', 'Odvoz a ekologická likvidace'],
  },
];

// Říjen–únor: kácení, túje a keře, likvidace pozemků, sekání (2 × 2 karty)
const WINTER_SERVICES = [
  {
    title: 'Kácení stromů – i rizikové',
    page: '/kaceni-stromu',
    description: 'Klasické kácení i rizikové kácení po částech tam, kde strom nejde položit celý – u domu, plotu nebo vedení.',
    features: ['Rizikové kácení po částech shora dolů', 'Ořez a zdravotní prořez stromů', 'Štěpkování a odvoz větví i dřeva'],
  },
  {
    title: 'Stříhání tújí, keřů a živých plotů',
    page: '/strihani-tuji-cena',
    description: 'Zkrácení a tvarování přerostlých tújí, živých plotů i okrasných keřů. Po práci uklidíme a odvezeme.',
    features: ['Snížení a zmlazení přerostlých tújí', 'Tvarování živých plotů a keřů', 'Úklid a odvoz ořezaných větví'],
  },
  {
    title: 'Likvidace zarostlých pozemků',
    page: '/likvidace-pozemku',
    description: 'Vyčistíme zarostlou zahradu, parcelu nebo areál – křoviny, nálety i přerostlou vegetaci.',
    features: ['Kácení křovin a náletů', 'Sekání a mulčování vysoké trávy', 'Odvoz a ekologická likvidace'],
  },
  {
    title: 'Sekání trávy',
    page: '/pravidelne-sekani-travy',
    description: 'Poslední sekání před zimou i pravidelná péče od jara. Domluvte si termíny na novou sezónu.',
    features: ['Poslední sekání před zimou', 'Hrubé sekání přerostlé trávy', 'Pravidelná údržba od jara'],
  },
];

const SERVICES = IS_WINTER ? WINTER_SERVICES : SUMMER_SERVICES;

const STEPS = [
  { title: 'Pošlete poptávku', description: 'Formulář, WhatsApp nebo telefon. Ozveme se do 24 hodin.' },
  { title: 'Bezplatná prohlídka', description: 'Přijedeme, projdeme zahradu a připravíme kalkulaci.', free: true, book: true },
  { title: 'Cena předem', description: 'Vždy znáte cenu před zahájením – bez skrytých poplatků.', free: true },
  { title: 'Práce hotova', description: 'Rychle, spolehlivě a kvalitně. Po sobě uklidíme a odvezeme bioodpad.' },
];

const FAQ_BASE = [
  {
    question: 'Jak zjistím cenu za sekání zahrady ve Dvoře Králové?',
    answer: 'Stačí nás kontaktovat – přijedeme na bezplatnou prohlídku vaší zahrady nebo pozemku a na místě vám sdělíme přesnou cenu. Žádné překvapení, cenu vždy znáte předem.',
  },
  {
    question: 'Co všechno děláte? Jaké služby nabízíte?',
    answer: 'Nabízíme sekání trávy, stříhání keřů, živých plotů a tújí, ořez a kácení stromů, realizace zahrad (návrh a založení trávníku), vertikutaci, hnojení, sezónní balíčky (jaro, léto, podzim, zima), likvidaci zarostlých pozemků, odvoz odpadu a celoroční VIP péči.',
  },
  {
    question: 'Stříháte keře, živé ploty a túje?',
    answer: 'Ano. Stříháme a tvarujeme okrasné keře, túje i živé ploty všech výšek – pravidelně i jednorázově. Součástí je úklid a odvoz nebo štěpkování větví.',
  },
  {
    question: 'Provádíte kácení a ořez stromů?',
    answer: 'Provádíme ořez, prořez i kompletní kácení stromů včetně rizikového kácení po částech u domů a vedení. Větve naštěpkujeme nebo odvezeme a po práci uklidíme.',
  },
  {
    question: 'Co znamená "realizace zahrad"?',
    answer: 'Realizujeme zahrady na klíč – od návrhu přes terénní úpravy a založení trávníku (ze semene i z travního koberce) až po výsadbu stromů, keřů a záhonů. Vytvoříme novou zahradu i proměníme stávající.',
  },
  {
    question: 'Pokládáte travní koberec i zakládáte trávník ze semene?',
    answer: 'Ano. Nabízíme pokládku travního koberce (rolovaného trávníku) s okamžitě zeleným výsledkem i levnější zakládání trávníku ze semene. Připravíme podloží, položíme nebo zaséjeme a poradíme s péčí a zálivkou. Travní koberec pokládáme do 24 hodin od sloupnutí.',
  },
  {
    question: 'Jaké oblasti pokrýváte vašimi službami?',
    answer: 'Rozšířili jsme dojezd na 50 km od Dvora Králové nad Labem – nově obsluhujeme i krajské město Hradec Králové. Pokrýváme Hradec Králové, Trutnov, Vrchlabí, Hostinné, Jaroměř, Náchod, Hořice, Jičín a okolní obce.',
  },
  {
    question: 'Co je "Likvidace a čištění pozemků"?',
    answer: 'Služba pro pozemky, parcely a zahrady silně zarostlé křovinami, náletovými dřevinami nebo přerostlou vegetací. Provádíme kompletní vyčištění – kácení, mulčování, odvoz odpadu a finální úklid.',
  },
];
// V zimě dopředu kácení, túje a likvidace pozemků
const FAQ_ITEMS = IS_WINTER
  ? [...[3, 2, 7].map((i) => FAQ_BASE[i]), ...FAQ_BASE.filter((_, i) => ![3, 2, 7].includes(i))]
  : FAQ_BASE;

const MON = ['Led', 'Úno', 'Bře', 'Dub', 'Kvě', 'Čvn', 'Čvc', 'Srp', 'Zář', 'Říj', 'Lis', 'Pro'];
const PK = [
  ['Jaro', 'březen–květen', 'Restart po zimě', 'Kompletní jarní obnova trávníku.', ['Vertikutace (provzdušnění)', 'První hnojení s dusíkem', 'První sekání a vyhrabání', 'Ošetření proti mechu'], [2, 3, 4]],
  ['Léto', 'červen–srpen', 'Pravidelná údržba', 'Pravidelné sekání 2× měsíčně s hnojením.', ['Sekání 2× měsíčně', 'Hnojení NPK', 'Mulčování na přání', 'Kontrola zdraví trávníku'], [5, 6, 7]],
  ['Podzim', 'září–listopad', 'Příprava na zimu', 'Vertikutace, hnojení a úklid listí.', ['Vertikutace a hnojení', 'Shrabání veškerého listí', 'Odvoz odpadu', 'Příprava na zimu'], [8, 9, 10]],
  ['Zima', 'prosinec–únor', 'Úklid sněhu', 'Chodníky, cesty a plochy bez sněhu.', ['Ruční odklízení chodníků', 'Plošné odklízení sněhu', 'Solení a posyp', 'Paušál dle domluvy'], [11, 0, 1]],
];

// [město, úhel, km, ukázat km, odkaz]
const TOWNS = [
  ['Trutnov', 15, 20, 1, '/sekani-travy-trutnov'], ['Hostinné', 335, 18, 1, '/sekani-travy-hostinne'],
  ['Vrchlabí', 300, 25, 1, '/sekani-travy-vrchlabi'], ['Náchod', 95, 30, 1, '/sekani-travy-nachod'],
  ['Jaroměř', 140, 22, 1, '/sekani-travy-jaromer'], ['Hradec Králové', 185, 25, 1, '/sekani-travy-hradec-kralove'],
  ['Hořice', 235, 20, 0, '/sekani-travy-horice'], ['Jičín', 268, 38, 0, '/sekani-travy-jicin'],
];

const FIRMY_RATE_URL = 'https://www.firmy.cz/detail/13988364-seknuto-cz-dvur-kralove-nad-labem.html#pridat-hodnoceni';
const ratingCz = String(REVIEWS.rating).replace('.', ',');

/* ---------- pomocné komponenty ---------- */
function useReveal(root) {
  useEffect(() => {
    const el = root.current; if (!el) return undefined;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    el.querySelectorAll('.rv,.rv-cut').forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [root]);
}

const Stars = ({ value = 5, label }) => (
  <span className="stars" role="img" aria-label={label || `${value} z 5 hvězdiček`}>
    {[0, 1, 2, 3, 4].map((i) => <span key={i} style={{ display: 'inline-flex', opacity: i < Math.round(value) ? 1 : 0.25 }}><Star /></span>)}
  </span>
);

function CutWord({ words }) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState('');
  const [w, setW] = useState(null);
  const meas = useRef(null);
  useEffect(() => {
    const m = () => meas.current && setW(meas.current.getBoundingClientRect().width);
    m(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(m);
  }, [i]);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    let t1, t2, t3, t4;
    const id = setInterval(() => {
      setPhase('cutting');
      t1 = setTimeout(() => setPhase('cutting split'), 240);
      t2 = setTimeout(() => { setI((k) => (k + 1) % words.length); setPhase('in'); }, 720);
      t3 = setTimeout(() => setPhase('in enter'), 760);
      t4 = setTimeout(() => setPhase(''), 1370);
    }, 2600);
    return () => { clearInterval(id); [t1, t2, t3, t4].forEach(clearTimeout); };
  }, [words.length]);
  const word = words[i];
  const entering = phase.startsWith('in');
  return (
    <span className={`cutword ${phase.split(' ').filter((c) => c !== 'in').join(' ')}`} style={w ? { width: w } : undefined}>
      <span ref={meas} style={{ position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap' }}>{word}</span>
      {entering ? <span className="half in word">{word}</span> : (<><span className="half t word">{word}</span><span className="half b word">{word}</span><i className="blade" /></>)}
    </span>
  );
}

function Manifest() {
  const ref = useRef(null);
  const words = 'Rovné pruhy. Čisté hrany. Cena předem. Po nás zůstane jen uklizená zahrada.'.split(' ');
  const G = new Set(['Cena', 'předem.']), GI = new Set(['uklizená', 'zahrada.']);
  useEffect(() => {
    const up = () => {
      const el = ref.current; if (!el) return;
      const r = el.getBoundingClientRect(), p = Math.max(0, Math.min(1, (window.innerHeight * 0.85 - r.top) / (r.height + window.innerHeight * 0.3)));
      el.querySelectorAll('.mw').forEach((w, i, all) => w.classList.toggle('on', i / all.length < p));
    };
    up(); window.addEventListener('scroll', up, { passive: true });
    return () => window.removeEventListener('scroll', up);
  }, []);
  return (
    <section className="manifest" aria-label="Náš přístup">
      <div className="b-wrap"><p ref={ref}>{words.map((w, i) => <span key={i}><span className={`mw${G.has(w) ? ' g' : ''}${GI.has(w) ? ' g i' : ''}`}>{w}</span>{i < words.length - 1 ? ' ' : ''}</span>)}</p></div>
    </section>
  );
}

function Packages() {
  const sec = useRef(null), track = useRef(null), bar = useRef(null);
  useEffect(() => {
    const up = () => {
      const s = sec.current, t = track.current; if (!s || !t) return;
      // Mobil (home.css): karty se posouvají prstem (overflow-x), ne vertikálním scrollem
      if (getComputedStyle(t).overflowX !== 'visible') {
        t.style.transform = '';
        const m = t.scrollWidth - t.clientWidth;
        if (bar.current) bar.current.style.setProperty('--p', (m > 0 ? t.scrollLeft / m : 0).toFixed(3));
        return;
      }
      const r = s.getBoundingClientRect(), p = Math.max(0, Math.min(1, -r.top / (r.height - window.innerHeight)));
      const max = Math.max(0, t.scrollWidth - window.innerWidth);
      t.style.transform = `translate3d(${-max * p}px,0,0)`; if (bar.current) bar.current.style.setProperty('--p', p.toFixed(3));
    };
    const tr = track.current;
    up(); window.addEventListener('scroll', up, { passive: true }); window.addEventListener('resize', up);
    if (tr) tr.addEventListener('scroll', up, { passive: true });
    return () => { window.removeEventListener('scroll', up); window.removeEventListener('resize', up); if (tr) tr.removeEventListener('scroll', up); };
  }, []);
  return (
    <section className="pk slant" id="balicky" ref={sec} aria-labelledby="pk-h">
      <div className="pk-stick">
        <div className="b-wrap pk-head">
          <h2 id="pk-h">Celý rok.<br /><em>Jeden tým.</em></h2>
          <p>Sezónní balíčky, které zahradu podrží od prvního jarního sekání po zimní úklid sněhu. Cenu vždy nastavíme po bezplatné prohlídce. <Link to="/cenik" className="b-link">Jak tvoříme cenu</Link></p>
        </div>
        <div className="pk-track" ref={track}>
          {PK.map((c) => (
            <article className="pk-card" key={c[0]}>
              <span className="season">{c[0]}</span><span className="sub">{c[1]}</span>
              <h3>{c[2]}</h3><p>{c[3]}</p>
              <ul>{c[4].map((f) => <li key={f}>{f}</li>)}</ul>
              <div className="months" aria-label={`Sezóna: ${c[1]}`}>{MON.map((m, k) => <i key={m} className={c[5].includes(k) ? 'on' : ''} data-m={m[0]} />)}</div>
              <div className="price"><span>Cena</span><b>po prohlídce</b></div>
            </article>
          ))}
          <article className="pk-card vip">
            <span className="season">VIP</span><span className="sub">Celoroční servis</span>
            <h3>Celý rok bez starostí</h3><p>Všechny sezónní služby v jednom. Nemusíte na nic myslet – přijedeme sami.</p>
            <ul>{['Vertikutace na jaře i na podzim', 'Sezónní hnojení', 'Pravidelné sekání a mulčování', 'Jarní a podzimní balíček', 'Odvoz bioodpadu', 'Zimní úklid sněhu dle domluvy'].map((f) => <li key={f}>{f}</li>)}</ul>
            <div className="price"><span>Cena</span><b>individuální kalkulace</b></div>
          </article>
        </div>
        <div className="pk-bar"><i ref={bar} /></div>
      </div>
    </section>
  );
}

function Process() {
  const ref = useRef(null);
  const [p, setP] = useState(0);
  useEffect(() => {
    const up = () => { const el = ref.current; if (!el) return; const r = el.getBoundingClientRect(); setP(Math.max(0, Math.min(1, (window.innerHeight * 0.75 - r.top) / (r.height + window.innerHeight * 0.25)))); };
    up(); window.addEventListener('scroll', up, { passive: true });
    return () => window.removeEventListener('scroll', up);
  }, []);
  return (
    <section className="sec" id="postup" aria-labelledby="proc-h" data-testid="why-us-section">
      <div className="b-wrap">
        <div className="sec-head">
          <h2 className="rv" id="proc-h">Proč my? Čtyři kroky.<br /><em>Žádná překvapení.</em></h2>
          <p className="rv">Mladý tým s energií a profesionálním přístupem. Fixní ceník nemáme – každá zahrada je jiná. Cenu znáte vždy předem, bez skrytých poplatků.</p>
        </div>
        <div className="proc" ref={ref} style={{ '--p': p.toFixed(3) }}>
          <div className="proc-line" aria-hidden="true"><i /></div>
          {STEPS.map((s, i) => (
            <div className={`step${p >= i / (STEPS.length - 1) - 0.02 ? ' on' : ''}`} key={s.title} data-testid={`step-${i}`}>
              <div className="k">{i + 1}</div><h3>{s.title}</h3><p>{s.description}</p>
              {s.free && <span className="free">Zdarma</span>}
              {s.book && <><br /><BookLink className="b-btn b-btn-ghost sm" style={{ marginTop: 16 }}>Vybrat termín <Arrow /></BookLink></>}
            </div>
          ))}
        </div>

        {/* Počítadla – hodnoty z config/business.js (STATS) */}
        <div className="stats">
          {STATS.map((stat, idx) => (
            <div className="stat rv" key={stat.label} style={{ transitionDelay: `${idx * 0.08}s` }} data-testid={`stat-${idx}`}>
              <b><CountUp value={stat.value} /></b>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Hodnocení – jen ze skutečného, ověřitelného zdroje (Firmy.cz, config/contact.js).
   Recenze se ukazují doslovně, žádné vymyšlené karty ani schema Review. */
function Reviews() {
  return (
    <section className="sec" id="recenze" aria-labelledby="rev-h" data-testid="reviews-section">
      <div className="b-wrap">
        <div className="sec-head">
          <div>
            <span className="b-eyebrow rv">Hodnocení zákazníků</span>
            <h2 className="rv" id="rev-h" style={{ marginTop: 16 }}>Co říkají<br /><em>naši zákazníci</em></h2>
          </div>
          <div className="rate rv">
            <p className="big">{ratingCz}<small> / 5</small></p>
            <Stars value={REVIEWS.rating} label={`Hodnocení ${ratingCz} z 5`} />
            <p className="cnt">{REVIEWS.count} hodnocení na {REVIEWS.label}</p>
            <a href={REVIEWS.url} target="_blank" rel="noopener noreferrer" className="b-btn b-btn-primary sm" data-testid="reviews-source-link">
              Přečíst recenze na {REVIEWS.label} <Arrow />
            </a>
          </div>
        </div>

        <h3 className="sr-only">Nejnovější recenze na {REVIEWS.label}</h3>
        <ul className="rev-grid">
          {FIRMY_REVIEWS.map((r, idx) => (
            <li key={r.author} className="rv" style={{ transitionDelay: `${idx * 0.1}s` }}>
              <figure className="rev" data-testid={`firmy-review-${idx}`}>
                <Stars value={r.rating} />
                <blockquote>„{r.text}“</blockquote>
                <figcaption className="who">
                  <span>{r.author}<small>{r.date}</small></span>
                  <a href={REVIEWS.url} target="_blank" rel="noopener noreferrer" className="b-link">{REVIEWS.label}</a>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
        <p className="rev-note">
          Hodnocení pochází z nezávislého katalogu {REVIEWS.label}, kde ho mohou
          zanechat jen jeho přihlášení uživatelé. Na tomto webu recenze nevybíráme ani
          neupravujeme – ukazujeme nejnovější doslovně a všechny najdete přímo u zdroje.
        </p>
        <p className="rev-note" data-testid="firmy-cz-banner">
          Byli jste s námi spokojení?{' '}
          <a className="b-link" href={FIRMY_RATE_URL} target="_blank" rel="noopener noreferrer" data-testid="firmy-cz-link">Ohodnoťte nás na Firmy.cz</a>
        </p>
      </div>
    </section>
  );
}

function Radar() {
  const ref = useRef(null), sweep = useRef(null);
  const [inV, setInV] = useState(false);
  const [ping, setPing] = useState(-1);
  useEffect(() => {
    const el = ref.current; if (!el) return undefined;
    let vis = false, raf = 0, a = 0, last = performance.now();
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis) setInV(true); }, { threshold: 0.3 });
    io.observe(el);
    const RM = prefersReducedMotion();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now; raf = requestAnimationFrame(frame);
      if (!vis || RM) return;
      const prev = a; a = (a + dt * 55) % 360; if (sweep.current) sweep.current.style.setProperty('--a', `${a}deg`);
      TOWNS.forEach((t, i) => { const hit = prev <= a ? (t[1] > prev && t[1] <= a) : (t[1] > prev || t[1] <= a); if (hit) setPing(i); });
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  const RS = 225 / 50;
  return (
    <section className="sec slant" id="lokality" style={{ background: 'var(--bg-2)' }} aria-labelledby="loc-h">
      <div className="b-wrap loc">
        <div>
          <span className="b-eyebrow rv">Dojezd do 50 km</span>
          <h2 className="rv" id="loc-h">Kde<br /><em>pracujeme.</em></h2>
          <p className="rv">Základnu máme ve Dvoře Králové nad Labem. Jezdíme po celém okolí – od Krkonoš po krajské město Hradec Králové.</p>
          <div className="towns rv">
            <Link to="/sekani-travy-dvur-kralove">Dvůr Králové</Link>
            {TOWNS.map((t, i) => <Link key={t[0]} to={t[4]} data-i={i} className={ping === i ? 'ping' : ''}>{t[0]}</Link>)}
            <span>a okolní obce</span>
          </div>
        </div>
        <div className={`radar${inV ? ' in' : ''}`} ref={ref}>
          <div className="sweep" ref={sweep} />
          <svg viewBox="0 0 500 500" role="img" aria-label="Mapa dojezdu do 50 kilometrů od Dvora Králové nad Labem">
            {[10, 25, 50].map((k) => <g key={k}><circle className="ring" cx="250" cy="250" r={k * RS} /><text className="ringlbl" x={254} y={250 - k * RS - 6}>{k}&nbsp;km</text></g>)}
            <line className="ring" x1="250" y1="20" x2="250" y2="480" /><line className="ring" x1="20" y1="250" x2="480" y2="250" />
            {TOWNS.map((t, i) => {
              const an = (t[1] * Math.PI) / 180, x = 250 + t[2] * RS * Math.sin(an), y = 250 - t[2] * RS * Math.cos(an), west = t[1] > 180;
              const tx = west ? x - 12 : x + 12, anc = west ? 'end' : 'start';
              return (
                <g className={`town${ping === i ? ' ping' : ''}`} key={t[0]} style={{ transitionDelay: `${(0.15 + i * 0.09).toFixed(2)}s` }}>
                  <circle className="h" cx={x} cy={y} r="5" /><circle className="d" cx={x} cy={y} r="5" />
                  <text x={tx} y={y + 4} textAnchor={anc}>{t[0]}</text>
                  {t[3] ? <text className="km" x={tx} y={y + 19} textAnchor={anc}>{t[2]}&nbsp;km</text> : null}
                </g>
              );
            })}
            <g className="home"><circle cx="250" cy="250" r="8" /><circle cx="250" cy="250" r="16" fill="none" stroke="#86d492" strokeWidth="1.5" opacity=".5" /><text x="250" y="283" textAnchor="middle">Dvůr Králové</text></g>
          </svg>
        </div>
      </div>
    </section>
  );
}

function HomeFAQ() {
  const [open, setOpen] = useState(-1);
  return (
    <section className="b-sec" aria-labelledby="faq-h" data-testid="faq-section">
      <div className="b-wrap">
        <SectionHead
          id="faq-h"
          eyebrow="Často kladené otázky"
          title={<>Ptáte se<br /><em>často.</em></>}
          text={`Odpovědi na nejčastější otázky o našich službách. Nenašli jste odpověď? Zavolejte na ${PHONE_DISPLAY} nebo napište na WhatsApp.`}
        />
        <div className="b-faq">
          {FAQ_ITEMS.map((f, i) => (
            <div key={f.question} className={`b-qa${open === i ? ' open' : ''}`} data-testid={`faq-item-${i}`}>
              <button type="button" aria-expanded={open === i} aria-controls={`qa-home-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                {f.question}<span className="x" aria-hidden="true" />
              </button>
              <div className="a" id={`qa-home-${i}`} role="region"><div><p>{f.answer}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- stránka ---------- */
const HomePage = () => {
  const root = useRef(null);
  const hw = useRef(null);
  const [loaded, setLoaded] = useState(false);
  useReveal(root);
  useEffect(() => { const t = requestAnimationFrame(() => requestAnimationFrame(() => setLoaded(true))); return () => cancelAnimationFrame(t); }, []);
  useEffect(() => {
    if (prefersReducedMotion()) return undefined;
    // Parallax + zeslabení jen když se obsah hero vejde na obrazovku. Na mobilu je
    // hero vyšší než viewport a text pod CTA by zmizel dřív, než k němu člověk doscrolluje.
    const up = () => {
      const y = window.scrollY, el = hw.current; if (!el) return;
      if (el.offsetHeight > window.innerHeight * 0.9) { if (el.style.opacity) { el.style.transform = ''; el.style.opacity = ''; } return; }
      if (y > window.innerHeight * 1.2) return;
      el.style.transform = `translate3d(0,${y * 0.28}px,0)`; el.style.opacity = Math.max(0, 1 - y / (window.innerHeight * 0.75));
    };
    window.addEventListener('scroll', up, { passive: true });
    return () => window.removeEventListener('scroll', up);
  }, []);

  const words = (arr, li) => arr.map((w, wi) => <span key={wi}><span className="w" style={{ transitionDelay: `${(li * 0.12 + wi * 0.07).toFixed(2)}s` }}>{w}</span>{wi < arr.length - 1 ? ' ' : ''}</span>);

  return (
    <div className="hp" ref={root} data-testid="home-page">
      <SEOHead
        title={HERO.title}
        description={HERO.description}
        keywords="kácení stromů Dvůr Králové, rizikové kácení, stříhání tújí, sekání trávy Dvůr Králové, zahradnické služby, údržba zahrad, likvidace pozemků, čištění parcel, vertikutace trávníku, sekání trávy Trutnov, sekání trávy Vrchlabí, zahradník Dvůr Králové"
        canonical="https://seknuto.cz/"
        schema={[SCHEMAS.localBusiness, SCHEMAS.faqPage(FAQ_ITEMS)]}
      />

      {/* Hero – sezónní varianta (data-season kontroluje e2e) */}
      <section className={`hero${loaded ? ' loaded' : ''}`} aria-labelledby="hero-h" data-testid="hero-section" data-season={IS_WINTER ? 'winter' : 'summer'}>
        <div className="hero-photo" aria-hidden="true" />
        <div className="b-wrap wrap" ref={hw}>
          <span className="b-pill"><i className="b-dot" />{HERO.badge}</span>
          <p className="hero-kw">Dvůr Králové nad Labem a okolí do 50 km</p>
          <h1 className="h1 seasonal" id="hero-h">
            <span className="ln">{words(HERO.h1.split(' '), 0)}</span>{' '}
            <span className="ln">{words(HERO.h1Accent.split(' ').map((w, k) => <em key={k}>{w}</em>), 1)}</span>
          </h1>
          <div className="kinetic" aria-hidden="true"><span>Vy odpočíváte. My to</span> <CutWord words={HERO.words} /></div>
          <p className="hero-sub">{HERO.intro}</p>
          <ul className="hero-trust">
            {[[CheckCircle, 'Rychlost a spolehlivost'], [Shield, 'Cena vždy předem'], [MapPin, 'Místní firma']].map(([Icon, text]) => (
              <li key={text}><Icon aria-hidden="true" />{text}</li>
            ))}
          </ul>
          <div className="ctas" data-track-location="hero">
            <BookLink className="b-btn b-btn-primary lg magnet" data-testid="hero-cta-rezervace">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
            <a className="b-btn b-btn-ghost lg magnet" href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer" data-testid="hero-cta-whatsapp">
              <MessageCircle width="18" height="18" aria-hidden="true" /> WhatsApp: {PHONE_DISPLAY}
            </a>
          </div>
          <p className="hero-note">
            <CheckCircle aria-hidden="true" />
            Prohlídka a nacenění zdarma · ozveme se do 24 hodin ·{' '}
            <BookLink className="b-link" data-testid="hero-card-cta">Získat cenovou nabídku zdarma</BookLink>
          </p>
          <div className="facts">
            <div className="fact"><b>Zdarma</b><span>prohlídka i kalkulace</span></div>
            <div className="fact"><b>50&nbsp;km</b><span>dojezd od Dvora Králové</span></div>
            <div className="fact"><b>Předem</b><span>cena bez skrytých poplatků</span></div>
          </div>
        </div>
        <GrassField delay={500} className="grass" />
        <div className="scrollcue" aria-hidden="true">Scroll <i /></div>
      </section>

      <Bands />

      {/* Fotky před/po ze skutečných zakázek – hned pod hero */}
      <RealizaceShowcase />

      <CutDivider />

      <section className="sec" id="sluzby" aria-labelledby="svc-h" data-testid="services-section">
        <div className="b-wrap">
          <div className="sec-head">
            <h2 className="rv" id="svc-h">Naše služby.<br />Co pro zahradu <em>uděláme</em></h2>
            <p className="rv">{HERO.servicesLead} Každou zakázku nejdřív osobně prohlédneme a naceníme na míru.</p>
          </div>
          <div className={`svc-grid${SERVICES.length === 4 ? ' four' : ''}`}>
            {SERVICES.map((s, i) => (
              <Link className="svc rv" data-cur="Detail" to={s.page} key={s.page} style={{ transitionDelay: `${i * 0.08}s` }} data-testid={`service-card-${i}`}>
                <span className="n">{String(i + 1).padStart(2, '0')}</span><span className="go" aria-hidden="true"><Arrow className="ia" /></span>
                <h3>{s.title}</h3><p>{s.description}</p>
                <ul>{s.features.map((l) => <li key={l}>{l}</li>)}</ul>
                <span className="price"><span>Cena</span><b>po prohlídce</b></span>
              </Link>
            ))}
          </div>

          {/* Všechny služby – přímé odkazy na jejich stránky */}
          <nav className="rv" aria-label="Další služby">
            <ul className="chips">
              {MORE_SERVICES.map((l) => <li key={l.key || l.to}><Link className="chip" to={l.to}>{l.label}</Link></li>)}
            </ul>
          </nav>
          <div className="b-ctas" style={{ marginTop: 30 }}>
            <Link to="/sluzby" className="b-btn b-btn-ghost" data-testid="view-all-services-btn">Zobrazit všechny služby <Arrow /></Link>
            <BookLink className="b-btn b-btn-primary">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
          </div>
        </div>
      </section>

      <CutDivider />
      <Manifest />
      <MowSection />
      <Packages />
      <Process />
      <CutDivider />
      <Reviews />

      {/* Spolupráce s firmami a živnostníky (data v config/partners.js) */}
      <PartnersSection />

      <Radar />
      <HomeFAQ />

      <section className="b-sec tight b-alt" aria-labelledby="osoby-h">
        <div className="b-wrap">
          <SectionHead id="osoby-h" eyebrow="Kontakt" title={<>S kým se <em>domluvíte.</em></>} text="Žádné call centrum. Telefon zvedne člověk, který k vám pak i přijede." />
          <ContactPersons variant="dark" className="max-w-3xl" testIdPrefix="home-person" />
        </div>
      </section>

      {/* Závěrečná výzva */}
      <section className="b-final" aria-labelledby="cta-h" data-testid="cta-section">
        <div className="b-wrap">
          <p className="q">Chcete zahradu jako z katalogu?</p>
          <h2 className="h" id="cta-h">Nech to<br /><em>na nás.</em></h2>
          <a className="b-phone" href={PHONE_HREF} data-cur="Volat" data-testid="cta-phone"><span className="ic"><PhoneIcon /></span>{PHONE}</a>
          <div className="b-ctas" style={{ justifyContent: 'center', marginTop: 26 }}>
            <BookLink className="b-btn b-btn-ghost magnet" data-testid="cta-rezervace">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
          </div>
          <p className="sub">Pošlete nezávaznou poptávku a připravíme vám kalkulaci na míru. Rychle, spolehlivě a s cenou předem · do 50 km od Dvora Králové nad Labem</p>
        </div>
        <GrassField auto />
      </section>
    </div>
  );
};

export default HomePage;
