import { Link, useParams } from 'react-router-dom';
import { RATING_LONG, whatsappHref } from '../config/contact';
import { MapPin, MessageCircle, Scissors, Flame, Sprout, TreeDeciduous, Truck, Package, Axe, Leaf } from 'lucide-react';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import { PageHero, SectionHead, FAQ, FinalCTA, CutDivider, SlashList } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow, PhoneIcon } from '../components/brand/Arrow';
import { PHONE, PHONE_HREF, SERVICES, CITIES } from '../components/brand/siteData';
import '../styles/pages/local.css';

const CITY_DATA = {
  'hradec-kralove': {
    name: 'Hradec Králové',
    // Skloňování: „v Hradci Králové“, „do Hradce Králové“
    loc: 'v Hradci Králové',
    gen: 'Hradce Králové',
    distanceKm: 25,
    // Hradec je největší trh v dosahu – stránka má vlastní obsah, ne jen
    // šablonu se jménem města (audit bod 17)
    title: 'Sekání trávy a zahradník Hradec Králové | SeknuTo.cz',
    description: 'Sekání trávy v Hradci Králové a okolí: pravidelná údržba zahrad, jednorázové i přerostlé sekání, úklid trávy v ceně. Prohlídka a nacenění zdarma, odpověď do 24 hodin.',
    intro: [
      'V Hradci Králové sekáme zahrady rodinných domů, předzahrádky, zahrady u novostaveb i větší travnaté plochy. Můžete si objednat jednorázové posečení, například před prodejem domu nebo po dovolené, nebo pravidelnou údržbu, kdy k vám jezdíme podle domluvy zhruba každé dva až tři týdny a vy se o trávník nemusíte starat celou sezónu.',
      'Posečenou trávu vždy uklidíme a odvezeme, případně ji necháme na kompostu. U zanedbaných pozemků si poradíme i s přerostlou trávou a náletem – nejdřív hrubé sekání křovinořezem, pak čistý střih sekačkou.',
    ],
    districts: ['Nový Hradec Králové', 'Slezské Předměstí', 'Pražské Předměstí', 'Moravské Předměstí', 'Malšovice', 'Kukleny', 'Třebeš', 'Plotiště nad Labem', 'Svobodné Dvory', 'Věkoše', 'Předměřice nad Labem', 'Smiřice', 'Černilov', 'Lochenice'],
    extraFaq: [
      { question: 'Jezdíte do všech částí Hradce Králové?', answer: 'Ano – do všech městských částí i do obcí v okolí, například Předměřice nad Labem, Smiřice, Černilov nebo Lochenice. Za dojezd v okruhu 50 km od Dvora Králové nic neúčtujeme.' },
      { question: 'Nabízíte v Hradci Králové celoroční údržbu zahrady?', answer: 'Ano. Celoroční péče zahrnuje pravidelné sekání, jarní a podzimní úklid, stříhání živých plotů, vertikutaci a hnojení. Termíny plánujeme za vás, cenu řekneme předem po bezplatné prohlídce.' },
      { question: 'Jak často sekat trávník v Hradci Králové?', answer: 'V hlavní sezóně od května do července tráva roste nejrychleji a ideální je sekat každé 1–2 týdny. V srpnu a na podzim stačí každé 2–3 týdny. Pravidelný interval domluvíme podle vaší zahrady.' },
    ],
    related: [
      { to: '/kaceni-stromu-hradec-kralove', label: 'Kácení stromů Hradec Králové' },
      { to: '/travni-koberec-hradec-kralove', label: 'Travní koberec Hradec Králové' },
      { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
      { to: '/vertikutace-travniku', label: 'Vertikutace trávníku' },
    ],
  },
  trutnov: {
    name: 'Trutnov',
    // Skloňování: „v Trutnově“, „do Trutnova“
    loc: 'v Trutnově',
    gen: 'Trutnova',
    distanceKm: 20,
    intro: [
      'Trutnov leží v podhůří Krkonoš a zahrady tu často nejsou rovné – svahy u rodinných domů, terasy nebo pozemky na okraji lesa. Na místa, kam se sekačka nedostane, bereme křovinořez, takže posekáme i strmý svah nebo okolí plotu a kamenných zídek.',
      'Jaro tu přichází o něco později než v nížině, první sekání proto domlouváme podle počasí, většinou od konce dubna. Kromě sekání v Trutnově a okolí stříháme živé ploty a túje, čistíme zarostlé pozemky a odvážíme posekanou trávu i větve.',
    ],
    districts: ['Horní Staré Město', 'Poříčí', 'Kryblice', 'Volanov', 'Babí', 'Starý Rokytník', 'Úpice', 'Mladé Buky', 'Pilníkov', 'Rtyně v Podkrkonoší', 'Bílá Třemešná', 'Hajnice'],
    extraFaq: [
      { question: 'Posekáte i strmý svah na zahradě v Trutnově?', answer: 'Ano. Svahy, terasy a místa u plotů sekáme křovinořezem, rovné plochy sekačkou. Při prohlídce se podíváme, jak je svah prudký, a řekneme cenu předem.' },
      { question: 'Kdy v Trutnově začínáte se sekáním?', answer: 'Podle počasí – v podhůří Krkonoš obvykle od konce dubna nebo začátku května. Pravidelné sekání pak jezdíme zhruba každé 2–3 týdny až do podzimu.' },
    ],
    related: [
      { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
      { to: '/strihani-tuji-cena', label: 'Stříhání tújí – cena' },
    ],
  },
  vrchlabi: {
    name: 'Vrchlabí',
    // Skloňování: „ve Vrchlabí“, „do Vrchlabí“
    loc: 've Vrchlabí',
    gen: 'Vrchlabí',
    distanceKm: 25,
    intro: [
      'Ve Vrchlabí a okolí je hodně chalup a rekreačních objektů, kde majitelé nejsou celou sezónu. Sekání u chalupy se dá domluvit na dálku – přes WhatsApp nebo e-mail se dohodneme na přístupu na pozemek a termínech a o zahradu se postaráme, i když nejste na místě.',
      'Kvůli vyšší poloze u Krkonoš roste tráva na jaře později, zato v létě rychle. Pravidelné sekání proto plánujeme podle počasí. Kromě trávy zvládneme i stříhání keřů, úklid zarostlých částí pozemku a odvoz bioodpadu.',
    ],
    districts: ['Podhůří', 'Hořejší Vrchlabí', 'Liščí Kopec', 'Herlíkovice', 'Lánov', 'Kunčice nad Labem', 'Dolní Branná', 'Strážné', 'Prosečné', 'Dolní Kalná', 'Horní Branná'],
    extraFaq: [
      { question: 'Postaráte se o zahradu u chalupy, když tam nejsem?', answer: 'Ano. Přístup na pozemek a termíny domluvíme předem přes WhatsApp nebo e-mail. Pravidelné sekání pak jezdíme podle domluvy, aniž byste museli být na místě.' },
      { question: 'Jezdíte i do vesnic kolem Vrchlabí?', answer: 'Ano – například do Lánova, Kunčic nad Labem, Dolní Branné nebo Strážného. Celé okolí je v našem dojezdu do 50 km od Dvora Králové bez příplatku.' },
    ],
    related: [
      { to: '/udrzba-zahrady', label: 'Údržba zahrady' },
      { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
    ],
  },
  jaromer: {
    name: 'Jaroměř',
    // Skloňování: „v Jaroměři“, „do Jaroměře“
    loc: 'v Jaroměři',
    gen: 'Jaroměře',
    distanceKm: 22,
    intro: [
      'V Jaroměři a Josefově převažují zahrady u rodinných a řadových domů v rovinatém terénu kolem Labe a Úpy. Menší zahradu u nás zvládneme za jednu návštěvu včetně úklidu posekané trávy, větší pozemky a sady si rozdělíme podle domluvy.',
      'Kromě pravidelného sekání v Jaroměři často řešíme zarostlé pozemky po delší pauze – hrubé sekání přerostlé trávy, vyřezání náletů a odvoz. Cenu vždy řekneme předem po prohlídce, ať víte, s čím počítat.',
    ],
    districts: ['Josefov', 'Pražské Předměstí', 'Jakubské Předměstí', 'Cihelny', 'Semonice', 'Dolní Ples', 'Starý Ples', 'Hořenice', 'Česká Skalice', 'Smiřice', 'Rasošky', 'Černožice', 'Velichovky'],
    extraFaq: [
      { question: 'Posekáte i hodně přerostlou zahradu v Jaroměři?', answer: 'Ano. Přerostlou trávu nejdřív posekáme křovinořezem nebo mulčovačem a pak dočistíme sekačkou. Posekanou hmotu odvezeme, takže zahrada zůstane uklizená.' },
      { question: 'Jezdíte i do Josefova a okolních obcí?', answer: 'Ano – do Josefova, Semonic, Plesu i do České Skalice, Smiřic nebo Černožic. Celé okolí Jaroměře je v našem dojezdu bez příplatku.' },
    ],
    related: [
      { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
      { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
    ],
  },
  nachod: {
    name: 'Náchod',
    // Skloňování: „v Náchodě“, „do Náchoda“
    loc: 'v Náchodě',
    gen: 'Náchoda',
    distanceKm: 30,
    intro: [
      'Náchod je na hraně našeho dojezdu, proto zakázky v Náchodě a okolí plánujeme tak, abychom spojili víc zahrad v jednom dni. Díky tomu nic za dojezd neúčtujeme a pravidelné sekání zvládneme zhruba každé 2–3 týdny.',
      'Kopcovitý terén kolem Náchoda znamená svahy, na které bereme křovinořez. Kromě sekání stříháme živé ploty a túje, prořezáváme keře a uklízíme zarostlé části pozemků – vždy s odvozem a ekologickou likvidací odpadu.',
    ],
    districts: ['Staré Město nad Metují', 'Bražec', 'Plhov', 'Běloves', 'Dobrošov', 'Babí', 'Lipí', 'Pavlišov', 'Velké Poříčí', 'Hronov', 'Nové Město nad Metují', 'Kramolna', 'Studnice', 'Vysokov'],
    extraFaq: [
      { question: 'Účtujete si za dojezd do Náchoda?', answer: 'Ne. Náchod je v našem dojezdu do 50 km od Dvora Králové, takže dojezd se neplatí. Zakázky v okolí plánujeme dohromady, abychom jezdili efektivně.' },
      { question: 'Stříháte v Náchodě i živé ploty a túje?', answer: 'Ano. Stříháme túje, habry i jiné živé ploty, prořezáváme keře a odstřižky odvezeme. Cenu řekneme předem – stačí poslat fotku přes WhatsApp.' },
    ],
    related: [
      { to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a kácení stromů' },
      { to: '/strihani-tuji-cena', label: 'Stříhání tújí – cena' },
    ],
  },
  hostinne: {
    name: 'Hostinné',
    // Skloňování: „v Hostinném“, „do Hostinného“
    loc: 'v Hostinném',
    gen: 'Hostinného',
    distanceKm: 18,
    intro: [
      'Hostinné máme z Dvora Králové blízko, takže sem jezdíme pohodlně i na menší zakázky. Sekáme zahrady u rodinných domů, předzahrádky i větší travnaté plochy a sady v okolí Labe.',
      'Mnoho zákazníků v Hostinném a okolních obcích chce zahradu jednou za čas kompletně uklidit – posekat, prostříhat keře a odvézt odpad. To zvládneme najednou při jedné návštěvě, cenu domluvíme předem po prohlídce.',
    ],
    districts: ['Chotěvice', 'Prosečné', 'Rudník', 'Dolní Olešnice', 'Klášterská Lhota', 'Bílá Třemešná', 'Dolní Kalná', 'Kunčice nad Labem'],
    extraFaq: [
      { question: 'Uděláte v Hostinném kompletní úklid zahrady najednou?', answer: 'Ano. Při jedné návštěvě posekáme trávu, prostříháme keře a živé ploty a všechno odvezeme. Rozsah a cenu domluvíme předem po prohlídce zdarma.' },
      { question: 'Jezdíte i na menší zahrady?', answer: 'Ano. Hostinné máme blízko, takže se vyplatí i menší zahrada nebo předzahrádka. Pravidelné sekání pak jezdíme podle domluvy.' },
    ],
    related: [
      { to: '/udrzba-zahrady', label: 'Údržba zahrady' },
      { to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a kácení stromů' },
    ],
  },
  horice: {
    name: 'Hořice',
    loc: 'v Hořicích',
    gen: 'Hořic',
    distanceKm: 20,
    title: 'Sekání trávy a zahradník Hořice – zahrady i sady | SeknuTo.cz',
    description: 'Sekání trávy v Hořicích a okolí: zahrady rodinných domů, sady a větší louky, stříhání tújí a úklid. Prohlídka a nacenění zdarma, odpověď do 24 hodin.',
    intro: [
      'Hořice a okolí Podkrkonoší jsou krajem ovocných sadů, zahrad u rodinných domů a menších luk. Sekáme tu běžné trávníky sekačkou i vyšší porosty v sadech a na loukách křovinořezem a mulčovačem – tak, aby se mezi stromy dalo projít a tráva nedusila mladé výsadby.',
      'Do Hořic to máme ze Dvora Králové kousek, takže se vyplatí i jednorázová zakázka. Kromě sekání tu často stříháme túje a živé ploty, prořezáváme ovocné stromy a uklízíme zahrady na jaře a na podzim, vždy s odvozem odpadu.',
    ],
    districts: ['Libonice', 'Březovice', 'Chlum', 'Doubrava', 'Lukavec', 'Dachovy', 'Bašnice', 'Miletín', 'Lázně Bělohrad', 'Ostroměř', 'Holovousy', 'Jeřice', 'Sobčice'],
    extraFaq: [
      { question: 'Posekáte i trávu v ovocném sadu v Hořicích?', answer: 'Ano. Trávu mezi stromy sečeme sekačkou nebo křovinořezem, vyšší porost mulčovačem, a dáváme pozor na kmeny a mladé výsadby. Rozsah a cenu domluvíme po prohlídce zdarma.' },
      { question: 'Jezdíte i do obcí kolem Hořic?', answer: 'Ano – například do Miletína, Lázní Bělohrad, Ostroměře nebo Holovous. Celé okolí je v našem dojezdu do 50 km od Dvora Králové bez příplatku.' },
    ],
    related: [
      { to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a ořez stromů' },
      { to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' },
    ],
  },
  jicin: {
    name: 'Jičín',
    loc: 'v Jičíně',
    gen: 'Jičína',
    distanceKm: 35,
    title: 'Sekání trávy a zahradník Jičín | SeknuTo.cz',
    description: 'Sekání trávy v Jičíně a okolí Českého ráje: pravidelná údržba, přerostlá tráva, chalupy a rekreační objekty. Prohlídka a nacenění zdarma, cena předem.',
    intro: [
      'Jičín je branou Českého ráje a v okolí je spousta chalup a rekreačních objektů, kam majitelé jezdí jen na víkendy. Pravidelné sekání u chalupy se dá domluvit celé na dálku – přístup na pozemek a termíny si dohodneme přes WhatsApp a po každém sekání vám pošleme zprávu.',
      'Zakázky v Jičíně a okolí plánujeme do ucelených dnů, abychom jezdili efektivně a nemuseli účtovat dojezd. Kromě sekání trávy zvládneme i vyčištění zarostlého pozemku po delší pauze, stříhání živých plotů a odvoz bioodpadu.',
    ],
    districts: ['Holín', 'Kbelnice', 'Valdice', 'Popovice', 'Robousy', 'Ostružno', 'Kněžnice', 'Libáň', 'Sobotka', 'Úlibice', 'Dílce', 'Železnice', 'Kopidlno'],
    extraFaq: [
      { question: 'Postaráte se o chalupu v Českém ráji, když tam nejsem?', answer: 'Ano. Přístup na pozemek a termíny domluvíme přes WhatsApp nebo e-mail a sekáme pravidelně i bez vaší přítomnosti. Po sekání vám můžeme poslat fotku.' },
      { question: 'Účtujete si dojezd do Jičína?', answer: 'Ne. Jičín je v našem dojezdu do 50 km od Dvora Králové. Zakázky v okolí spojujeme do jednoho dne, takže dojezd neplatíte.' },
    ],
    related: [
      { to: '/pravidelne-sekani-travy', label: 'Pravidelné sekání trávy' },
      { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
    ],
  },
  'ceska-skalice': {
    name: 'Česká Skalice',
    loc: 'v České Skalici',
    gen: 'České Skalice',
    distanceKm: 25,
    intro: [
      'Česká Skalice a okolí Babiččina údolí jsou plné rodinných domů se zahradami, chalup a starších usedlostí s velkými travnatými plochami a ovocnými stromy. Sekáme tu zahrady pravidelně i jednorázově, zvládneme i vysokou trávu na pozemcích, které se pár let nesekaly.',
      'Kromě sekání v České Skalici stříháme živé ploty a túje, řežeme ovocné stromy a uklízíme zahrady na jaře i na podzim. Odpad vždy odvezeme, takže po nás zůstane uklizeno.',
    ],
    districts: ['Malá Skalice', 'Zlíč', 'Rýzmburk', 'Ratibořice', 'Studnice', 'Říkov', 'Velká Jesenice', 'Šonov', 'Provodov-Šonov', 'Rychnovek', 'Jasenná', 'Vysokov'],
    extraFaq: [
      { question: 'Posekáte i velkou zahradu u chalupy v okolí České Skalice?', answer: 'Ano. Větší travnaté plochy a sady sečeme sekačkou i křovinořezem, vysoký porost mulčovačem. Pravidelné sekání u chalupy domluvíme i na dálku přes WhatsApp.' },
      { question: 'Jezdíte i do obcí kolem České Skalice?', answer: 'Ano – například do Zlíče, Studnice, Říkova nebo Velké Jesenice. Celé okolí je v našem dojezdu do 50 km od Dvora Králové bez příplatku.' },
    ],
    related: [
      { to: '/rez-ovocnych-stromu', label: 'Řez ovocných stromů' },
      { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
    ],
  },
  'nova-paka': {
    name: 'Nová Paka',
    loc: 'v Nové Pace',
    gen: 'Nové Paky',
    distanceKm: 27,
    intro: [
      'Nová Paka leží v podhůří Krkonoš a mnoho zahrad je tu svažitých nebo terasovitých. Rovné plochy sečeme sekačkou, svahy a místa u zídek a plotů křovinořezem, aby byla zahrada upravená celá, ne jen tam, kam se dá dojet.',
      'Jaro tu přichází o něco později, první sekání proto domlouváme podle počasí. V Nové Pace a okolí kromě sekání stříháme túje a živé ploty, kácíme stromy u domů a uklízíme zarostlé pozemky včetně odvozu.',
    ],
    districts: ['Heřmanice', 'Pod Šibeníkem', 'Vrchovina', 'Štikov', 'Radim', 'Pecka', 'Stará Paka', 'Lázně Bělohrad', 'Kumburský Újezd', 'Úbislavice', 'Slemeno', 'Vidochov'],
    extraFaq: [
      { question: 'Posekáte i svažitou zahradu v Nové Pace?', answer: 'Ano. Svahy a terasy sečeme křovinořezem, rovné části sekačkou. Při prohlídce posoudíme sklon a řekneme cenu předem.' },
      { question: 'Kdy v Nové Pace začínáte sekat?', answer: 'Podle počasí, v podhůří obvykle od konce dubna. Pravidelné sekání pak jezdíme podle domluvy až do podzimu.' },
    ],
    related: [
      { to: '/kaceni-stromu', label: 'Kácení stromů' },
      { to: '/strihani-tuji-cena', label: 'Stříhání tújí – cena' },
    ],
  },
  upice: {
    name: 'Úpice',
    loc: 'v Úpici',
    gen: 'Úpice',
    distanceKm: 20,
    intro: [
      'Úpice máme ze Dvora Králové kousek, takže sem jezdíme pravidelně i na menší zakázky. Sekáme zahrady rodinných domů v údolí Úpy i na kopcích nad městem, předzahrádky u řadovek a travnaté plochy u bytových domů.',
      'Hodně zákazníků v Úpici chce zahradu jednou za čas kompletně uklidit – posekat, ostříhat keře, shrabat listí a odvézt odpad. To zvládneme při jedné návštěvě. Pro bytové domy a firmy nabízíme i pravidelnou údržbu zeleně.',
    ],
    districts: ['Horní Úpice', 'Radeč', 'Lhota za Červeným Kostelcem', 'Suchovršice', 'Batňovice', 'Malé Svatoňovice', 'Velké Svatoňovice', 'Havlovice', 'Rtyně v Podkrkonoší', 'Hořičky'],
    extraFaq: [
      { question: 'Uděláte v Úpici i úklid zahrady najednou?', answer: 'Ano. Při jedné návštěvě posekáme trávu, ostříháme keře, shrabeme listí a vše odvezeme. Rozsah domluvíme předem na bezplatné prohlídce.' },
      { question: 'Staráte se v Úpici i o zeleň u bytových domů?', answer: 'Ano. Pro SVJ a správce domů domlouváme pravidelnou údržbu na celou sezónu s fakturou na IČO.' },
    ],
    related: [
      { to: '/hrabani-listi', label: 'Hrabání listí a podzimní úklid' },
      { to: '/udrzba-zelene-pro-firmy', label: 'Údržba zeleně pro firmy a SVJ' },
    ],
  },
  hronov: {
    name: 'Hronov',
    loc: 'v Hronově',
    gen: 'Hronova',
    distanceKm: 32,
    intro: [
      'Hronov a údolí Metuje jsou na okraji našeho dojezdu, proto zakázky tady plánujeme do ucelených dnů spolu s Náchodem a okolím. Díky tomu si neúčtujeme dojezd a pravidelné sekání zvládneme v domluveném intervalu.',
      'Zahrady kolem Hronova bývají členité, s kamennými zídkami, svahy a vzrostlými stromy. Kromě sekání tu stříháme živé ploty, ořezáváme a kácíme stromy a čistíme zarostlé části pozemků – vždy s odvozem odpadu.',
    ],
    districts: ['Velký Dřevíč', 'Malý Dřevíč', 'Zbečník', 'Rokytník', 'Žabokrky', 'Velké Poříčí', 'Police nad Metují', 'Machov', 'Hlavňov', 'Vysoká Srbská', 'Kramolna', 'Náchod'],
    extraFaq: [
      { question: 'Účtujete si dojezd do Hronova?', answer: 'Ne. Hronov je v našem dojezdu do 50 km od Dvora Králové. Zakázky v okolí spojujeme do jednoho dne, takže dojezd neplatíte.' },
      { question: 'Kácíte v Hronově i stromy u domu?', answer: 'Ano, i rizikově po částech. Nejprve posoudíme strom a okolí na prohlídce a poradíme, jestli je potřeba povolení.' },
    ],
    related: [
      { to: '/sekani-travy-nachod', label: 'Sekání trávy Náchod' },
      { to: '/kaceni-stromu', label: 'Kácení stromů' },
    ],
  },
  smirice: {
    name: 'Smiřice',
    loc: 've Smiřicích',
    gen: 'Smiřic',
    distanceKm: 25,
    intro: [
      'Smiřice leží na Labi mezi Jaroměří a Hradcem Králové v rovinatém terénu, kde jsou zahrady rodinných domů, novostavby i větší pozemky a sady. Sekáme tu pravidelně i jednorázově a u novostaveb pomáháme s pokládkou travního koberce a založením zahrady.',
      'Rovinaté pozemky u řeky rychle zarůstají, pokud se pár týdnů nesečou. Přerostlou trávu a buřeň nejdřív hrubě posekáme křovinořezem nebo mulčovačem a pak plochu dočistíme sekačkou, aby trávník znovu vypadal upraveně.',
    ],
    districts: ['Rodov', 'Trotina', 'Holohlavy', 'Černožice', 'Neděliště', 'Lochenice', 'Předměřice nad Labem', 'Hořiněves', 'Račice nad Trotinou', 'Sendražice', 'Rasošky', 'Jaroměř'],
    extraFaq: [
      { question: 'Položíte ve Smiřicích travní koberec u novostavby?', answer: 'Ano. Připravíme podloží, položíme travní koberec nebo založíme trávník ze semene a poradíme se zálivkou. Cenu řekneme po prohlídce zdarma.' },
      { question: 'Jezdíte i do obcí kolem Smiřic?', answer: 'Ano – například do Holohlav, Černožic, Lochenic nebo Předměřic nad Labem. Celé okolí je v našem dojezdu bez příplatku.' },
    ],
    related: [
      { to: '/pokladani-travniku', label: 'Pokládání trávníku' },
      { to: '/sekani-travy-hradec-kralove', label: 'Sekání trávy Hradec Králové' },
    ],
  },
};

// PageHero kreslí `facts` před children – tady chceme vlastní CTA nad fakty
const HeroFacts = ({ items }) => (
  <div className="b-facts" style={{ marginTop: 44 }}>
    {items.map(([b, t]) => <div className="b-fact" key={t}><b>{b}</b><span>{t}</span></div>)}
  </div>
);

const STEPS = [
  ['Přijedeme se podívat', 'Zdarma a nezávazně. Zhodnotíme stav zahrady na místě.'],
  ['Nacenění na místě', 'Přesnou cenu dostanete přímo při prohlídce – bez čekání.'],
  ['Domluvíme termín', 'Souhlasíte? Domluvíme termín. Nesouhlasíte? Žádný závazek.'],
];

const LocalLandingPage = ({ citySlug: propSlug }) => {
  const params = useParams();
  const slug = propSlug || params.citySlug;
  const city = CITY_DATA[slug];

  if (!city) {
    return (
      <section className="b-sec" style={{ paddingTop: 160, textAlign: 'center' }}>
        <div className="b-wrap">
          <h1 className="b-h2">Stránka nenalezena</h1>
          <p style={{ marginTop: 20 }}><Link to="/" className="b-link">Zpět na hlavní stránku</Link></p>
        </div>
      </section>
    );
  }

  const { name, distanceKm, loc, gen } = city;
  const path = `/sekani-travy-${slug}`;
  const waHref = whatsappHref(`Dobrý den, mám zájem o bezplatnou prohlídku. Lokalita: ${name}. `);

  const faqItems = [
    ...(city.extraFaq || []),
    {
      question: `Jak rychle přijedete do ${gen}?`,
      answer: `Do ${gen} jezdíme pravidelně, ze Dvora Králové nad Labem je to zhruba ${distanceKm} km. Na poptávku odpovídáme do 24 hodin a termín domluvíme podle sezóny a rozsahu práce.`,
    },
    {
      question: `Jaké služby nabízíte ${loc}?`,
      answer: `Sekání trávy (pravidelné i přerostlé), stříhání tújí a živých plotů, ořez a kácení stromů, čištění a úklid zahrad, likvidaci zarostlých pozemků, vertikutaci, pokládku travního koberce, realizace zahrad a odvoz bioodpadu – vše ${loc} a okolí.`,
    },
    {
      question: `Kolik stojí sekání trávy ${loc}?`,
      answer: `Ceny nezveřejňujeme paušálně – každá zahrada je jiná. Přijedeme se podívat zdarma a nezávazně a cenu řekneme předem, bez skrytých poplatků. Pošlete poptávku online, zprávu na WhatsApp nebo zavolejte 730 588 372.`,
    },
  ];

  const services = [
    { icon: Scissors, title: 'Pravidelné sekání trávy', desc: 'Sekání trávníků celou sezónu, s odvozem nebo mulčováním.', to: '/pravidelne-sekani-travy' },
    { icon: Scissors, title: 'Sekání přerostlé trávy', desc: 'Hrubé sekání vysoké trávy a buřeně křovinořezem.', to: '/sekani-prerostle-travy' },
    { icon: TreeDeciduous, title: 'Stříhání tújí a keřů', desc: 'Živé ploty, túje, okrasné keře a ořez stromů.', to: '/strihani-keru-kaceni-stromu' },
    { icon: Axe, title: 'Kácení stromů', desc: 'I rizikové kácení po částech, štěpkování a odvoz.', to: '/kaceni-stromu' },
    { icon: Flame, title: 'Likvidace pozemků', desc: 'Vyčištění zarostlých parcel – křoviny, nálety, vysoká tráva.', to: '/likvidace-pozemku' },
    { icon: Leaf, title: 'Čištění a úklid zahrady', desc: 'Jarní a podzimní úklid, listí, záhony.', to: '/cisteni-zahrady' },
    { icon: Sprout, title: 'Travní koberec a realizace', desc: 'Pokládka trávníku, nové zahrady na klíč.', to: '/pokladani-travniku' },
    { icon: Truck, title: 'Odvoz bioodpadu', desc: 'Nakládka a ekologická likvidace.', to: '/odvoz-bioodpadu' },
    { icon: Package, title: 'Celoroční péče', desc: 'Sezónní balíčky a VIP servis.', to: '/udrzba-zahrady' },
  ];

  const benefits = [
    `Místní firma – jezdíme pravidelně do ${gen}`,
    'Bez příplatku za dojezd v rámci 50 km',
    'Cena jasná před zahájením prací',
    'Rychlá odpověď do 24 hodin',
    'Profesionální vybavení a zkušený tým',
    RATING_LONG,
  ];

  return (
    <div className="local-page" data-testid={`landing-${slug}`}>
      <SEOHead
        title={city.title || `Sekání trávy a zahradník ${name} | SeknuTo.cz`}
        description={city.description || `Sekání trávy ${loc} a okolí: pravidelná údržba, přerostlá tráva, stříhání tújí i úklid zahrad. Bezplatná prohlídka, cena předem. 730 588 372`}
        canonical={`https://seknuto.cz${path}`}
        keywords={`sekání trávy ${name}, zahradník ${name}, zahradnické služby ${name}, údržba trávníku ${name}, stříhání tújí ${name}, kácení stromů ${name}, úklid zahrady ${name}, likvidace pozemků ${name}`}
        schema={[
          SCHEMAS.localLanding({ cityName: name, citySlug: slug }),
          SCHEMAS.faqPage(faqItems),
          SCHEMAS.breadcrumb([
            { name: 'Domů', url: '/' },
            { name: `Sekání trávy ${name}`, url: path },
          ]),
        ]}
      />

      <PageHero
        crumbs={[{ name: `Sekání trávy ${name}` }]}
        eyebrow={`Dvůr Králové – ${name} · ${distanceKm} km`}
        keyword={`Sekání trávy ${name} a okolí`}
        title={<>Rovné pruhy {loc}. <em>Cena předem.</em></>}
        lead={`Místní tým SeknuTo.cz ze Dvora Králové. Sekáme, stříháme, kácíme a uklízíme zahrady ${loc} a okolí. Bezplatná prohlídka, cena vždy předem.`}
        ctas={false}
      >
        <div className="b-ctas" data-track-location="hero">
          <BookLink className="b-btn b-btn-primary magnet">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
          <a className="b-btn b-btn-ghost magnet" href={PHONE_HREF}><PhoneIcon width="18" height="18" /> {PHONE}</a>
          <a className="b-btn b-btn-ghost magnet" href={waHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={18} aria-hidden="true" /> WhatsApp
          </a>
        </div>
        <HeroFacts items={[['Zdarma', 'prohlídka i kalkulace'], [`${distanceKm} km`, 'od Dvora Králové'], ['Předem', 'cena bez skrytých poplatků']]} />
      </PageHero>

      {/* Vlastní obsah města – každé město má vlastní text (audit bod 17) */}
      {city.intro && (
        <section className="b-sec" data-testid="city-intro" aria-labelledby="city-intro-h">
          <div className="b-wrap b-split" style={{ alignItems: 'start' }}>
            <div className="b-prose">
              <span className="b-eyebrow">Místní zahradník</span>
              <h2 className="b-h2" id="city-intro-h" style={{ marginTop: 16 }}>
                Zahradník {loc} – <em>sekání a údržba zahrad.</em>
              </h2>
              {city.intro.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
              {city.related && (
                <p>
                  Mohlo by vás zajímat:{' '}
                  {city.related.map((r, i) => (
                    <span key={r.to}>
                      {i > 0 && ' · '}
                      <Link to={r.to} className="b-link">{r.label}</Link>
                    </span>
                  ))}
                </p>
              )}
            </div>
            {city.districts && (
              <div className="b-card">
                <h3 className="b-h3">Kam jezdíme</h3>
                <p className="b-muted" style={{ marginTop: 8 }}>{name} a obce v okolí – dojezd v rámci 50 km bez příplatku.</p>
                <ul className="b-chips" style={{ marginTop: 18, listStyle: 'none', padding: 0 }}>
                  {city.districts.map((d) => (
                    <li key={d} className="b-chip">
                      <MapPin size={14} style={{ color: 'var(--g)' }} aria-hidden="true" /> {d}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </section>
      )}

      <CutDivider />

      {/* Postup */}
      <section className="b-sec" aria-labelledby="postup-h">
        <div className="b-wrap">
          <SectionHead
            id="postup-h"
            eyebrow="Jak to funguje"
            title={<>Tři kroky. <em>Žádná překvapení.</em></>}
            text={`Fixní ceník nemáme – každá zahrada ${loc} je jiná. Přijedeme, podíváme se a cenu řekneme dřív, než nastartujeme sekačku.`}
          />
          <div className="b-grid-3">
            {STEPS.map(([h, p], i) => (
              <Reveal key={h} delay={i * 80} variant="reveal-scale">
                <div className="b-card" style={{ height: '100%' }}>
                  <span className="b-num" style={{ font: '900 32px/1 Montserrat', color: 'var(--g)' }}>{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="b-h3" style={{ marginTop: 14 }}>{h}</h3>
                  <p className="b-muted" style={{ marginTop: 8 }}>{p}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Služby */}
      <section className="b-sec b-alt b-slant" aria-labelledby="sluzby-h">
        <div className="b-wrap">
          <SectionHead
            id="sluzby-h"
            eyebrow={`Služby ${loc}`}
            title={<>Co vše děláme <em>{loc}.</em></>}
            text="Od pravidelného sekání po vyčištění zarostlého pozemku. Každou zakázku nejdřív osobně prohlédneme a naceníme na míru."
          />
          <div className="b-grid-3">
            {services.map((s, i) => {
              const Icon = s.icon;
              return (
                <Reveal key={s.to} delay={(i % 3) * 80} variant="reveal-cut">
                  <Link to={s.to} className="b-card b-cut-card hover" style={{ height: '100%', display: 'block' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span className="b-bignum">{String(i + 1).padStart(2, '0')}</span>
                      <Icon size={28} style={{ color: 'var(--g)' }} aria-hidden="true" />
                    </div>
                    <h3 className="b-h3" style={{ marginTop: 18 }}>{s.title}</h3>
                    <p className="b-muted" style={{ marginTop: 8 }}>{s.desc}</p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Proč my */}
      <section className="b-sec" aria-labelledby="proc-h">
        <div className="b-wrap b-split">
          <div>
            <span className="b-eyebrow">Proč SeknuTo.cz</span>
            <h2 className="b-h2" id="proc-h" style={{ marginTop: 16 }}>Proč my <em>{loc}.</em></h2>
            <p className="b-lead" style={{ marginTop: 20 }}>
              Základnu máme ve Dvoře Králové nad Labem, zhruba {distanceKm} km od vás. Jezdíme po celém okolí do 50 km – cenu vždy znáte předem.
            </p>
          </div>
          <SlashList ruled items={benefits} />
        </div>
      </section>

      <CutDivider />

      {/* Interní odkazy */}
      <section className="b-sec b-alt" aria-labelledby="odkazy-h">
        <div className="b-wrap">
          <SectionHead
            id="odkazy-h"
            eyebrow="Všechny služby"
            title={<>Co dalšího <em>{loc} uděláme.</em></>}
            text="Podívejte se na detail jednotlivých služeb – vše nabízíme i v okolních městech."
          />
          <div className="b-chips">
            {SERVICES.map((s) => <Link key={s.to} className="b-chip" to={s.to}>{s.name}</Link>)}
            <Link className="b-chip" to="/sluzby">Všechny služby</Link>
          </div>
          <h3 className="b-h3" style={{ marginTop: 48, marginBottom: 18 }}>Sekáme i v dalších městech</h3>
          <div className="b-chips">
            {CITIES.filter((c) => c.to !== path).map((c) => (
              <Link key={c.to} className="b-chip" to={c.to}>Sekání trávy {c.name}</Link>
            ))}
          </div>
        </div>
      </section>

      <FAQ
        items={faqItems.map((f) => ({ q: f.question, a: f.answer }))}
        title={<>Sekání trávy {name}: <em>na co se ptáte.</em></>}
        text="Nenašli jste odpověď? Zavolejte na 730 588 372 nebo napište na WhatsApp."
      />

      <FinalCTA
        q={`Sekání trávy ${name} – bezplatná prohlídka`}
        sub={`Prohlídka a cenová nabídka zdarma · ${name} a okolí · ${distanceKm} km od Dvora Králové nad Labem`}
      />
    </div>
  );
};

export default LocalLandingPage;
