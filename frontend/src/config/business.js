/**
 * Provozní a obchodní údaje, které se na webu zobrazují jako fakta.
 *
 * Všechno tady musí odpovídat skutečnosti – zákon o ochraně spotřebitele
 * zakazuje klamavá tvrzení a vymyšlená hodnocení. Když si nejste jistí,
 * údaj raději vynechte.
 */
import { REVIEWS } from './contact';

// Pracovní doba – JEDINÝ zdroj pro patičku, /kontakt i strukturovaná data.
// Dřív byla rozepsaná na několika místech a formulář tvrdil „Pracujeme 7 dní
// v týdnu", zatímco /kontakt „Neděle zavřeno".
// TODO(majitel): potvrdit skutečnou pracovní dobu a zda se pracuje o víkendu.
export const HOURS = [
  { label: 'Pondělí – Pátek', short: 'Po–Pá', days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens: '08:00', closes: '18:00' },
  { label: 'Sobota', short: 'So', days: ['Saturday'], opens: '09:00', closes: '15:00' },
  { label: 'Neděle', short: 'Ne', days: ['Sunday'], opens: null, closes: null },
];

const hhmm = (t) => t.replace(/^0/, '');
export const hoursText = (h) => (h.opens ? `${hhmm(h.opens)} – ${hhmm(h.closes)}` : 'Zavřeno');

// Krátké shrnutí, např. „Po–Pá 8:00–18:00 · So 9:00–15:00"
export const hoursSummary = () => HOURS
  .filter((h) => h.opens)
  .map((h) => `${h.short} ${hhmm(h.opens)}–${hhmm(h.closes)}`)
  .join(' · ');

export const openingHoursSchema = () => HOURS
  .filter((h) => h.opens)
  .map((h) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: h.days.length === 1 ? h.days[0] : h.days,
    opens: h.opens,
    closes: h.closes,
  }));

// Orientační ceny „od" pro /cenik (audit bod 11 – dotazy „sekání trávy cena"
// a „stříhání tújí cena" mají zobrazení, ale ceník žádné ceny neměl).
// TODO(majitel): doplnit `from` v Kč. Dokud je všude null, tabulka se na webu
// NEZOBRAZÍ – vymyšlená čísla by byla horší než žádná.
export const PRICES = [
  { key: 'mowing', service: 'Sekání trávy', unit: 'm²', from: null },
  { key: 'hedges', service: 'Stříhání tújí a živých plotů', unit: 'bm', from: null },
  { key: 'trees', service: 'Kácení stromů', unit: 'strom', from: null },
  { key: 'clearing', service: 'Likvidace zarostlého pozemku', unit: 'm²', from: null },
  { key: 'biowaste', service: 'Odvoz bioodpadu', unit: 'm³', from: null },
  { key: 'turf', service: 'Pokládka travního koberce', unit: 'm²', from: null },
];

export const publishedPrices = () => PRICES.filter((p) => typeof p.from === 'number' && p.from > 0);

// Vyplněná cena jedné služby (nebo null) – pro tematické stránky
export const priceFor = (key) => publishedPrices().find((p) => p.key === key) || null;

// Počítadla na homepage. `value` se v HTML ukazuje přesně takhle (prerender),
// animace od nuly je jen vizuální efekt.
export const STATS = [
  // TODO(majitel): potvrdit, že „50+" odpovídá skutečnému počtu zákazníků
  { value: '50+', label: 'Spokojených zákazníků' },
  { value: '0 Kč', label: 'Obhlídka a nacenění' },
  { value: '24h', label: 'Odpověď na poptávku' },
  { value: `${String(REVIEWS.rating).replace('.', ',')}★`, label: `Hodnocení na ${REVIEWS.label}` },
];
