import { Link } from 'react-router-dom';
import { Users, Heart, MapPin, Leaf, User, Hash, Building2, FileCheck, Phone, Mail } from 'lucide-react';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import ContactPersons from '../components/ContactPersons';
import { STATS } from '../config/business';
import { PageHero, SectionHead, FinalCTA, CutDivider } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow } from '../components/brand/Arrow';
import { PHONE, PHONE_HREF, EMAIL, SERVICES, CITIES } from '../components/brand/siteData';
import '../styles/pages/about.css';

const values = [
  {
    icon: Heart,
    title: 'Férovost',
    description: 'Transparentní ceny bez skrytých poplatků. Co řekneme, to platí.',
  },
  {
    icon: Users,
    title: 'Kvalita',
    description: 'Každou práci děláme jako bychom ji dělali pro sebe. Na kvalitu nedáme dopustit.',
  },
  {
    icon: MapPin,
    title: 'Lokálnost',
    description: 'Jsme z Dvora Králové a známe místní podmínky. Podporujeme lokální komunitu.',
  },
  {
    icon: Leaf,
    title: 'Přátelskost',
    description: 'S námi je komunikace snadná a příjemná. Jsme tu pro vás.',
  },
];

// Počet zákazníků bereme z config/business.js (STATS) – nikdy ho nepíšeme ručně.
const customers = STATS[0];

const iconBox = {
  width: 48, height: 48, borderRadius: 12, display: 'grid', placeItems: 'center',
  background: 'rgba(63,163,77,.14)', color: 'var(--g)', flex: 'none',
};

const legal = [
  { icon: User, dt: 'Jméno a příjmení', dd: 'Dušan Macháček' },
  { icon: Hash, dt: 'IČO', dd: '24889229' },
  { icon: Building2, dt: 'Místo podnikání', dd: 'Fibichova 1294, 544 01 Dvůr Králové nad Labem' },
  {
    icon: FileCheck,
    dt: 'Zápis v rejstříku',
    dd: 'Fyzická osoba zapsaná v živnostenském rejstříku',
    note: 'Úřad příslušný podle §71 odst. 2 živnostenského zákona: Městský úřad Dvůr Králové nad Labem',
  },
  { icon: Phone, dt: 'Telefon', dd: <a className="b-link" href={PHONE_HREF}>{PHONE}</a> },
  { icon: Mail, dt: 'E-mail', dd: <a className="b-link" href={`mailto:${EMAIL}`}>{EMAIL}</a> },
];

