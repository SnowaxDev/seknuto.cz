import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../styles/pages/legal.css';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import { PageHero } from '../components/brand/Bits';
import { EMAIL, PHONE_DISPLAY, TEL_HREF, MAILTO_HREF } from '../config/contact';
import { openConsentSettings } from '../lib/consent';

/**
 * Ochrana osobních údajů (/gdpr) a obchodní podmínky (/obchodni-podminky).
 *
 * Patička na obě stránky odkazovala, ale v routeru neexistovaly – návštěvník
 * dostal jen hlavičku a patičku a vyhledávače titulek homepage. Formulář přitom
 * sbírá osobní údaje se souhlasem, který se neměl kam odkázat.
 *
 * Texty vycházejí jen z ověřených faktů o provozu webu (kód, hosting, služby).
 * Doby uchování a poskytovatele databáze musí před nasazením potvrdit majitel.
 */

const OPERATOR = {
  name: 'Dušan Macháček',
  brand: 'SeknuTo.cz',
  address: 'Fibichova 1294, 544 01 Dvůr Králové nad Labem',
  ico: '24889229',
};

const UPDATED = '1. 10. 2026';

// scroll-margin: kotvy (#cookies) nesmí zajet pod pevnou hlavičku (76 px)
const Section = ({ id, title, children }) => (
  <section id={id} style={{ scrollMarginTop: 110 }}>
    <h2>{title}</h2>
    {children}
  </section>
);

const Operator = () => (
  <p>
    <strong>{OPERATOR.name}</strong> ({OPERATOR.brand}), {OPERATOR.address}, IČO {OPERATOR.ico}.
    Kontakt: <a href={MAILTO_HREF}>{EMAIL}</a>,
    tel. <a href={TEL_HREF}>{PHONE_DISPLAY}</a>.
  </p>
);

// Po načtení stránky s kotvou (/gdpr#cookies z cookie lišty) dojet na sekci.
// ScrollToTop v App.js při změně cesty skočí nahoru, proto až po vykreslení.
const useHashScroll = () => {
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    // html má scroll-behavior: smooth – plynulý dojezd přes ~3000 px textu se
    // na mobilu přetahoval se ScrollToTop (ten jede plynule nahoru) a s
    // nástupovou animací stránky, takže sekce končila mimo. Skočit okamžitě
    // a po doběhnutí layoutu polohu jednou zkontrolovat.
    const find = () => {
      try { return document.querySelector(decodeURIComponent(hash)); } catch { return null; }
    };
    const jump = () => {
      const el = find();
      if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' });
    };
    const t1 = window.setTimeout(jump, 80);
    const t2 = window.setTimeout(() => {
      const el = find();
      if (!el) return;
      const top = el.getBoundingClientRect().top;
      const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      if (Math.abs(top - margin) > 8) jump();
    }, 600);
    return () => { window.clearTimeout(t1); window.clearTimeout(t2); };
  }, [hash]);
};

const Layout = ({ testId, keyword, title, lead, children }) => {
  useHashScroll();
  return (
    <div data-testid={testId}>
      <PageHero crumbs={[{ name: keyword }]} keyword={keyword} title={title} lead={lead} ctas={false} grass={false} />
      <section className="b-sec" style={{ paddingTop: 24 }}>
        <div className="b-wrap">
          <article className="b-prose">
            <p className="b-small b-muted"><em>Platné od {UPDATED}</em></p>
            {children}
          </article>
        </div>
      </section>
    </div>
  );
};

// ─── Ochrana osobních údajů ─────────────────────────────────────────────────

