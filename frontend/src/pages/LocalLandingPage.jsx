import { Link, useParams } from 'react-router-dom';
import { RATING_LONG } from '../config/contact';
import { 
  CheckCircle, ArrowRight, Phone, MessageCircle, MapPin, 
  Star, Shield, Clock, Zap, Scissors, Flame, Sprout, TreeDeciduous, Truck, Package, Axe, Leaf
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Card, CardContent } from '../components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../components/ui/accordion';
import { TrustLine } from '../components/TrustLine';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';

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
    description: 'Sekání trávy v Hradci Králové a okolí: pravidelná údržba zahrad, jednorázové i přerostlé sekání, úklid trávy v ceně. Obhlídka a nacenění zdarma, odpověď do 24 hodin.',
    intro: [
      'V Hradci Králové sekáme zahrady rodinných domů, předzahrádky, zahrady u novostaveb i větší travnaté plochy. Můžete si objednat jednorázové posečení, například před prodejem domu nebo po dovolené, nebo pravidelnou údržbu, kdy k vám jezdíme podle domluvy zhruba každé dva až tři týdny a vy se o trávník nemusíte starat celou sezónu.',
      'Posečenou trávu vždy uklidíme a odvezeme, případně ji necháme na kompostu. U zanedbaných pozemků si poradíme i s přerostlou trávou a náletem – nejdřív hrubé sekání křovinořezem, pak čistý střih sekačkou.',
    ],
    districts: ['Nový Hradec Králové', 'Slezské Předměstí', 'Pražské Předměstí', 'Moravské Předměstí', 'Malšovice', 'Kukleny', 'Třebeš', 'Plotiště nad Labem', 'Svobodné Dvory', 'Věkoše', 'Předměřice nad Labem', 'Smiřice', 'Černilov', 'Lochenice'],
    extraFaq: [
      { question: 'Jezdíte do všech částí Hradce Králové?', answer: 'Ano – do všech městských částí i do obcí v okolí, například Předměřice nad Labem, Smiřice, Černilov nebo Lochenice. Za dojezd v okruhu 50 km od Dvora Králové nic neúčtujeme.' },
      { question: 'Nabízíte v Hradci Králové celoroční údržbu zahrady?', answer: 'Ano. Celoroční péče zahrnuje pravidelné sekání, jarní a podzimní úklid, stříhání živých plotů, vertikutaci a hnojení. Termíny plánujeme za vás, cenu řekneme předem po bezplatné obhlídce.' },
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
      { question: 'Posekáte i strmý svah na zahradě v Trutnově?', answer: 'Ano. Svahy, terasy a místa u plotů sekáme křovinořezem, rovné plochy sekačkou. Při obhlídce se podíváme, jak je svah prudký, a řekneme cenu předem.' },
      { question: 'Kdy v Trutnově začínáte se sekáním?', answer: 'Podle počasí – v podhůří Krkonoš obvykle od konce dubna nebo začátku května. Pravidelné sekání pak jezdíme zhruba každé 2–3 týdny až do podzimu.' },
    ],
    related: [
      { to: '/kaceni-stromu-trutnov', label: 'Kácení stromů Trutnov' },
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
      'Kromě pravidelného sekání v Jaroměři často řešíme zarostlé pozemky po delší pauze – hrubé sekání přerostlé trávy, vyřezání náletů a odvoz. Cenu vždy řekneme předem po obhlídce, ať víte, s čím počítat.',
    ],
    districts: ['Josefov', 'Pražské Předměstí', 'Jakubské Předměstí', 'Cihelny', 'Semonice', 'Dolní Ples', 'Starý Ples', 'Hořenice', 'Česká Skalice', 'Smiřice', 'Rasošky', 'Černožice', 'Velichovky'],
    extraFaq: [
      { question: 'Posekáte i hodně přerostlou zahradu v Jaroměři?', answer: 'Ano. Přerostlou trávu nejdřív posekáme křovinořezem nebo mulčovačem a pak dočistíme sekačkou. Posekanou hmotu odvezeme, takže zahrada zůstane uklizená.' },
      { question: 'Jezdíte i do Josefova a okolních obcí?', answer: 'Ano – do Josefova, Semonic, Plesu i do České Skalice, Smiřic nebo Černožic. Celé okolí Jaroměře je v našem dojezdu bez příplatku.' },
    ],
    related: [
      { to: '/kaceni-stromu-jaromer', label: 'Kácení stromů Jaroměř' },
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
      'Mnoho zákazníků v Hostinném a okolních obcích chce zahradu jednou za čas kompletně uklidit – posekat, prostříhat keře a odvézt odpad. To zvládneme najednou při jedné návštěvě, cenu domluvíme předem po obhlídce.',
    ],
    districts: ['Chotěvice', 'Prosečné', 'Rudník', 'Dolní Olešnice', 'Klášterská Lhota', 'Bílá Třemešná', 'Dolní Kalná', 'Kunčice nad Labem'],
    extraFaq: [
      { question: 'Uděláte v Hostinném kompletní úklid zahrady najednou?', answer: 'Ano. Při jedné návštěvě posekáme trávu, prostříháme keře a živé ploty a všechno odvezeme. Rozsah a cenu domluvíme předem po obhlídce zdarma.' },
      { question: 'Jezdíte i na menší zahrady?', answer: 'Ano. Hostinné máme blízko, takže se vyplatí i menší zahrada nebo předzahrádka. Pravidelné sekání pak jezdíme podle domluvy.' },
    ],
    related: [
      { to: '/udrzba-zahrady', label: 'Údržba zahrady' },
      { to: '/strihani-tuji-cena', label: 'Stříhání tújí a živých plotů' },
    ],
  },
  horice: {
    name: 'Hořice',
    loc: 'v Hořicích',
    gen: 'Hořic',
    distanceKm: 20,
    title: 'Sekání trávy a zahradník Hořice – zahrady i sady | SeknuTo.cz',
    description: 'Sekání trávy v Hořicích a okolí: zahrady rodinných domů, sady a větší louky, stříhání tújí a úklid. Obhlídka a nacenění zdarma, odpověď do 24 hodin.',
    intro: [
      'Hořice a okolí Podkrkonoší jsou krajem ovocných sadů, zahrad u rodinných domů a menších luk. Sekáme tu běžné trávníky sekačkou i vyšší porosty v sadech a na loukách křovinořezem a mulčovačem – tak, aby se mezi stromy dalo projít a tráva nedusila mladé výsadby.',
      'Do Hořic to máme ze Dvora Králové kousek, takže se vyplatí i jednorázová zakázka. Kromě sekání tu často stříháme túje a živé ploty, prořezáváme ovocné stromy a uklízíme zahrady na jaře a na podzim, vždy s odvozem odpadu.',
    ],
    districts: ['Libonice', 'Březovice', 'Chlum', 'Doubrava', 'Lukavec', 'Dachovy', 'Bašnice', 'Miletín', 'Lázně Bělohrad', 'Ostroměř', 'Holovousy', 'Jeřice', 'Sobčice'],
    extraFaq: [
      { question: 'Posekáte i trávu v ovocném sadu v Hořicích?', answer: 'Ano. Trávu mezi stromy sečeme sekačkou nebo křovinořezem, vyšší porost mulčovačem, a dáváme pozor na kmeny a mladé výsadby. Rozsah a cenu domluvíme po obhlídce zdarma.' },
      { question: 'Jezdíte i do obcí kolem Hořic?', answer: 'Ano – například do Miletína, Lázní Bělohrad, Ostroměře nebo Holovous. Celé okolí je v našem dojezdu do 50 km od Dvora Králové bez příplatku.' },
    ],
    related: [
      { to: '/strihani-tuji-cena', label: 'Stříhání tújí a živých plotů' },
      { to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' },
    ],
  },
  jicin: {
    name: 'Jičín',
    loc: 'v Jičíně',
    gen: 'Jičína',
    distanceKm: 35,
    title: 'Sekání trávy a zahradník Jičín | SeknuTo.cz',
    description: 'Sekání trávy v Jičíně a okolí Českého ráje: pravidelná údržba, přerostlá tráva, chalupy a rekreační objekty. Obhlídka a nacenění zdarma, cena předem.',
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
      { question: 'Posekáte i svažitou zahradu v Nové Pace?', answer: 'Ano. Svahy a terasy sečeme křovinořezem, rovné části sekačkou. Při obhlídce posoudíme sklon a řekneme cenu předem.' },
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
      { question: 'Uděláte v Úpici i úklid zahrady najednou?', answer: 'Ano. Při jedné návštěvě posekáme trávu, ostříháme keře, shrabeme listí a vše odvezeme. Rozsah domluvíme předem na bezplatné obhlídce.' },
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
      { question: 'Kácíte v Hronově i stromy u domu?', answer: 'Ano, i rizikově po částech. Nejprve posoudíme strom a okolí na obhlídce a poradíme, jestli je potřeba povolení.' },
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
      { question: 'Položíte ve Smiřicích travní koberec u novostavby?', answer: 'Ano. Připravíme podloží, položíme travní koberec nebo založíme trávník ze semene a poradíme se zálivkou. Cenu řekneme po obhlídce zdarma.' },
      { question: 'Jezdíte i do obcí kolem Smiřic?', answer: 'Ano – například do Holohlav, Černožic, Lochenic nebo Předměřic nad Labem. Celé okolí je v našem dojezdu bez příplatku.' },
    ],
    related: [
      { to: '/pokladani-travniku', label: 'Pokládání trávníku' },
      { to: '/sekani-travy-hradec-kralove', label: 'Sekání trávy Hradec Králové' },
    ],
  },
};