const AboutPage = () => (
  <div data-testid="about-page">
    <SEOHead
      title="O nás – zahradnické služby Dvůr Králové | SeknuTo.cz"
      description="Jsme lokální tým zahradníků ze Dvora Králové nad Labem. Sekání trávy a zahradnické služby do 50 km – spolehlivě, férově a s cenou předem po prohlídce."
      canonical="https://seknuto.cz/o-nas"
      keywords="zahradník Dvůr Králové, zahradnická firma Královéhradecký kraj, lokální zahradnické služby"
      schema={[SCHEMAS.breadcrumb([{ name: 'Domů', url: '/' }, { name: 'O nás', url: '/o-nas' }])]}
    />

    <PageHero
      crumbs={[{ name: 'O nás', to: '/o-nas' }]}
      keyword="O nás – zahradnické služby Dvůr Králové"
      title={<>Mladý tým. <em>Čisté řezy.</em></>}
      lead="Jsme parta kluků z Dvora Králové, co mají rádi práci venku a baví je dělat zahrady krásné."
      facts={[['Zdarma', 'prohlídka'], ['50 km', 'dojezd'], ['Předem', 'cena'], ['2025', 'založeno']]}
    />

    {/* Náš příběh */}
    <section className="b-sec" aria-labelledby="pribeh-h">
      <div className="b-wrap">
        <div className="b-split">
          <Reveal variant="reveal-left">
            <span className="b-eyebrow">Náš příběh</span>
            <h2 className="b-h2" id="pribeh-h" style={{ marginTop: 16 }}>Od sousedských zahrad <em>k SeknuTo.cz.</em></h2>
            <div className="b-prose" style={{ marginTop: 22 }}>
              <p>
                Založili jsme SeknuTo.cz, protože jsme věděli, že můžeme pomoci lidem ušetřit čas a mít
                krásný trávník bez starostí. Naším cílem je poskytovat profesionální služby s lidským
                přístupem za férové ceny.
              </p>
              <p>
                Všechno to začalo jednoduše – pomáhali jsme sousedům s údržbou zahrad a zjistili jsme,
                že nás to baví. Práce venku, fyzická aktivita a hlavně radost zákazníků, když vidí
                svůj upravený trávník.
              </p>
              <p>
                Postupně se nám ozývalo stále více lidí a my jsme se rozhodli z toho udělat pořádnou věc.
                Pořídili jsme profesionální techniku, sjednotili postupy a vytvořili SeknuTo.cz.
              </p>
              <p>
                Dnes obsluhujeme desítky spokojených zákazníků ve Dvoře Králové a okolí. A pořád nás to baví
                stejně jako na začátku. Možná i víc.
              </p>
            </div>
            <div className="b-ctas" style={{ marginTop: 28 }}>
              <BookLink className="b-btn b-btn-primary magnet" data-testid="about-cta">
                Bezplatná prohlídka – vybrat termín <Arrow />
              </BookLink>
              <Link className="b-btn b-btn-ghost magnet" to="/nase-prace">Naše práce <Arrow /></Link>
            </div>
          </Reveal>
          <Reveal variant="reveal-scale" delay={150}>
            <div className="b-media">
              {/* Ilustrační foto z fotobanky – nevydávat za náš tým (TODO majitel: vlastní fotka) */}
              <img
                src="https://images.pexels.com/photos/6728919/pexels-photo-6728919.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Ilustrační fotografie – péče o trávník"
                width={800}
                height={533}
                loading="lazy"
                className="about-photo"
              />
            </div>
          </Reveal>
        </div>
      </div>
    </section>

    <CutDivider />

    {/* Hodnoty */}
    <section className="b-sec b-alt" aria-labelledby="hodnoty-h">
      <div className="b-wrap">
        <SectionHead
          id="hodnoty-h"
          eyebrow="Na čem stavíme"
          title={<>Naše <em>hodnoty.</em></>}
          text="Čtyři věci, které platí na každé zahradě – malé i velké."
        />
        <div className="b-grid-4">
          {values.map((value, idx) => (
            <Reveal key={value.title} delay={(idx % 4) * 100} variant="reveal-scale" className="flex">
              <div className="b-card b-cut-card about-value" style={{ width: '100%' }} data-testid={`value-${idx}`}>
                <span className="b-bignum">{String(idx + 1).padStart(2, '0')}</span>
                <div className="about-value-icon" style={{ ...iconBox, marginTop: 18 }}><value.icon width={24} height={24} aria-hidden="true" /></div>
                <h3 className="b-h3" style={{ marginTop: 16 }}>{value.title}</h3>
                <p className="b-muted" style={{ marginTop: 8 }}>{value.description}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* Tým */}
    <section className="b-sec b-slant" aria-labelledby="tym-h">
      <div className="b-wrap">
        <SectionHead
          id="tym-h"
          eyebrow="Kdo jsme"
          title={<>Mladý tým <em>s energií.</em></>}
          text="Jsme mladý, dynamický tým, který má chuť do práce. Nebojíme se žádné výzvy a každou zahradu bereme jako nový projekt, do kterého dáváme maximum."
        />
        <Reveal variant="reveal-scale" delay={120}>
          <div className="b-facts">
            <div className="b-fact"><b>{customers.value}</b><span>{customers.label.toLowerCase()}</span></div>
            <div className="b-fact"><b>50 km</b><span>dosah služeb od Dvora Králové</span></div>
            <div className="b-fact"><b>Předem</b><span>cena bez skrytých poplatků</span></div>
          </div>
        </Reveal>

        <div className="b-grid-2 about-chips-grid" style={{ marginTop: 48 }}>
          <Reveal>
            <h3 className="b-h3">Co pro zahradu <em>děláme</em></h3>
            <div className="b-chips" style={{ marginTop: 16 }}>
              {SERVICES.map((s) => <Link key={s.to} className="b-chip" to={s.to}>{s.name}</Link>)}
            </div>
            <p style={{ marginTop: 18 }}><Link to="/sluzby" className="b-link about-tap">Všechny zahradnické služby</Link></p>
          </Reveal>
          <Reveal delay={100}>
            <h3 className="b-h3">Kam <em>jezdíme</em></h3>
            <div className="b-chips" style={{ marginTop: 16 }}>
              {CITIES.map((c) => <Link key={c.to} className="b-chip" to={c.to}>{c.name}</Link>)}
            </div>
          </Reveal>
        </div>
      </div>
    </section>

    <CutDivider />

    {/* Kontaktní osoby */}
    <section className="b-sec b-alt" aria-labelledby="osoby-h" data-testid="about-contact-persons">
      <div className="b-wrap">
        <SectionHead
          id="osoby-h"
          eyebrow="Kontakt"
          title={<>Na koho <em>se obrátit.</em></>}
          text="Jsme malý tým – ozvěte se přímo tomu, koho potřebujete."
        />
        <Reveal delay={100}>
          <ContactPersons testIdPrefix="about-person" />
        </Reveal>
        <div className="b-ctas" style={{ marginTop: 32 }}>
          <BookLink className="b-btn b-btn-primary magnet" data-testid="about-cta-bottom">
            Bezplatná prohlídka – vybrat termín <Arrow />
          </BookLink>
          <Link to="/kontakt" className="b-btn b-btn-ghost magnet">Kontaktovat nás</Link>
        </div>
      </div>
    </section>

    {/* Zákonné údaje o provozovateli */}
    <section className="b-sec" aria-labelledby="provozovatel-h" data-testid="about-legal">
      <div className="b-wrap">
        <SectionHead
          id="provozovatel-h"
          eyebrow="Zákonné údaje"
          title={<>Provozovatel <em>webu.</em></>}
          text="Zákonné informace o provozovateli webu a poskytovateli služeb SeknuTo.cz."
        />
        <Reveal delay={100}>
          <div className="b-card about-legal">
            <dl className="b-grid-2" style={{ gap: '24px 32px', margin: 0 }}>
              {legal.map((row) => (
                <div key={row.dt} style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
                  <div style={{ ...iconBox, width: 40, height: 40, borderRadius: 10 }}><row.icon width={20} height={20} aria-hidden="true" /></div>
                  <div>
                    <dt className="b-small">{row.dt}</dt>
                    <dd style={{ margin: '2px 0 0', fontWeight: 600, color: 'var(--fg)' }}>{row.dd}</dd>
                    {row.note && <dd className="b-small" style={{ margin: '4px 0 0' }}>{row.note}</dd>}
                  </div>
                </div>
              ))}
            </dl>
            <div className="b-small" style={{ marginTop: 28, paddingTop: 20, borderTop: '1px solid var(--line)', display: 'flex', flexWrap: 'wrap', gap: '8px 24px' }}>
              <Link to="/gdpr" className="b-link about-tap">Zásady ochrany osobních údajů</Link>
              <Link to="/obchodni-podminky" className="b-link about-tap">Obchodní podmínky</Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>

    <FinalCTA
      q="Máte zahradu, která potřebuje péči?"
      title={<>Pojďme<br /><em>spolupracovat.</em></>}
      sub="Ozvěte se nám a my se o ni postaráme · Bezplatná prohlídka · Cena předem"
    />
  </div>
);

export default AboutPage;
