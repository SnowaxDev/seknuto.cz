/**
 * Firmy a živnostníci, kteří s námi spolupracují – sekce „Spolupracují s námi"
 * na homepage (pruh s logy + případné reference).
 *
 * PRAVIDLA (zákon o ochraně spotřebitele, GDPR, pravidla majitele):
 * - Jen SKUTEČNÍ partneři a zákazníci, a to s jejich SOUHLASEM se zveřejněním
 *   názvu / loga. Žádné vymyšlené firmy ani „ukázková" loga.
 * - Reference (`quote`) jen doslovně tak, jak ji partner napsal, s uvedením
 *   jména a funkce. Nic neupravovat ani nevymýšlet.
 * - Dokud je seznam prázdný, sekce ukazuje jen nabídku pro firmy (typy
 *   zákazníků, pro které pracujeme) – žádná jména.
 *
 * Příklad položky:
 * {
 *   name: 'Penzion U Lesa',                 // povinné – oficiální název
 *   type: 'Penzion',                        // krátký popis oboru
 *   logo: '/partners/penzion-u-lesa.svg',   // volitelné – soubor do public/partners/
 *   url: 'https://penzion-u-lesa.cz',       // volitelné – web partnera
 *   quote: 'Doslovný text reference…',      // volitelné
 *   person: 'Jana Nováková, majitelka',     // povinné, pokud je quote
 * }
 */
export const PARTNERS = [];

// Pro koho pracujeme – zobrazí se v pruhu, dokud nejsou doplnění partneři.
// Jde o nabídku služeb, ne o tvrzení o konkrétních zákaznících.
export const CLIENT_TYPES = [
  'Firemní areály',
  'Penziony a ubytování',
  'Bytové domy a SVJ',
  'Obce a veřejná zeleň',
  'Realitní kanceláře',
  'Živnostníci a provozovny',
  'Chalupy a rekreační objekty',
  'Správci nemovitostí',
];

export const partnersWithQuote = () => PARTNERS.filter((p) => p.quote && p.person);
