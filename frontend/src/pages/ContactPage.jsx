import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { formatCzPhone, validateContact, emailOrNull } from '../lib/validation';
import { LEAD_TIMEOUT_MS, newClientRequestId, classifySubmitError } from '../lib/leadSubmit';
import { SubmitErrorPanel, SlowHint, useSlowHint } from '../components/LeadSubmitStatus';
import { TEL_HREF, PHONE_DISPLAY, whatsappHref } from '../config/contact';
import { HOURS, hoursText, hoursSummary } from '../config/business';
import { trackFormStart, trackLead, trackFormError } from '../lib/analytics';
import { getLeadAttribution } from '../lib/attribution';
import axios from 'axios';
import { Phone, Mail, MapPin, MessageCircle, Clock, Send, Loader2, Check } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import ContactPersons from '../components/ContactPersons';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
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

const EMPTY_FORM = { name: '', email: '', phone: '', message: '', ico: '', company: '' };

const ContactPage = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({ ...EMPTY_FORM });
  const [fieldErrors, setFieldErrors] = useState({});
  // null = bez chyby, jinak druh chyby z classifySubmitError
  const [submitError, setSubmitError] = useState(null);
  // Po odeslání ukážeme poděkování přímo místo formuláře (dřív jen toast,
  // který na mobilu snadno přehlédnete a nevíte, jestli zpráva odešla)
  const [sent, setSent] = useState(null);
  const slowSubmit = useSlowHint(isSubmitting);
  // Jedno ID na jedno vyplnění – „Zkusit znovu" posílá stejné, backend
  // podle něj zahodí duplicitu
  const clientRequestIdRef = useRef(null);
  if (!clientRequestIdRef.current) clientRequestIdRef.current = newClientRequestId();
  const submittingRef = useRef(false);

  const updateField = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Kontakt: stačí telefon, nebo e-mail – oprava jednoho schová chybu u obou
    const linked = field === 'phone' || field === 'email' ? ['phone', 'email'] : [field];
    setFieldErrors(prev => {
      if (!linked.some(f => prev[f])) return prev;
      const next = { ...prev };
      linked.forEach(f => { delete next[f]; });
      return next;
    });
  };

  const focusField = (field) => {
    if (typeof document === 'undefined') return;
    window.requestAnimationFrame(() => {
      const el = document.getElementById(`contact-${field}`);
      if (el) { el.focus?.(); el.scrollIntoView?.({ block: 'center', behavior: 'smooth' }); }
    });
  };

  const handleSubmit = async (e) => {
    e?.preventDefault?.();
    if (submittingRef.current) return;

    const errs = {};
    if (!formData.name.trim()) errs.name = 'Vyplňte prosím jméno';
    Object.assign(errs, validateContact({ phone: formData.phone, email: formData.email }));
    if (!formData.message.trim()) errs.message = 'Napište nám prosím, s čím můžeme pomoci';
    if (formData.ico.trim() && !normalizeIco(formData.ico)) errs.ico = 'IČO není platné – zkontrolujte číslice';

    setFieldErrors(errs);
    const order = ['name', 'phone', 'email', 'company', 'ico', 'message'];
    const firstError = order.find(f => errs[f]);
    if (firstError) {
      trackFormError(firstError === 'ico' ? 'ico' : 'validation', 'kontakt');
      focusField(firstError);
      return;
    }

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await axios.post(`${API}/contact`, {
        ...formData,
        email: emailOrNull(formData.email),
        ico: formData.ico.trim() ? normalizeIco(formData.ico) : null,
        company: formData.company.trim() || null,
        attribution: getLeadAttribution(),
        client_request_id: clientRequestIdRef.current,
      }, { timeout: LEAD_TIMEOUT_MS });
      // Konverze až po 2xx – dřív se z /kontakt v kódu neměřilo vůbec nic
      trackLead({ formId: 'kontakt', serviceType: 'dotaz', preferredChannel: formData.phone ? 'phone' : 'email' });
      setSent({ byPhone: !!formData.phone.trim() });
      setFormData({ ...EMPTY_FORM });
      setFieldErrors({});
    } catch (error) {
      console.error('Contact form failed:', error);
      const kind = classifySubmitError(error);
      trackFormError(`submit_${kind}`, 'kontakt');
      setSubmitError(kind);
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const startNewMessage = () => {
    setSent(null);
    setSubmitError(null);
    // Další zpráva je nová zpráva – potřebuje nové ID, jinak by ji backend zahodil
    clientRequestIdRef.current = newClientRequestId();
  };

  const errorText = (field) => (fieldErrors[field] ? (
    <p id={`contact-${field}-error`} className="text-xs text-red-600 mt-1" role="alert">{fieldErrors[field]}</p>
  ) : null);

  const contactInfo = [
    {
      icon: Phone,
      title: 'Telefon',
      value: `+420 ${PHONE_DISPLAY}`,
      link: TEL_HREF,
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
                  {sent ? (
                    /* Poděkování přímo na místě formuláře – zákazník ví, že zpráva dorazila a co bude dál */
                    <div className="text-center py-4" role="status" aria-live="polite" data-testid="contact-success">
                      <div className="w-14 h-14 bg-[#3FA34D] rounded-full flex items-center justify-center mx-auto mb-4">
                        <Check className="w-7 h-7 text-white" aria-hidden="true" />
                      </div>
                      <h3 className="text-xl font-bold text-[#222222]" style={{ fontFamily: 'Poppins, sans-serif' }}>
                        Děkujeme, zpráva dorazila!
                      </h3>
                      <p className="text-[#4B5563] mt-3">
                        <strong>Ozveme se do 24 hodin</strong>, obvykle dřív –{' '}
                        {sent.byPhone ? 'zavoláme nebo napíšeme na číslo, které jste uvedli.' : 'odpovíme na e-mail, který jste uvedli.'}
                      </p>
                      <p className="text-sm text-[#4B5563] mt-2">
                        Pokud jde o konkrétní zakázku, domluvíme bezplatnou obhlídku a cenu řekneme předem.
                      </p>
                      <div className="flex flex-col sm:flex-row gap-2 justify-center mt-5" data-track-location="kontakt_success">
                        <a
                          href={whatsappHref('Dobrý den, posílám doplnění ke zprávě z webu: ')}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#25D366] text-[#0b3d1f] font-semibold h-11 px-5"
                          data-testid="contact-success-whatsapp"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          Poslat fotky na WhatsApp
                        </a>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={startNewMessage}
                          className="border-2 border-[#3FA34D] text-[#3FA34D] rounded-full h-11 px-5"
                          data-testid="contact-new-message"
                        >
                          Napsat další zprávu
                        </Button>
                      </div>
                    </div>
                  ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-5" onFocus={() => trackFormStart('kontakt')} data-testid="contact-form">
                    {/* Name */}
                    <div>
                      <Label htmlFor="contact-name" className="text-sm font-medium text-[#222222]">
                        Jméno *
                      </Label>
                      <Input
                        id="contact-name"
                        value={formData.name}
                        onChange={(e) => updateField('name', e.target.value)}
                        className="mt-2 h-12"
                        placeholder="Vaše jméno"
                        autoComplete="name"
                        aria-invalid={!!fieldErrors.name}
                        aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                        data-testid="contact-input-name"
                      />
                      {errorText('name')}
                    </div>

                    {/* Telefon nebo e-mail – stačí jedno z nich */}
                    <p className="text-xs text-[#4B5563] -mb-2" data-testid="contact-either-hint">
                      Stačí telefon, nebo e-mail – podle toho, jak se vám máme ozvat.
                    </p>
                    <div>
                      <Label htmlFor="contact-phone" className="text-sm font-medium text-[#222222]">
                        Telefon <span className="font-normal text-[#9CA3AF]">(nepovinné, když vyplníte e-mail)</span>
                      </Label>
                      <Input
                        id="contact-phone"
                        type="tel"
                        inputMode="tel"
                        autoComplete="tel"
                        value={formData.phone}
                        /* Stejné formátování jako v poptávce – zákazník píše číslice,
                           mezery doplníme za něj. */
                        onChange={(e) => updateField('phone', formatCzPhone(e.target.value))}
                        className="mt-2 h-12"
                        placeholder="Vaše telefonní číslo"
                        aria-invalid={!!fieldErrors.phone}
                        aria-describedby={fieldErrors.phone ? 'contact-phone-error' : undefined}
                        data-testid="contact-input-phone"
                      />
                      {errorText('phone')}
                    </div>

                    <div>
                      <Label htmlFor="contact-email" className="text-sm font-medium text-[#222222]">
                        E-mail <span className="font-normal text-[#9CA3AF]">(nepovinné)</span>
                      </Label>
                      <Input
                        id="contact-email"
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        value={formData.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        className="mt-2 h-12"
                        placeholder="vas@email.cz"
                        aria-invalid={!!fieldErrors.email}
                        aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                        data-testid="contact-input-email"
                      />
                      {errorText('email')}
                    </div>


                    {/* Firma (nepovinné) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="contact-company" className="text-sm font-medium text-[#222222]">
                          Název firmy (volitelné)
                        </Label>
                        <Input
                          id="contact-company"
                          value={formData.company}
                          onChange={(e) => updateField('company', e.target.value)}
                          className="mt-2 h-12"
                          maxLength={200}
                          autoComplete="organization"
                          data-testid="contact-input-company"
                        />
                      </div>
                      <div>
                        <Label htmlFor="contact-ico" className="text-sm font-medium text-[#222222]">
                          IČO (volitelné)
                        </Label>
                        <Input
                          id="contact-ico"
                          inputMode="numeric"
                          value={formData.ico}
                          onChange={(e) => updateField('ico', e.target.value)}
                          className="mt-2 h-12"
                          maxLength={12}
                          aria-invalid={!!fieldErrors.ico}
                          aria-describedby={fieldErrors.ico ? 'contact-ico-error' : undefined}
                          data-testid="contact-input-ico"
                        />
                        {errorText('ico')}
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 -mt-2">{VAT_NOTE}</p>

                    {/* Message */}
                    <div>
                      <Label htmlFor="contact-message" className="text-sm font-medium text-[#222222]">
                        Zpráva *
                      </Label>
                      <Textarea
                        id="contact-message"
                        value={formData.message}
                        onChange={(e) => updateField('message', e.target.value)}
                        className="mt-2 min-h-[150px]"
                        placeholder="Jak vám můžeme pomoci?"
                        aria-invalid={!!fieldErrors.message}
                        aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                        data-testid="contact-input-message"
                      />
                      {errorText('message')}
                    </div>

                    {/* Chyba odeslání – „Zkusit znovu" posílá stejné client_request_id */}
                    {submitError && (
                      <SubmitErrorPanel
                        kind={submitError}
                        title="Zprávu se nepodařilo odeslat"
                        onRetry={handleSubmit}
                        retrying={isSubmitting}
                        trackLocation="kontakt"
                        whatsappText="Dobrý den, nepodařilo se mi odeslat zprávu z webu: "
                        testId="contact-submit-error"
                      />
                    )}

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
                          Odesíláme…
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5 mr-2" />
                          Odeslat zprávu
                        </>
                      )}
                    </Button>
                    <SlowHint show={slowSubmit} className="justify-center -mt-2" />
                  </form>
                  )}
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
