import { useState, Fragment } from 'react';
import { Link } from 'react-router-dom';
import useInView from './useInView';
import GrassField from './GrassField';
import { BookLink } from './booking';
import { Arrow, PhoneIcon } from './Arrow';
import { PHONE, PHONE_HREF, BAND_A, BAND_B } from './siteData';

/* Šikmé marquee pásy */
export function Bands({ a = BAND_A, b = BAND_B }) {
  const mk = (arr, alt) => {
    const out = [];
    for (let k = 0; k < 2; k++) arr.forEach((t, i) => {
      out.push(<span key={`${k}-${i}`} className={i % 2 ? alt : ''}>{t}</span>);
      out.push(<span key={`${k}-${i}-s`} className={alt === 'g' ? 'g' : ''}>/</span>);
    });
    return out;
  };
  return (
    <div className="b-bands" aria-hidden="true">
      <div className="b-band a"><div className="t">{mk(a, 's')}</div></div>
      <div className="b-band b"><div className="t">{mk(b, 'g')}</div></div>
    </div>
  );
}

/* Zelený řez mezi sekcemi */
export function CutDivider() {
  const [ref, on] = useInView();
  return <div ref={ref} className={`b-cutdiv${on ? ' on' : ''}`} aria-hidden="true"><i /></div>;
}

/* Hlavička sekce: eyebrow + H2 vlevo, text vpravo */
export function SectionHead({ eyebrow, title, text, center = false, as: H = 'h2', id }) {
  return (
    <div className={`b-head${center ? ' center' : ''}`}>
      <div>
        {eyebrow && <span className="b-eyebrow">{eyebrow}</span>}
        <H className="b-h2" id={id} style={{ marginTop: eyebrow ? 16 : 0 }}>{title}</H>
      </div>
      {text && <p>{text}</p>}
    </div>
  );
}

/* Hero podstránky – drobečky, H1 s klíčovým slovem, CTA, volitelně tráva */
export function PageHero({ crumbs = [], eyebrow, keyword, title, lead, ctas = true, grass = true, children, facts }) {
  return (
    <header className={`b-phero${grass ? ' grass' : ''}`}>
      <div className="b-wrap">
        {crumbs.length > 0 && (
          <nav aria-label="Drobečková navigace">
            <ol className="b-crumbs">
              <li><Link to="/">Domů</Link></li>
              {crumbs.map((c, i) => (
                <li key={i}>{c.to && i < crumbs.length - 1 ? <Link to={c.to}>{c.name}</Link> : <span aria-current="page">{c.name}</span>}</li>
              ))}
            </ol>
          </nav>
        )}
        {eyebrow && <span className="b-eyebrow" style={{ marginTop: 18 }}>{eyebrow}</span>}
        <h1 className="b-h1">
          {keyword && <><span className="kw">{keyword}</span>{' '}</>}
          {title}
        </h1>
        {lead && <p className="b-lead">{lead}</p>}
        {ctas && (
          <div className="b-ctas">
            <BookLink className="b-btn b-btn-primary magnet">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
            <a className="b-btn b-btn-ghost magnet" href={PHONE_HREF}><PhoneIcon width="18" height="18" /> {PHONE}</a>
          </div>
        )}
        {facts && <div className="b-facts" style={{ marginTop: 44 }}>{facts.map((f, i) => <div className="b-fact" key={i}><b>{f[0]}</b><span>{f[1]}</span></div>)}</div>}
        {children}
      </div>
      {grass && <GrassField />}
    </header>
  );
}

/* FAQ akordeon – items: [{q, a}] */
export function FAQ({ items, eyebrow = 'Otázky', title = <>Na co se <em>ptáte.</em></>, text, alt = false, headingId = 'faq' }) {
  const [open, setOpen] = useState(-1);
  return (
    <section className={`b-sec${alt ? ' b-alt' : ''}`} aria-labelledby={headingId}>
      <div className="b-wrap">
        <SectionHead eyebrow={eyebrow} title={title} text={text} id={headingId} />
        <div className="b-faq">
          {items.map((f, i) => (
            <div key={i} className={`b-qa${open === i ? ' open' : ''}`}>
              <button type="button" aria-expanded={open === i} aria-controls={`qa-${headingId}-${i}`} onClick={() => setOpen(open === i ? -1 : i)}>
                {f.q}<span className="x" aria-hidden="true" />
              </button>
              <div className="a" id={`qa-${headingId}-${i}`} role="region"><div><p>{f.a}</p></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Závěrečná výzva s telefonem a trávou */
export function FinalCTA({ q = 'Tak co, kdy jste naposledy sekali?', title = <>Nech to<br /><em>na nás.</em></>, sub }) {
  return (
    <section className="b-final" aria-label="Kontakt">
      <div className="b-wrap">
        <p className="q">{q}</p>
        <h2 className="h">{title}</h2>
        <a className="b-phone" href={PHONE_HREF} data-cur="Volat"><span className="ic"><PhoneIcon /></span>{PHONE}</a>
        <div className="b-ctas" style={{ justifyContent: 'center', marginTop: 26 }}>
          <BookLink className="b-btn b-btn-ghost magnet">nebo si vyberte termín prohlídky <Arrow /></BookLink>
        </div>
        <p className="sub">{sub || 'Prohlídka a cenová nabídka zdarma · Do 50 km od Dvora Králové nad Labem'}</p>
      </div>
      <GrassField auto />
    </section>
  );
}

/* Seznam s lomítky */
export const SlashList = ({ items, ruled = false }) => (
  <ul className={`b-list${ruled ? ' ruled' : ''}`}>{items.map((t, i) => <li key={i}>{t}</li>)}</ul>
);

export const Lines = ({ children }) => <Fragment>{children}</Fragment>;