const LocalLandingPage = ({ citySlug: propSlug }) => {
  const params = useParams();
  const slug = propSlug || params.citySlug;
  const city = CITY_DATA[slug];

  if (!city) {
    return (
      <div className="min-h-screen pt-24 text-center">
        <h1 className="text-2xl font-bold">Stránka nenalezena</h1>
        <Link to="/" className="text-[#3FA34D] mt-4 inline-block">Zpět na hlavní stránku</Link>
      </div>
    );
  }

  const { name, distanceKm, loc, gen } = city;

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
    { icon: TreeDeciduous, title: 'Stříhání tújí a keřů', desc: 'Živé ploty, túje, okrasné keře a ořez stromů.', to: '/strihani-tuji-cena' },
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
    <div className="min-h-screen pt-16" data-testid={`landing-${slug}`}>
      <SEOHead
        title={city.title || `Sekání trávy a zahradník ${name} | SeknuTo.cz`}
        description={city.description || `Profesionální sekání trávy ${loc} a okolí. Bezplatná prohlídka a kalkulace zdarma. Místní tým ze Dvora Králové. 730 588 372`}
        canonical={`https://seknuto.cz/sekani-travy-${slug}`}
        keywords={`sekání trávy ${name}, zahradník ${name}, zahradnické služby ${name}, údržba trávníku ${name}, stříhání tújí ${name}, kácení stromů ${name}, úklid zahrady ${name}, likvidace pozemků ${name}`}
        schema={[
          SCHEMAS.localLanding({ cityName: name, citySlug: slug }),
          SCHEMAS.faqPage(faqItems),
          SCHEMAS.breadcrumb([
            { name: 'Úvod', url: '/' },
            { name: `Sekání trávy ${name}`, url: `/sekani-travy-${slug}` },
          ]),
        ]}
      />

      {/* Hero */}
      <section className="py-12 bg-gradient-to-b from-[#F0FDF4] to-white">
        <Reveal className="max-w-4xl mx-auto px-4 text-center">
          <div className="inline-flex items-center gap-2 bg-white border border-[#3FA34D]/30 rounded-full px-4 py-1.5 mb-4">
            <MapPin className="w-4 h-4 text-[#3FA34D]" />
            <span className="text-sm font-medium text-[#3FA34D]">Dvůr Králové → {name} ({distanceKm} km)</span>
          </div>
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Sekání trávy {name} a okolí
          </h1>
          <p className="text-gray-600 max-w-2xl mx-auto mb-6 text-base sm:text-lg">
            Místní tým SeknuTo.cz ze Dvora Králové. Sekáme, stříháme, kácíme a uklízíme zahrady {loc} a okolí.
            Bezplatná prohlídka, cena vždy předem.
          </p>
          <TrustLine className="mb-5" />
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/rezervace">
              <Button size="lg" className="bg-[#3FA34D] hover:bg-[#2d7a38] text-white rounded-full px-8 h-14 text-base font-bold shadow-lg">
                Objednat bezplatnou prohlídku
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <a href="https://wa.me/420730588372" target="_blank" rel="noopener noreferrer">
              <Button size="lg" variant="outline" className="border-2 border-[#2E8B3E] text-[#2E8B3E] hover:bg-[#F0FDF4] rounded-full px-8 h-14 text-base font-bold">
                <MessageCircle className="w-5 h-5 mr-2" />
                WhatsApp: 730 588 372
              </Button>
            </a>
          </div>
        </Reveal>
      </section>

      {/* Vlastní obsah města – každé město má vlastní text (audit bod 17) */}
      {city.intro && (
        <section className="py-10 bg-white" data-testid="city-intro">
          <div className="max-w-3xl mx-auto px-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-4" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Zahradník {loc} – sekání a údržba zahrad
            </h2>
            {city.intro.map((p) => (
              <p key={p.slice(0, 32)} className="text-gray-700 leading-relaxed mb-4">{p}</p>
            ))}
            {city.districts && (
              <>
                <h3 className="font-bold text-gray-900 mt-6 mb-3">Kam jezdíme</h3>
                <ul className="flex flex-wrap gap-2">
                  {city.districts.map((d) => (
                    <li key={d} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#F0FDF4] text-sm text-[#1B4332]">
                      <MapPin className="w-3.5 h-3.5 text-[#3FA34D]" aria-hidden="true" />{d}
                    </li>
                  ))}
                </ul>
              </>
            )}
            {city.related && (
              <p className="mt-6 text-gray-700">
                Mohlo by vás zajímat:{' '}
                {city.related.map((r, i) => (
                  <span key={r.to}>
                    {i > 0 && ' · '}
                    <Link to={r.to} className="font-semibold text-[#2E8B3E] hover:underline">{r.label}</Link>
                  </span>
                ))}
              </p>
            )}
          </div>
        </section>
      )}

      {/* 3 Steps */}
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <Reveal>
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-10" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Jak to funguje
            </h2>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { num: '01', title: 'Přijedeme se podívat', desc: 'Zdarma a nezávazně. Zhodnotíme stav zahrady na místě.' },
              { num: '02', title: 'Nacenění na místě', desc: 'Přesnou cenu dostanete přímo při prohlídce – bez čekání.' },
              { num: '03', title: 'Domluvíme termín', desc: 'Souhlasíte? Domluvíme termín. Nesouhlasíte? Žádný závazek.' },
            ].map((step, idx) => (
              <Reveal key={step.num} delay={(idx % 3) * 100} variant="reveal-scale" className="text-center">
                <div className="w-14 h-14 bg-[#3FA34D] rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <span className="text-white font-bold text-lg">{step.num}</span>
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-sm text-gray-500">{step.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4">
          <Reveal>
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Co vše děláme {loc}
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((s, i) => (
              <Reveal key={i} delay={(i % 3) * 100} variant="reveal-scale" className="h-full">
              <Card className="h-full rounded-xl border border-gray-100 hover:border-[#3FA34D]/30 transition-all hover:shadow-md">
                <CardContent className="p-5">
                  <div className="w-10 h-10 bg-[#F0FDF4] rounded-lg flex items-center justify-center mb-3">
                    <s.icon className="w-5 h-5 text-[#3FA34D]" />
                  </div>
                  <h3 className="font-bold text-gray-900 text-sm mb-1">
                    <Link to={s.to} className="hover:text-[#2E8B3E] hover:underline">{s.title}</Link>
                  </h3>
                  <p className="text-xs text-gray-500">{s.desc}</p>
                </CardContent>
              </Card>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-4">
          <Reveal>
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Proč my {loc}
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 gap-4 max-w-2xl mx-auto">
            {benefits.map((b, i) => (
              <Reveal key={i} delay={(i % 2) * 100} variant="reveal-scale" className="flex items-start gap-3 p-3">
                <CheckCircle className="w-5 h-5 text-[#3FA34D] shrink-0 mt-0.5" />
                <span className="text-sm text-gray-700 font-medium">{b}</span>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-3xl mx-auto px-4">
          <Reveal>
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8" style={{ fontFamily: 'Poppins, sans-serif' }}>
              Nejčastější dotazy
            </h2>
          </Reveal>
          <Accordion type="single" collapsible className="space-y-3">
            {faqItems.map((item, i) => (
              <Reveal key={i} delay={i * 100} variant="reveal-scale">
              <AccordionItem value={`faq-${i}`} className="bg-white rounded-xl border border-gray-100 px-5">
                <AccordionTrigger className="text-left font-semibold text-gray-900 text-sm py-4">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-sm text-gray-600 pb-4">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
              </Reveal>
            ))}
          </Accordion>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 bg-[#222]">
        <Reveal className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-2xl md:text-3xl font-bold text-white mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Sekání trávy {name} – bezplatná prohlídka
          </h2>
          <p className="text-gray-400 mb-8 max-w-xl mx-auto">
            Pošlete nezávaznou poptávku. Přijedeme, prohlédneme a sdělíme přesnou cenu. Zdarma.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/rezervace">
              <Button size="lg" className="bg-[#3FA34D] hover:bg-[#2d7a38] text-white rounded-full px-8 h-14 font-bold">
                Objednat online
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </Link>
            <a href="tel:+420730588372">
              <Button size="lg" variant="outline" className="border-2 border-white/30 text-white hover:bg-white/10 rounded-full px-8 h-14 font-bold">
                <Phone className="w-5 h-5 mr-2" />
                730 588 372
              </Button>
            </a>
          </div>
        </Reveal>
      </section>
    </div>
  );
};

export default LocalLandingPage;
