/**
 * Provozní a obchodní údaje, které se na webu zobrazují jako fakta.
 *
 * Všechno tady musí odpovídat skutečnosti – zákon o ochraně spotřebitele
 * zakazuje klamavá tvrzení a vymyšlená hodnocení. Když si nejste jistí,
 * údaj raději vynechte.
 */
import { REVIEWS } from './contact';

// Počítadla na homepage. `value` se v HTML ukazuje přesně takhle (prerender),
// animace od nuly je jen vizuální efekt.
export const STATS = [
  // TODO(majitel): potvrdit, že „50+" odpovídá skutečnému počtu zákazníků
  { value: '50+', label: 'Spokojených zákazníků' },
  { value: '0 Kč', label: 'Obhlídka a nacenění' },
  { value: '24h', label: 'Odpověď na poptávku' },
  { value: `${String(REVIEWS.rating).replace('.', ',')}★`, label: `Hodnocení na ${REVIEWS.label}` },
];
