import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { RATING_SHORT } from '../config/contact';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import { PageHero, SectionHead, FAQ, FinalCTA, CutDivider, SlashList } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow } from '../components/brand/Arrow';
import { CITIES } from '../components/brand/siteData';

// Časté otázky – hotové odpovědi, které rádi citují i AI vyhledávače
const SERVICES_FAQ = [
  { question: 'Jaké zahradnické služby nabízíte?', answer: 'Sekání trávy (pravidelné i jednorázové, s hnojením i bez), hrubé sekání přerostlé trávy, stříhání keřů, tújí a živých plotů, ořez a kácení stromů, pokládku travního koberce i výsev trávníku, realizace zahrad, vertikutaci, likvidaci zarostlých pozemků a odvoz bioodpadu.' },
  { question: 'Kde služby poskytujete?', answer: 'Ve Dvoře Králové nad Labem a okolí do 50 km – mimo jiné v Hradci Králové, Trutnově, Jaroměři, Náchodě, Vrchlabí, Hostinném, Hořicích a Jičíně. Za dojezd v této oblasti nic neúčtujeme.' },
  { question: 'Kolik služby stojí?', answer: 'Cena záleží na rozsahu a stavu zahrady. Přesnou cenu řekneme předem po bezplatné nezávazné prohlídce, případně podle fotek poslaných přes WhatsApp. Žádné skryté poplatky.' },
  { question: 'Jak rychle se ozvete?', answer: 'Na poptávku odpovídáme do 24 hodin. Termín prohlídky nebo práce pak domluvíme podle vašich možností.' },
  { question: 'Odvezete posekanou trávu a větve?', answer: 'Ano. Úklid posekané trávy je v ceně sekání, větve a další bioodpad odvezeme a ekologicky zlikvidujeme.' },
];

