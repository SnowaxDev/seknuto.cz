import React from 'react';

/**
 * Kontaktní osoby SeknuTo.cz – jediný zdroj pravdy pro web i JSON-LD.
 *
 * TELEFON KRYŠTOFA: nahraďte placeholder skutečným číslem ve formátu
 * '+420 123 456 789'. Dokud tu zůstává 'KRYSTOF_TELEFON', telefon se na webu
 * nezobrazí jako odkaz a nepropíše se do strukturovaných dat (JSON-LD).
 */
export const KRYSTOF_TELEFON = 'KRYSTOF_TELEFON';

const isPlaceholder = (value) => !value || value === 'KRYSTOF_TELEFON';

/** '+420 730 588 372' → '+420730588372' (pro odkaz tel:) */
export const toTelHref = (phone) => `tel:${String(phone).replace(/[^\d+]/g, '')}`;

/** E-mail s možností zalomení před '@' (úzké sloupce, např. patička). */
export const emailWithBreak = (email) => {
  const [user, domain] = String(email).split('@');
  return domain ? [user, React.createElement('wbr', { key: 'wbr' }), `@${domain}`] : email;
};

export const CONTACT_PERSONS = [
  {
    id: 'dusan',
    name: 'Dušan Macháček',
    role: 'Majitel',
    initials: 'DM',
    photo: null,
    phone: '+420 730 588 372',
    phoneDisplay: '730 588 372',
    email: 'info@seknuto.cz',
    note: 'Prohlídky, kalkulace a objednávky zahradnických služeb.',
  },
  {
    id: 'krystof',
    name: 'Kryštof Borovský',
    role: 'HR manager',
    initials: 'KB',
    photo: null, // fotku dodá majitel
    phone: isPlaceholder(KRYSTOF_TELEFON) ? null : KRYSTOF_TELEFON,
    phoneDisplay: isPlaceholder(KRYSTOF_TELEFON) ? null : KRYSTOF_TELEFON.replace(/^\+420\s?/, ''),
    email: 'krystof.borovsky@seknuto.cz',
    note: 'S dotazy, požadavky nebo připomínkami se můžete obrátit i na Kryštofa.',
  },
];

export const KRYSTOF = CONTACT_PERSONS[1];

/** schema.org Person pro JSON-LD (telefon jen pokud je skutečně vyplněný). */
export const krystofSchemaPerson = () => ({
  '@type': 'Person',
  name: KRYSTOF.name,
  jobTitle: KRYSTOF.role,
  email: KRYSTOF.email,
  ...(KRYSTOF.phone ? { telephone: KRYSTOF.phone.replace(/\s/g, '') } : {}),
});
