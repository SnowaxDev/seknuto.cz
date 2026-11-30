import { useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCzPhone } from '../lib/validation';
import { HOURS, hoursText, hoursSummary } from '../config/business';
import { trackFormStart, trackLead, trackFormError } from '../lib/analytics';
import { getLeadAttribution } from '../lib/attribution';
import axios from 'axios';
import { Phone, Mail, MapPin, MessageCircle, Clock, Send, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import ContactPersons from '../components/ContactPersons';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { toast } from 'sonner';
import { normalizeIco, VAT_NOTE } from '../lib/ico';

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
      title: 'Email',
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
    <div className="min-h-screen pt-20" data-testid="contact-page">
      <SEOHead
        title="Kontakt | SeknuTo.cz – Sekání trávy Dvůr Králové"
        description="Kontaktujte SeknuTo.cz pro nezávaznou cenovou nabídku. Tel: 730 588 372. Zahradnické služby ve Dvoře Králové nad Labem a okolí."
        canonical="https://seknuto.cz/kontakt"
        schema={[SCHEMAS.localBusiness, SCHEMAS.breadcrumb([{ name: 'Úvod', url: '/' }, { name: 'Kontakt', url: '/kontakt' }])]}
      />
      {/* Hero */}
      <section className="py-12 md:py-20 bg-gradient-to-br from-[#F0FDF4] via-white to-[#F9FAFB]">
        <div className="max-w-7xl mx-auto px-4 md:px-8 text-center">
          <Reveal>
            <h1 className="text-4xl md:text-5xl font-bold text-[#222222] mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Kontakt
            </h1>
            <p className="text-lg text-[#4B5563] max-w-2xl mx-auto">
              Máte dotaz nebo chcete nezávaznou cenovou nabídku?
              Ozvěte se nám – rádi pomůžeme!
            </p>
          </Reveal>
        </div>
      </section>

      {/* Kontaktní osoby */}
      <section className="pt-12 md:pt-16 bg-white" data-testid="contact-persons-section">
        <div className="max-w-4xl mx-auto px-4 md:px-8">
          <Reveal>
            <h2 className="text-2xl font-bold text-[#222222] mb-6 text-center tracking-tight" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Kontaktní osoby
            </h2>
            <ContactPersons testIdPrefix="contact-page-person" />
          </Reveal>
        </div>
      </section>

      {/* Contact Info + Form */}
      <section className="py-12 md:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <Reveal variant="reveal-left">
              <h2 className="text-2xl font-bold text-[#222222] mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Kontaktní údaje
              </h2>

              <div className="grid sm:grid-cols-2 gap-4 mb-8">
                {contactInfo.map((item, idx) => (
                  <Reveal key={idx} delay={(idx % 2) * 100} variant="reveal-scale">
                  <Card
                    className={`rounded-xl h-full ${item.highlight ? 'border-[#25D366] bg-[#F0FFF4]' : 'border-gray-100'}`}
                    data-testid={`contact-info-${idx}`}
                  >
                    <CardContent className="p-5">
                      <div className="flex items-start gap-4">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${
                          item.highlight ? 'bg-[#25D366]' : 'bg-[#F0FDF4]'
                        }`}>
                          <item.icon className={`w-6 h-6 ${item.highlight ? 'text-white' : 'text-[#3FA34D]'}`} />
                        </div>
                        <div>
                          <p className="text-sm text-[#9CA3AF] mb-1">{item.title}</p>
                          {item.link ? (
                            <a 
                              href={item.link}
                              target={item.link.startsWith('http') ? '_blank' : undefined}
                              rel={item.link.startsWith('http') ? 'noopener noreferrer' : undefined}
                              className={`font-semibold hover:underline ${
                                item.highlight ? 'text-[#25D366]' : 'text-[#222222]'
                              }`}
                            >
                              {item.value}
                            </a>
                          ) : (
                            <p className="font-semibold text-[#222222]">{item.value}</p>
                          )}
                          <p className="text-xs text-[#9CA3AF] mt-1">{item.description}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  </Reveal>
                ))}
              </div>

              {/* Working Hours */}
              <Card className="rounded-xl border-gray-100">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <Clock className="w-6 h-6 text-[#3FA34D]" />
                    <h3 className="font-semibold text-[#222222]">Pracovní doba</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    {HOURS.map((h) => (
                      <div key={h.label} className="flex justify-between">
                        <span className="text-[#4B5563]">{h.label}</span>
                        <span className={h.opens ? 'font-medium text-[#222222]' : 'text-[#9CA3AF]'}>{hoursText(h)}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* WhatsApp CTA */}
              <div className="mt-6 p-6 bg-[#25D366] rounded-xl text-white">
                <h3 className="font-bold text-lg mb-2">Nejrychlejší způsob kontaktu?</h3>
                <p className="text-white/90 text-sm mb-4">
                  Napište nám na WhatsApp – obvykle odpovídáme do 2 hodin!
                </p>
                <a 
                  href="https://wa.me/420730588372?text=Dobrý%20den,%20mám%20zájem%20o%20vaše%20služby."
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button 
                    className="bg-white text-[#25D366] hover:bg-gray-100 rounded-full"
                    data-testid="contact-whatsapp-btn"
                  >
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Napsat na WhatsApp
                  </Button>
                </a>
              </div>
            </Reveal>

            {/* Contact Form */}
            <Reveal variant="reveal-right" delay={120}>
              <h2 className="text-2xl font-bold text-[#222222] mb-6" style={{ fontFamily: 'Poppins, sans-serif' }}>
                Napište nám
              </h2>
              
              <Card className="rounded-xl border-gray-100 shadow-lg">
                <CardContent className="p-6 md:p-8">
                  <form onSubmit={handleSubmit} className="space-y-5" onFocus={() => trackFormStart('kontakt')}>
                    {/* Name */}
                    <div>
                      <Label htmlFor="name" className="text-sm font-medium text-[#222222]">
                        Jméno *
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                        className="mt-2 h-12"
                        placeholder="Vaše jméno"
                        required
                        data-testid="contact-input-name"
                      />
                    </div>

                    {/* Email */}
                    <div>
                      <Label htmlFor="email" className="text-sm font-medium text-[#222222]">
                        Email *
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        className="mt-2 h-12"
                        placeholder="vas@email.cz"
                        required
                        data-testid="contact-input-email"
                      />
                    </div>

                    {/* Phone */}
                    <div>
                      <Label htmlFor="phone" className="text-sm font-medium text-[#222222]">
                        Telefon (volitelné)
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={formData.phone}
                        /* Stejné formátování jako v poptávce – zákazník píše číslice,
                           mezery doplníme za něj. */
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: formatCzPhone(e.target.value) }))}
                        className="mt-2 h-12"
                        placeholder="730 588 372"
                        data-testid="contact-input-phone"
                      />
                    </div>


                    {/* Firma (nepovinné) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="company" className="text-sm font-medium text-[#222222]">
                          Název firmy (volitelné)
                        </Label>
                        <Input
                          id="company"
                          value={formData.company}
                          onChange={(e) => setFormData(prev => ({ ...prev, company: e.target.value }))}
                          className="mt-2 h-12"
                          maxLength={200}
                          autoComplete="organization"
                          data-testid="contact-input-company"
                        />
                      </div>
                      <div>
                        <Label htmlFor="ico" className="text-sm font-medium text-[#222222]">
                          IČO (volitelné)
                        </Label>
                        <Input
                          id="ico"
                          inputMode="numeric"
                          value={formData.ico}
                          onChange={(e) => setFormData(prev => ({ ...prev, ico: e.target.value }))}
                          className="mt-2 h-12"
                          maxLength={12}
                          data-testid="contact-input-ico"
                        />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 -mt-2">{VAT_NOTE}</p>

                    {/* Message */}
                    <div>
                      <Label htmlFor="message" className="text-sm font-medium text-[#222222]">
                        Zpráva *
                      </Label>
                      <Textarea
                        id="message"
                        value={formData.message}
                        onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                        className="mt-2 min-h-[150px]"
                        placeholder="Jak vám můžeme pomoci?"
                        required
                        data-testid="contact-input-message"
                      />
                    </div>

                    {/* Submit */}
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full bg-[#3FA34D] hover:bg-[#2d7a38] text-white rounded-lg h-12"
                      data-testid="contact-submit-btn"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Odesílám...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5 mr-2" />
                          Odeslat zprávu
                        </>
                      )}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Map placeholder */}
      <section className="py-12 md:py-20 bg-[#F9FAFB]">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <Reveal>
            <h2 className="text-2xl font-bold text-[#222222] text-center mb-8" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Naše oblast působení
            </h2>
          </Reveal>
          <Reveal variant="reveal-scale" delay={100} className="bg-white rounded-2xl p-8 text-center border border-gray-100">
            <MapPin className="w-12 h-12 text-[#3FA34D] mx-auto mb-4" />
            <h3 className="text-xl font-bold text-[#222222] mb-2">Dvůr Králové nad Labem</h3>
            <p className="text-[#4B5563] mb-4">a okolí do vzdálenosti 50 km</p>
            <p className="text-sm text-[#4B5563]">
              {CITY_LINKS.map((c, i) => (
                <span key={c.to}>
                  {i > 0 && ' • '}
                  <Link to={c.to} className="hover:text-[#2E8B3E] hover:underline">{c.label}</Link>
                </span>
              ))}
            </p>
          </Reveal>
        </div>
      </section>

      {/* Jak nás kontaktovat – praktické informace (dost textu pro vyhledávače i AI) */}
      <section className="py-12 md:py-16 bg-white" data-testid="contact-guide">
        <div className="max-w-3xl mx-auto px-4 space-y-8 text-[#374151] leading-relaxed">
          <div>
            <h2 className="text-2xl font-bold text-[#222222] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Jak nás nejrychleji kontaktovat
            </h2>
            <p className="mb-3">
              Nejrychlejší je zpráva na WhatsApp nebo nezávazná poptávka přes formulář na webu. Napište, co na zahradě
              potřebujete, adresu nebo alespoň obec a přidejte pár fotek – u jednoduchých zakázek vám podle fotek
              řekneme cenu rovnou, u větších se domluvíme na bezplatné obhlídce. Na každou poptávku odpovídáme
              nejpozději do 24 hodin.
            </p>
            <p>
              Při práci na zahradě často nestihneme vzít telefon. Když nedovoláte, nechte nám zprávu nebo SMS na čísle
              730 588 372 a ozveme se zpátky, jakmile to půjde.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#222222] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Co napsat do poptávky
            </h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>Jakou službu potřebujete – sekání, stříhání tújí, kácení, úklid zahrady, vyčištění pozemku…</li>
              <li>Přibližnou velikost plochy nebo délku a výšku živého plotu.</li>
              <li>Stav zahrady – pravidelně udržovaná, nebo přerostlá a zanedbaná.</li>
              <li>Do kdy je potřeba práci udělat a jestli jde o jednorázovou, nebo pravidelnou péči.</li>
              <li>Fotky – ušetří čas vám i nám a cenu pak řekneme přesněji.</li>
            </ul>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#222222] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              S čím vám pomůžeme
            </h2>
            <p>
              Postaráme se o <Link to="/pravidelne-sekani-travy" className="font-semibold text-[#2E8B3E] hover:underline">sekání trávy</Link>,{' '}
              <Link to="/strihani-keru-kaceni-stromu" className="font-semibold text-[#2E8B3E] hover:underline">stříhání tújí a keřů</Link>,{' '}
              <Link to="/kaceni-stromu" className="font-semibold text-[#2E8B3E] hover:underline">kácení stromů</Link>,{' '}
              <Link to="/likvidace-pozemku" className="font-semibold text-[#2E8B3E] hover:underline">likvidaci zarostlých pozemků</Link>,{' '}
              <Link to="/cisteni-zahrady" className="font-semibold text-[#2E8B3E] hover:underline">úklid zahrady</Link>,{' '}
              <Link to="/pokladani-travniku" className="font-semibold text-[#2E8B3E] hover:underline">pokládku travního koberce</Link> i{' '}
              <Link to="/realizace-zahrad" className="font-semibold text-[#2E8B3E] hover:underline">realizaci celé zahrady</Link>.
              Obhlídka a nacenění jsou zdarma, cenu znáte předem a platíte až po dokončení práce. V okruhu 50 km od
              Dvora Králové nad Labem si neúčtujeme dojezd.
            </p>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-[#222222] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Fakturační údaje
            </h2>
            <p>
              Dušan Macháček – SeknuTo.cz, Fibichova 1294, 544 01 Dvůr Králové nad Labem, IČO 24889229. Fyzická osoba
              zapsaná v živnostenském rejstříku. Další informace o nás najdete na stránce{' '}
              <Link to="/o-nas" className="font-semibold text-[#2E8B3E] hover:underline">O nás</Link>.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
