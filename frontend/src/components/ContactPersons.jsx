import { Phone, Mail } from 'lucide-react';
import { CONTACT_PERSONS, toTelHref } from '../data/contacts';

/**
 * Kontaktní osoby (Dušan Macháček + Kryštof Borovský) jako dvojice stejně
 * velkých karet v brandu „Čistý řez“. Na mobilu pod sebou, od 640 px vedle sebe.
 *
 * Karty jsou tmavé (b-card) a fungují na jakémkoli tmavém pozadí webu.
 * variant="light" – plná karta (výchozí; Kontakt, O nás)
 * variant="dark"  – poloprůhledná karta pro sekce, které už mají vlastní pozadí (CTA na homepage)
 */
const avatarBox = {
  width: 64,
  height: 64,
  borderRadius: '50%',
  flex: 'none',
};

const Avatar = ({ person }) =>
  person.photo ? (
    <img
      src={person.photo}
      alt={person.name}
      width="64"
      height="64"
      loading="lazy"
      style={{ ...avatarBox, objectFit: 'cover' }}
    />
  ) : (
    <div
      aria-hidden="true"
      style={{
        ...avatarBox,
        display: 'grid',
        placeItems: 'center',
        background: 'var(--g)',
        color: '#fff',
        font: '800 20px/1 Montserrat, sans-serif',
        letterSpacing: '-.02em',
      }}
    >
      {person.initials}
    </div>
  );

const iconStyle = { width: 16, height: 16, color: 'var(--g)', flex: 'none' };
// Řádek i odkaz mají min. 44 px na výšku – dotykový cíl na mobilu (WCAG 2.5.5).
const rowStyle = { display: 'flex', alignItems: 'center', gap: 8, minWidth: 0, minHeight: 44 };
const linkStyle = { fontWeight: 600, display: 'inline-flex', alignItems: 'center', minHeight: 44 };

const ContactPersons = ({ variant = 'light', className = '', testIdPrefix = 'contact-person' }) => {
  const translucent = variant === 'dark';
  const cardStyle = {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    textAlign: 'left',
    ...(translucent ? { background: 'rgba(255,255,255,.04)' } : null),
  };

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${className}`} data-testid={`${testIdPrefix}s`}>
      {CONTACT_PERSONS.map((person) => (
        <div
          key={person.id}
          className="b-card"
          style={cardStyle}
          data-testid={`${testIdPrefix}-${person.id}`}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
            <Avatar person={person} />
            <div style={{ minWidth: 0 }}>
              <p className="b-h3" style={{ margin: 0, fontSize: 20, lineHeight: 1.15 }}>
                {person.name}
              </p>
              <span className="b-tag" style={{ marginTop: 8 }}>{person.role}</span>
            </div>
          </div>

          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: 2, fontSize: 15 }}>
            {person.phone && (
              <li style={rowStyle}>
                <Phone style={iconStyle} aria-hidden="true" />
                <span style={{ color: 'var(--fg-3)' }}>Telefon:</span>
                <a href={toTelHref(person.phone)} className="b-link" style={linkStyle}>
                  {person.phoneDisplay}
                </a>
              </li>
            )}
            <li style={{ ...rowStyle, flexWrap: 'wrap', columnGap: 8, rowGap: 0 }}>
              <Mail style={iconStyle} aria-hidden="true" />
              <span style={{ color: 'var(--fg-3)', flex: 'none' }}>E-mail:</span>
              {/* Celý e-mail na jeden řádek – na úzkém displeji se zalomí jako celek pod popisek */}
              <a href={`mailto:${person.email}`} className="b-link" style={{ ...linkStyle, whiteSpace: 'nowrap' }}>
                {person.email}
              </a>
            </li>
          </ul>

          <p className="b-muted" style={{ marginTop: 16, fontSize: 15, lineHeight: 1.6 }}>{person.note}</p>
        </div>
      ))}
    </div>
  );
};

export default ContactPersons;
