import { Link, useParams } from 'react-router-dom';
import {
  CheckCircle, MessageCircle,
  TreeDeciduous, Sprout, Scissors, TreePine, Axe, Flower2,
  Ruler, Leaf, Droplets, ShieldCheck, Truck, Flame, Wind, Recycle
} from 'lucide-react';
import SEOHead, { SCHEMAS } from '../components/SEOHead';
import Reveal from '../components/Reveal';
import { PageHero, SectionHead, FAQ, FinalCTA, CutDivider, SlashList } from '../components/brand/Bits';
import { BookLink } from '../components/brand/booking';
import { Arrow, PhoneIcon } from '../components/brand/Arrow';
import { PHONE, PHONE_HREF, CITIES } from '../components/brand/siteData';
import { whatsappHref } from '../config/contact';
import '../styles/pages/service-landing.css';

// Odkazy na tematické stránky (audit bod 17) – přidají se k „Dalším službám"
const TOPIC_LINKS = {
  'pokladani-travniku': [{ to: '/travni-koberec-hradec-kralove', label: 'Travní koberec Hradec Králové' }],
  'strihani-keru-kaceni-stromu': [
    { to: '/kaceni-stromu', label: 'Kácení stromů' },
    { to: '/strihani-tuji-cena', label: 'Stříhání tújí – cena' },
  ],
  'likvidace-pozemku': [{ to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' }, { to: '/kaceni-stromu', label: 'Kácení stromů' }],
  'sekani-prerostle-travy': [
    { to: '/sekani-travy-cena', label: 'Sekání trávy – cena' },
    { to: '/pravidelne-sekani-travy', label: 'Pravidelné sekání trávy' },
    { to: '/blog/prerostla-trava-jak-sekat-postup-zachrana', label: 'Rada: jak sekat přerostlou trávu' },
  ],
  'udrzba-zahrady': [{ to: '/pravidelne-sekani-travy', label: 'Pravidelné sekání trávy' }, { to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' }],
  'vertikutace-travniku': [
    { to: '/pravidelne-sekani-travy', label: 'Pravidelné sekání trávy' },
    { to: '/blog/proc-roste-mech-v-travniku', label: 'Rada: proč roste mech v trávníku' },
    { to: '/blog/travnik-po-zime-oziveni-jaro-postup', label: 'Rada: trávník po zimě' },
  ],
  'odvoz-bioodpadu': [{ to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' }],
  'realizace-zahrad': [{ to: '/zahradnik-dvur-kralove', label: 'Zahradník Dvůr Králové' }],
};

// Samostatné SEO landing stránky pro hlavní služby
const SERVICE_DATA = {
  'strihani-keru-kaceni-stromu': {
    aboutTitle: 'Stříhání a ořez se zahradníkem z okolí',
    about: [
      'Živý plot z tújí, habru nebo ptačího zobu zůstane hustý jen tehdy, když se stříhá pravidelně a ve správnou dobu. Stříháme ze země, ze žebříku i s výškovou technikou, do roviny i do tvaru, a vždy po sobě uklidíme odstřižky z trávníku i dlažby.',
      'U stromů děláme zdravotní a bezpečnostní ořez, prosvětlení korun a řez ovocných stromů. Když už strom zachránit nejde nebo ohrožuje dům, pokácíme ho – i po částech v těsném prostoru. Podrobnosti najdete na stránce o kácení stromů.',
    ],
    badge: 'Keře · túje · živé ploty · stromy',
    h1: 'Stříhání keřů a živých plotů',
    hero: 'Stříhání a tvarování živých plotů, tújí a okrasných keřů a ořez stromů ve Dvoře Králové nad Labem a okolí do 50 km. Profesionální technika, úklid a odvoz větví v ceně. Kácení stromů řešíme na samostatné stránce.',
    metaTitle: 'Stříhání živých plotů, tújí a keřů Dvůr Králové | SeknuTo.cz',
    metaDescription: 'Stříhání živých plotů, tújí a okrasných keřů, ořez stromů ve Dvoře Králové a okolí 50 km. Úklid a odvoz větví v ceně, prohlídka a nacenění zdarma.',
    keywords: 'stříhání keřů Dvůr Králové, stříhání živých plotů, tvarování tújí, ořez stromů, kácení stromů Dvůr Králové, rizikové kácení, prořez ovocných stromů, štěpkování větví, řez keřů Trutnov',
    serviceName: 'Stříhání živých plotů, tújí a keřů',
    serviceDesc: 'Stříhání a tvarování keřů, tújí a živých plotů, ořez a kácení stromů včetně rizikového kácení, štěpkování a odvozu větví.',
    services: [
      { icon: Scissors, title: 'Stříhání keřů a tújí', desc: 'Tvarování okrasných keřů, tújí a zerav do roviny i do tvaru.' },
      { icon: TreeDeciduous, title: 'Stříhání živých plotů', desc: 'Pravidelný i jednorázový řez živých plotů všech výšek.' },
      { icon: TreePine, title: 'Ořez a prořez stromů', desc: 'Zdravotní a bezpečnostní ořez, prosvětlení korun, řez ovocných stromů.' },
      { icon: Axe, title: 'Kácení stromů', desc: 'Kácení stromů včetně rizikového kácení po částech v omezeném prostoru.' },
      { icon: Leaf, title: 'Štěpkování větví', desc: 'Štěpkování větví přímo na místě – méně odpadu a žádný nepořádek.' },
      { icon: ShieldCheck, title: 'Úklid a odvoz', desc: 'Naložení, ekologická likvidace a kompletní úklid po práci.' },
    ],
    benefits: [
      'Profesionální vybavení – výškové práce i řez ze žebříku',
      'Rizikové kácení po částech tam, kde nelze kácet celé',
      'Štěpkování a odvoz větví rovnou v ceně',
      'Cena jasná před zahájením prací',
      'Místní firma ze Dvora Králové, dojezd do 50 km',
      'Rychlá odpověď do 24 hodin',
    ],
    faq: [
      { question: 'Kdy je nejlepší stříhat keře a živé ploty?', answer: 'Většinu keřů a živých plotů (např. túje, ptačí zob, habr) stříháme od jara do podzimu, ideálně 1–2× ročně. Konkrétní termín rádi doporučíme při bezplatné prohlídce podle druhu rostlin.' },
      { question: 'Provádíte i rizikové kácení u domu nebo drátů?', answer: 'Ano. Stromy v omezeném prostoru – u domu, plotu nebo elektrického vedení – kácíme bezpečně po částech. Vždy nejprve posoudíme situaci na místě.' },
      { question: 'Odvážíte větve a uklidíte po sobě?', answer: 'Samozřejmě. Větve naštěpkujeme nebo naložíme a ekologicky zlikvidujeme a místo po práci uklidíme. Vše je součástí nabídky.' },
      { question: 'Kolik stojí stříhání keřů nebo kácení stromu?', answer: 'Cena závisí na rozsahu, výšce a přístupnosti. Přesnou cenu dostanete při bezplatné nezávazné prohlídce – bez čekání a bez skrytých poplatků.' },
    ],
  },
  'pokladani-travniku': {
    aboutTitle: 'Nový trávník, který vydrží',
    about: [
      'Kvalita trávníku se rozhoduje pod zemí. Proto věnujeme nejvíc času přípravě podloží – odstranění starého drnu a plevele, nakypření, srovnání se spádem od domu a zhutnění. Teprve pak pokládáme travní koberec nebo vyséváme kvalitní travní směs.',
      'Po pokládce vám předáme přesný režim zálivky a poradíme s prvním sečením. Pokud nechcete trávník udržovat sami, rádi ho převezmeme do pravidelného sekání.',
    ],
    badge: 'Travní koberec · setý trávník · podloží',
    h1: 'Pokládání trávníku',
    hero: 'Pokládka travního koberce i zakládání trávníku ze semene ve Dvoře Králové nad Labem a okolí do 50 km. Připravíme podloží, položíme rolovaný trávník a předáme vám okamžitě zelenou zahradu – s úklidem a poradenstvím o péči.',
    metaTitle: 'Pokládání trávníku a travní koberec Dvůr Králové | SeknuTo.cz',
    metaDescription: 'Pokládka travního koberce i trávník ze semene ve Dvoře Králové a okolí. Příprava podloží, pokládka do 24 h od sloupnutí. Prohlídka a nacenění zdarma.',
    keywords: 'pokládání trávníku, pokládka travního koberce, travní koberec cena, travní koberec cena za m2, založení trávníku, rolovaný trávník, anglický trávník, založení trávníku ze semene, výsev trávníku, příprava podloží pod trávník, nový trávník Dvůr Králové, travní koberec Dvůr Králové, pokládka trávníku Trutnov, pokládka trávníku Vrchlabí, zahradník Dvůr Králové',
    serviceName: 'Pokládání trávníku',
    serviceDesc: 'Pokládka travního koberce i zakládání trávníku ze semene – příprava podloží, rotavace, pokládka rolovaného trávníku, zaválcování a poradenství o závlaze a péči.',
    services: [
      { icon: Ruler, title: 'Příprava a srovnání podloží', desc: 'Odplevelení, nakypření a urovnání vegetační vrstvy pro rovný trávník.' },
      { icon: Sprout, title: 'Pokládka travního koberce', desc: 'Rolovaný (předpěstovaný) trávník s okamžitě zeleným a hustým výsledkem.' },
      { icon: Leaf, title: 'Založení trávníku ze semene', desc: 'Výsev kvalitní travní směsi vhodné pro vaši zahradu a podmínky.' },
      { icon: Droplets, title: 'Závlaha a poradenství', desc: 'Doporučíme zálivku a péči, případně připravíme automatickou závlahu.' },
      { icon: Scissors, title: 'První seč a dokončení', desc: 'Poradíme s prvním sečením a předáme trávník připravený k užívání.' },
      { icon: ShieldCheck, title: 'Úklid po práci', desc: 'Odvoz odpadu a kompletní úklid – přebíráte hotovou zahradu.' },
    ],
    benefits: [
      'Travní koberec = okamžitě zelená a hustá zahrada bez plevele',
      'Koberec pokládáme do 24 hodin od sloupnutí pro maximální ujmutí',
      'Poradíme: travní koberec vs. setí ze semene podle vašeho rozpočtu',
      'Správně připravené podloží = trávník, který vydrží',
      'Místní firma ze Dvora Králové, dojezd do 50 km',
      'Cena jasná před zahájením, rychlá odpověď do 24 hodin',
    ],
    faq: [
      { question: 'Kolik stojí travní koberec za m² včetně pokládky?', answer: 'Cenu travního koberce nezveřejňujeme paušálně – záleží na velikosti plochy, stavu podloží, dovozu zeminy a přístupu na zahradu. Přesnou cenu včetně pokládky vám řekneme předem po bezplatné nezávazné prohlídce, bez skrytých poplatků.' },
      { question: 'Je lepší travní koberec, nebo trávník ze semene?', answer: 'Travní koberec je okamžitě funkční, hustý a bez plevele; setí ze semene je levnější, ale plně se zapojí až za sezónu či dvě a vyžaduje víc péče. Při prohlídce doporučíme variantu vhodnou pro vaši zahradu a rozpočet.' },
      { question: 'Kdy se travní koberec pokládá?', answer: 'V bezmrazém období, nejčastěji od dubna do října. Ideální je jaro a podzim kvůli nižší spotřebě vody a lepšímu zakořenění.' },
      { question: 'Jak připravíte podloží?', answer: 'Odstraníme plevel a kameny, nakypříme a urovnáme vegetační vrstvu (cca 20 cm) tak, aby byl trávník rovný a dobře zakořenil.' },
      { question: 'Jak nový trávník zalévat?', answer: 'Hned po pokládce vydatně (cca 10–15 l/m²) a první zhruba dva týdny pravidelně, aby koberec srostl s podložím. Přesný režim zálivky vám předáme.' },
      { question: 'Kdy můžu po novém trávníku chodit?', answer: 'Lehká zátěž je možná zhruba po dvou týdnech, plná zátěž přibližně po šesti týdnech od pokládky. První seč obvykle po cca dvou týdnech.' },
    ],
  },
  'realizace-zahrad': {
    aboutTitle: 'Zahrada od prvního nápadu po hotovou výsadbu',
    about: [
      'Novou zahradu u novostavby i proměnu staré zahrady řešíme jako jeden celek: nejdřív si projdeme pozemek a vaše představy, pak navrhneme řešení a postupně ho zrealizujeme – terénní úpravy, trávník, záhony, výsadbu stromů a keřů, obruby i přípravu závlahy.',
      'Výhodou je, že vše dělá jeden tým, takže nemusíte koordinovat několik firem. Po dokončení se můžeme o zahradu dál starat v rámci pravidelné údržby.',
    ],
    badge: 'Návrh · trávníky · výsadba · úpravy',
    h1: 'Realizace zahrad',
    hero: 'Kompletní realizace zahrad na klíč ve Dvoře Králové nad Labem a okolí – od návrhu přes terénní úpravy a založení trávníku až po výsadbu zeleně. Nová zahrada od základu i proměna té stávající.',
    metaTitle: 'Realizace zahrad Dvůr Králové | Návrh a založení | SeknuTo.cz',
    metaDescription: 'Realizace zahrad na klíč ve Dvoře Králové a okolí – terénní úpravy, trávník, výsadba stromů a keřů, příprava závlahy. Prohlídka a nacenění zdarma.',
    keywords: 'realizace zahrad Dvůr Králové, realizace zahrady cena, návrh zahrady, zahradní architekt Dvůr Králové, zakládání trávníků, pokládka travního koberce, založení trávníku ze semene, výsadba zeleně, terénní úpravy zahrada, automatická závlaha, nová zahrada na klíč, realizace zahrad Trutnov, realizace zahrad Vrchlabí',
    serviceName: 'Realizace zahrad',
    serviceDesc: 'Realizace zahrad na klíč – návrh, terénní úpravy, zakládání trávníků ze semene i travního koberce a výsadba zeleně.',
    services: [
      { icon: Ruler, title: 'Návrh zahrady', desc: 'Návrh řešení na míru podle vašich představ, pozemku a rozpočtu.' },
      { icon: Sprout, title: 'Zakládání trávníků', desc: 'Nový trávník ze semene i pokládka travního koberce s rychlým výsledkem.' },
      { icon: Flower2, title: 'Výsadba zeleně', desc: 'Výsadba stromů, okrasných keřů, trvalkových a okrasných záhonů.' },
      { icon: TreeDeciduous, title: 'Terénní a sadové úpravy', desc: 'Modelace terénu, srovnání ploch a příprava pozemku pro výsadbu.' },
      { icon: Droplets, title: 'Závlaha a obruby', desc: 'Příprava automatické závlahy, obrub záhonů a zpevněných ploch.' },
      { icon: ShieldCheck, title: 'Realizace na klíč', desc: 'Postaráme se o vše od první návštěvy po hotovou zahradu.' },
    ],
    benefits: [
      'Zahrada na klíč – jeden tým od návrhu po výsadbu',
      'Trávník ze semene i rychlá pokládka travního koberce',
      'Poradíme s výběrem rostlin vhodných pro vaši zahradu',
      'Cena jasná před zahájením prací',
      'Místní firma ze Dvora Králové, dojezd do 50 km',
      'Rychlá odpověď do 24 hodin',
    ],
    faq: [
      { question: 'Co všechno realizace zahrady zahrnuje?', answer: 'Od návrhu přes přípravu a modelaci terénu, založení trávníku a výsadbu zeleně až po obruby a přípravu závlahy. Rozsah přizpůsobíme vašim představám i rozpočtu.' },
      { question: 'Je lepší trávník ze semene, nebo travní koberec?', answer: 'Travní koberec dává okamžitý výsledek a je odolnější hned po pokládce, trávník ze semene je levnější. Při prohlídce doporučíme variantu vhodnou pro vaši zahradu.' },
      { question: 'Uděláte i návrh, nebo realizujete podle mého?', answer: 'Obojí. Navrhneme zahradu na míru, nebo zrealizujeme váš stávající návrh. Vše doladíme na bezplatné prohlídce přímo u vás.' },
      { question: 'Kolik realizace zahrady stojí?', answer: 'Každá zahrada je jiná, proto cenu stanovíme až po bezplatné prohlídce a podle zvoleného rozsahu. Cenu vždy znáte předem, bez skrytých poplatků.' },
    ],
  },
  'likvidace-pozemku': {
    aboutTitle: 'Pozemek znovu použitelný',
    about: [
      'Zarostlý pozemek vyčistíme postupně: nejdřív vysekáme vysokou trávu a buřeň, pak vyřežeme křoviny a nálety, biomasu zmulčujeme nebo naložíme a odvezeme. Výsledkem je průchozí a přehledný pozemek připravený ke stavbě, prodeji, výsadbě nebo pravidelnému sekání.',
      'Pracujeme pro majitele zahrad a chalup, dědice zanedbaných nemovitostí, realitní kanceláře, firmy i obce.',
    ],
    badge: 'Zarostlé parcely · křoviny · nálety',
    h1: 'Likvidace a čištění zarostlých pozemků',
    hero: 'Vyčistíme i roky neudržovaný pozemek – vysekání přerostlé trávy a buřeně, odstranění křovin a náletových dřevin, mulčování, úklid a odvoz. Dvůr Králové nad Labem a okolí do 50 km, cenu znáte předem.',
    metaTitle: 'Likvidace zarostlých pozemků Dvůr Králové | SeknuTo.cz',
    metaDescription: 'Vyčištění zarostlých pozemků od křovin, náletů a vysoké trávy ve Dvoře Králové a okolí 50 km. Mulčování, odvoz a úklid. Prohlídka a nacenění zdarma.',
    keywords: 'likvidace pozemků Dvůr Králové, čištění zarostlých pozemků, vyčištění pozemku, likvidace náletových dřevin, odstranění křovin, sekání přerostlé trávy, mulčování pozemku, mýcení náletů, vyčištění parcely, úklid zarostlé zahrady, likvidace buřeně, zarostlá zahrada, likvidace pozemků Trutnov, likvidace pozemků Náchod, likvidace pozemků Jaroměř, čištění pozemků Hradec Králové, vyčištění pozemku Vrchlabí',
    serviceName: 'Likvidace a čištění zarostlých pozemků',
    serviceDesc: 'Kompletní vyčištění zarostlých pozemků a parcel – mýcení náletových dřevin, odstranění křovin, vysekání přerostlé trávy a buřeně, mulčování biomasy, úklid a ekologický odvoz.',
    services: [
      { icon: Scissors, title: 'Sekání přerostlé trávy a buřeně', desc: 'Vysekání i několik let neudržované trávy, kopřiv a plevele do čista.' },
      { icon: Axe, title: 'Odstranění křovin a keřů', desc: 'Vyřezání zarostlých keřů, ostružiní a náletových křovin z celé plochy.' },
      { icon: Flame, title: 'Mýcení náletových dřevin', desc: 'Odstranění náletů a menších stromků, které pozemek zarůstají.' },
      { icon: Recycle, title: 'Mulčování a drcení biomasy', desc: 'Podrcení travin, větví a náletů rovnou na místě – méně odpadu.' },
      { icon: Truck, title: 'Naložení a odvoz', desc: 'Naložení, odvoz a ekologická likvidace bioodpadu i větví.' },
      { icon: ShieldCheck, title: 'Kompletní úklid pozemku', desc: 'Předáme vyčištěný a průchozí pozemek připravený k dalšímu využití.' },
    ],
    benefits: [
      'Zvládneme i roky zanedbané a hustě zarostlé parcely',
      'Přerostlá tráva, buřeň, křoviny i náletové dřeviny v jednom',
      'Mulčování a odvoz bioodpadu rovnou v ceně',
      'Vhodné před prodejem pozemku, stavbou i pro obce',
      'Cena jasná před zahájením, žádné skryté poplatky',
      'Místní firma ze Dvora Králové, dojezd do 50 km',
    ],
    faq: [
      { question: 'Vyčistíte i pozemek, který nebyl roky sekaný?', answer: 'Ano, to je naše specialita. Zvládneme i několik let neudržované parcely s vysokou buření, kopřivami, ostružiním, křovinami i náletovými dřevinami. Postupujeme od hrubého vyčištění po finální úklid.' },
      { question: 'Odvezete zelený odpad a větve?', answer: 'Ano. Biomasu podle rozsahu buď namulčujeme přímo na místě, nebo naložíme, odvezeme a ekologicky zlikvidujeme. Odvoz i úklid jsou součástí nabídky.' },
      { question: 'Kolik stojí likvidace zarostlého pozemku?', answer: 'Cena závisí na výměře, hustotě a typu porostu a přístupnosti pozemku. Přesnou cenu dostanete při bezplatné nezávazné prohlídce – bez čekání a bez skrytých poplatků.' },
      { question: 'Čistíte i pozemky před prodejem nebo stavbou?', answer: 'Ano, běžně čistíme parcely před prodejem, geodetickým zaměřením nebo zahájením stavby a spolupracujeme i s obcemi a firmami. Pozemek předáme průchozí a připravený.' },
      { question: 'Jak rychle můžete přijet?', answer: 'Na poptávku odpovídáme do 24 hodin a termín prohlídky domluvíme co nejdříve. V sezóně řešíme i urgentní vyčištění.' },
    ],
  },
  'sekani-prerostle-travy': {
    aboutTitle: 'Když tráva přeroste sekačku',
    about: [
      'Tráva vysoká po kolena, kopřivy a buřeň běžnou sekačku zahltí. Proto přerostlé porosty sečeme nejdřív křovinořezem nebo mulčovačem a pak plochu dočistíme sekačkou, aby trávník znovu vypadal upraveně. Posečenou hmotu sebereme a odvezeme, nebo zmulčujeme na místě.',
      'Po prvním hrubém sekání doporučujeme přejít na pravidelné sekání – trávník se rychle vzpamatuje a příští sezónu už nepřeroste.',
    ],
    badge: 'Přerostlá tráva · hrubé sekání',
    h1: 'Sekání přerostlé trávy a hrubé sekání',
    hero: 'Posekáme i vysokou, přerostlou trávu, kterou běžná sekačka nezvládne. Hrubé sekání zanedbaných zahrad a ploch ve Dvoře Králové nad Labem a okolí do 50 km – s úklidem a odvozem posečené hmoty.',
    metaTitle: 'Sekání přerostlé trávy a hrubé sekání Dvůr Králové | SeknuTo.cz',
    metaDescription: 'Hrubé sekání přerostlé trávy a zanedbaných zahrad ve Dvoře Králové a okolí. Křovinořez, mulčování, odvoz trávy. Prohlídka a nacenění zdarma.',
    keywords: 'sekání přerostlé trávy, hrubé sekání, sekání vysoké trávy, posekání zarostlé zahrady, sekání zanedbané zahrady Dvůr Králové, mulčování trávy, sekání trávy křovinořezem, hrubé sekání Trutnov, sekání přerostlé trávy Jaroměř, sekání vysoké trávy Náchod',
    serviceName: 'Sekání přerostlé trávy a hrubé sekání',
    serviceDesc: 'Hrubé sekání a sekání vysoké, přerostlé trávy křovinořezem a mulčovačem včetně úklidu a odvozu posečené hmoty.',
    services: [
      { icon: Scissors, title: 'Sekání vysoké trávy', desc: 'Posekání přerostlé trávy, kterou běžná sekačka na výšku nezvládne.' },
      { icon: Leaf, title: 'Hrubé sekání zanedbaných ploch', desc: 'Vyčištění delší dobu neudržovaných zahrad a travnatých pozemků.' },
      { icon: Sprout, title: 'Mulčování travní hmoty', desc: 'Podrcení posečené trávy na místě jako alternativa k odvozu.' },
      { icon: Truck, title: 'Úklid a odvoz', desc: 'Shrabání, naložení a ekologická likvidace posečené hmoty.' },
      { icon: CheckCircle, title: 'Základ pro pravidelnou údržbu', desc: 'Po hrubém sekání vznikne čistý základ pro běžné pravidelné sečení.' },
      { icon: ShieldCheck, title: 'Cena předem', desc: 'Přesnou cenu znáte po prohlídce, bez skrytých poplatků.' },
    ],
    benefits: [
      'Zvládneme trávu i přes půl metru vysokou',
      'Profesionální křovinořezy a mulčovače, ne domácí sekačka',
      'Úklid a odvoz posečené hmoty v ceně',
      'Ideální po dovolené, koupi nemovitosti nebo dlouhé zimě',
      'Navážeme pravidelnou údržbou, ať už to nezaroste',
      'Místní firma ze Dvora Králové, dojezd do 50 km',
    ],
    faq: [
      { question: 'Jak vysokou trávu ještě zvládnete posekat?', answer: 'Běžně sekáme trávu vysokou i přes 50 cm. Pro přerostlé a zanedbané plochy používáme profesionální křovinořezy a mulčovače, které si s vysokou trávou i buření poradí.' },
      { question: 'Uklidíte a odvezete posekanou trávu?', answer: 'Ano. Posečenou hmotu buď namulčujeme na místě, nebo shrabeme, naložíme a odvezeme. Úklid je součástí služby.' },
      { question: 'Jaký je rozdíl mezi hrubým a pravidelným sekáním?', answer: 'Hrubé sekání je jednorázové vyčištění přerostlé plochy do čista. Pravidelné sekání je následná běžná údržba už udržovaného trávníku, kterou vám rádi zajistíme.' },
      { question: 'Kolik hrubé sekání stojí?', answer: 'Cena závisí na výměře, výšce a hustotě porostu a přístupnosti. Přesnou cenu dostanete při bezplatné nezávazné prohlídce.' },
    ],
  },
  'vertikutace-travniku': {
    aboutTitle: 'Hustý a zelený trávník bez mechu',
    about: [
      'Vertikutace prořeže drn, vytrhá mech a stařinu a otevře půdu vzduchu, vodě i živinám. Trávník po ní pár dní vypadá pocuchaně, ale brzy zhoustne a zezelená. Děláme ji na jaře a na podzim, obvykle spolu s hnojením a dosevem holých míst.',
      'Vyhrabaný materiál odvezeme a poradíme, jak o obnovený trávník pečovat, aby mech znovu nezarostl.',
    ],
    badge: 'Vertikutace · provzdušnění · hnojení',
    h1: 'Vertikutace a provzdušnění trávníku',
    hero: 'Vyhrabeme z trávníku mech a plsť, provzdušníme půdu a přihnojíme – trávník znovu zhoustne a zezelená. Vertikutace a regenerace trávníku ve Dvoře Králové nad Labem a okolí do 50 km.',
    metaTitle: 'Vertikutace a provzdušnění trávníku Dvůr Králové | SeknuTo.cz',
    metaDescription: 'Vertikutace, provzdušnění a hnojení trávníku ve Dvoře Králové a okolí. Odstranění mechu a plsti, regenerace a zahuštění trávníku. Bezplatná prohlídka. 730 588 372',
    keywords: 'vertikutace trávníku, vertikutace Dvůr Králové, provzdušnění trávníku, aerifikace trávníku, odstranění mechu z trávníku, hnojení trávníku, regenerace trávníku, dosev trávníku, vyhrabání plsti, jarní údržba trávníku, vertikutace Trutnov, vertikutace Vrchlabí',
    serviceName: 'Vertikutace a regenerace trávníku',
    serviceDesc: 'Vertikutace, provzdušnění a hnojení trávníku – odstranění mechu a travní plsti, aerifikace, přihnojení a případný dosev pro hustý a zdravý trávník.',
    services: [
      { icon: Wind, title: 'Vertikutace (vyhrabání plsti)', desc: 'Prořezání a vyhrabání mechu a travní plsti, která trávník dusí.' },
      { icon: Droplets, title: 'Provzdušnění (aerifikace)', desc: 'Provzdušnění půdy pro lepší přístup vody, vzduchu a živin ke kořenům.' },
      { icon: Sprout, title: 'Hnojení a přihnojení', desc: 'Dodání živin travníkovým hnojivem pro sytě zelený a hustý trávník.' },
      { icon: Leaf, title: 'Dosev řídkých míst', desc: 'Dosetí prořídlých a holých míst kvalitní travní směsí.' },
      { icon: Scissors, title: 'Seč a úprava', desc: 'Posečení a úprava trávníku před i po vertikutaci.' },
      { icon: ShieldCheck, title: 'Úklid a poradenství', desc: 'Odvoz vyhrabané hmoty a rady, jak trávník dál udržet.' },
    ],
    benefits: [
      'Zbavíme trávník mechu a plsti, která ho dusí',
      'Provzdušnění + hnojení = hustší a zelenější trávník',
      'Ideální na jaře a na podzim jako pravidelná regenerace',
      'Dosev prořídlých míst pro souvislý trávník',
      'Cena jasná před zahájením prací',
      'Místní firma ze Dvora Králové, dojezd do 50 km',
    ],
    faq: [
      { question: 'Co je vertikutace a proč ji trávník potřebuje?', answer: 'Vertikutace je prořezání drnu a vyhrabání mechu a travní plsti, která se v trávníku hromadí a dusí ho. Po vertikutaci se ke kořenům lépe dostane voda, vzduch i živiny a trávník zhoustne.' },
      { question: 'Kdy je nejlepší dobu na vertikutaci?', answer: 'Nejčastěji na jaře (duben–květen) a na podzim (září). Ideálně 1–2× ročně podle stavu trávníku. Termín rádi doporučíme při prohlídce.' },
      { question: 'Přihnojíte a dosejete i řídká místa?', answer: 'Ano. Po vertikutaci trávník přihnojíme a prořídlá či holá místa dosejeme kvalitní travní směsí, aby byl trávník znovu souvislý a hustý.' },
      { question: 'Kolik vertikutace stojí?', answer: 'Cena vychází z výměry trávníku a jeho stavu a z rozsahu (vertikutace, hnojení, dosev). Přesnou cenu dostanete při bezplatné nezávazné prohlídce.' },
    ],
  },
  'udrzba-zahrady': {
    aboutTitle: 'Zahrada udržovaná bez vaší námahy',
    about: [
      'Pravidelná údržba zahrady znamená, že nemusíte nic hlídat: sekání, stříhání živých plotů, péči o záhony, jarní a podzimní úklid i odvoz odpadu naplánujeme za vás. Vhodné pro rodinné domy, chalupy, bytové domy i firmy.',
      'Rozsah péče přizpůsobíme zahradě a rozpočtu – od několika návštěv za sezónu po celoroční VIP servis.',
    ],
    badge: 'Pravidelná i jednorázová péče',
    h1: 'Údržba zahrady a zahradnické práce',
    hero: 'Postaráme se o vaši zahradu po celý rok – sekání trávy, plení a údržba záhonů, stříhání keřů, úklid listí i sezónní práce. Pravidelná i jednorázová údržba zahrady ve Dvoře Králové nad Labem a okolí do 50 km.',
    metaTitle: 'Údržba zahrady a zahradnické práce Dvůr Králové | SeknuTo.cz',
    metaDescription: 'Pravidelná i jednorázová údržba zahrady ve Dvoře Králové a okolí – sekání trávy, záhony, stříhání keřů, úklid listí a sezónní práce. Bezplatná prohlídka. 730 588 372',
    keywords: 'údržba zahrady Dvůr Králové, zahradnické práce, pravidelná údržba zahrady, celoroční údržba zahrady, péče o zahradu, plení záhonů, úklid listí, sezónní práce na zahradě, zahradník Dvůr Králové, údržba zahrady Trutnov, údržba zahrady Jaroměř, údržba zahrady Náchod',
    serviceName: 'Údržba zahrady a zahradnické práce',
    serviceDesc: 'Pravidelná i jednorázová údržba zahrady – sekání trávy, plení a údržba záhonů, stříhání keřů, úklid listí a sezónní zahradnické práce.',
    services: [
      { icon: Scissors, title: 'Pravidelné sekání trávy', desc: 'Sečení trávníku v pravidelných intervalech i jednorázově.' },
      { icon: Flower2, title: 'Plení a údržba záhonů', desc: 'Odplevelení, okopání a úprava okrasných i užitkových záhonů.' },
      { icon: TreeDeciduous, title: 'Stříhání keřů a živých plotů', desc: 'Tvarování keřů, tújí a živých plotů pro upravenou zahradu.' },
      { icon: Leaf, title: 'Úklid listí a sezónní práce', desc: 'Hrabání listí, jarní i podzimní úklid a příprava zahrady na zimu.' },
      { icon: Droplets, title: 'Zálivka a péče o zeleň', desc: 'Zálivka, mulčování a základní péče o rostliny a stromy.' },
      { icon: ShieldCheck, title: 'Spolehlivá pravidelnost', desc: 'Domluvíme rozvrh a o zahradu se staráme, ať máte klid.' },
    ],
    benefits: [
      'Jeden tým na celoroční péči o vaši zahradu',
      'Pravidelně i jednorázově podle vaší potřeby',
      'Sekání, záhony, keře, listí i sezónní práce',
      'Ideální pro zaneprázdněné majitele i rekreační objekty',
      'Cena jasná předem, žádné skryté poplatky',
      'Místní firma ze Dvora Králové, dojezd do 50 km',
    ],
    faq: [
      { question: 'Můžete se o zahradu starat pravidelně po celý rok?', answer: 'Ano. Domluvíme si rozvrh (např. sekání každé 2 týdny) a postaráme se o sečení, záhony, keře, úklid listí i sezónní práce. Můžete využít i jednorázovou údržbu.' },
      { question: 'Staráte se i o rekreační objekty, když nejsem přítomen?', answer: 'Ano, běžně udržujeme zahrady u chat a chalup i v nepřítomnosti majitele. Po každé návštěvě vám dáme vědět, co jsme udělali.' },
      { question: 'Co všechno údržba zahrady zahrnuje?', answer: 'Podle domluvy sekání trávy, plení a úpravu záhonů, stříhání keřů a živých plotů, hrabání listí, zálivku a sezónní práce. Rozsah přizpůsobíme vaší zahradě.' },
      { question: 'Kolik pravidelná údržba zahrady stojí?', answer: 'Cena vychází z velikosti zahrady, rozsahu prací a četnosti. Přesnou cenu i orientační rozvrh dostanete po bezplatné prohlídce.' },
    ],
  },
  'odvoz-bioodpadu': {
    aboutTitle: 'Zahradní odpad pryč jedním odvozem',
    about: [
      'Po sekání, stříhání plotů, kácení nebo jarním úklidu zůstává hromada trávy, listí a větví, která se do hnědé popelnice nevejde. Odpad naložíme, odvezeme a předáme k ekologickému zpracování. Větve můžeme na místě naštěpkovat, takže objem odpadu výrazně klesne.',
      'Odvoz nabízíme samostatně i jako součást jakékoli naší práce na zahradě.',
    ],
    badge: 'Zelený odpad · větve · úklid',
    h1: 'Odvoz bioodpadu a zeleného odpadu',
    hero: 'Naložíme a ekologicky zlikvidujeme trávu, listí, větve i další zelený odpad ze zahrady. Odvoz bioodpadu ve Dvoře Králové nad Labem a okolí do 50 km – klidně i jako doplněk k sekání či úklidu.',
    metaTitle: 'Odvoz bioodpadu a zeleného odpadu Dvůr Králové | SeknuTo.cz',
    metaDescription: 'Odvoz a ekologická likvidace bioodpadu ze zahrady ve Dvoře Králové a okolí – tráva, listí, větve, křoviny. Naložení i úklid. Bezplatná prohlídka. 730 588 372',
    keywords: 'odvoz bioodpadu Dvůr Králové, odvoz zeleného odpadu, likvidace bioodpadu, odvoz trávy a listí, odvoz větví, odvoz zahradního odpadu, ekologická likvidace bioodpadu, úklid zahrady odvoz, odvoz bioodpadu Trutnov, odvoz odpadu Jaroměř',
    serviceName: 'Odvoz a likvidace bioodpadu',
    serviceDesc: 'Naložení, odvoz a ekologická likvidace zeleného odpadu ze zahrady – posečená tráva, listí, větve, křoviny i další bioodpad.',
    services: [
      { icon: Leaf, title: 'Tráva a listí', desc: 'Odvoz posečené trávy, shrabaného listí a drobného zeleného odpadu.' },
      { icon: TreePine, title: 'Větve a křoviny', desc: 'Naložení a odvoz větví, ořezu a vyřezaných křovin.' },
      { icon: Recycle, title: 'Ekologická likvidace', desc: 'Odpad odvezeme na kompostárnu či sběrné místo – ekologicky.' },
      { icon: Truck, title: 'Naložení za vás', desc: 'Nemusíte nic tahat – odpad naložíme a odvezeme sami.' },
      { icon: Scissors, title: 'Jako doplněk k práci', desc: 'Snadno navážeme na sekání, úklid nebo stříhání keřů.' },
      { icon: ShieldCheck, title: 'Čistá zahrada', desc: 'Po odvozu předáme uklizenou a průchozí zahradu.' },
    ],
    benefits: [
      'Zbavíme vás hromad trávy, listí i větví',
      'Naložení i odvoz – nemusíte nic tahat',
      'Ekologická likvidace na kompostárně či sběrném místě',
      'Ideální doplněk k sekání, úklidu nebo čištění pozemku',
      'Cena jasná předem, bez skrytých poplatků',
      'Místní firma ze Dvora Králové, dojezd do 50 km',
    ],
    faq: [
      { question: 'Jaký odpad odvezete?', answer: 'Zelený zahradní odpad – posečenou trávu, listí, větve, ořez a vyřezané křoviny. Odpad naložíme, odvezeme a ekologicky zlikvidujeme.' },
      { question: 'Musím odpad nachystat sám?', answer: 'Nemusíte. Odpad naložíme za vás. Stačí, když nám ukážete, co má pryč – zbytek je na nás.' },
      { question: 'Odvezete odpad i po vlastním sekání nebo úklidu?', answer: 'Ano. Odvoz bioodpadu nabízíme samostatně i jako doplněk k sekání, úklidu zahrady nebo čištění pozemku.' },
      { question: 'Kolik odvoz bioodpadu stojí?', answer: 'Cena závisí na množství odpadu a vzdálenosti. Přesnou cenu dostanete po krátké prohlídce nebo podle popisu a fotek.' },
    ],
  },
};

// Výrazný claim do H1 (za klíčovým slovem) a otázka do závěrečné výzvy
const BRAND_COPY = {
  'strihani-keru-kaceni-stromu': { claim: <>Čisté hrany, <em>bezpečný řez.</em></>, ctaQ: 'Stříhání keřů a živých plotů' },
  'pokladani-travniku': { claim: <>Nový trávník, <em>okamžitě zelený.</em></>, ctaQ: 'Nový trávník' },
  'realizace-zahrad': { claim: <>Od návrhu <em>po hotovou zahradu.</em></>, ctaQ: 'Nová zahrada na klíč' },
  'likvidace-pozemku': { claim: <>Z džungle zase <em>pozemek.</em></>, ctaQ: 'Zarostlý pozemek' },
  'sekani-prerostle-travy': { claim: <>Když běžná sekačka <em>nestačí.</em></>, ctaQ: 'Přerostlá tráva' },
  'vertikutace-travniku': { claim: <>Pryč s mechem, <em>trávník zhoustne.</em></>, ctaQ: 'Mech v trávníku' },
  'udrzba-zahrady': { claim: <>Péče o zahradu, <em>která drží.</em></>, ctaQ: 'Údržba zahrady' },
  'odvoz-bioodpadu': { claim: <>Hromady pryč, <em>zahrada čistá.</em></>, ctaQ: 'Hromady trávy a větví' },
};

const STEPS = [
  ['Přijedeme se podívat', 'Zdarma a nezávazně. Zhodnotíme stav na místě a poradíme.'],
  ['Nacenění na místě', 'Přesnou cenu dostanete přímo při prohlídce – bez čekání.'],
  ['Domluvíme termín', 'Souhlasíte? Domluvíme termín. Nesouhlasíte? Žádný závazek.'],
];

const ServiceLandingPage = ({ serviceSlug: propSlug }) => {
  const params = useParams();
  const slug = propSlug || params.serviceSlug;
  const data = SERVICE_DATA[slug];

  if (!data) {
    return (
      <section className="b-sec" style={{ paddingTop: 160, textAlign: 'center' }}>
        <div className="b-wrap">
          <h1 className="b-h2">Stránka nenalezena</h1>
          <p style={{ marginTop: 20 }}><Link to="/" className="b-link">Zpět na hlavní stránku</Link></p>
        </div>
      </section>
    );
  }

  const path = `/${slug}`;
  const copy = BRAND_COPY[slug] || {};
  const waHref = whatsappHref(`Dobrý den, mám zájem o bezplatnou prohlídku: ${data.h1}. Lokalita: `);

  return (
    <div className="sl-page" data-testid={`service-landing-${slug}`}>
      <SEOHead
        title={data.metaTitle}
        description={data.metaDescription}
        canonical={`https://seknuto.cz${path}`}
        keywords={data.keywords}
        schema={[
          SCHEMAS.service({ name: data.serviceName, description: data.serviceDesc, url: path }),
          SCHEMAS.faqPage(data.faq),
          SCHEMAS.breadcrumb([
            { name: 'Domů', url: '/' },
            { name: 'Služby', url: '/sluzby' },
            { name: data.h1, url: path },
          ]),
        ]}
      />

      <PageHero
        crumbs={[{ name: 'Služby', to: '/sluzby' }, { name: data.h1 }]}
        eyebrow={data.badge}
        keyword={`${data.h1} Dvůr Králové a okolí`}
        title={copy.claim}
        lead={data.hero}
        ctas={false}
      >
        <div className="b-ctas" data-track-location="hero">
          <BookLink className="b-btn b-btn-primary magnet">Bezplatná prohlídka – vybrat termín <Arrow /></BookLink>
          <a className="b-btn b-btn-ghost magnet" href={PHONE_HREF}><PhoneIcon width="18" height="18" /> {PHONE}</a>
          <a className="b-btn b-btn-ghost magnet" href={waHref} target="_blank" rel="noopener noreferrer">
            <MessageCircle size={18} aria-hidden="true" /> WhatsApp
          </a>
        </div>
        <div className="b-facts" style={{ marginTop: 44 }}>
          {[['Zdarma', 'prohlídka i kalkulace'], ['50 km', 'dojezd od Dvora Králové'], ['Předem', 'cena bez skrytých poplatků']].map(([b, t]) => (
            <div className="b-fact" key={t}><b>{b}</b><span>{t}</span></div>
          ))}
        </div>
      </PageHero>

      {/* Úvodní text služby */}
      {data.about && (
        <section className="b-sec" data-testid="service-about" aria-labelledby="about-h">
          <div className="b-wrap">
            <div className="b-prose" style={{ maxWidth: 820 }}>
              <span className="b-eyebrow">{data.serviceName}</span>
              <h2 className="b-h2" id="about-h" style={{ marginTop: 16 }}>{data.aboutTitle}</h2>
              {data.about.map((p) => <p key={p.slice(0, 32)}>{p}</p>)}
            </div>
          </div>
        </section>
      )}

      <CutDivider />

      {/* Co pro vás uděláme */}
      <section className="b-sec" aria-labelledby="sluzba-h">
        <div className="b-wrap">
          <SectionHead
            id="sluzba-h"
            eyebrow="Rozsah služby"
            title={<>Co pro vás <em>uděláme.</em></>}
            text={data.serviceDesc}
          />
          <div className="b-grid-3 sl-services">
            {data.services.map((s, i) => {
              const Icon = s.icon;
              return (
                <Reveal key={s.title} delay={(i % 3) * 80} variant="reveal-cut">
                  <div className="b-card b-cut-card" style={{ height: '100%' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <span className="b-bignum">{String(i + 1).padStart(2, '0')}</span>
                      <Icon size={28} style={{ color: 'var(--g)' }} aria-hidden="true" />
                    </div>
                    <h3 className="b-h3" style={{ marginTop: 18 }}>{s.title}</h3>
                    <p className="b-muted" style={{ marginTop: 8 }}>{s.desc}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Postup */}
      <section className="b-sec b-alt b-slant" aria-labelledby="postup-h">
        <div className="b-wrap">
          <SectionHead
            id="postup-h"
            eyebrow="Jak to funguje"
            title={<>Tři kroky. <em>Žádná překvapení.</em></>}
            text="Fixní ceník nemáme – každá zahrada je jiná. Přijedeme, podíváme se a cenu řekneme dřív, než začneme pracovat."
          />
          <div className="b-grid-3 sl-steps">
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

      {/* Proč my */}
      <section className="b-sec" aria-labelledby="proc-h">
        <div className="b-wrap b-split">
          <div>
            <span className="b-eyebrow">Proč SeknuTo.cz</span>
            <h2 className="b-h2" id="proc-h" style={{ marginTop: 16 }}>Proč si vybrat <em>nás.</em></h2>
            <p className="b-lead" style={{ marginTop: 20 }}>
              Místní tým ze Dvora Králové nad Labem. Jezdíme do 50 km – cenu vždy znáte předem, bez skrytých poplatků.
            </p>
          </div>
          <SlashList ruled items={data.benefits} />
        </div>
      </section>

      <FAQ
        alt
        items={data.faq.map((f) => ({ q: f.question, a: f.answer }))}
        title={<>{data.h1}: <em>na co se ptáte.</em></>}
        text="Nenašli jste odpověď? Zavolejte na 730 588 372 nebo napište na WhatsApp."
      />

      {/* Další služby – interní prolinkování */}
      <section className="b-sec" aria-labelledby="odkazy-h">
        <div className="b-wrap">
          <SectionHead
            id="odkazy-h"
            eyebrow="Související služby"
            title={<>Další <em>služby.</em></>}
            text="Služby rádi spojíme do jedné návštěvy – jedna prohlídka, jedna cena předem."
          />
          <div className="b-chips">
            {(TOPIC_LINKS[slug] || []).map((t) => (
              <Link key={t.to} className="b-chip on" to={t.to}>{t.label}</Link>
            ))}
            {Object.entries(SERVICE_DATA)
              .filter(([s]) => s !== slug)
              .map(([s, d]) => <Link key={s} className="b-chip" to={`/${s}`}>{d.h1}</Link>)}
            <Link className="b-chip" to="/sluzby">Všechny služby</Link>
          </div>
          <h3 className="b-h3" style={{ marginTop: 48, marginBottom: 18 }}>Kde působíme</h3>
          <div className="b-chips">
            {CITIES.map((c) => <Link key={c.to} className="b-chip" to={c.to}>Sekání trávy {c.name}</Link>)}
          </div>
        </div>
      </section>

      <FinalCTA
        q={`${copy.ctaQ || data.h1} – bezplatná prohlídka`}
        sub="Prohlídka a cenová nabídka zdarma · Dvůr Králové nad Labem a okolí do 50 km"
      />
    </div>
  );
};

export default ServiceLandingPage;
