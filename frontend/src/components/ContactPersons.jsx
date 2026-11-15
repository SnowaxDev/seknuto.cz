import { Phone, Mail } from 'lucide-react';
import { CONTACT_PERSONS, toTelHref, emailWithBreak } from '../data/contacts';

/**
 * Kontaktní osoby (Dušan Macháček + Kryštof Borovský) jako dvojice stejně
 * velkých karet. Na mobilu pod sebou, od 640 px vedle sebe.
 *
 * variant="light" – bílé karty na světlém pozadí (Kontakt, O nás)
 * variant="dark"  – průhledné karty na tmavém pozadí (CTA na homepage)
 */
const Avatar = ({ person }) =>
  person.photo ? (
    <img
      src={person.photo}
      alt={person.name}
      width="64"
      height="64"
      className="w-16 h-16 rounded-full object-cover shrink-0"
    />
  ) : (
    <div
      className="w-16 h-16 rounded-full bg-[#3FA34D] text-white flex items-center justify-center shrink-0 text-xl font-bold tracking-tight"
      style={{ fontFamily: 'Poppins, sans-serif' }}
      aria-hidden="true"
    >
      {person.initials}
    </div>
  );

const ContactPersons = ({ variant = 'light', className = '', testIdPrefix = 'contact-person' }) => {
  const dark = variant === 'dark';
  const card = dark
    ? 'bg-white/5 border border-white/10'
    : 'bg-white border border-gray-100 shadow-sm';
  const nameCls = dark ? 'text-white' : 'text-[#222222]';
  const textCls = dark ? 'text-gray-300' : 'text-[#4B5563]';
  const mutedCls = dark ? 'text-gray-300' : 'text-[#6B7280]';
  const linkCls = dark
    ? 'text-white hover:text-[#3FA34D]'
    : 'text-[#222222] hover:text-[#3FA34D]';

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 gap-4 ${className}`} data-testid={`${testIdPrefix}s`}>
      {CONTACT_PERSONS.map((person) => (
        <div
          key={person.id}
          className={`rounded-xl p-5 h-full flex flex-col text-left ${card}`}
          data-testid={`${testIdPrefix}-${person.id}`}
        >
          <div className="flex items-center gap-4 mb-4">
            <Avatar person={person} />
            <div className="min-w-0">
              <p
                className={`font-bold text-lg leading-tight tracking-tight ${nameCls}`}
                style={{ fontFamily: 'Poppins, sans-serif' }}
              >
                {person.name}
              </p>
              <p className="text-xs uppercase tracking-widest font-semibold text-[#3FA34D] mt-1">
                {person.role}
              </p>
            </div>
          </div>

          <ul className="space-y-2 text-sm">
            <li className="flex items-center gap-2 min-w-0">
              <Phone className="w-4 h-4 text-[#3FA34D] shrink-0" aria-hidden="true" />
              <span className={mutedCls}>Telefon:</span>
              {person.phone ? (
                <a href={toTelHref(person.phone)} className={`font-semibold transition-colors ${linkCls}`}>
                  {person.phoneDisplay}
                </a>
              ) : (
                <span className={`italic ${mutedCls}`}>bude doplněn</span>
              )}
            </li>
            <li className="flex items-center gap-2 min-w-0">
              <Mail className="w-4 h-4 text-[#3FA34D] shrink-0" aria-hidden="true" />
              <span className={`${mutedCls} shrink-0`}>E-mail:</span>
              <a
                href={`mailto:${person.email}`}
                className={`font-semibold transition-colors min-w-0 ${linkCls}`}
              >
                {emailWithBreak(person.email)}
              </a>
            </li>
          </ul>

          <p className={`text-sm leading-relaxed mt-4 ${textCls}`}>{person.note}</p>
        </div>
      ))}
    </div>
  );
};

export default ContactPersons;
