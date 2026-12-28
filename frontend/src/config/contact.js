/**
 * Jediný zdroj pravdy pro kontaktní údaje SeknuTo.cz.
 *
 * Telefon i WhatsApp jedou na stejné číslo (730 588 372) – potvrzeno majitelem.
 * Kdyby se kdykoli rozcházely, stačí změnit WHATSAPP_PHONE a zbytek webu se
 * přizpůsobí sám. Dřív bylo číslo rozepsané v 16 souborech.
 */

// Mezinárodní tvar bez mezer – pro tel: odkazy
export const PHONE_E164 = '+420730588372';
// Lidsky čitelný tvar – pro zobrazení
export const PHONE_DISPLAY = '730 588 372';
// wa.me chce číslo bez plus a bez mezer
export const WHATSAPP_PHONE = '420730588372';

export const EMAIL = 'info@seknuto.cz';

export const TEL_HREF = `tel:${PHONE_E164}`;
export const MAILTO_HREF = `mailto:${EMAIL}`;

// Předvyplněná zpráva do WhatsAppu – zákazník nemusí přemýšlet, čím začít
export const WHATSAPP_DEFAULT_TEXT = 'Dobrý den, mám zájem o zahradní práce. Lokalita: ';

export const whatsappHref = (text = WHATSAPP_DEFAULT_TEXT) =>
  `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(text)}`;

export const WHATSAPP_HREF = whatsappHref();

// Sociální důkaz – drženo v configu, ať se dá po nových recenzích snadno přepsat
// Stav na Firmy.cz k 28. 12. 2026: 4,5 z 5, 17 hodnocení. Při změně upravit i public/llms.txt.
export const REVIEWS = {
  rating: 4.5,
  count: 17,
  url: 'https://www.firmy.cz/detail/13988364-seknuto-cz-dvur-kralove-nad-labem.html',
  label: 'Firmy.cz',
};

// Náhled nejnovějších recenzí z Firmy.cz – DOSLOVNĚ, jak je zákazníci napsali
// (jen zalomení řádků sloučená). Nic neupravovat, nevybírat jen „hezké“ věty
// a nevymýšlet: přepisujeme vždy celé nejnovější recenze, jak je ukazuje
// Firmy.cz. Jméno jako na Firmy.cz, u celého jména jen iniciála příjmení.
export const FIRMY_REVIEWS = [
  {
    author: 'Havlikovaala',
    rating: 5,
    date: '31. 10. 2026',
    text: 'Jsem nadšená - jednání, práce a velice příjemný kolektiv, můžu jedině doporučit. Děkuji Havliková',
  },
  {
    author: 'Laanja',
    rating: 5,
    date: '12. 10. 2026',
    text: 'Skvělá zkušenost a skvělý výsledek! Profesionalita: Osobní obhlídka rozsahu a nabídka dodaná přesně v dohodnutém termínu. Rychlost: Termín realizace jsme získali téměř okamžitě. Nasazení: Tým pracoval poctivě od rána do večera. Kvalita: Předání proběhlo hladce a výsledek stojí za to. Ještě jednou moc děkujeme!',
  },
  {
    author: 'Sabina B.',
    rating: 5,
    date: '15. 6. 2026',
    text: 'Velká spokojenost s realizací prací na naší zahradě. Výborná komunikace, kvalitně odvedená práce a spolehlivý přístup. Rádi využijeme služeb i v budoucnu.',
  },
];

// Jak hodnocení zobrazit – všude stejně a vždy s uvedením zdroje
const ratingCz = () => String(REVIEWS.rating).replace('.', ',');
export const RATING_SHORT = `${ratingCz()}/5 na ${REVIEWS.label}`;
export const RATING_LONG = `${ratingCz()}/5 z ${REVIEWS.count} hodnocení na ${REVIEWS.label}`;

export default {
  PHONE_E164, PHONE_DISPLAY, WHATSAPP_PHONE, EMAIL,
  TEL_HREF, MAILTO_HREF, WHATSAPP_HREF, whatsappHref, REVIEWS,
};