export function GdprPage() {
  return (
    <>
      <SEOHead
        title="Ochrana osobních údajů a cookies | SeknuTo.cz"
        description="Jak SeknuTo.cz zpracovává osobní údaje z poptávek, kontaktního formuláře a newsletteru, jaké používá cookies a jaká máte práva podle GDPR a jak je uplatnit."
        canonical="https://seknuto.cz/gdpr"
        schema={[SCHEMAS.breadcrumb([{ name: 'Domů', url: '/' }, { name: 'Ochrana osobních údajů', url: '/gdpr' }])]}
      />
      <Layout
        testId="legal-gdpr"
        keyword="Ochrana osobních údajů"
        title={<>Údaje a cookies – <em>přehledně.</em></>}
        lead="Srozumitelně: jaké údaje od vás máme, proč, jak dlouho a co s nimi můžete udělat."
      >
        <Section id="spravce" title="Kdo údaje zpracovává">
          <p>Správcem osobních údajů je:</p>
          <Operator />
        </Section>

        <Section id="udaje" title="Jaké údaje a proč">
          <p><strong>Poptávka a kontaktní formulář.</strong> Jméno, telefon, e-mail, obec nebo adresu
            pozemku, popis požadované práce, poznámku, preferovaný způsob kontaktu a termín. Potřebujeme
            je, abychom vám mohli odpovědět, domluvit prohlídku a připravit nabídku. Právním důvodem je
            jednání o smlouvě a její plnění (čl. 6 odst. 1 písm. b) GDPR).</p>
          <p><strong>Realizace zakázky.</strong> Údaje o provedené práci a ceně vedeme kvůli plnění
            smlouvy a zákonným povinnostem, např. účetním (čl. 6 odst. 1 písm. b) a c) GDPR).</p>
          <p><strong>Odběr novinek a slevových kódů.</strong> E-mail, pokud se přihlásíte k odběru.
            Zpracováváme ho na základě vašeho souhlasu (čl. 6 odst. 1 písm. a) GDPR). Zákazníkům, kteří
            u nás službu využili, můžeme posílat nabídky podobných služeb (§ 7 odst. 3 zákona
            č. 480/2004 Sb.). Každý e-mail obsahuje odkaz na odhlášení a odhlásit se můžete kdykoli.</p>
          <p><strong>Původ poptávky.</strong> Pokud jste na web přišli z reklamy, uložíme k poptávce,
            ze které kampaně jste přišli (parametry odkazu jako gclid nebo utm_*). Pomáhá nám to
            poznat, která reklama funguje. S vaším souhlasem s cookies můžeme Googlu později anonymně
            oznámit, že se z poptávky stala zakázka – bez jména, telefonu či e-mailu.</p>
        </Section>

        <Section id="prijemci" title="Komu údaje předáváme">
          <p>Údaje neprodáváme. Pracují s nimi jen poskytovatelé služeb, které pro provoz webu a vyřizování zakázek používáme:</p>
          <ul>
            <li><strong>Vercel Inc.</strong> – provoz webu, anonymní měření návštěvnosti a rychlosti bez cookies</li>
            <li><strong>Render Services, Inc.</strong> – provoz serveru, který přijímá poptávky</li>
            <li><strong>Databáze MongoDB</strong> – uložení poptávek a zpráv</li>
            <li><strong>Resend</strong> – odesílání potvrzovacích a informačních e-mailů</li>
            <li><strong>Anthropic PBC</strong> – AI asistent v naší interní administraci (pomáhá s evidencí
              zakázek); údaje nepoužívá k trénování modelů</li>
            <li><strong>OpenStreetMap Foundation</strong> (případně Seznam.cz – Mapy.cz) – dohledání polohy
              adresy zakázky pro interní mapu; posílá se jen text adresy, bez jména a kontaktu</li>
            <li><strong>Google</strong> – Google Analytics a Google Ads, jen s vaším souhlasem (viz cookies)</li>
          </ul>
          <p>Někteří z nich sídlí v USA. Předání probíhá na základě rozhodnutí Evropské komise
            o odpovídající ochraně (EU–US Data Privacy Framework) nebo standardních smluvních doložek.</p>
        </Section>

        <Section id="doba" title="Jak dlouho údaje uchováváme">
          <ul>
            <li>Poptávky, ze kterých nevznikla zakázka: 12 měsíců od posledního kontaktu.</li>
            <li>Údaje o realizovaných zakázkách: po dobu, kterou vyžadují účetní a daňové předpisy.</li>
            <li>E-mail k odběru novinek: do odhlášení.</li>
          </ul>
        </Section>

        <Section id="cookies" title="Cookies">
          <p>Bez vašeho souhlasu ukládáme jen to, co web nezbytně potřebuje – například vaši volbu
            ohledně cookies nebo rozepsanou poptávku, abyste o ni nepřišli. Anonymní měření návštěvnosti
            od Vercelu cookies nepoužívá.</p>
          <p>Se souhlasem používáme:</p>
          <ul>
            <li><strong>Analytické cookies</strong> (Google Analytics) – kolik lidí web navštíví, odkud
              přišli a co je zajímá.</li>
            <li><strong>Marketingové cookies</strong> (Google Ads) – vyhodnocení, která reklama přivedla
              poptávku.</li>
          </ul>
          <p>Používáme režim souhlasu Google (Consent Mode v2): dokud souhlas nedáte, Google cookies
            neukládá a dostává jen anonymní signály bez identifikátorů.</p>
          <p>Písma máme uložená přímo na našem webu, Google Fonts nepoužíváme. Videa z YouTube
            načítáme v režimu bez cookies (youtube-nocookie.com); YouTube přitom vidí vaši IP adresu.</p>
          <p>
            <button
              type="button"
              onClick={openConsentSettings}
              className="b-btn b-btn-ghost sm"
            >
              Změnit nastavení cookies
            </button>
          </p>
        </Section>

        <Section id="prava" title="Vaše práva">
          <p>Máte právo na přístup ke svým údajům, jejich opravu, výmaz, omezení zpracování,
            přenositelnost a vznést námitku. Souhlas můžete kdykoli odvolat – nemá to vliv na
            zpracování před odvoláním. Stačí napsat na{' '}
            <a href={MAILTO_HREF}>{EMAIL}</a>.</p>
          <p>Pokud máte za to, že s údaji zacházíme špatně, můžete podat stížnost u Úřadu pro ochranu
            osobních údajů (Pplk. Sochora 27, 170 00 Praha 7, www.uoou.cz).</p>
        </Section>
      </Layout>
    </>
  );
}