const SERVICE_DIRECTORY = [
  { to: '/pravidelne-sekani-travy', label: 'Pravidelné sekání trávy' },
  { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
  { to: '/sekani-travy-cena', label: 'Sekání trávy – cena' },
  { to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a živých plotů' },
  { to: '/strihani-tuji-cena', label: 'Stříhání tújí – cena' },
  { to: '/kaceni-stromu', label: 'Kácení stromů (i rizikové)' },
  { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
  { to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' },
  { to: '/vertikutace-travniku', label: 'Vertikutace trávníku' },
  { to: '/pokladani-travniku', label: 'Pokládání trávníku' },
  { to: '/travni-koberec-hradec-kralove', label: 'Travní koberec Hradec Králové' },
  { to: '/realizace-zahrad', label: 'Realizace zahrad' },
  { to: '/udrzba-zahrady', label: 'Údržba zahrady a celoroční péče' },
  { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
  { to: '/hrabani-listi', label: 'Hrabání listí a podzimní úklid' },
  { to: '/rez-ovocnych-stromu', label: 'Řez ovocných stromů' },
  { to: '/uklid-snehu', label: 'Úklid sněhu a zimní údržba' },
  { to: '/udrzba-zelene-pro-firmy', label: 'Údržba zeleně pro firmy a SVJ' },
  { to: '/zahradnik-dvur-kralove', label: 'Zahradník Dvůr Králové' },
];

/* Základní služby – každá karta vede na svou podrobnou stránku */
const basicServices = [
  {
    id: 'lawn_mowing',
    page: '/pravidelne-sekani-travy',
    title: 'Sekání trávy',
    subtitle: 'Základní služba',
    description: 'Profesionální sekání trávníků všech velikostí – pravidelná údržba i jednorázové služby.',
    features: ['Sekání bez hnojení', 'Sekání s hnojením NPK', 'Přerostlá tráva / hrubé sekání', 'Mulčování'],
    time: 'Dle rozsahu',
  },
  {
    id: 'land_clearing',
    page: '/likvidace-pozemku',
    title: 'Likvidace a čištění pozemků',
    subtitle: 'Zarostlé parcely',
    description: 'Kompletní vyčištění zarostlých pozemků, parcel a zahrad – křoviny, nálety, přerostlá vegetace.',
    features: ['Kácení křovin a náletů', 'Mulčování vysoké trávy', 'Odvoz a likvidace odpadu', 'Finální úklid pozemku'],
    time: 'Dle rozsahu',
  },
  {
    id: 'tree_shrub_care',
    page: '/strihani-keru-kaceni-stromu',
    title: 'Stříhání keřů a kácení stromů',
    subtitle: 'Keře, túje, živé ploty, stromy',
    description: 'Stříhání a tvarování keřů, tújí a živých plotů, ořez a profesionální kácení stromů včetně rizikového kácení a úklidu.',
    features: ['Stříhání živých plotů a tújí', 'Tvarování okrasných keřů', 'Ořez a prořez stromů', 'Kácení stromů (i rizikové)', 'Štěpkování a odvoz větví'],
    time: 'Dle rozsahu',
  },
  {
    id: 'garden_realization',
    page: '/realizace-zahrad',
    title: 'Realizace zahrad',
    subtitle: 'Návrh a založení nové zahrady',
    description: 'Kompletní realizace zahrad na klíč – od návrhu přes terénní úpravy a založení trávníku až po výsadbu zeleně.',
    features: ['Návrh zahrady na míru', 'Zakládání trávníků (semeno i koberec)', 'Výsadba stromů, keřů a záhonů', 'Terénní a sadové úpravy', 'Příprava závlahy a obrub'],
    time: 'Dle projektu',
  },
  {
    id: 'turf_laying',
    page: '/pokladani-travniku',
    title: 'Pokládání trávníku',
    subtitle: 'Travní koberec i setý trávník',
    description: 'Pokládka travního koberce i zakládání trávníku ze semene – od přípravy podloží po okamžitě zelenou zahradu.',
    features: ['Příprava a srovnání podloží', 'Pokládka travního koberce', 'Založení trávníku ze semene', 'Zaválcování a první zálivka', 'Poradenství o péči a závlaze'],
    time: 'Dle plochy',
  },
  {
    id: 'garden_work',
    page: '/udrzba-zahrady',
    title: 'Zahradnické práce',
    subtitle: 'Ruční práce',
    description: 'Pletí, výsadba, údržba záhonů, odstranění kořenů, úprava terénu a další práce na zahradě.',
    features: ['Pletí záhonů', 'Výsadba rostlin', 'Úprava terénu', 'Odvoz odpadu'],
    time: 'Dle rozsahu',
  },
];

const seasonalPackages = [
  {
    id: 'spring_package',
    title: 'Jarní balíček',
    subtitle: 'Restart po zimě',
    popular: true,
    description: 'Kompletní jarní obnova trávníku po zimě.',
    features: ['Vertikutace (provzdušnění)', 'První hnojení s dusíkem', 'První sekání a vyhrabání', 'Ošetření proti mechu'],
    time: '3–5 hod',
    season: 'březen–květen',
  },
  {
    id: 'summer_package',
    title: 'Letní balíček',
    subtitle: 'Pravidelná údržba',
    description: 'Pravidelné sekání 2× měsíčně s hnojením NPK.',
    features: ['Sekání 2× měsíčně', 'Hnojení NPK', 'Mulčování na přání', 'Kontrola zdraví trávníku'],
    time: 'Pravidelně',
    season: 'červen–srpen',
  },
  {
    id: 'autumn_package',
    title: 'Podzimní balíček',
    subtitle: 'Příprava na zimu',
    description: 'Vertikutace, podzimní hnojení a kompletní úklid listí.',
    features: ['Vertikutace a hnojení', 'Shrabání veškerého listí', 'Odvoz odpadu', 'Příprava na zimu'],
    time: '3–5 hod',
    season: 'září–listopad',
  },
  {
    id: 'winter_snow',
    title: 'Zimní balíček',
    subtitle: 'Úklid sněhu',
    description: 'Odklízení sněhu z chodníků, cest a ploch včetně solení.',
    features: ['Ruční odklízení chodníků', 'Plošné odklízení sněhu', 'Solení / posyp dle potřeby', 'Paušál dle domluvy'],
    time: 'Dle potřeby',
    season: 'prosinec–únor',
  },
];

const vipPackage = {
  id: 'vip_annual',
  title: 'VIP Celoroční servis',
  subtitle: 'Kompletní péče bez starostí',
  description: 'Všechny sezónní služby v jednom balíčku. Žádné starosti po celý rok.',
  features: ['2× vertikutace (jaro a podzim)', '4× sezónní hnojení', '10× sekání a mulčování', 'Jarní a podzimní balíček', '2× odvoz odpadu', 'Zimní úklid sněhu zdarma'],
  savings: 'Výhodný balíček',
};

// Rychlé srovnání: [služba, co obsahuje, odkaz na detail]
const compareRows = [
  ['Sekání trávy', 'Sekání, hnojení, mulčování', '/pravidelne-sekani-travy'],
  ['Likvidace pozemků', 'Křoviny, nálety, vysoká tráva', '/likvidace-pozemku'],
  ['Stříhání keřů a kácení', 'Keře, túje, živé ploty, stromy', '/strihani-keru-kaceni-stromu'],
  ['Realizace zahrad', 'Návrh, trávníky, výsadba', '/realizace-zahrad'],
  ['Pokládání trávníku', 'Travní koberec i setí', '/pokladani-travniku'],
  ['Sezónní balíčky', 'Jaro, léto, podzim, zima', '#balicky'],
  ['VIP Celoroční servis', 'Kompletní celoroční péče', '#vip'],
];

const thStyle = { textAlign: 'left', padding: '16px 20px', font: '600 12px/1.2 Poppins', letterSpacing: '.14em', textTransform: 'uppercase', color: 'var(--fg-3)' };
const tdStyle = { padding: '16px 20px', borderTop: '1px solid var(--line)', verticalAlign: 'middle' };
const cardCol = { display: 'flex', flexDirection: 'column', width: '100%' };
const inlineArrow = { width: 16, height: 16, flex: 'none' };

const ServicesPage = () => (
  <div data-testid="services-page">
    <SEOHead
      title="Zahradnické služby Dvůr Králové – sekání, kácení | SeknuTo.cz"
      description="Zahradnické služby ve Dvoře Králové a okolí: sekání trávy, stříhání tújí, kácení stromů, úklid zahrad a likvidace pozemků. Prohlídka zdarma, cena předem."
      canonical="https://seknuto.cz/sluzby"
      keywords="zahradnické služby Dvůr Králové, sekání trávy, pokládání trávníku, pokládka travního koberce, travní koberec cena, založení trávníku, stříhání keřů, stříhání živých plotů, tvarování tújí, kácení stromů Dvůr Králové, ořez stromů, rizikové kácení, realizace zahrad, návrh zahrady, likvidace pozemků, vertikutace, údržba zahrad Trutnov"
      schema={[
        SCHEMAS.breadcrumb([
          { name: 'Domů', url: '/' },
          { name: 'Služby', url: '/sluzby' },
        ]),
        SCHEMAS.faqPage(SERVICES_FAQ),
        SCHEMAS.service({
          name: 'Sekání trávy',
          description: 'Profesionální sekání trávníků všech velikostí s možností hnojení a mulčování.',
          url: '/pravidelne-sekani-travy',
        }),
        SCHEMAS.service({
          name: 'Stříhání keřů a kácení stromů',
          description: 'Stříhání a tvarování keřů, tújí a živých plotů, ořez a kácení stromů včetně rizikového kácení a odvozu větví.',
          url: '/strihani-keru-kaceni-stromu',
        }),
        SCHEMAS.service({
          name: 'Realizace zahrad',
          description: 'Realizace zahrad na klíč – návrh, terénní úpravy, zakládání trávníků ze semene i travního koberce a výsadba zeleně.',
          url: '/realizace-zahrad',
        }),
        SCHEMAS.service({
          name: 'Pokládání trávníku',
          description: 'Pokládka travního koberce i zakládání trávníku ze semene včetně přípravy podloží a poradenství o péči.',
          url: '/pokladani-travniku',
        }),
      ]}
    />

    <PageHero
      crumbs={[{ name: 'Služby', to: '/sluzby' }]}
      keyword="Zahradnické služby Dvůr Králové a okolí"
      title={<>Co pro zahradu <em>uděláme.</em></>}
      lead="Od jednorázového sekání po celoroční péči. Každou zakázku nejdřív osobně prohlédneme a cenu řekneme předem – po bezplatné prohlídce, bez skrytých poplatků."
      facts={[['Zdarma', 'prohlídka i kalkulace'], ['50 km', 'dojezd od Dvora Králové'], ['Předem', 'cena bez skrytých poplatků']]}
    >
      <div className="b-chips" style={{ marginTop: 28 }} data-testid="services-trust">
        <span className="b-chip">{RATING_SHORT}</span>
        <span className="b-chip">Garance kvality</span>
        <span className="b-chip">Termín do 48 h</span>
      </div>
    </PageHero>

    {/* Základní služby */}
    <section className="b-sec" aria-labelledby="sluzby-h">
      <div className="b-wrap">
        <SectionHead
          id="sluzby-h"
          eyebrow="Základní služby"
          title={<>Šest služeb.<br /><em>Jeden tým.</em></>}
          text="Jednorázově i pravidelně. Klikněte na službu a dozvíte se, jak postupujeme, co je v ceně a na co si dát pozor."
        />
        <div className="b-grid-3">
          {basicServices.map((s, i) => (
            <Reveal key={s.id} delay={(i % 3) * 80} variant="reveal-scale" className="flex">
              <Link
                to={s.page}
                className="b-card b-cut-card"
                data-testid={`service-${s.id}`}
                data-cur="Detail"
                style={cardCol}
              >
                <span className="b-bignum">{String(i + 1).padStart(2, '0')}</span>
                <span className="b-small" style={{ marginTop: 22, letterSpacing: '.12em', textTransform: 'uppercase', color: 'inherit', opacity: 0.7 }}>{s.subtitle}</span>
                <h3 className="b-h3" style={{ marginTop: 8 }}>{s.title}</h3>
                <p className="b-muted" style={{ marginTop: 12, fontSize: 15 }}>{s.description}</p>
                <SlashList ruled items={s.features} />
                <span style={{ marginTop: 'auto', paddingTop: 22, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, font: '600 14px/1.2 Poppins' }}>
                  <span>Cena po bezplatné prohlídce · {s.time.toLowerCase()}</span>
                  <ArrowRight style={inlineArrow} aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>

    {/* Rozcestník – každá služba má vlastní podrobnou stránku (interní prolinkování pro SEO i AI) */}
    <nav className="b-sec tight" aria-labelledby="detail-h" data-testid="services-directory">
      <div className="b-wrap">
        <SectionHead
          id="detail-h"
          eyebrow="Rozcestník"
          title={<>Podrobně o <em>každé službě.</em></>}
          text="Postup, co je v ceně, na co si dát pozor a odpovědi na časté otázky – vše na samostatných stránkách."
        />
        <ul className="b-chips" style={{ listStyle: 'none', margin: 0, padding: 0 }}>
          {SERVICE_DIRECTORY.map((l) => (
            <li key={l.to}>
              <Link to={l.to} className="b-chip">{l.label}</Link>
            </li>
          ))}
        </ul>
      </div>
    </nav>

    <CutDivider />

    {/* Sezónní balíčky */}
    <section className="b-sec b-alt b-slant" id="balicky" aria-labelledby="balicky-h">
      <div className="b-wrap">
        <SectionHead
          id="balicky-h"
          eyebrow="Sezónní balíčky"
          title={<>Celý rok.<br /><em>Bez starostí.</em></>}
          text="Výhodné kombinace služeb podle ročního období. Rozsah doladíme na prohlídce – cenu znáte předem."
        />
        <div className="b-grid-4">
          {seasonalPackages.map((pkg, i) => (
            <Reveal key={pkg.id} delay={(i % 4) * 80} variant="reveal-scale" className="flex">
              <article className="b-card hover" data-testid={`package-${pkg.id}`} style={cardCol}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                  <span className="b-tag">{pkg.season}</span>
                  {pkg.popular && <span className="b-chip on" style={{ padding: '6px 12px', fontSize: 12 }}>Nejoblíbenější</span>}
                </div>
                <h3 className="b-h3" style={{ marginTop: 22 }}>{pkg.title}</h3>
                <p className="b-small" style={{ marginTop: 6 }}>{pkg.subtitle} · {pkg.time.toLowerCase()}</p>
                <p className="b-muted" style={{ marginTop: 14, fontSize: 15 }}>{pkg.description}</p>
                <SlashList ruled items={pkg.features} />
                <div style={{ marginTop: 'auto', paddingTop: 22 }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', paddingTop: 18, borderTop: '1px solid var(--line)' }}>
                    <span className="b-small">Cena po prohlídce</span>
                    <BookLink className="b-btn b-btn-ghost sm">Poptat <Arrow /></BookLink>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        {/* VIP */}
        <Reveal variant="reveal-scale" className="mt-5">
          <article className="b-card" id="vip" data-testid={`package-${vipPackage.id}`} style={{ boxShadow: 'inset 0 0 0 1.5px var(--g)' }}>
            <div className="b-split" style={{ alignItems: 'start' }}>
              <div>
                <span className="b-tag">{vipPackage.savings}</span>
                <h3 className="b-h2" style={{ marginTop: 18 }}>VIP. <em>Celý rok.</em></h3>
                <p className="b-small" style={{ marginTop: 10 }}>{vipPackage.title} – {vipPackage.subtitle.toLowerCase()}</p>
                <p className="b-muted" style={{ marginTop: 16 }}>{vipPackage.description}</p>
                <div className="b-ctas" style={{ marginTop: 26, alignItems: 'center' }}>
                  <BookLink className="b-btn b-btn-primary magnet">Mám zájem o VIP <Arrow /></BookLink>
                  <span className="b-small">Cena: individuální kalkulace po prohlídce</span>
                </div>
              </div>
              <div>
                <h4 className="b-eyebrow" style={{ margin: 0 }}>{vipPackage.title} obsahuje</h4>
                <div style={{ marginTop: 18 }}><SlashList ruled items={vipPackage.features} /></div>
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>

    {/* Rychlé srovnání */}
    <section className="b-sec" aria-labelledby="srovnani-h">
      <div className="b-wrap">
        <SectionHead
          id="srovnani-h"
          eyebrow="Přehled"
          title={<>Rychlé <em>srovnání.</em></>}
          text="Všechny služby na jednom místě. Cena vždy po bezplatné prohlídce – podle velikosti a stavu zahrady."
        />
        <Reveal variant="reveal-cut">
          <div className="b-card" style={{ padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 15, minWidth: 560 }}>
              <thead>
                <tr>
                  <th scope="col" style={thStyle}>Služba</th>
                  <th scope="col" style={thStyle}>Co obsahuje</th>
                  <th scope="col" style={{ ...thStyle, textAlign: 'right' }}>Cena</th>
                </tr>
              </thead>
              <tbody>
                {compareRows.map(([name, what, to]) => (
                  <tr key={name}>
                    <td style={{ ...tdStyle, font: '800 16px/1.25 Montserrat' }}>
                      {to.startsWith('#')
                        ? <a href={to} className="b-link">{name}</a>
                        : <Link to={to} className="b-link">{name}</Link>}
                    </td>
                    <td style={{ ...tdStyle, color: 'var(--fg-2)' }}>{what}</td>
                    <td style={{ ...tdStyle, textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <span style={{ color: 'var(--fg-3)', marginRight: 14 }}>po prohlídce</span>
                      <BookLink className="b-link">Poptat</BookLink>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Reveal>
      </div>
    </section>

    <CutDivider />

    {/* Jak se tvoří cena + lokality */}
    <section className="b-sec b-alt b-slant" aria-labelledby="cena-h">
      <div className="b-wrap">
        <div className="b-split">
          <Reveal variant="reveal-left">
            <span className="b-eyebrow">Nevíte, co vybrat?</span>
            <h2 className="b-h2" id="cena-h" style={{ marginTop: 16 }}>Cena po prohlídce.<br /><em>Vždy předem.</em></h2>
            <p className="b-lead" style={{ marginTop: 22 }}>
              Pošlete nezávaznou poptávku nebo zavolejte. Přijedeme, poradíme, co dává smysl, a připravíme kalkulaci na míru. Zdarma a nezávazně.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 30 }}>
              <BookLink className="b-btn b-btn-primary magnet">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
              <Link to="/cenik" className="b-btn b-btn-ghost magnet">Jak se tvoří cena <Arrow /></Link>
            </div>
          </Reveal>
          <Reveal delay={120}>
            <div className="b-card">
              <h3 className="b-h3">Kde působíme</h3>
              <p className="b-muted" style={{ marginTop: 10, fontSize: 15 }}>
                Základnu máme ve Dvoře Králové nad Labem a jezdíme do 50 km – od Krkonoš po Hradec Králové. Za dojezd v této oblasti nic neúčtujeme.
              </p>
              <div className="b-chips" style={{ marginTop: 20 }}>
                {CITIES.map((c) => (
                  <Link key={c.to} to={c.to} className="b-chip">Sekání trávy {c.name}</Link>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>

    {/* Časté otázky */}
    <div data-testid="services-faq">
      <FAQ
        items={SERVICES_FAQ.map((f) => ({ q: f.question, a: f.answer }))}
        eyebrow="Časté otázky"
        title={<>Na co se <em>ptáte.</em></>}
        text="Nenašli jste odpověď? Zavolejte na 730 588 372 nebo napište na WhatsApp."
        headingId="faq-sluzby"
      />
    </div>

    <FinalCTA
      q="Nevíte, co vybrat?"
      title={<>Zavolejte.<br /><em>Poradíme.</em></>}
      sub="Bezplatná prohlídka · Cena předem · Dvůr Králové nad Labem a okolí do 50 km"
    />
  </div>
);

export default ServicesPage;
