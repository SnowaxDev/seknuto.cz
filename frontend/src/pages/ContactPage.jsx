import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCzPhone } from '../lib/validation';
import { HOURS, hoursText, hoursSummary } from '../config/business';
import { trackFormStart, trackLead, trackFormError } from '../lib/analytics';
import { getLeadAttribution } from '../lib/attribution';
import axios from 'axios';
import { Phone, Mail, MapPin, MessageCircle, Clock, Send, Loader2, Building2 } from 'lucide-react';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import ContactPersons from '../components/ContactPersons';
import { toast } from 'sonner';
import { normalizeIco, VAT_NOTE } from '../lib/ico';
import { PageHero, SectionHead, FinalCTA, CutDivider } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow, PhoneIcon } from '../components/brand/Arrow';
import { PHONE, PHONE_HREF } from '../components/brand/siteData';
import '../styles/pages/contact.css';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CITY_LINKS = [
  { to: '/zahradnik-dvur-kralove', label: 'Dvůr Králové' },
  { to: '/sekani-travy-hradec-kralove', label: 'Hradec Králové' },
  { to: '/sekani-travy-trutnov', label: 'Trutnov' },
  { to: '/sekani-travy-jaromer', label: 'Jaroměř' },
  { to: '/sekani-travy-nachod', label: 'Náchod' },
  { to: '/sekani-travy-vrchlabi', label: 'Vrchlabí' },
  { to: '/sekani-travy-hostinne', label: 'Hostinné' },
  { to: '/sekani-travy-horice', label: 'Hořice' },
  { to: '/sekani-travy-jicin', label: 'Jičín' },
  { to: '/sekani-travy-ceska-skalice', label: 'Česká Skalice' },
  { to: '/sekani-travy-nova-paka', label: 'Nová Paka' },
  { to: '/sekani-travy-upice', label: 'Úpice' },
  { to: '/sekani-travy-hronov', label: 'Hronov' },
  { to: '/sekani-travy-smirice', label: 'Smiřice' },
];

const iconBox = {
  width: 48, height: 48, borderRadius: 12, display: 'grid', placeItems: 'center',
  background: 'rgba(63,163,77,.14)', color: 'var(--g)', flex: 'none',
};

const ContactPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
    ico: '',
    company: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.message) {
      trackFormError('validation', 'kontakt');
      toast.error('Vyplňte prosím všechna povinná pole');
      return;
    }

    if (formData.ico.trim() && !normalizeIco(formData.ico)) {
      trackFormError('ico', 'kontakt');
      toast.error('IČO není platné – zkontrolujte číslice');
      return;
    }

    setIsSubmitting(true);
    try {
      await axios.post(`${API}/contact`, {
        ...formData,
        ico: formData.ico.trim() ? normalizeIco(formData.ico) : null,
        company: formData.company.trim() || null,
        attribution: getLeadAttribution(),
      });
      // Konverze až po 2xx – dřív se z /kontakt v kódu neměřilo vůbec nic
      trackLead({ formId: 'kontakt', serviceType: 'dotaz', preferredChannel: formData.phone ? 'phone' : 'email' });
      toast.success('Zpráva byla úspěšně odeslána! Brzy se vám ozveme.');
      setFormData({ name: '', email: '', phone: '', message: '', ico: '', company: '' });
    } catch (error) {
      console.error('Contact form failed:', error);
      trackFormError('submit_failed', 'kontakt');
      toast.error('Při odesílání došlo k chybě. Zkuste to prosím znovu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const set = (key) => (e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }));

  const contactInfo = [
    {
      icon: Phone,
      title: 'Telefon',
      value: '+420 730 588 372',
      link: 'tel:+420730588372',
      description: hoursSummary(),
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      value: '730 588 372',
      link: 'https://wa.me/420730588372',
      description: 'Rychlá odpověď do 2 hodin',
      highlight: true,
    },
    {
      icon: Mail,
      title: 'E-mail',
      value: 'info@seknuto.cz',
      link: 'mailto:info@seknuto.cz',
      description: 'Odpovíme do 24 hodin',
    },
    {
      icon: MapPin,
      title: 'Oblast působení',
      value: 'Dvůr Králové nad Labem',
      description: 'a okolí do 50 km',
    },
  ];

  return (
    <div data-testid="contact-page">
      <SEOHead
        title="Kontakt – zahradnické služby Dvůr Králové | SeknuTo.cz"
        description="Kontakt na SeknuTo.cz: WhatsApp a tel. 730 588 372, e-mail info@seknuto.cz. Sekání trávy a péče o zahradu ve Dvoře Králové a do 50 km. Prohlídka zdarma."
        canonical="https://seknuto.cz/kontakt"
        schema={[
          SCHEMAS.localBusiness,
          {
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: 'Kontakt – SeknuTo.cz',
            url: 'https://seknuto.cz/kontakt',
          },
          SCHEMAS.breadcrumb([{ name: 'Domů', url: '/' }, { name: 'Kontakt', url: '/kontakt' }]),
        ]}
      />

      <PageHero
        crumbs={[{ name: 'Kontakt' }]}
        keyword="Kontakt – zahradnické služby Dvůr Králové"
        title={<>Ozvěte se. <em>Přijedeme.</em></>}
        lead="Máte dotaz nebo chcete nezávaznou cenovou nabídku? Napište nám – přijedeme na bezplatnou prohlídku a cenu řekneme předem, bez skrytých poplatků."
        ctas={false}
        facts={[['Zdarma', 'prohlídka'], ['50 km', 'dojezd'], ['Předem', 'cena']]}
      >
        <div className="b-ctas ct-hero-ctas" style={{ marginTop: 32, alignItems: 'center' }}>
          <BookLink className="b-btn b-btn-primary magnet">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
          <a className="b-btn b-btn-ghost magnet" href={PHONE_HREF}><PhoneIcon width="18" height="18" /> {PHONE}</a>
        </div>
      </PageHero>

      {/* Kontaktní osoby */}
      <section className="b-sec tight" data-testid="contact-persons-section">
        <div className="b-wrap">
          <Reveal>
            <SectionHead eyebrow="Kdo vám odpoví" title={<>Kontaktní <em>osoby.</em></>} />
            <ContactPersons testIdPrefix="contact-page-person" />
          </Reveal>
        </div>
      </section>

      {/* Kontaktní údaje + formulář */}
      <section className="b-sec">
        <div className="b-wrap">
          <div className="b-grid-2 ct-main" style={{ alignItems: 'start', gap: 40 }}>
            {/* Kontaktní údaje */}
            <Reveal variant="reveal-left">
              <span className="b-eyebrow">Spojte se s námi</span>
              <h2 className="b-h2" style={{ marginTop: 16 }}>Kontaktní <em>údaje.</em></h2>

              <div className="b-grid-2 ct-info" style={{ marginTop: 28, gap: 14 }}>
                {contactInfo.map((item, idx) => (
                  <div
                    key={idx}
                    className="b-card"
                    style={{ display: 'flex', gap: 14, alignItems: 'flex-start', ...(item.highlight ? { boxShadow: 'inset 0 0 0 1.5px var(--g)' } : {}) }}
                    data-testid={`contact-info-${idx}`}
                  >
                    <div style={iconBox}><item.icon width={22} height={22} aria-hidden="true" /></div>
                    <div style={{ minWidth: 0 }}>
                      <p className="b-small b-muted">{item.title}</p>
                      {item.link ? (
                        <a
                          href={item.link}
                          target={item.link.startsWith('http') ? '_blank' : undefined}
                          rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="b-link ct-info-link"
                          style={{ fontWeight: 600, wordBreak: 'break-word' }}
                        >
                          {item.value}
                        </a>
                      ) : (
                        <p style={{ fontWeight: 600, color: 'var(--fg)' }}>{item.value}</p>
                      )}
                      <p className="b-small b-muted" style={{ marginTop: 4 }}>{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pracovní doba */}
              <div className="b-card" style={{ marginTop: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                  <Clock width={22} height={22} style={{ color: 'var(--g)' }} aria-hidden="true" />
                  <h3 className="b-h3">Pracovní doba</h3>
                </div>
                <dl className="b-num" style={{ display: 'grid', gap: 8, margin: 0 }}>
                  {HOURS.map((h) => (
                    <div key={h.label} style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                      <dt className="b-muted">{h.label}</dt>
                      <dd style={{ margin: 0, fontWeight: h.opens ? 600 : 400, color: h.opens ? 'var(--fg)' : 'var(--fg-3)' }}>{hoursText(h)}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* WhatsApp CTA */}
              <div className="b-card" style={{ marginTop: 14, boxShadow: 'inset 0 0 0 1.5px var(--g)' }}>
                <h3 className="b-h3">Nejrychlejší způsob <em>kontaktu?</em></h3>
                <p className="b-muted" style={{ marginTop: 8 }}>
                  Napište nám na WhatsApp – obvykle odpovídáme do 2 hodin!
                </p>
                <a
                  href="https://wa.me/420730588372?text=Dobrý%20den,%20mám%20zájem%20o%20vaše%20služby."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="b-btn b-btn-primary sm"
                  style={{ marginTop: 16 }}
                  data-testid="contact-whatsapp-btn"
                >
                  <MessageCircle width={18} height={18} aria-hidden="true" /> Napsat na WhatsApp
                </a>
              </div>
            </Reveal>

            {/* Formulář */}
            <Reveal variant="reveal-scale" delay={120}>
              <span className="b-eyebrow">Formulář</span>
              <h2 className="b-h2" style={{ marginTop: 16 }}>Napište <em>nám.</em></h2>

              <div className="b-card" style={{ marginTop: 28 }}>
                <form onSubmit={handleSubmit} onFocus={() => trackFormStart('kontakt')}>
                  <div className="b-fld">
                    <label htmlFor="name">Jméno <b>*</b></label>
                    <input
                      id="name"
                      value={formData.name}
                      onChange={set('name')}
                      placeholder="Vaše jméno"
                      autoComplete="name"
                      required
                      data-testid="contact-input-name"
                    />
                  </div>

                  <div className="b-row2">
                    <div className="b-fld">
                      <label htmlFor="email">E-mail <b>*</b></label>
                      <input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={set('email')}
                        placeholder="vas@email.cz"
                        autoComplete="email"
                        required
                        data-testid="contact-input-email"
                      />
                    </div>
                    <div className="b-fld">
                      <label htmlFor="phone">Telefon (volitelné)</label>
                      <input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={formData.phone}
                        /* Stejné formátování jako v poptávce – zákazník píše číslice,
                           mezery doplníme za něj. */
                        onChange={(e) => setFormData((prev) => ({ ...prev, phone: formatCzPhone(e.target.value) }))}
                        placeholder="730 588 372"
                        data-testid="contact-input-phone"
                      />
                    </div>
                  </div>

                  {/* Firma (nepovinné) */}
                  <div className="b-row2">
                    <div className="b-fld">
                      <label htmlFor="company">Název firmy (volitelné)</label>
                      <input
                        id="company"
                        value={formData.company}
                        onChange={set('company')}
                        maxLength={200}
                        autoComplete="organization"
                        data-testid="contact-input-company"
                      />
                    </div>
                    <div className="b-fld">
                      <label htmlFor="ico">IČO (volitelné)</label>
                      <input
                        id="ico"
                        inputMode="numeric"
                        value={formData.ico}
                        onChange={set('ico')}
                        maxLength={12}
                        data-testid="contact-input-ico"
                      />
                    </div>
                  </div>
                  <p className="b-small b-muted" style={{ marginTop: 8 }}>{VAT_NOTE}</p>

                  <div className="b-fld">
                    <label htmlFor="message">Zpráva <b>*</b></label>
                    <textarea
                      id="message"
                      value={formData.message}
                      onChange={set('message')}
                      placeholder="Jak vám můžeme pomoci?"
                      style={{ minHeight: 150 }}
                      required
                      data-testid="contact-input-message"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="b-btn b-btn-primary block"
                    style={{ marginTop: 22 }}
                    data-testid="contact-submit-btn"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 width={18} height={18} className="animate-spin" aria-hidden="true" />
                        Odesílám…
                      </>
                    ) : (
                      <>
                        <Send width={18} height={18} aria-hidden="true" />
                        Odeslat zprávu
                      </>
                    )}
                  </button>
                  <p className="b-small b-muted" style={{ marginTop: 12 }}>
                    Jak s údaji zacházíme, popisuje stránka <Link className="b-link" to="/gdpr">Ochrana osobních údajů</Link>.
                  </p>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <CutDivider />

      {/* Oblast působení */}
      <section className="b-sec b-alt">
        <div className="b-wrap">
          <SectionHead
            eyebrow="Kam jezdíme"
            title={<>Naše oblast <em>působení.</em></>}
            text="Dvůr Králové nad Labem a okolí do vzdálenosti 50 km. Prohlídka i cenová nabídka jsou zdarma."
          />
          <Reveal variant="reveal-scale" delay={100}>
            <div className="b-card" style={{ textAlign: 'center' }}>
              <MapPin width={40} height={40} style={{ color: 'var(--g)', margin: '0 auto 12px' }} aria-hidden="true" />
              <h3 className="b-h3">Dvůr Králové nad Labem</h3>
              <p className="b-muted" style={{ marginTop: 6 }}>a okolí do vzdálenosti 50 km</p>
              <div className="b-chips" style={{ justifyContent: 'center', marginTop: 20 }}>
                {CITY_LINKS.map((c) => <Link key={c.to} className="b-chip" to={c.to}>{c.label}</Link>)}
                <Link className="b-chip" to="/sluzby">Všechny služby</Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Jak nás kontaktovat – praktické informace (dost textu pro vyhledávače i AI) */}
      <section className="b-sec b-slant" data-testid="contact-guide">
        <div className="b-wrap">
          <div className="b-prose">
            <h2 style={{ marginTop: 0 }}>Jak nás nejrychleji kontaktovat</h2>
            <p>
              Nejrychlejší je zpráva na WhatsApp nebo nezávazná poptávka přes formulář na webu. Napište, co na zahradě
              potřebujete, adresu nebo alespoň obec a přidejte pár fotek – u jednoduchých zakázek vám podle fotek
              řekneme cenu rovnou, u větších se domluvíme na bezplatné prohlídce. Na každou poptávku odpovídáme
              nejpozději do 24 hodin.
            </p>
            <p>
              Při práci na zahradě často nestihneme vzít telefon. Když nedovoláte, nechte nám zprávu nebo SMS na čísle
              730 588 372 a ozveme se zpátky, jakmile to půjde.
            </p>

            <h2>Co napsat do poptávky</h2>
            <ul>
              <li>Jakou službu potřebujete – sekání, stříhání tújí, kácení, úklid zahrady, vyčištění pozemku…</li>
              <li>Přibližnou velikost plochy nebo délku a výšku živého plotu.</li>
              <li>Stav zahrady – pravidelně udržovaná, nebo přerostlá a zanedbaná.</li>
              <li>Do kdy je potřeba práci udělat a jestli jde o jednorázovou, nebo pravidelnou péči.</li>
              <li>Fotky – ušetří čas vám i nám a cenu pak řekneme přesněji.</li>
            </ul>

            <h2>S čím vám pomůžeme</h2>
            <p>
              Postaráme se o <Link to="/pravidelne-sekani-travy">sekání trávy</Link>,{' '}
              <Link to="/strihani-keru-kaceni-stromu">stříhání tújí a keřů</Link>,{' '}
              <Link to="/kaceni-stromu">kácení stromů</Link>,{' '}
              <Link to="/likvidace-pozemku">likvidaci zarostlých pozemků</Link>,{' '}
              <Link to="/cisteni-zahrady">úklid zahrady</Link>,{' '}
              <Link to="/pokladani-travniku">pokládku travního koberce</Link> i{' '}
              <Link to="/realizace-zahrad">realizaci celé zahrady</Link>.
              Prohlídka a nacenění jsou zdarma, cenu znáte předem a platíte až po dokončení práce. V okruhu 50 km od
              Dvora Králové nad Labem si neúčtujeme dojezd.
            </p>

            <h2>Fakturační údaje</h2>
            <div className="b-card ct-billing" style={{ display: 'flex', gap: 14, alignItems: 'flex-start', margin: '0 0 1.1em' }}>
              <div style={iconBox}><Building2 width={22} height={22} aria-hidden="true" /></div>
              <address style={{ fontStyle: 'normal' }}>
                <p style={{ margin: 0 }}>
                  Dušan Macháček – SeknuTo.cz, Fibichova 1294, 544 01 Dvůr Králové nad Labem, IČO <span className="b-num">24889229</span>.
                  Fyzická osoba zapsaná v živnostenském rejstříku. Další informace o nás najdete na stránce{' '}
                  <Link to="/o-nas">O nás</Link>.
                </p>
              </address>
            </div>
          </div>
        </div>
      </section>

      <FinalCTA q="Raději si zavoláte?" />
    </div>
  );
};

export default ContactPage;