// ─── Obchodní podmínky ──────────────────────────────────────────────────────

export function TermsPage() {
  return (
    <>
      <SEOHead
        title="Obchodní podmínky | SeknuTo.cz"
        description="Obchodní podmínky SeknuTo.cz: jak probíhá poptávka a bezplatná prohlídka, jak se sjednává cena, platba po dokončení práce, reklamace a řešení sporů."
        canonical="https://seknuto.cz/obchodni-podminky"
        schema={[SCHEMAS.breadcrumb([{ name: 'Domů', url: '/' }, { name: 'Obchodní podmínky', url: '/obchodni-podminky' }])]}
      />
      <Layout
        testId="legal-terms"
        keyword="Obchodní podmínky"
        title={<>SeknuTo.cz – <em>férově.</em></>}
        lead="Jak u nás objednávka probíhá od poptávky po zaplacení."
      >
        <Section id="poskytovatel" title="Poskytovatel služeb">
          <Operator />
        </Section>

        <Section id="objednavka" title="Poptávka a prohlídka">
          <p>Poptávka přes web, WhatsApp, telefon nebo e-mail je nezávazná a zdarma. Na jejím základě
            domluvíme bezplatnou prohlídku, na které upřesníme rozsah práce a sdělíme cenu.</p>
          <p>Smlouva vzniká ve chvíli, kdy cenu a termín oboustranně potvrdíme (ústně, e-mailem nebo
            zprávou).</p>
        </Section>

        <Section id="cena" title="Cena a platba">
          <p>Cenu vždy znáte předem – stanovíme ji po prohlídce podle rozsahu a náročnosti práce. Bez
            vašeho souhlasu ji neměníme.</p>
          <p>Platí se až po dokončení a kontrole práce, v hotovosti nebo bankovním převodem.</p>
        </Section>

        <Section id="termin" title="Termín a jeho změna">
          <p>Termín domlouváme individuálně. Za nepříznivého počasí vás včas kontaktujeme a navrhneme
            náhradní termín. Pokud potřebujete termín změnit nebo zrušit vy, dejte nám prosím vědět co
            nejdříve.</p>
        </Section>

        <Section id="odstoupeni" title="Odstoupení od smlouvy">
          <p>Spotřebitel může od smlouvy uzavřené na dálku odstoupit do 14 dnů od jejího uzavření. Pokud
            si přejete, abychom práci provedli dříve, a služba je v této lhůtě plně poskytnuta, právo
            na odstoupení zaniká. Při odstoupení během již zahájené práce hradíte poměrnou část
            provedeného plnění.</p>
        </Section>

        <Section id="reklamace" title="Reklamace">
          <p>Pokud s prací nejste spokojeni, ozvěte se nám co nejdříve na{' '}
            <a href={MAILTO_HREF}>{EMAIL}</a> nebo
            tel. {PHONE_DISPLAY}. Reklamaci vyřídíme bez zbytečného odkladu, nejpozději do 30 dnů.</p>
        </Section>

        <Section id="spory" title="Řešení sporů">
          <p>Spory se spotřebiteli lze řešit mimosoudně. Příslušným subjektem je Česká obchodní
            inspekce (www.coi.cz).</p>
          <p>Zpracování osobních údajů popisuje stránka{' '}
            <Link to="/gdpr">Ochrana osobních údajů</Link>.</p>
        </Section>
      </Layout>
    </>
  );
}

export default GdprPage;
