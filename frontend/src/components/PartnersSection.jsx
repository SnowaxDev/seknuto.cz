import { Link } from 'react-router-dom';
import { Building2, Quote } from 'lucide-react';
import Reveal from './Reveal';
import { Arrow, Star } from './brand/Arrow';
import { PARTNERS, CLIENT_TYPES, partnersWithQuote } from '../config/partners';

/**
 * „Spolupracují s námi" – nekonečný pruh s partnery (firmy, živnostníci)
 * a pod ním reference, pokud je partneři dali. Data v config/partners.js.
 *
 * Dokud nejsou doplnění skuteční partneři, pruh ukazuje typy zákazníků
 * a sekce funguje jako nabídka pro firmy – nic se nevymýšlí.
 *
 * Pruh je v DOM dvakrát za sebou (druhá kopie aria-hidden), animace posouvá
 * o polovinu → plynulá smyčka. Při prefers-reduced-motion se nehýbe a zalomí.
 *
 * Brand „Čistý řez“: tmavé pozadí, loga na světlé destičce (aby byla čitelná
 * i tmavá loga), reference jako tmavá karta se zelenými hvězdami.
 */
const logoPlate = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
  padding: '10px 18px', borderRadius: 10, background: 'var(--fg)',
};

const PartnerItem = ({ partner }) => {
  const content = partner.logo ? (
    <span style={logoPlate} className="opacity-80 group-hover:opacity-100 transition-opacity">
      <img
        src={partner.logo}
        alt={partner.name}
        width={partner.width || 140}
        height={partner.height || 48}
        loading="lazy"
        className="h-8 md:h-10 w-auto object-contain"
      />
    </span>
  ) : (
    <span style={{ font: '800 clamp(18px,1.8vw,22px)/1 Montserrat, sans-serif', letterSpacing: '-.02em', color: 'var(--fg-2)' }} className="group-hover:text-[var(--fg)] transition-colors">
      {partner.name}
    </span>
  );
  return partner.url ? (
    <a href={partner.url} target="_blank" rel="noopener noreferrer" className="group flex items-center" title={partner.type ? `${partner.name} – ${partner.type}` : partner.name}>
      {content}
    </a>
  ) : (
    <span className="group flex items-center" title={partner.type || undefined}>{content}</span>
  );
};

const ClientTypeItem = ({ label }) => (
  <span
    className="inline-flex items-center gap-3 whitespace-nowrap"
    style={{ font: '800 clamp(17px,1.7vw,21px)/1 Montserrat, sans-serif', letterSpacing: '-.02em', color: 'var(--fg-2)' }}
  >
    <span aria-hidden="true" style={{ color: 'var(--g)', fontWeight: 900 }}>/</span>
    {label}
  </span>
);

const MARQUEE_MIN = 4;

const PartnersSection = () => {
  // Pruh s partnery až od 4 jmen – s jedním logem by se jen opakovalo dokola.
  // Do té doby pruh ukazuje typy zákazníků a partneři jsou v řádku pod ním.
  const hasPartners = PARTNERS.length >= MARQUEE_MIN;
  const fewPartners = PARTNERS.length > 0 && !hasPartners;
  const quotes = partnersWithQuote();
  const items = hasPartners
    ? PARTNERS.map((p) => <PartnerItem key={p.name} partner={p} />)
    : CLIENT_TYPES.map((t) => <ClientTypeItem key={t} label={t} />);

  return (
    <section className="b-sec overflow-hidden" aria-labelledby="partners-h" data-testid="partners-section">
      <div className="b-wrap">
        <Reveal className="b-head">
          <div>
            <span className="b-eyebrow">{hasPartners ? 'Spolupracují s námi' : 'Pro firmy a živnostníky'}</span>
            <h2 className="b-h2" id="partners-h" style={{ marginTop: 16 }}>
              {hasPartners ? <>Firmy a živnostníci, <em>kteří nám věří</em></> : <>Staráme se o zeleň <em>i firmám</em></>}
            </h2>
          </div>
          <p>
            Sekání, stříhání živých plotů, kácení i úklid areálů – jednorázově i dlouhodobě,
            s fakturou na IČO a jedním kontaktem pro všechno.
          </p>
        </Reveal>
      </div>

      {/* Nekonečný pruh */}
      <div
        className="marquee relative py-6 md:py-8"
        style={{ background: 'var(--bg-2)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}
        data-testid="partners-marquee"
        aria-label={hasPartners ? 'Naši partneři' : 'Pro koho pracujeme'}
        role="region"
      >
        <div className="marquee-track">
          <ul className="marquee-group">
            {items.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
          <ul className="marquee-group" aria-hidden="true">
            {items.map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      </div>

      <div className="b-wrap">
        {/* Prvních pár partnerů – staticky, dokud jich není dost na pruh */}
        {fewPartners && (
          <div className="mt-10 text-center" data-testid="partners-row">
            <p className="b-eyebrow" style={{ marginBottom: 20 }}>Už s námi spolupracují</p>
            <ul className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
              {PARTNERS.map((p) => (
                <li key={p.name}>
                  <PartnerItem partner={p} />
                  {p.type && <span className="block mt-2 b-small">{p.type}</span>}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Reference – jen skutečné, doslovné, se jménem */}
        {quotes.length > 0 && (
          <div className="flex flex-wrap justify-center gap-6 mt-12" data-testid="partners-quotes">
            {quotes.map((p, idx) => (
              <Reveal key={p.name} delay={(idx % 3) * 100} variant="reveal-scale" className={quotes.length === 1 ? 'w-full max-w-2xl' : 'w-full md:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)]'}>
                <figure className="b-card h-full" style={{ margin: 0 }}>
                  <div className="flex items-center justify-between mb-3">
                    <Quote className="w-8 h-8" style={{ color: 'var(--g)' }} aria-hidden="true" />
                    {p.rating && (
                      <span className="flex items-center gap-0.5" role="img" aria-label={`Hodnocení ${p.rating} z 5`} style={{ color: 'var(--g)' }}>
                        {[...Array(5)].map((_, i) => (
                          <span key={i} className="inline-flex w-4 h-4 [&>svg]:w-full [&>svg]:h-full" style={{ opacity: i < p.rating ? 1 : 0.25 }}><Star /></span>
                        ))}
                      </span>
                    )}
                  </div>
                  <blockquote className="whitespace-pre-line" style={{ margin: '0 0 16px', color: 'var(--fg-2)', lineHeight: 1.65 }}>„{p.quote}“</blockquote>
                  <figcaption className="text-sm">
                    <span className="block" style={{ font: '800 15px/1.3 Montserrat, sans-serif', color: 'var(--fg)' }}>{p.person}</span>
                    <span className="b-small">{p.name}{p.type ? ` · ${p.type}` : ''}{p.date ? ` · ${p.date}` : ''}</span>
                  </figcaption>
                </figure>
              </Reveal>
            ))}
          </div>
        )}

        <Reveal className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 text-center">
          <span className="b-muted" style={{ fontSize: 15 }}>
            <Building2 className="w-4 h-4 inline-block" style={{ color: 'var(--g)', verticalAlign: '-2px', marginRight: 8 }} aria-hidden="true" />
            Máte firmu, provozovnu nebo spravujete dům?
          </span>
          <Link to="/udrzba-zelene-pro-firmy" className="b-btn b-btn-ghost sm" data-testid="partners-cta">
            Domluvit spolupráci <Arrow />
          </Link>
        </Reveal>
      </div>
    </section>
  );
};

export default PartnersSection;
