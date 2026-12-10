// Sdílená data veřejného webu (navigace, patička, lokální SEO).
// Kontakty a provozní údaje se berou z config/ – jediný zdroj pravdy.
import { PHONE_DISPLAY, TEL_HREF, EMAIL as CFG_EMAIL, whatsappHref } from '../../config/contact';

export const PHONE = PHONE_DISPLAY;
export const PHONE_HREF = TEL_HREF;
export const WA_HREF = whatsappHref('Dobrý den, mám zájem o bezplatnou prohlídku. Lokalita: ');
export const EMAIL = CFG_EMAIL;

// Hlavní služby (karty, menu)
export const SERVICES = [
  { to: '/pravidelne-sekani-travy', name: 'Sekání trávy', short: 'Pravidelně i jednorázově' },
  { to: '/sekani-prerostle-travy', name: 'Sekání přerostlé trávy', short: 'I po letech bez sekání' },
  { to: '/strihani-keru-kaceni-stromu', name: 'Keře, ploty a túje', short: 'Střih, ořez i tvarování' },
  { to: '/kaceni-stromu', name: 'Kácení stromů', short: 'Bezpečně i rizikově' },
  { to: '/likvidace-pozemku', name: 'Likvidace pozemku', short: 'Zarostlé plochy do čista' },
  { to: '/udrzba-zahrady', name: 'Údržba zahrady', short: 'Pravidelná péče celý rok' },
  { to: '/vertikutace-travniku', name: 'Vertikutace trávníku', short: 'Pryč s mechem a plstí' },
  { to: '/realizace-zahrad', name: 'Realizace zahrad', short: 'Od návrhu po hotovo' },
];

// Všechny služby a témata (patička – interní prolinkování pro SEO)
export const ALL_SERVICES = [
  { to: '/pravidelne-sekani-travy', name: 'Sekání trávy' },
  { to: '/sekani-travy-cena', name: 'Sekání trávy – cena' },
  { to: '/sekani-prerostle-travy', name: 'Sekání přerostlé trávy' },
  { to: '/strihani-keru-kaceni-stromu', name: 'Stříhání keřů a tújí' },
  { to: '/strihani-tuji-cena', name: 'Stříhání tújí – cena' },
  { to: '/kaceni-stromu', name: 'Kácení stromů' },
  { to: '/likvidace-naletu', name: 'Likvidace náletů' },
  { to: '/likvidace-pozemku', name: 'Likvidace zarostlých pozemků' },
  { to: '/cisteni-zahrady', name: 'Čištění a úklid zahrady' },
  { to: '/vertikutace-travniku', name: 'Vertikutace trávníku' },
  { to: '/realizace-zahrad', name: 'Realizace zahrad' },
  { to: '/pokladani-travniku', name: 'Pokládání trávníku' },
  { to: '/udrzba-zahrady', name: 'Údržba zahrady' },
  { to: '/odvoz-bioodpadu', name: 'Odvoz bioodpadu' },
  { to: '/hrabani-listi', name: 'Hrabání listí' },
  { to: '/rez-ovocnych-stromu', name: 'Řez ovocných stromů' },
  { to: '/uklid-snehu', name: 'Úklid sněhu' },
  { to: '/udrzba-zelene-pro-firmy', name: 'Pro firmy a SVJ' },
];

export const CITIES = [
  { to: '/sekani-travy-dvur-kralove', name: 'Dvůr Králové' },
  { to: '/sekani-travy-hradec-kralove', name: 'Hradec Králové' },
  { to: '/sekani-travy-trutnov', name: 'Trutnov' },
  { to: '/sekani-travy-jaromer', name: 'Jaroměř' },
  { to: '/sekani-travy-nachod', name: 'Náchod' },
  { to: '/sekani-travy-vrchlabi', name: 'Vrchlabí' },
  { to: '/sekani-travy-hostinne', name: 'Hostinné' },
  { to: '/sekani-travy-horice', name: 'Hořice' },
  { to: '/sekani-travy-jicin', name: 'Jičín' },
  { to: '/sekani-travy-ceska-skalice', name: 'Česká Skalice' },
  { to: '/sekani-travy-nova-paka', name: 'Nová Paka' },
  { to: '/sekani-travy-upice', name: 'Úpice' },
  { to: '/sekani-travy-hronov', name: 'Hronov' },
  { to: '/sekani-travy-smirice', name: 'Smiřice' },
];

export const BLOG_LINKS = [
  { to: '/blog/jak-spravne-sekat-travu', name: 'Jak správně sekat trávu' },
  { to: '/blog/prerostla-trava-jak-sekat-postup-zachrana', name: 'Jak sekat přerostlou trávu' },
  { to: '/blog/proc-roste-mech-v-travniku', name: 'Proč roste mech v trávníku' },
  { to: '/blog/travnik-po-zime-oziveni-jaro-postup', name: 'Trávník po zimě' },
];

export const NAV = [
  { to: '/sluzby', label: 'Služby', dropdown: true },
  { to: '/cenik', label: 'Ceník' },
  { to: '/nase-prace', label: 'Naše práce' },
  { to: '/blog', label: 'Blog' },
  { to: '/o-nas', label: 'O nás' },
  { to: '/kontakt', label: 'Kontakt' },
];

export const BAND_A = ['Sekání trávy', 'Střih keřů', 'Kácení stromů', 'Čištění pozemků', 'Vertikutace', 'Odvoz bioodpadu'];
export const BAND_B = ['Bezplatná prohlídka', 'Cena předem', 'Dvůr Králové', 'Trutnov', 'Jaroměř', 'Hradec Králové', 'Do 50 km'];
