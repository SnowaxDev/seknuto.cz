/**
 * Tematické SEO stránky (audit bod 17). Každá má vlastní text – žádné
 * kopírování ze stránek služeb, jinak by je vyhledávač bral jako duplicitu.
 *
 * Ceny: žádné částky v Kč (rozhodnutí majitele) – stránka vysvětluje, co cenu
 * ovlivňuje, a cenu řekneme až po bezplatné obhlídce. Hlídá business.test.js.
 *
 * Fotky: jen ze skutečných zakázek – build je vybere z galerie podle
 * `photoTopic` (scripts/fetch-content.js → src/data/topicPhotos.json).
 */
export const TOPIC_PAGES = {
  'travni-koberec-hradec-kralove': {
    metaTitle: 'Travní koberec Hradec Králové – pokládka na klíč | SeknuTo.cz',
    metaDescription: 'Pokládka travního koberce v Hradci Králové a okolí: příprava podloží, pokládka do 24 hodin od sloupnutí, zálivka a první seč. Obhlídka a nacenění zdarma.',
    badge: 'Hradec Králové · pokládka na klíč',
    h1: 'Travní koberec Hradec Králové',
    lead: 'Položíme vám travní koberec v Hradci Králové a okolí – od odstranění starého drnu přes přípravu podloží až po první zálivku. Místo půl roku čekání na vzrostlý trávník máte hotovou zelenou plochu za pár dní.',
    areaServed: 'Hradec Králové',
    photoTopic: 'travni-koberec',
    sections: [
      {
        h2: 'Jak pokládka travního koberce probíhá',
        steps: [
          'Obhlídka zdarma: zaměříme plochu, prohlédneme podloží a domluvíme termín dodání koberce.',
          'Odstraníme starý trávník, plevel, kořeny a kameny. Na novostavbách vybereme i stavební suť.',
          'Podloží zrotavujeme, srovnáme do roviny se spádem od domu a zhutníme válcem. Kde chybí kvalitní zemina, dovezeme ornici nebo substrát.',
          'Zapravíme startovací hnojivo, které pomůže kořenům rychle prorůst do podloží.',
          'Koberec pokládáme na vazbu jako cihly, pásy těsně k sobě, a dořezáváme u obrubníků a záhonů.',
          'Plochu zaválcujeme a hned vydatně zalijeme. Předáme vám přesný režim zálivky na první týdny.',
        ],
      },
      {
        h2: 'Travní koberec, nebo výsev ze semene?',
        paragraphs: [
          'Výsev je levnější, ale mladý trávník se zapojuje celou sezónu, první měsíce se po něm nedá chodit a na holých místech rychle vyroste plevel. Travní koberec je předpěstovaný trávník, který je hustý a zelený hned po položení. Za zhruba dva týdny zakoření a po šesti týdnech snese běžnou zátěž – děti, psa i zahradní nábytek.',
          'Koberec dává smysl hlavně u novostaveb, kde chcete zahradu rychle hotovou, na svazích, kde by semeno spláchl déšť, a všude tam, kde nechcete bojovat s plevelem. Při obhlídce vám poctivě řekneme, jestli se na vaší zahradě víc vyplatí koberec, nebo výsev.',
        ],
      },
      {
        h2: 'Kdy je nejlepší čas na pokládku',
        paragraphs: [
          'Travní koberec se dá pokládat kdykoli, kdy nemrzne – v praxi od dubna do října. Nejlépe se ujímá na jaře a na začátku podzimu, kdy je dost vláhy a nejsou velká vedra. V létě pokládat jde také, jen je potřeba zalévat častěji. Koberec pokládáme nejpozději do 24 hodin od sloupnutí na farmě, aby nezačal žloutnout.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu',
        bullets: [
          'Velikost plochy – u větších ploch vychází metr čtvereční levněji.',
          'Stav podloží – jestli stačí zrotavovat, nebo je nutné odstranit starý trávník, kameny či suť.',
          'Dovoz zeminy – na novostavbách často chybí kvalitní ornice.',
          'Přístup na zahradu – zda projede technika, nebo se vše nosí ručně.',
          'Doplňky – obrubníky, mulčovací okraje, automatická závlaha.',
        ],
      },
      {
        h2: 'Kde v Hradci Králové a okolí pokládáme',
        paragraphs: [
          'Jezdíme do všech částí Hradce Králové – Nový Hradec Králové, Slezské i Pražské Předměstí, Malšovice, Kukleny, Třebeš, Plotiště nad Labem, Svobodné Dvory, Věkoše nebo Moravské Předměstí – a do obcí v okolí, jako jsou Předměřice nad Labem, Smiřice, Lochenice, Černilov nebo Třebechovice pod Orebem. Sídlíme ve Dvoře Králové nad Labem, do Hradce to máme zhruba 25 km a za dojezd nic neúčtujeme.',
        ],
      },
      {
        h2: 'Péče o nový trávník',
        paragraphs: [
          'První dva týdny zalévejte denně, ideálně ráno, tak aby byla zem pod kobercem stále vlhká. Po ujmutí stačí zalévat méně často, ale vydatně. Poprvé sekejte, až tráva doroste zhruba na 8 cm, a ubírejte jen třetinu výšky. Pokud se o trávník nechcete starat sami, rádi ho převezmeme do pravidelného sekání.',
        ],
      },
    ],
    faq: [
      { question: 'Jak dlouho pokládka travního koberce trvá?', answer: 'Běžnou zahradu u rodinného domu zvládneme za jeden až dva dny včetně přípravy podloží. Termín dodání koberce z farmy domlouváme předem, aby se položil hned po sloupnutí.' },
      { question: 'Můžu travní koberec položit na starý trávník?', answer: 'Ne. Starý trávník a plevel je nutné odstranit a podloží nakypřit, jinak koberec nezakoření a po čase se začne odlupovat. Přípravu podloží děláme v rámci zakázky.' },
      { question: 'Kdy po novém koberci můžou chodit děti a pes?', answer: 'Lehká zátěž je v pořádku zhruba po dvou týdnech, plná zátěž po šesti týdnech. Do té doby koberec zakořeňuje.' },
      { question: 'Dovezete i ornici a obrubníky?', answer: 'Ano. Pokud podloží nestačí, dovezeme ornici nebo substrát, a na přání osadíme obrubníky a mulčovací okraje. Vše bude v nabídce po obhlídce.' },
      { question: 'Kolik stojí travní koberec včetně pokládky?', answer: 'Cena závisí hlavně na velikosti plochy a stavu podloží. Pošlete nám přibližný rozměr zahrady a fotku přes WhatsApp, nebo si objednejte obhlídku zdarma – cenu dostanete dopředu a bez závazku.' },
    ],
    related: [
      { to: '/pokladani-travniku', label: 'Pokládání trávníku' },
      { to: '/sekani-travy-hradec-kralove', label: 'Sekání trávy Hradec Králové' },
      { to: '/vertikutace-travniku', label: 'Vertikutace trávníku' },
    ],
  },

  'strihani-tuji-cena': {
    metaTitle: 'Stříhání tújí – cena a na čem závisí | SeknuTo.cz',
    metaDescription: 'Kolik stojí stříhání tújí a živých plotů? Na čem cena závisí (výška, délka, přístup, odvoz větví), kdy túje stříhat a jak rychle získat nacenění zdarma.',
    badge: 'Túje · živé ploty · Dvůr Králové a okolí',
    h1: 'Stříhání tújí – cena',
    lead: 'Cena stříhání tújí se nejčastěji počítá za běžný metr plotu a nejvíc ji ovlivňuje výška, šířka a to, jestli větve odvážíme. Níže najdete, s čím počítat, a cenu pro váš plot vám řekneme zdarma – stačí fotka.',
    photoTopic: 'tuje',
    sections: [
      {
        h2: 'Na čem závisí cena stříhání tújí',
        bullets: [
          'Výška plotu – do zhruba dvou metrů stříháme ze země, vyšší túje ze žebříku nebo s výškovou technikou, a práce je pomalejší.',
          'Délka v běžných metrech – základ výpočtu. Delší ploty vycházejí na metr levněji.',
          'Stříhané strany – jen z vaší strany, z obou stran, nebo i vršek. Stříhání přes sousedův pozemek domlouváme předem.',
          'Jak dlouho se plot nestříhal – pravidelně udržovaný plot je rychlá práce, přerostlý plot je potřeba postupně zmenšit.',
          'Odvoz větví – úklid pod plotem děláme vždy, odvoz nebo štěpkování podle objemu.',
          'Přístup – úzký průchod, záhony nebo skleník podél plotu práci prodlužují.',
        ],
      },
      {
        h2: 'Jak nejrychleji zjistit cenu',
        paragraphs: [
          'Pošlete nám přes WhatsApp fotku plotu a napište přibližnou délku a výšku. Cenu vám pošleme do 24 hodin. U větších nebo složitějších zakázek se rádi zastavíme na obhlídku – je zdarma a nezavazuje vás k objednávce. Cenu vždy znáte dopředu, žádné příplatky navíc po práci.',
        ],
      },
      {
        h2: 'Kdy túje stříhat',
        paragraphs: [
          'Hlavní řez tújí děláme od konce května do června, kdy mají za sebou jarní růst. Druhý, lehčí řez je vhodný koncem léta, zhruba v srpnu, aby rostliny stihly před zimou zatáhnout nové výhonky. Nestříháme za velkých veder a sucha ani za mrazu – túje by zbytečně trpěly.',
          'Důležité je nestříhat do starého, hnědého dřeva. Túje z něj na rozdíl od habru nebo ptačího zobu znovu neobrazí a vznikla by trvale holá místa. Proto přerostlý plot zmenšujeme postupně během několika sezón.',
        ],
      },
      {
        h2: 'Co je v ceně',
        bullets: [
          'Řez boků a vršku do roviny, případně do tvaru podle domluvy.',
          'Úklid odstřižků pod plotem i z trávníku.',
          'Odvoz nebo štěpkování větví, pokud je sjednané.',
          'Doporučení, kdy a jak plot stříhat příště, aby zůstal hustý.',
        ],
      },
      {
        h2: 'Jak se na stříhání připravit',
        bullets: [
          'Uvolněte prostor podél plotu – přesuňte auto, bazén, nábytek nebo květináče.',
          'Pokud se stříhá i ze sousedovy strany, dejte sousedům vědět, ať je naše práce nepřekvapí.',
          'Řekněte nám, jak má plot vypadat: jen zarovnat, nebo i snížit a zúžit.',
          'Máte-li kompostér nebo štěpkovač, můžeme odstřižky nechat na místě a ušetříte za odvoz.',
        ],
      },
      {
        h2: 'Proč túje hnědnou',
        paragraphs: [
          'Hnědnutí vnitřních částí keře je přirozené – túje shazují staré šupiny, na které nesvítí slunce. Pokud ale hnědnou vnější výhony, bývá na vině sucho, zimní vysychání, posolená silnice nebo příliš hluboký řez. Při stříhání vám řekneme, co jsme na plotu viděli a jak mu pomoct.',
        ],
      },
      {
        h2: 'Kde túje stříháme',
        paragraphs: [
          'Stříháme túje a živé ploty ve Dvoře Králové nad Labem a v okolí do 50 km – v Trutnově, Jaroměři, Hradci Králové, Náchodě, Vrchlabí, Hostinném, Hořicích i v okolních obcích. Za dojezd v této oblasti nic neúčtujeme.',
        ],
      },
    ],
    faq: [
      { question: 'Jak často se mají túje stříhat?', answer: 'Aby plot zůstal hustý a neprorůstal do šířky, stříhejte ho jednou až dvakrát ročně – hlavní řez koncem jara a lehčí koncem léta.' },
      { question: 'Dá se přerostlá túje zmenšit?', answer: 'Ano, ale postupně. Túje neobrazí ze starého dřeva, proto plot zmenšujeme o kousek každou sezónu a vždy necháme zelené výhony.' },
      { question: 'Stříháte i vysoké túje nad 3 metry?', answer: 'Ano. Vyšší ploty stříháme ze žebříku nebo s výškovou technikou podle přístupu. Na obhlídce posoudíme, co je pro váš plot nejbezpečnější.' },
      { question: 'Odvezete větve po stříhání?', answer: 'Ano. Odstřižky uklidíme vždy, větve na přání odvezeme nebo naštěpkujeme přímo na místě. Odvoz bude uvedený v ceně předem.' },
      { question: 'Musím být při stříhání doma?', answer: 'Nemusíte, pokud bude plot přístupný. Rozsah práce a úklid si domluvíme předem, abyste po návratu našli hotovo.' },
    ],
    related: [
      { to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a kácení stromů' },
      { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
      { to: '/cenik', label: 'Ceník' },
    ],
  },

  'kaceni-stromu': {
    metaTitle: 'Kácení stromů Dvůr Králové – i rizikové | SeknuTo.cz',
    metaDescription: 'Kácení stromů ve Dvoře Králové a okolí 50 km: rizikové kácení po částech u domu i vedení, štěpkování a odvoz dřeva. Obhlídka zdarma, cena předem.',
    badge: 'Kácení · rizikové kácení · štěpkování',
    h1: 'Kácení stromů Dvůr Králové',
    lead: 'Pokácíme strom, který je nemocný, nebezpečný, stíní nebo prostě překáží – na zahradě, u domu, u plotu i v sevřeném prostoru mezi budovami. Kde nejde strom položit celý, kácíme ho bezpečně po částech. Větve naštěpkujeme nebo odvezeme a po sobě uklidíme.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'kaceni',
    sections: [
      {
        h2: 'Kdy je kácení stromu na místě',
        bullets: [
          'Strom je suchý, nahnilý nebo napadený houbou a hrozí jeho pád či vylomení větví.',
          'Kořeny zvedají dlažbu, narušují základy, jímku nebo kanalizaci.',
          'Koruna zasahuje do střechy, okapů, elektrického vedení nebo k sousedům.',
          'Strom zastiňuje dům, zahradu nebo fotovoltaiku a ořez už nestačí.',
          'Připravujete pozemek ke stavbě, k prodeji nebo k nové výsadbě.',
        ],
        paragraphs: [
          'Kácení je poslední možnost. Pokud strom jde zachránit zdravotním nebo bezpečnostním ořezem, řekneme vám to na rovinu – ořez je levnější a strom zůstane.',
        ],
      },
      {
        h2: 'Jak kácení probíhá',
        steps: [
          'Bezplatná obhlídka: posoudíme strom, okolí, směr pádu a přístup techniky. Cenu řekneme předem.',
          'Domluvíme termín a zjistíme, zda je ke kácení potřeba povolení – s žádostí poradíme.',
          'Zajistíme okolí: ohraničíme prostor, chráníme plot, střechu, záhony i auta.',
          'Strom pokácíme celý, nebo u rizikového kácení postupně shora dolů po částech.',
          'Větve naštěpkujeme přímo na místě, kmen nařežeme na špalky nebo odvezeme.',
          'Uklidíme piliny, štěpku a větvičky – pozemek předáme čistý.',
        ],
      },
      {
        h2: 'Rizikové kácení po částech',
        paragraphs: [
          'Strom rostoucí těsně u domu, garáže, plotu nebo elektrického vedení nejde jednoduše „podříznout“. Postupujeme proto shora: nejdřív odstraníme větve, pak kmen po kusech, které se bezpečně spouštějí nebo odnášejí. Tak se dá pokácet i vzrostlý strom ve stísněné zahradě bez poškození okolí.',
          'U stromů zasahujících do vedení vysokého napětí je nutná spolupráce s provozovatelem distribuční sítě (vypnutí proudu). Při obhlídce vám řekneme, jestli je to váš případ, a co je potřeba zařídit.',
        ],
      },
      {
        h2: 'Potřebujete povolení ke kácení?',
        paragraphs: [
          'Podle zákona o ochraně přírody a krajiny je ke kácení dřevin rostoucích mimo les obecně potřeba povolení obecního úřadu. Povolení ale není potřeba pro strom s obvodem kmene do 80 cm (měřeno ve výšce 130 cm nad zemí) a pro stromy na zahradách – tedy na pozemcích v zastavěném území u rodinného či bytového domu, které jsou oplocené nebo jinak nepřístupné veřejnosti.',
          'Výjimkou jsou památné stromy, stromořadí a dřeviny ve zvláště chráněných územích – u nich se povolení vyžaduje vždy. Kácet se doporučuje v období vegetačního klidu, zhruba od listopadu do března, i kvůli ochraně hnízdících ptáků. Pokud si nejste jistí, ověřte situaci na odboru životního prostředí vaší obce – při obhlídce vám rádi poradíme, jak postupovat.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu kácení',
        bullets: [
          'Výška a průměr kmene, rozložitost koruny.',
          'Okolí stromu – volný prostor, nebo kácení po částech u domu, plotu či vedení.',
          'Zdravotní stav dřeva – suchý a nahnilý strom vyžaduje opatrnější postup.',
          'Co bude se dřevem: štěpkování, nařezání na špalky, nebo kompletní odvoz.',
          'Přístup na pozemek a možnost příjezdu techniky.',
        ],
      },
      {
        h2: 'Kde kácíme',
        paragraphs: [
          'Kácíme stromy ve Dvoře Králové nad Labem a v okolí do 50 km – v Hradci Králové, Trutnově, Jaroměři, Náchodě, Vrchlabí, Hostinném, Hořicích, Jičíně i v menších obcích, jako jsou Kuks, Choustníkovo Hradiště, Bílá Třemešná, Dubenec nebo Vítězná. Pracujeme pro majitele rodinných domů, chalupáře, firmy i obce.',
        ],
      },
    ],
    faq: [
      { question: 'Kácíte i strom u domu nebo u elektrického vedení?', answer: 'Ano. Stromy v omezeném prostoru kácíme bezpečně po částech shora dolů. U vedení vysokého napětí je nutné vypnutí proudu ze strany distributora – při obhlídce vám poradíme, co zařídit.' },
      { question: 'Potřebuji ke kácení stromu na zahradě povolení?', answer: 'Na oplocené zahradě u rodinného domu v zastavěném území obvykle ne, stejně jako u stromů s obvodem kmene do 80 cm ve výšce 130 cm. Povolení je potřeba u památných stromů, stromořadí a v chráněných územích. V nejasných případech doporučujeme ověřit situaci na obecním úřadě.' },
      { question: 'Co se stane s větvemi a dřevem?', answer: 'Větve naštěpkujeme na místě nebo odvezeme, kmen nařežeme na špalky, které si můžete nechat na topení, nebo ho odvezeme. Domluvíme se předem a bude to v ceně.' },
      { question: 'Kdy je nejlepší doba na kácení stromů?', answer: 'Ideálně v období vegetačního klidu od listopadu do března – strom nemá listí, práce je přehlednější a neruší se hnízdění ptáků. Nebezpečný strom ale pokácíme kdykoli během roku.' },
      { question: 'Kolik stojí pokácení stromu?', answer: 'Cenu nezveřejňujeme paušálně, protože každý strom a jeho okolí je jiné. Přijedeme na bezplatnou obhlídku nebo nám pošlete fotku přes WhatsApp a cenu vám řekneme předem, bez skrytých poplatků.' },
    ],
    related: [
      { to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a ořez stromů' },
      { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
      { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
      { to: '/zahradnik-dvur-kralove', label: 'Zahradník Dvůr Králové' },
    ],
  },

  'cisteni-zahrady': {
    metaTitle: 'Čištění a úklid zahrady Dvůr Králové | SeknuTo.cz',
    metaDescription: 'Jarní a podzimní úklid zahrady, hrabání listí, čištění záhonů, odplevelení a vyčištění zarostlých koutů ve Dvoře Králové a okolí. Odvoz odpadu, obhlídka zdarma.',
    badge: 'Jarní a podzimní úklid · listí · záhony',
    h1: 'Čištění a úklid zahrady',
    lead: 'Vyčistíme zahradu po zimě i před zimou: shrabeme listí a staré trávy, vyčistíme záhony a okraje, odstraníme plevel a nálety, vyhrabeme mech a všechno odvezeme. Vy se jen vrátíte do uklizené zahrady.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'cisteni',
    sections: [
      {
        h2: 'Co při čištění zahrady děláme',
        bullets: [
          'Hrabání a odvoz listí z trávníku, záhonů, dlažby i okapů v dosahu ze země.',
          'Vyčištění záhonů: odstranění suchých stonků, plevele a starého mulče, zarovnání okrajů.',
          'Vyhrabání stařiny a mechu z trávníku, případně vertikutace.',
          'Odplevelení spár v dlažbě a podél obrubníků v rámci údržby zahrady.',
          'Odstranění náletů, ostružiní a zarostlých koutů u plotu.',
          'Prořez suchých a poškozených větví keřů.',
          'Naložení a ekologický odvoz veškerého zahradního odpadu.',
        ],
      },
      {
        h2: 'Jarní úklid zahrady',
        paragraphs: [
          'Na jaře zahradu „probudíme“: shrabeme zbytky listí a větviček po zimě, vyhrabeme stařinu z trávníku, ostříháme suché trvalky a okrasné trávy a připravíme záhony na novou sezónu. Je to ideální chvíle i na vertikutaci a první hnojení – trávník pak rychleji zhoustne a zezelená.',
        ],
      },
      {
        h2: 'Podzimní úklid a listí',
        paragraphs: [
          'Na podzim je nejvíc práce s listím. Když na trávníku zůstane přes zimu, tráva pod ním zahnívá, žloutne a na jaře vznikají holá místa a plíseň. Listí proto shrabujeme nebo sbíráme průběžně, poslední seč děláme na kratší výšku a zahradu připravíme na zimu – včetně ořezu a úklidu záhonů.',
          'U velkých zahrad, sadů a firemních areálů se vyplatí domluvit úklid listí ve dvou až třech termínech během podzimu, aby se listí nestihlo slehnout.',
        ],
      },
      {
        h2: 'Čištění zarostlé zahrady',
        paragraphs: [
          'Pokud je zahrada zanedbaná víc let – s vysokou trávou, kopřivami, ostružiním a nálety – jde už o likvidaci zarostlého pozemku. Tu děláme s křovinořezy a mulčovačem a zvládneme ji i na velkých plochách. Více najdete na stránce věnované likvidaci pozemků.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu úklidu',
        bullets: [
          'Velikost zahrady a množství listí či odpadu.',
          'Rozsah prací – jen trávník, nebo i záhony, dlažba a keře.',
          'Jak dlouho se zahrada neudržovala.',
          'Odvoz odpadu podle objemu, případně kompostování přímo u vás.',
          'Jednorázový úklid, nebo pravidelná sezónní péče.',
        ],
      },
      {
        h2: 'Kde zahrady uklízíme',
        paragraphs: [
          'Čištění a úklid zahrad nabízíme ve Dvoře Králové nad Labem a okolí do 50 km – v Hradci Králové, Trutnově, Jaroměři, Náchodě, Vrchlabí, Hostinném, Hořicích a Jičíně. Pro vysokotlaké čištění fasád, dlažby a teras doporučujeme naši sesterskou firmu Smyjemeto.cz.',
        ],
      },
    ],
    faq: [
      { question: 'Kdy je nejlepší čas na jarní úklid zahrady?', answer: 'Jakmile oschne půda a přestane mrznout, obvykle od konce března do dubna. Tehdy se nejlépe hrabe stařina a připravují záhony.' },
      { question: 'Odvezete listí a odpad?', answer: 'Ano. Listí, trávu, větve i plevel naložíme a ekologicky zlikvidujeme. Pokud máte kompost, můžeme organický odpad nechat u vás.' },
      { question: 'Čistíte i dlažbu a terasy?', answer: 'Odplevelení spár a úklid dlažby děláme v rámci údržby zahrady. Hloubkové vysokotlaké čištění dlažby, teras a fasád dělá naše sesterská firma Smyjemeto.cz.' },
      { question: 'Můžete zahradu uklízet pravidelně?', answer: 'Ano. Nabízíme sezónní balíčky i celoroční péči – jaro, léto, podzim. Domluvíme termíny a o zahradu se postaráme bez toho, abyste nám museli pokaždé volat.' },
      { question: 'Kolik stojí úklid zahrady?', answer: 'Záleží na velikosti zahrady, rozsahu prací a množství odpadu. Cenu vám řekneme předem po bezplatné obhlídce nebo z fotek přes WhatsApp.' },
    ],
    related: [
      { to: '/udrzba-zahrady', label: 'Údržba zahrady' },
      { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
      { to: '/vertikutace-travniku', label: 'Vertikutace trávníku' },
      { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
    ],
  },

  'sekani-travy-cena': {
    metaTitle: 'Sekání trávy – cena a na čem závisí | SeknuTo.cz',
    metaDescription: 'Kolik stojí sekání trávy? Co ovlivňuje cenu – plocha, výška trávy, terén, odvoz a frekvence. Cenu řekneme předem po bezplatné obhlídce. Dvůr Králové a okolí.',
    badge: 'Sekání trávy · cena předem · bez příplatků',
    h1: 'Sekání trávy – cena',
    lead: 'Cenu sekání trávy neuvádíme jedním číslem z tabulky, protože dvě zahrady o stejné ploše mohou být úplně jiná práce. Řekneme vám ji předem a závazně po bezplatné obhlídce – níže najdete, co ji ovlivňuje a jak ji získat nejrychleji.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'sekani',
    sections: [
      {
        h2: 'Proč nemáme ceník sekání trávy',
        paragraphs: [
          'Paušální cena za metr čtvereční většinou nesedí: na rovném trávníku bez překážek se seče rychle, zatímco svah, stromy, záhony, trampolína nebo úzký průchod práci několikanásobně prodlouží. Místo orientačního čísla, které by se pak měnilo, vám proto dáme přesnou cenu pro vaši zahradu – zdarma a bez závazku.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu sekání',
        bullets: [
          'Velikost plochy – u větších ploch vychází práce efektivněji.',
          'Výška a stav trávy – pravidelně udržovaný trávník vs. přerostlá tráva a buřeň.',
          'Terén – rovina, svah, nerovnosti, krtince.',
          'Překážky – stromy, keře, záhony, hřiště, okraje k vyžínání.',
          'Sběr a odvoz trávy, nebo mulčování na místě.',
          'Frekvence – jednorázové sekání, nebo pravidelná péče během sezóny.',
          'Doplňkové práce – hnojení, vertikutace, stříhání okrajů.',
        ],
      },
      {
        h2: 'Jak cenu zjistit nejrychleji',
        steps: [
          'Pošlete poptávku přes formulář nebo zprávu na WhatsApp s adresou a pár fotkami zahrady.',
          'Do 24 hodin se ozveme. U jednoduchých zahrad řekneme cenu rovnou z fotek.',
          'U větších nebo složitějších pozemků přijedeme na bezplatnou obhlídku.',
          'Cenu odsouhlasíte předem. Platíte až po dokončení práce – hotově nebo převodem.',
        ],
      },
      {
        h2: 'Co je v ceně sekání',
        bullets: [
          'Posečení celé plochy profesionální sekačkou.',
          'Vyžnutí okrajů kolem plotu, stromů, záhonů a obrubníků.',
          'Úklid posečené trávy z chodníků a dlažby.',
          'Sběr nebo mulčování trávy podle domluvy.',
          'Doporučení, jak často sekat a kdy trávník přihnojit.',
        ],
      },
      {
        h2: 'Jak ušetřit',
        paragraphs: [
          'Nejvýhodnější je pravidelné sekání: tráva nepřeroste, práce je rychlejší a trávník je hustší a zdravější. Ušetříte i tehdy, když necháte trávu zmulčovat na místě místo odvozu, nebo když se domluví víc sousedů z jedné ulice na stejný termín.',
        ],
      },
      {
        h2: 'Kde sekáme',
        paragraphs: [
          'Sekáme trávu ve Dvoře Králové nad Labem a v okolí do 50 km, včetně Hradce Králové, Trutnova, Vrchlabí, Jaroměře, Náchoda, Hostinného, Hořic a Jičína. Pro každé z větších měst máme vlastní stránku s místními informacemi.',
        ],
      },
    ],
    faq: [
      { question: 'Kolik stojí sekání trávy za m²?', answer: 'Paušální cenu za m² neuvádíme, protože záleží na stavu trávy, terénu, překážkách a odvozu. Přesnou cenu řekneme předem a zdarma – z fotek přes WhatsApp nebo po bezplatné obhlídce.' },
      { question: 'Je obhlídka opravdu zdarma?', answer: 'Ano, obhlídka i nacenění jsou zdarma a nezávazné. Pokud se nedohodneme, nic neplatíte.' },
      { question: 'Je sekání přerostlé trávy dražší?', answer: 'Většinou ano, protože vysoká tráva a buřeň se sečou pomaleji, často křovinořezem nebo mulčovačem, a je víc odpadu. Na stránce o sekání přerostlé trávy najdete podrobnosti.' },
      { question: 'Odvezete posečenou trávu?', answer: 'Ano, trávu můžeme sebrat a odvézt, nebo ji zmulčovat přímo na trávník, kde poslouží jako přirozené hnojivo. Domluvíme se předem.' },
      { question: 'Kdy se platí?', answer: 'Až po dokončení práce, hotově nebo převodem na účet. Cenu znáte předem a nic se k ní nepřipočítává.' },
    ],
    related: [
      { to: '/pravidelne-sekani-travy', label: 'Pravidelné sekání trávy' },
      { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
      { to: '/cenik', label: 'Jak to funguje' },
      { to: '/sekani-travy-hradec-kralove', label: 'Sekání trávy Hradec Králové' },
    ],
  },

  'pravidelne-sekani-travy': {
    metaTitle: 'Pravidelné sekání trávy a údržba trávníku | SeknuTo.cz',
    metaDescription: 'Pravidelné sekání trávy celou sezónu ve Dvoře Králové a okolí: domluvené termíny, vyžínání okrajů, odvoz trávy, hnojení. Nemusíte nic hlídat. Obhlídka zdarma.',
    badge: 'Sezónní sekání · pevné termíny · bez starostí',
    h1: 'Pravidelné sekání trávy',
    lead: 'Svěřte nám trávník na celou sezónu. Domluvíme interval sekání, o termíny se staráme my a vy máte každý týden nebo čtrnáct dní posečeno – i když jste v práci nebo na dovolené.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'pravidelna-udrzba',
    sections: [
      {
        h2: 'Jak pravidelné sekání funguje',
        steps: [
          'Na bezplatné obhlídce projdeme zahradu, domluvíme výšku sekání, odvoz trávy a přístup na pozemek.',
          'Navrhneme interval – v hlavní sezóně obvykle jednou týdně až jednou za 14 dní.',
          'Termíny plánujeme my. Den předem vám můžeme poslat připomínku.',
          'Po každém sekání uklidíme trávu z chodníků a dlažby.',
          'Fakturujeme jednoduše – po jednotlivých sekáních nebo souhrnně za měsíc.',
        ],
      },
      {
        h2: 'Proč sekat pravidelně',
        paragraphs: [
          'Trávník, který se seče často a ubírá se mu jen asi třetina výšky, se lépe odnožuje a houstne. Plevel nemá šanci vykvést a vysemenit se a tráva nežloutne po „šoku“ z razantního zkrácení. Pravidelné sekání je proto nejen pohodlnější, ale i nejlepší péče o trávník – a ve výsledku často levnější než občasné sekání přerostlé trávy.',
        ],
      },
      {
        h2: 'Jak často sekat trávník',
        bullets: [
          'Duben a květen: tráva roste nejrychleji, ideálně jednou týdně.',
          'Červen až srpen: podle počasí jednou za 7–14 dní, za sucha sekáme výš a méně často.',
          'Září a říjen: jednou za 14 dní, poslední seč na kratší výšku před zimou.',
          'Okrasný trávník sekáme na zhruba 4–5 cm, užitkový a stinný trávník výš.',
        ],
      },
      {
        h2: 'Co můžeme přidat',
        bullets: [
          'Jarní vertikutaci a provzdušnění trávníku.',
          'Hnojení na jaře, v létě a na podzim.',
          'Stříhání živých plotů a tújí jednou až dvakrát ročně.',
          'Podzimní úklid listí a přípravu zahrady na zimu.',
          'Celoroční VIP servis, kdy se o zahradu postaráme kompletně.',
        ],
      },
      {
        h2: 'Pro koho je pravidelné sekání',
        paragraphs: [
          'Pro majitele rodinných domů, kteří nemají čas nebo sílu sekat, pro chalupáře, kteří na chalupu jezdí jen občas, pro seniory, pronajímatele a správce bytových domů i pro firmy a penziony s venkovním areálem. Sekáme ve Dvoře Králové nad Labem a v okolí do 50 km.',
        ],
      },
    ],
    faq: [
      { question: 'Jak často budete sekat?', answer: 'Interval domluvíme podle zahrady a vašich přání. V hlavní sezóně je to obvykle jednou týdně až jednou za 14 dní, za sucha méně často.' },
      { question: 'Musím být při sekání doma?', answer: 'Nemusíte. Stačí, když bude zahrada přístupná – klíč, kód od branky nebo domluva se sousedem. Po sekání vám můžeme poslat zprávu.' },
      { question: 'Co když bude pršet?', answer: 'Za deště a na mokré trávě nesečeme, protože by se trávník poškodil. Termín posuneme na nejbližší vhodný den a dáme vám vědět.' },
      { question: 'Můžu pravidelné sekání kdykoli ukončit?', answer: 'Ano. Nevážeme vás dlouhodobou smlouvou – stačí nám dát vědět.' },
      { question: 'Kolik pravidelné sekání stojí?', answer: 'Cena se odvíjí od velikosti a náročnosti zahrady a od intervalu. Řekneme vám ji předem po bezplatné obhlídce, bez skrytých poplatků.' },
    ],
    related: [
      { to: '/sekani-travy-cena', label: 'Sekání trávy – cena' },
      { to: '/udrzba-zahrady', label: 'Údržba zahrady' },
      { to: '/vertikutace-travniku', label: 'Vertikutace trávníku' },
      { to: '/sluzby', label: 'Všechny služby' },
    ],
  },

  'zahradnik-dvur-kralove': {
    metaTitle: 'Zahradník Dvůr Králové nad Labem – vše pro zahradu | SeknuTo.cz',
    metaDescription: 'Zahradník ve Dvoře Králové nad Labem: sekání trávy, stříhání tújí, kácení stromů, úklid zahrady, likvidace pozemků a realizace zahrad. Obhlídka zdarma.',
    badge: 'Místní zahradnická firma · Dvůr Králové nad Labem',
    h1: 'Zahradník Dvůr Králové nad Labem',
    lead: 'SeknuTo.cz je zahradnická firma přímo ze Dvora Králové nad Labem. Postaráme se o celou zahradu – od pravidelného sekání trávy přes stříhání tújí a kácení stromů až po vyčištění zarostlého pozemku nebo založení nové zahrady. Jeden kontakt, jeden tým, cena vždy předem.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'zahradnik',
    sections: [
      {
        h2: 'Co pro vás jako zahradník uděláme',
        bullets: [
          'Sekání trávy – jednorázové i pravidelné, s odvozem nebo mulčováním.',
          'Sekání přerostlé trávy a buřeně křovinořezem a mulčovačem.',
          'Stříhání tújí, keřů a živých plotů, ořez ovocných i okrasných stromů.',
          'Kácení stromů včetně rizikového kácení po částech a štěpkování.',
          'Čištění a úklid zahrady na jaře i na podzim, hrabání listí.',
          'Likvidace zarostlých pozemků, náletů a křovin.',
          'Vertikutace, hnojení a obnova trávníku.',
          'Pokládka travního koberce a založení trávníku ze semene.',
          'Realizace zahrad na klíč – terénní úpravy, výsadba, obruby.',
          'Odvoz bioodpadu, větví a trávy.',
        ],
      },
      {
        h2: 'Proč místní zahradník',
        paragraphs: [
          'Sídlíme ve Dvoře Králové nad Labem, takže jsme u vás rychle a za dojezd po městě a okolí nic neúčtujeme. Známe místní půdy i klima podhůří Krkonoš, víme, kdy se tu dá začít sekat a kdy přijdou první mrazy. A protože si zakázky děláme sami, víte vždy, kdo k vám přijede.',
          'Na každou poptávku odpovídáme do 24 hodin. Obhlídka a nacenění jsou zdarma, cenu znáte předem a platíte až po dokončení práce.',
        ],
      },
      {
        h2: 'Kde ve Dvoře Králové a okolí pracujeme',
        paragraphs: [
          'Jezdíme do všech částí Dvora Králové nad Labem – Žireč, Verdek, Lipnice, Zálesí, Starobucké Debrné i Žirecká Podstráň – a do okolních obcí, jako jsou Kuks, Choustníkovo Hradiště, Bílá Třemešná, Doubravice, Dubenec, Vítězná, Hajnice, Mostek, Litíč, Třebihošť, Lanžov nebo Nemojov. Dál dojíždíme do Jaroměře, Trutnova, Hradce Králové, Hořic, Náchoda, Vrchlabí, Hostinného i Jičína.',
        ],
      },
      {
        h2: 'Jak spolupráce probíhá',
        steps: [
          'Napíšete nám přes formulář nebo WhatsApp, co na zahradě potřebujete. Fotky pomohou.',
          'Ozveme se do 24 hodin a domluvíme bezplatnou obhlídku.',
          'Na místě zahradu projdeme, poradíme a řekneme přesnou cenu.',
          'Domluvíme termín, práci uděláme a po sobě uklidíme.',
          'Zaplatíte až po dokončení – hotově nebo převodem.',
        ],
      },
      {
        h2: 'Pro koho pracujeme',
        paragraphs: [
          'Pro majitele rodinných domů a chalup, seniory, pronajímatele, společenství vlastníků, firmy, penziony i obce. Zvládneme malou zahradu u řadového domu stejně jako velký pozemek nebo areál, a to jednorázově i v rámci celoroční péče.',
        ],
      },
    ],
    faq: [
      { question: 'Jaký zahradník ve Dvoře Králové nad Labem dělá sekání i kácení?', answer: 'SeknuTo.cz ze Dvora Králové nad Labem dělá sekání trávy, stříhání tújí a keřů, kácení stromů včetně rizikového, úklid zahrad, likvidaci pozemků, pokládku travního koberce i realizace zahrad. Obhlídka je zdarma.' },
      { question: 'Účtujete si dojezd?', answer: 'Ve Dvoře Králové nad Labem a v okolí do 50 km si dojezd neúčtujeme.' },
      { question: 'Jak rychle můžete přijet?', answer: 'Na poptávku odpovídáme do 24 hodin a obhlídku se snažíme udělat co nejdřív. Termín práce domluvíme podle rozsahu a sezóny.' },
      { question: 'Děláte i pro firmy a obce?', answer: 'Ano. Pečujeme o firemní areály, penziony, bytové domy i veřejnou zeleň – jednorázově i dlouhodobě.' },
      { question: 'Kolik stojí zahradník?', answer: 'Každá zahrada je jiná, proto ceny nezveřejňujeme paušálně. Přesnou cenu řekneme předem po bezplatné obhlídce, bez skrytých poplatků.' },
    ],
    related: [
      { to: '/sluzby', label: 'Všechny služby' },
      { to: '/kaceni-stromu', label: 'Kácení stromů' },
      { to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' },
      { to: '/realizace-zahrad', label: 'Realizace zahrad' },
      { to: '/o-nas', label: 'O nás' },
    ],
  },
};

export const TOPIC_SLUGS = Object.keys(TOPIC_PAGES);

// Všechen text stránky (pro kontrolu délky v testech)
export function topicText(page) {
  return [
    page.h1, page.lead,
    ...page.sections.flatMap((s) => [s.h2, ...(s.paragraphs || []), ...(s.bullets || []), ...(s.steps || [])]),
    ...page.faq.flatMap((f) => [f.question, f.answer]),
  ].join(' ');
}
