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
    metaTitle: 'Travní koberce Hradec Králové – pokládka na klíč | SeknuTo.cz',
    metaDescription: 'Travní koberce v Hradci Králové a okolí na klíč: dodání z farmy, příprava podloží, pokládka do 24 h od sloupnutí, zálivka a první seč. Obhlídka zdarma.',
    badge: 'Hradec Králové · pokládka na klíč',
    h1: 'Travní koberce Hradec Králové',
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
    metaTitle: 'Stříhání tújí cena – nacenění z fotky do 24 h | SeknuTo.cz',
    metaDescription: 'Kolik stojí stříhání tújí (tůjí) a živých plotů? Pošlete fotku přes WhatsApp a cenu za váš plot máte do 24 hodin – zdarma. Dvůr Králové a okolí 50 km.',
    badge: 'Túje · živé ploty · Dvůr Králové a okolí',
    h1: 'Stříhání tújí – cena',
    lead: 'Cena stříhání tújí (někdy psáno i tůjí) se nejčastěji počítá za běžný metr plotu a nejvíc ji ovlivňuje výška, šířka a to, jestli větve odvážíme. Níže najdete, s čím počítat, a cenu pro váš plot vám řekneme zdarma – stačí fotka.',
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
        links: [
          { to: '/kaceni-stromu-jaromer', label: 'Jaroměř' },
          { to: '/kaceni-stromu-trutnov', label: 'Trutnov' },
          { to: '/kaceni-stromu-hradec-kralove', label: 'Hradec Králové' },
          { to: '/kaceni-stromu-nachod', label: 'Náchod' },
          { to: '/kaceni-stromu-horice', label: 'Hořice' },
          { to: '/kaceni-stromu-jicin', label: 'Jičín' },
          { to: '/kaceni-stromu-vrchlabi', label: 'Vrchlabí a Hostinné' },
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
      { to: '/kaceni-stromu-hradec-kralove', label: 'Kácení stromů Hradec Králové' },
      { to: '/kaceni-stromu-trutnov', label: 'Kácení stromů Trutnov' },
      { to: '/kaceni-stromu-jaromer', label: 'Kácení stromů Jaroměř' },
      { to: '/kaceni-stromu-nachod', label: 'Kácení stromů Náchod' },
      { to: '/kaceni-stromu-jicin', label: 'Kácení stromů Jičín' },
      { to: '/kaceni-stromu-horice', label: 'Kácení stromů Hořice' },
      { to: '/kaceni-stromu-vrchlabi', label: 'Kácení stromů Vrchlabí a Hostinné' },
      { to: '/rizikove-kaceni-stromu', label: 'Rizikové kácení stromů' },
      { to: '/frezovani-parezu', label: 'Frézování pařezů' },
      { to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a ořez stromů' },
      { to: '/likvidace-naletu', label: 'Likvidace náletů' },
      { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
      { to: '/zahradnik-dvur-kralove', label: 'Zahradník Dvůr Králové' },
    ],
  },

  'kaceni-stromu-hradec-kralove': {
    metaTitle: 'Kácení stromů Hradec Králové – i rizikové | SeknuTo.cz',
    metaDescription: 'Kácení stromů v Hradci Králové a okolí: rizikové kácení po částech u domu, plotu a vedení, štěpkování a odvoz dřeva. Obhlídka zdarma, cena předem.',
    keywords: 'kácení stromů Hradec Králové, rizikové kácení Hradec Králové, pokácení stromu Hradec Králové, kácení stromů cena Hradec Králové',
    badge: 'Hradec Králové · rizikové kácení po částech',
    h1: 'Kácení stromů Hradec Králové',
    lead: 'Do Hradce Králové jezdíme kácet stromy, které na zahradě překážejí, stíní nebo začínají být nebezpečné. Bříza nad střechou, smrk u plotu sousedů nebo suchý ořešák nad garáží – i v husté zástavbě je umíme bezpečně snést po kusech a po sobě uklidit.',
    areaServed: 'Hradec Králové',
    photoTopic: 'kaceni',
    sections: [
      {
        h2: 'Kácení v hradecké zástavbě',
        paragraphs: [
          'Velká část hradeckých zahrad jsou menší pozemky u rodinných domů a řadovek – v Novém Hradci Králové, na Slezském Předměstí, v Malšovicích nebo v Kuklenách. Stromy tu za desítky let přerostly původní představy majitelů a dnes rostou těsně u fasády, nad střechou souseda nebo nad přípojkou. Položit takový strom vcelku nejde.',
          'Proto v Hradci nejčastěji kácíme rizikově: strom postupně odvětvíme a kmen snášíme po krátkých kusech. Každý kus jde dolů tam, kam má – na volné místo nebo na lano – a dům, plot ani záhony nepřijdou k úhoně.',
        ],
      },
      {
        h2: 'Co kácíme nejčastěji',
        bullets: [
          'Přerostlé smrky a borovice u domů, které stíní a shazují jehličí do okapů.',
          'Břízy a topoly nad střechami, jejichž větve se při větru lámou.',
          'Suché nebo nahnilé ovocné stromy na starších zahradách.',
          'Náletové javory a jasany u plotů a zdí, které rozrušují podezdívku.',
          'Stromy, které musí ustoupit stavbě, přístavbě nebo nové příjezdové cestě.',
        ],
      },
      {
        h2: 'Povolení ke kácení v Hradci Králové',
        paragraphs: [
          'Pravidla jsou stejná jako jinde v republice. Bez povolení smíte pokácet strom, jehož obvod kmene ve výšce 130 cm nad zemí nepřesahuje 80 cm, a také strom na zahradě – tedy na pozemku v zastavěném území u rodinného nebo bytového domu, který je oplocený nebo jinak nepřístupný veřejnosti.',
          'Jinak o povolení rozhoduje Magistrát města Hradce Králové, odbor životního prostředí. Týká se to třeba stromů na nezaplocené parcele, ve veřejném prostoru nebo u bytových domů. Památné stromy a stromořadí mají vlastní ochranu vždy. Když si nejste jistí, při obhlídce s vámi situaci projdeme.',
        ],
      },
      {
        h2: 'Kudy jezdíme',
        paragraphs: [
          'Ze Dvora Králové nad Labem to do Hradce máme zhruba 25 km, takže dojezd za vámi neúčtujeme. Kácíme ve všech městských částech – od Pražského a Moravského Předměstí přes Třebeš, Věkoše a Svobodné Dvory po Plotiště nad Labem – a v obcích kolem města, jako jsou Předměřice nad Labem, Smiřice, Černilov, Lochenice, Všestary nebo Třebechovice pod Orebem.',
        ],
      },
      {
        h2: 'Kdy kácet',
        paragraphs: [
          'Nejvhodnější je podzim a zima. Listnaté stromy jsou bez listí, koruna je přehledná, větví k odvozu je méně a ptáci nehnízdí. Na zamrzlé nebo suché zemi navíc techniku ani dřevo nezaboříme do trávníku. Strom, který hrozí pádem, ale pokácíme kdykoli – nebezpečí na jaro nepočká.',
        ],
      },
      {
        h2: 'Podle čeho se počítá cena',
        bullets: [
          'Výška stromu, průměr kmene a velikost koruny.',
          'Jestli strom jde položit vcelku, nebo je nutné rizikové kácení po kusech.',
          'Překážky pod korunou – střecha, plot, vedení, skleník, auto na příjezdovce.',
          'Co se dřevem: štěpka na místě, špalky na topení, nebo kompletní odvoz.',
        ],
      },
    ],
    faq: [
      { question: 'Kácíte v Hradci Králové i strom těsně u domu?', answer: 'Ano, právě to je v hradecké zástavbě nejčastější. Strom snášíme po kusech shora dolů, takže nepotřebuje volný prostor na pád.' },
      { question: 'Kdo v Hradci Králové vydává povolení ke kácení?', answer: 'Magistrát města Hradce Králové, odbor životního prostředí. Na oplocené zahradě u rodinného domu v zastavěném území a u stromů s obvodem kmene do 80 cm ve výšce 130 cm povolení nepotřebujete.' },
      { question: 'Účtujete si za dojezd do Hradce Králové?', answer: 'Ne. Hradec je od nás asi 25 km a v okruhu 50 km od Dvora Králové dojezd neúčtujeme.' },
      { question: 'Odvezete po kácení i dřevo a větve?', answer: 'Ano. Větve naštěpkujeme nebo odvezeme, kmen vám nařežeme na špalky, nebo ho odvezeme celý – podle toho, co si domluvíme při obhlídce.' },
      { question: 'Jak rychle mi řeknete cenu?', answer: 'Nejrychleji, když nám pošlete fotku stromu a jeho okolí přes WhatsApp – ozveme se do 24 hodin. Jinak přijedeme na obhlídku zdarma a cenu řekneme předem.' },
    ],
    related: [
      { to: '/kaceni-stromu', label: 'Kácení stromů Dvůr Králové' },
      { to: '/strihani-tuji-cena', label: 'Stříhání tújí' },
      { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
      { to: '/sekani-travy-hradec-kralove', label: 'Sekání trávy Hradec Králové' },
    ],
  },

  'kaceni-stromu-trutnov': {
    quickForm: { service: 'tree_shrub_care', heading: 'Kácení v Trutnově – rychlá poptávka' },
    metaTitle: 'Kácení stromů Trutnov – i rizikové | SeknuTo.cz',
    // „cena předem“ bez „písemně“ – cenu neposíláme vždy písemně (majitel 11/2026)
    metaDescription: 'Kácení a rizikové kácení stromů v Trutnově a okolí. Štěpkování a odvoz dřeva, obhlídka zdarma, cena předem. Místní parta z Dvora Králové.',
    keywords: 'kácení stromů Trutnov, rizikové kácení Trutnov, pokácení stromu Trutnov, kácení smrků Trutnov, kácení stromů Úpice, kácení stromů Hostinné',
    badge: 'Trutnov a podhůří Krkonoš · rizikové kácení',
    h1: 'Kácení stromů Trutnov',
    lead: 'Do Trutnova to máme ze Dvora Králové kolem dvaceti kilometrů, takže sem jezdíme pravidelně. Kácíme suché smrky, přerostlé břízy nad střechou, nahnilé ovocné stromy i stromy, které musí ustoupit stavbě. Kde strom nejde položit vcelku, snášíme ho bezpečně po částech – a po práci po sobě uklidíme.',
    areaServed: 'Trutnov',
    photoTopic: 'kaceni',
    sections: [
      {
        h2: 'Kácení v Trutnově a v podhůří Krkonoš',
        paragraphs: [
          'Zahrady v Trutnově a okolí mají svá specifika. Hodně pozemků leží ve svahu, na terasách nebo na okraji lesa a vzrostlé stromy tu často stojí výš než dům. K tomu se přidává vítr a těžký mokrý sníh, které podhůří Krkonoš zná lépe než nížina – stromy se lámou, vyvracejí a větve padají na střechy, ploty a auta.',
          'Nejčastěji nás tu volají ke smrkům. Smrk vysazený před desítkami let u domu dnes stíní, shazuje jehličí do okapů a při vichřici budí obavy. Suchý nebo napadený smrk navíc rychle ztrácí pevnost a jeho kácení je pak náročnější. Proto se vyplatí řešit ho dřív, než se z něj stane akutní problém.',
        ],
      },
      {
        h2: 'Kdy je nejlepší doba na kácení',
        paragraphs: [
          'Ideální je období vegetačního klidu, zhruba od října do března. Listnaté stromy jsou bez listí, koruna je přehledná a větví na štěpkování je méně. Hlavně ale nehnízdí ptáci, které by kácení v jarních a letních měsících rušilo. Zmrzlá nebo suchá půda navíc unese techniku, takže po nás nezůstanou koleje v trávníku.',
          'V Trutnově je dobré počítat i se sněhem: v zimě bývají některé pozemky ve svahu hůř přístupné, proto termíny plánujeme podle počasí. Strom, který hrozí pádem – nakloněný po vichřici, s prasklým kmenem nebo nahnilou patou – ale řešíme kdykoli během roku. Bezpečnost na jaro čekat nemůže.',
        ],
      },
      {
        h2: 'Rizikové kácení po částech',
        paragraphs: [
          'Pokud strom roste těsně u domu, garáže, plotu nebo nad přípojkou, nelze ho jednoduše podříznout a nechat padnout. V takovém případě postupujeme shora dolů: nejdřív odstraníme větve, pak kmen zkracujeme po kratších kusech, které spouštíme na lanech nebo směrujeme na volné místo. Tak jde bezpečně pokácet i vysoký smrk na malé zahradě v zástavbě.',
          'Ve svahu je důležité i to, kam dřevo dopadne a jak se odnese. Při obhlídce proto projdeme celý pozemek, přístup pro techniku a místo, kde naštěpkujeme větve. U stromů v blízkosti elektrického vedení vám řekneme, jestli je nutné vypnutí proudu ze strany distributora, a co je potřeba zařídit.',
        ],
      },
      {
        h2: 'Povolení ke kácení',
        paragraphs: [
          'Jestli ke kácení potřebujete povolení, záleží na tom, kde strom roste a jak je velký. Pro menší stromy a stromy na oplocených zahradách u rodinných domů povolení často potřeba není. U stromů na volně přístupných pozemcích, ve veřejném prostoru, u stromořadí nebo u památných stromů je to jinak.',
          'O povolení obvykle rozhoduje odbor životního prostředí příslušného úřadu – v Trutnově i v okolních obcích je dobré se na podmínky zeptat předem. Při obhlídce s vámi situaci projdeme a poradíme, jak postupovat, aby kácení proběhlo v klidu a podle pravidel.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu kácení',
        bullets: [
          'Výška stromu, průměr kmene a rozložitost koruny.',
          'Jestli jde strom položit vcelku, nebo je nutné rizikové kácení po částech.',
          'Svah, přístup na pozemek a možnost příjezdu techniky.',
          'Překážky pod stromem – střecha, plot, vedení, skleník nebo zídka.',
          'Zdravotní stav dřeva: suchý a nahnilý strom vyžaduje opatrnější postup.',
          'Co bude se dřevem a větvemi: štěpka na místě, špalky na topení, nebo kompletní odvoz.',
        ],
      },
      {
        h2: 'Kácíme v Trutnově i v okolních obcích',
        paragraphs: [
          'Jezdíme do všech částí Trutnova – od centra a Horního Starého Města přes Poříčí a Volanov až po Babí – a do obcí v okolí. Kácíme v Úpici, Svobodě nad Úpou, Mladých Bukách, Hostinném, Žacléři i v Malých Svatoňovicích. Pracujeme pro majitele rodinných domů a chalup, bytové domy, firmy i obce.',
          'Jsme místní parta ze Dvora Králové nad Labem a v okruhu 50 km si dojezd neúčtujeme. Kromě kácení vám můžeme rovnou ostříhat túje a živé ploty, vyčistit zarostlou část pozemku nebo odvézt větve a bioodpad.',
        ],
      },
    ],
    faq: [
      { question: 'Pokácíte v Trutnově i vysoký smrk u domu?', answer: 'Ano. Stromy u domu, plotu nebo nad přípojkou kácíme rizikově po částech shora dolů, takže nepotřebují volný prostor na pád. Při obhlídce posoudíme stav stromu i okolí.' },
      { question: 'Kdy je v Trutnově nejlepší kácet?', answer: 'V období vegetačního klidu, zhruba od října do března, kdy nehnízdí ptáci a koruna je přehledná. V zimě plánujeme termíny podle sněhu. Nebezpečný strom pokácíme kdykoli.' },
      { question: 'Potřebuji ke kácení povolení?', answer: 'Záleží na velikosti stromu a na tom, kde roste. U menších stromů a na oplocených zahradách u rodinných domů často ne. Jinak o povolení obvykle rozhoduje odbor životního prostředí příslušného úřadu – při obhlídce vám poradíme.' },
      { question: 'Účtujete si za dojezd do Trutnova?', answer: 'Ne. Trutnov je od Dvora Králové asi 20 km a v okruhu 50 km dojezd neúčtujeme – stejně jako do Úpice, Hostinného nebo Žacléře.' },
      { question: 'Co se stane s dřevem a větvemi?', answer: 'Větve naštěpkujeme na místě nebo odvezeme, kmen nařežeme na špalky, které si můžete nechat na topení, nebo ho odvezeme celý. Domluvíme se předem a cenu znáte dopředu.' },
    ],
    related: [
      { to: '/kaceni-stromu', label: 'Kácení stromů Dvůr Králové' },
      { to: '/kaceni-stromu-hradec-kralove', label: 'Kácení stromů Hradec Králové' },
      { to: '/sekani-travy-trutnov', label: 'Sekání trávy Trutnov' },
      { to: '/strihani-tuji-cena', label: 'Stříhání tújí' },
      { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
    ],
  },

  // ── AI viditelnost 12/2026: zákaznický test 103 odpovědí AI ukázal, že u dotazů
  // na kácení mimo Dvůr Králové a na rizikové kácení / pařezy web nemá co citovat.
  'rizikove-kaceni-stromu': {
    quickForm: { service: 'tree_shrub_care', heading: 'Rizikový strom? Pošlete fotku a rychlou poptávku' },
    metaTitle: 'Rizikové kácení stromů po částech | SeknuTo.cz',
    metaDescription: 'Rizikové kácení stromů u domu, plotu a vedení – postupně shora po částech, se spouštěním na lanech. Dvůr Králové, Trutnov, Jaroměř, Hradec Králové do 50 km. Obhlídka zdarma.',
    keywords: 'rizikové kácení, rizikové kácení stromů, kácení po částech, kácení stromu u domu, kácení stromu u vedení, rizikové kácení Dvůr Králové, rizikové kácení Jaroměř, rizikové kácení Trutnov',
    badge: 'Kácení po částech · u domu · u plotu · u vedení',
    h1: 'Rizikové kácení stromů',
    lead: 'Rizikové kácení znamená, že strom nemůže spadnout celý. Roste těsně u domu, nad garáží, u plotu souseda nebo pod drátem a kolem něj není místo, kam by se dal bezpečně položit. Takový strom rozebíráme postupně shora – větev po větvi a kmen po krátkých kusech – tak, aby dům, střecha ani zahrada nic neodnesly.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'kaceni',
    sections: [
      {
        h2: 'Kdy jde o rizikové kácení',
        bullets: [
          'Strom stojí blíž k domu, garáži nebo plotu, než je jeho výška.',
          'Koruna visí nad střechou, skleníkem, bazénem nebo příjezdovou cestou s autem.',
          'Pod stromem nebo v koruně vede elektrické, telefonní nebo datové vedení.',
          'Strom je suchý, nahnilý u paty, prasklý nebo nakloněný po vichřici a nedá se odhadnout, kam by padl.',
          'Na zahradě není volný pruh, kam by se kmen dal bezpečně položit vcelku.',
        ],
        paragraphs: [
          'Pokud si nejste jistí, jestli je váš strom „rizikový“, pošlete nám fotku stromu i s okolím. Podle ní poznáme, jestli stačí klasické kácení s volným pádem, nebo je potřeba strom rozebrat po částech.',
        ],
      },
      {
        h2: 'Jak rizikové kácení probíhá',
        steps: [
          'Obhlídka zdarma: prohlédneme strom, stav dřeva, okolní stavby, vedení a přístup. Řekneme postup i cenu předem.',
          'Příprava místa: ohraničíme prostor pod stromem, zakryjeme nebo odneseme, co jde, a domluvíme se se sousedy, pokud strom zasahuje k nim.',
          'Odvětvení: nejdřív odstraníme větve, které by při další práci překážely nebo mohly něco poškodit.',
          'Snášení kmene po kusech: kmen zkracujeme shora po krátkých dílech. Ty buď spouštíme na lanech, nebo je směrujeme na předem vybrané volné místo.',
          'Dořezání u země: zbytek kmene seřízneme nízko u země, pařez na přání vyfrézujeme nebo vyklučíme.',
          'Úklid: větve naštěpkujeme nebo odvezeme, dřevo nařežeme na špalky a pozemek předáme uklizený.',
        ],
      },
      {
        h2: 'Strom u elektrického vedení',
        paragraphs: [
          'U nízkého napětí k domu často stačí opatrný postup a odvětvení mimo dráty. U vedení vysokého napětí je ale nutné, aby provozovatel distribuční soustavy vedení vypnul – s dráty pod proudem v blízkosti koruny nepracujeme. Při obhlídce vám řekneme, který případ je váš, a pomůžeme s tím, co je potřeba u distributora zařídit.',
        ],
      },
      {
        h2: 'Proč rizikové kácení nenechávat na poslední chvíli',
        paragraphs: [
          'Strom, který je suchý nebo nahnilý, ztrácí pevnost rok od roku. Dokud dřevo drží, dá se strom rozebrat klidně a podle plánu. Když se ale vylomí velká větev nebo se strom začne naklánět, je práce rychle náročnější, nebezpečnější a dražší. Podzim a zima, kdy stromy nemají listí, jsou na rizikové kácení ideální – koruna je přehledná a ptáci nehnízdí. Akutně nebezpečný strom ale řešíme kdykoli během roku.',
        ],
      },
      {
        h2: 'Povolení a sousedé',
        paragraphs: [
          'Strom na oplocené zahradě u rodinného domu v zastavěném území a strom s obvodem kmene do 80 cm ve výšce 130 cm povolení ke kácení nepotřebují. Jinak rozhoduje obecní úřad. Pokud koruna zasahuje nad pozemek souseda, je dobré se s ním domluvit dopředu – kvůli přístupu i kvůli tomu, kam se budou spouštět kusy dřeva.',
        ],
      },
      {
        h2: 'Kde rizikově kácíme',
        paragraphs: [
          'Jsme místní parta ze Dvora Králové nad Labem a rizikové kácení děláme v okruhu 50 km – v Jaroměři, Trutnově, Hradci Králové, Náchodě, Hořicích, Jičíně, Vrchlabí, Hostinném i v menších obcích, jako jsou Kuks, Bílá Třemešná, Miletín nebo Choustníkovo Hradiště. Dojezd v tomto okruhu neúčtujeme.',
        ],
      },
    ],
    faq: [
      { question: 'Kdo dělá rizikové kácení stromů ve Dvoře Králové a okolí?', answer: 'SeknuTo.cz ze Dvora Králové nad Labem. Stromy u domů, plotů a vedení kácíme postupně po částech shora dolů, se štěpkováním a odvozem dřeva, v okruhu 50 km bez příplatku za dojezd. Telefon a WhatsApp 730 588 372.' },
      { question: 'Jak poznám, že můj strom potřebuje rizikové kácení?', answer: 'Když nemá kam bezpečně spadnout – stojí blíž k domu nebo plotu, než je jeho výška, visí nad střechou nebo pod ním vede vedení. Stačí poslat fotku stromu s okolím a řekneme vám to.' },
      { question: 'Kácíte strom i u vedení vysokého napětí?', answer: 'Ano, ale jen po vypnutí vedení provozovatelem distribuční soustavy. Při obhlídce vám poradíme, co je potřeba zařídit.' },
      { question: 'Kolik stojí rizikové kácení?', answer: 'Paušální cenu nemáme, protože záleží na výšce stromu, stavu dřeva a tom, co je pod ním. Cenu řekneme předem po obhlídce zdarma nebo z fotek přes WhatsApp, bez skrytých poplatků.' },
      { question: 'Odvezete po rizikovém kácení dřevo a větve?', answer: 'Ano. Větve naštěpkujeme nebo odvezeme, kmen nařežeme na špalky, nebo ho odvezeme celý. Na přání odstraníme i pařez.' },
    ],
    related: [
      { to: '/kaceni-stromu', label: 'Kácení stromů Dvůr Králové' },
      { to: '/frezovani-parezu', label: 'Frézování a klučení pařezů' },
      { to: '/kaceni-stromu-jaromer', label: 'Kácení stromů Jaroměř' },
      { to: '/kaceni-stromu-trutnov', label: 'Kácení stromů Trutnov' },
      { to: '/kaceni-stromu-hradec-kralove', label: 'Kácení stromů Hradec Králové' },
    ],
  },

  'frezovani-parezu': {
    quickForm: { service: 'land_clearing', heading: 'Pařez na zahradě? Pošlete fotku a rychlou poptávku' },
    metaTitle: 'Frézování a odstranění pařezů | SeknuTo.cz',
    metaDescription: 'Odstranění pařezů po kácení i po náletech: frézování nebo klučení, zasypání jámy a odvoz. Dvůr Králové, Jaroměř, Trutnov, Hradec Králové do 50 km. Obhlídka zdarma.',
    keywords: 'frézování pařezů, odstranění pařezu, klučení pařezů, vytrhání pařezů, frézování pařezů Dvůr Králové, frézování pařezů Trutnov, odstranění pařezu Jaroměř',
    badge: 'Pařezy · kořenové náběhy · zasypání a úklid',
    h1: 'Frézování a odstranění pařezů',
    lead: 'Po pokáceném stromu zůstane pařez, který překáží sekačce, obráží novými výhonky a pomalu hnije. Pařezy po kácení i po náletech odstraníme – odfrézujeme je pod úroveň terénu, nebo je vyklučíme i s kořeny. Jámu zasypeme, zbytky odvezeme a místo připravíme pro trávník, záhon nebo dlažbu.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'cisteni',
    bookingParam: 'likvidace',
    sections: [
      {
        h2: 'Frézovat, nebo klučit?',
        paragraphs: [
          'Frézování rozdrtí pařez na drobnou štěpku zhruba do hloubky, kde už nepřekáží trávníku ani výsadbě. Kořeny v zemi zůstanou a postupně zetlí. Je to rychlé, šetrné k okolí a nevznikne velká jáma, proto je to nejčastější volba na zahradách, u plotů a u dlažby.',
          'Klučení vytáhne pařez i s hlavními kořeny. Hodí se tam, kde se bude stavět, kopat základy, pokládat potrubí nebo zakládat zahrada od nuly. Vznikne větší jáma, kterou je potřeba zasypat a srovnat. Co je pro vás lepší, doporučíme při obhlídce podle velikosti pařezu, přístupu a toho, co na místě chcete mít.',
        ],
      },
      {
        h2: 'Kdy se odstranění pařezu vyplatí',
        bullets: [
          'Pařez překáží při sekání trávy a hrozí poškození sekačky.',
          'Z pařezu stále vyrážejí nové výhonky – typicky u švestky, akátu, topolu nebo břízy.',
          'Na místě má vzniknout trávník, záhon, terasa, bazén nebo příjezdová cesta.',
          'Hnijící pařez láká houby a dřevokazný hmyz do blízkosti domu.',
          'Prodáváte nebo pronajímáte pozemek a chcete ho předat čistý.',
        ],
      },
      {
        h2: 'Jak práce probíhá',
        steps: [
          'Pošlete fotku pařezu s okolím a přibližný průměr – nebo přijedeme na obhlídku zdarma.',
          'Ověříme, jestli v okolí nevedou kabely, voda nebo plyn. Pokud nevíte, kudy přípojky vedou, je dobré si to zjistit předem.',
          'Pařez odfrézujeme nebo vyklučíme, podle domluvy i viditelné kořenové náběhy.',
          'Jámu zasypeme zeminou, srovnáme a na přání připravíme k výsevu trávy.',
          'Štěpku necháme jako mulč, nebo ji spolu s ostatními zbytky odvezeme.',
        ],
      },
      {
        h2: 'Pařezy po náletech a starém sadu',
        paragraphs: [
          'Při čištění zarostlých pozemků zůstává pařezů často desítky. U louky, která se bude jen sekat, většinou stačí seříznout je nízko u země a plochu pravidelně mulčovat. Kde má být trávník, zahrada nebo stavba, se vyplatí pařezy odstranit všechny najednou. Stejně tak u starých ovocných sadů, kde se staré stromy kácí a pařezy brání nové výsadbě.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu',
        bullets: [
          'Průměr pařezu a druh dřeva – tvrdé dřevo se frézuje déle.',
          'Počet pařezů na jednom místě.',
          'Frézování, nebo klučení i s kořeny.',
          'Přístup na pozemek, svah, blízkost zdi, plotu nebo dlažby.',
          'Zasypání jámy, příprava pro trávník a odvoz zbytků.',
        ],
      },
      {
        h2: 'Kde pařezy odstraňujeme',
        paragraphs: [
          'Ve Dvoře Králové nad Labem a v okolí do 50 km – v Jaroměři, Trutnově, Hradci Králové, Náchodě, Hořicích, Jičíně, Vrchlabí, Hostinném i v menších obcích. Nejčastěji to spojujeme s kácením nebo likvidací náletů, ale přijedeme i jen kvůli pařezům, které vám zůstaly po jiné firmě.',
        ],
      },
    ],
    faq: [
      { question: 'Kdo frézuje pařezy v okolí Dvora Králové a Trutnova?', answer: 'SeknuTo.cz ze Dvora Králové nad Labem. Pařezy odfrézujeme nebo vyklučíme, jámu zasypeme a zbytky odvezeme, v okruhu 50 km bez příplatku za dojezd. Telefon a WhatsApp 730 588 372.' },
      { question: 'Odstraníte i pařez, který zůstal po jiné firmě?', answer: 'Ano. Stačí poslat fotku pařezu a přibližný průměr a řekneme vám postup i cenu předem.' },
      { question: 'Co je lepší – frézování, nebo klučení pařezu?', answer: 'Frézování je rychlejší a šetrnější k okolí, kořeny v zemi postupně zetlí. Klučení s kořeny se hodí tam, kde se bude stavět nebo kopat. Doporučíme podle místa.' },
      { question: 'Zasypete po odstranění pařezu jámu?', answer: 'Ano, jámu zasypeme a srovnáme. Na přání místo připravíme k výsevu trávníku.' },
      { question: 'Kolik stojí odstranění pařezu?', answer: 'Záleží na průměru, počtu pařezů, přístupu a způsobu odstranění. Paušální cenu nezveřejňujeme – cenu řekneme předem po obhlídce zdarma nebo z fotek.' },
    ],
    related: [
      { to: '/rizikove-kaceni-stromu', label: 'Rizikové kácení stromů' },
      { to: '/kaceni-stromu', label: 'Kácení stromů' },
      { to: '/likvidace-naletu', label: 'Likvidace náletů' },
      { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
      { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
    ],
  },

  'kaceni-stromu-jaromer': {
    quickForm: { service: 'tree_shrub_care', heading: 'Kácení v Jaroměři – rychlá poptávka' },
    metaTitle: 'Kácení stromů Jaroměř – i rizikové | SeknuTo.cz',
    metaDescription: 'Kácení a rizikové kácení stromů v Jaroměři, Josefově a okolí. Štěpkování, odvoz dřeva, odstranění pařezů. Obhlídka zdarma, cena předem, 15 km od nás.',
    keywords: 'kácení stromů Jaroměř, rizikové kácení Jaroměř, pokácení stromu Jaroměř, kácení stromů Josefov, kácení stromů Smiřice, kácení stromů Česká Skalice',
    badge: 'Jaroměř · Josefov · Smiřice · Česká Skalice',
    h1: 'Kácení stromů Jaroměř',
    lead: 'Jaroměř je od Dvora Králové jen asi 15 km, takže tady jsme jako doma. Kácíme stromy na zahradách rodinných domů, u chalup i na pozemcích, které se připravují ke stavbě. Ať jde o přerostlý smrk u plotu, suchou břízu nad střechou nebo ořešák, který zastínil celou zahradu, pokácíme ho bezpečně a po sobě uklidíme.',
    areaServed: 'Jaroměř',
    photoTopic: 'kaceni',
    sections: [
      {
        h2: 'Zahrady v Jaroměři a okolí',
        paragraphs: [
          'Jaroměř leží na soutoku Labe, Úpy a Metuje a hodně zahrad je tu v rovině kolem řek, často se vzrostlými vrbami, topoly a olšemi. Tyhle dřeviny rostou rychle, mají křehké dřevo a po letech bez ořezu se jim lámou větve. Na Pražském a Jakubském Předměstí i v Josefově zase převažují menší zahrady u rodinných domů, kde stromy stojí blízko fasád, plotů a garáží.',
          'Proto tu často kácíme po částech: strom odvětvíme a kmen snášíme po kusech, aby nic nespadlo na dům, auto nebo k sousedům. Kde je místa dost, strom položíme vcelku do připraveného směru – je to rychlejší a levnější.',
        ],
      },
      {
        h2: 'Co v Jaroměři kácíme nejčastěji',
        bullets: [
          'Vysoké smrky a borovice u domů, které stíní a padá z nich jehličí do okapů.',
          'Vrby, topoly a olše na pozemcích u řek, které se lámou při větru.',
          'Suché a nahnilé ovocné stromy na starších zahradách.',
          'Náletové stromy u plotů, zídek a kůlen, které rozrušují podezdívku.',
          'Stromy na pozemcích připravovaných ke stavbě nebo k prodeji.',
        ],
      },
      {
        h2: 'Povolení ke kácení v Jaroměři',
        paragraphs: [
          'Na oplocené zahradě u rodinného nebo bytového domu v zastavěném území povolení ke kácení nepotřebujete, stejně jako u stromu s obvodem kmene do 80 cm ve výšce 130 cm nad zemí. U stromů na volně přístupných pozemcích, ve stromořadích nebo u památných stromů rozhoduje o povolení městský úřad. Josefov je městská památková rezervace, takže tam je dobré se na podmínky zeptat předem i kvůli památkové péči. Při obhlídce vám poradíme, jak postupovat.',
        ],
      },
      {
        h2: 'Po kácení: dřevo, větve a pařez',
        paragraphs: [
          'Větve naštěpkujeme přímo na místě – štěpka se hodí jako mulč pod keře – nebo je odvezeme. Kmen vám nařežeme na špalky na topení, případně ho odvezeme celý. Pokud má na místě vzniknout trávník nebo záhon, pařez odfrézujeme nebo vyklučíme a jámu zasypeme. Všechno domluvíme dopředu, takže cenu znáte předem.',
        ],
      },
      {
        h2: 'Kudy v okolí Jaroměře jezdíme',
        paragraphs: [
          'Kácíme ve všech částech Jaroměře včetně Josefova a v obcích kolem – ve Smiřicích, České Skalici, Rasoškách, Černožicích, Hořenici, Velichovkách, Heřmanicích nebo v Jasenné. Dojezd v okruhu 50 km od Dvora Králové neúčtujeme. Kromě kácení můžeme rovnou posekat přerostlou trávu, ostříhat túje nebo vyčistit zarostlou část pozemku.',
        ],
      },
    ],
    faq: [
      { question: 'Kdo kácí stromy v Jaroměři?', answer: 'SeknuTo.cz – místní parta ze Dvora Králové nad Labem, 15 km od Jaroměře. Kácíme klasicky i rizikově po částech, se štěpkováním, odvozem dřeva a na přání i odstraněním pařezu. Telefon a WhatsApp 730 588 372.' },
      { question: 'Pokácíte strom těsně u domu v Jaroměři?', answer: 'Ano. Strom odvětvíme a kmen snášíme po kusech shora dolů, takže nepotřebuje volné místo na pád.' },
      { question: 'Účtujete dojezd do Jaroměře nebo Josefova?', answer: 'Ne. Jaroměř je od nás asi 15 km a v okruhu 50 km dojezd neúčtujeme.' },
      { question: 'Potřebuji v Jaroměři povolení ke kácení?', answer: 'Na oplocené zahradě u rodinného domu v zastavěném území a u stromů s obvodem kmene do 80 cm obvykle ne. Jinak rozhoduje městský úřad, v Josefově je dobré zjistit i podmínky památkové péče.' },
      { question: 'Jak rychle zjistím cenu?', answer: 'Nejrychleji z fotky přes WhatsApp – ozveme se do 24 hodin. Nebo přijedeme na obhlídku zdarma a cenu řekneme předem.' },
    ],
    related: [
      { to: '/rizikove-kaceni-stromu', label: 'Rizikové kácení stromů' },
      { to: '/kaceni-stromu', label: 'Kácení stromů Dvůr Králové' },
      { to: '/sekani-travy-jaromer', label: 'Sekání trávy Jaroměř' },
      { to: '/frezovani-parezu', label: 'Frézování pařezů' },
      { to: '/likvidace-naletu', label: 'Likvidace náletů' },
    ],
  },

  'kaceni-stromu-nachod': {
    quickForm: { service: 'tree_shrub_care', heading: 'Kácení v Náchodě – rychlá poptávka' },
    metaTitle: 'Kácení stromů Náchod – i rizikové | SeknuTo.cz',
    metaDescription: 'Kácení a rizikové kácení stromů v Náchodě, Hronově, Novém Městě nad Metují a okolí. Štěpkování, odvoz dřeva, pařezy. Obhlídka zdarma, cena předem.',
    keywords: 'kácení stromů Náchod, rizikové kácení Náchod, pokácení stromu Náchod, kácení stromů Hronov, kácení stromů Nové Město nad Metují, kácení stromů Česká Skalice',
    badge: 'Náchod · Hronov · Nové Město nad Metují',
    h1: 'Kácení stromů Náchod',
    lead: 'Do Náchoda a údolí Metuje jezdíme kácet stromy na zahrady rodinných domů, k chalupám i na firemní pozemky. Hodně zahrad je tu ve svahu a stromy stojí nad domy nebo nad cestou. Takové kácení vyžaduje rozmysl – strom proto často rozebíráme po částech a dřevo odnášíme tak, aby nic nesjelo ze svahu.',
    areaServed: 'Náchod',
    photoTopic: 'kaceni',
    sections: [
      {
        h2: 'Kácení ve svahu a v sevřené zástavbě',
        paragraphs: [
          'Náchod leží v úzkém údolí Metuje a mnoho domů na Plhově, v Bělovsi nebo na Bražci má zahradu na stráni. Stromy vysazené pod domem dnes převyšují střechu, stromy nad domem zase stíní a v bouřce budí obavy. Kmen, který by se ve svahu položil vcelku, se může rozjet a poškodit plot, zídku nebo auto dole na ulici.',
          'Ve svahu proto pracujeme po kusech: větve a kratší díly kmene spouštíme na lanech nebo ukládáme na místo, kde se nemohou dát do pohybu. Při obhlídce si projdeme i to, kudy dřevo a štěpku odneseme, protože k mnoha zahradám se s technikou nedá zajet až ke stromu.',
        ],
      },
      {
        h2: 'Co kácíme v Náchodě a okolí',
        bullets: [
          'Smrky a modříny ve svazích nad domy a nad cestami.',
          'Lípy, javory a jasany u starších domů a vil, které přerostly zahradu.',
          'Ovocné stromy na zahradách, které doslouží nebo musí ustoupit stavbě.',
          'Náletové stromy u zídek a opěrných zdí, jejichž kořeny je rozrušují.',
          'Stromy poškozené vichřicí, zlomené nebo vyvrácené.',
        ],
      },
      {
        h2: 'Povolení ke kácení',
        paragraphs: [
          'Pro strom na oplocené zahradě u rodinného domu v zastavěném území ani pro strom s obvodem kmene do 80 cm ve výšce 130 cm povolení nepotřebujete. U stromů na nezaplocených parcelách, ve veřejném prostoru, ve stromořadí nebo u památného stromu o povolení rozhoduje obecní úřad. V Náchodě i v okolních obcích je dobré se na podmínky zeptat předem – rádi s vámi situaci projdeme při obhlídce.',
        ],
      },
      {
        h2: 'Kdy kácet',
        paragraphs: [
          'Nejlepší čas je od podzimu do jara, kdy stromy nemají listí a ptáci nehnízdí. Ve svazích je potřeba počítat s mokrou nebo zamrzlou půdou, proto termín volíme podle počasí, aby se dalo bezpečně stát i odnášet dřevo. Strom, který hrozí pádem, ale řešíme kdykoli – i v létě.',
        ],
      },
      {
        h2: 'Obce, kam kvůli kácení jezdíme',
        paragraphs: [
          'Kácíme v Náchodě a jeho částech – Staré Město nad Metují, Běloves, Plhov, Bražec, Dobrošov – a v okolí: v Hronově, Novém Městě nad Metují, České Skalici, Velkém Poříčí, Vysokově, Studnici nebo v Červeném Kostelci. Náchod máme od Dvora Králové asi 35 km a v okruhu 50 km dojezd neúčtujeme.',
        ],
      },
    ],
    faq: [
      { question: 'Kdo kácí stromy v Náchodě?', answer: 'SeknuTo.cz ze Dvora Králové nad Labem. Do Náchoda, Hronova a Nového Města nad Metují jezdíme kácet klasicky i rizikově po částech, se štěpkováním a odvozem dřeva. Telefon a WhatsApp 730 588 372.' },
      { question: 'Pokácíte strom ve svahu nad domem?', answer: 'Ano. Ve svahu kácíme po částech, kusy spouštíme na lanech nebo ukládáme tak, aby se nemohly rozjet. Při obhlídce projdeme i to, kudy dřevo odnést.' },
      { question: 'Účtujete si za dojezd do Náchoda?', answer: 'Ne. Náchod je od Dvora Králové asi 35 km a v okruhu 50 km dojezd neúčtujeme.' },
      { question: 'Odstraníte po kácení i pařez?', answer: 'Ano, pařez na přání odfrézujeme nebo vyklučíme a jámu zasypeme.' },
      { question: 'Kolik stojí kácení stromu v Náchodě?', answer: 'Záleží na velikosti stromu, svahu, přístupu a tom, co je pod ním. Cenu řekneme předem po obhlídce zdarma nebo z fotek přes WhatsApp.' },
    ],
    related: [
      { to: '/rizikove-kaceni-stromu', label: 'Rizikové kácení stromů' },
      { to: '/kaceni-stromu-jaromer', label: 'Kácení stromů Jaroměř' },
      { to: '/sekani-travy-nachod', label: 'Sekání trávy Náchod' },
      { to: '/sekani-travy-hronov', label: 'Sekání trávy Hronov' },
      { to: '/frezovani-parezu', label: 'Frézování pařezů' },
    ],
  },

  'kaceni-stromu-jicin': {
    quickForm: { service: 'tree_shrub_care', heading: 'Kácení v Jičíně – rychlá poptávka' },
    metaTitle: 'Kácení stromů Jičín – i rizikové | SeknuTo.cz',
    metaDescription: 'Kácení a rizikové kácení stromů v Jičíně, Valdicích, Lázních Bělohrad a okolí. Štěpkování, odvoz dřeva, odstranění pařezů. Obhlídka zdarma, cena předem.',
    keywords: 'kácení stromů Jičín, rizikové kácení Jičín, pokácení stromu Jičín, kácení stromů Valdice, kácení stromů Lázně Bělohrad, kácení stromů Nová Paka',
    badge: 'Jičín · Valdice · Lázně Bělohrad · Nová Paka',
    h1: 'Kácení stromů Jičín',
    lead: 'Do Jičína a okolí jezdíme kácet stromy na zahrady, k chalupám i na pozemky na okraji Českého ráje. Pokácíme strom, který je suchý, nebezpečný nebo překáží, a když nemá kam spadnout, rozebereme ho po částech. Větve naštěpkujeme, dřevo nařežeme nebo odvezeme a místo předáme uklizené.',
    areaServed: 'Jičín',
    photoTopic: 'kaceni',
    sections: [
      {
        h2: 'Jičínsko a Český ráj',
        paragraphs: [
          'Jičín je brána do Českého ráje a část okolí leží v chráněné krajinné oblasti. Na zahradách ve městě – na Valdickém, Holínském nebo Pražském Předměstí – platí běžná pravidla. U pozemků v chráněné krajinné oblasti, ve volné krajině nebo u stromořadí ale může o kácení rozhodovat jiný úřad a mohou platit přísnější podmínky. Proto se u každé zakázky mimo běžnou oplocenou zahradu nejdřív podíváme, kdo je příslušný, a poradíme vám, jak postupovat.',
          'Na chalupách a starších usedlostech kolem Jičína často rostou staré lípy, jasany a ovocné stromy, které už přerostly a začínají prosychat. Ty kácíme nejčastěji po částech, protože bývají blízko stavení, kůlen a plotů.',
        ],
      },
      {
        h2: 'S čím nás na Jičínsku volají',
        bullets: [
          'Staré a prosychající stromy u chalup a usedlostí.',
          'Přerostlé smrky a túje u rodinných domů, které stíní a zabírají zahradu.',
          'Stromy nad střechou nebo garáží, ze kterých padají suché větve.',
          'Ovocné stromy ve starých sadech, které se mají nahradit novou výsadbou.',
          'Nálety a stromy na pozemcích připravovaných ke stavbě.',
        ],
      },
      {
        h2: 'Jak postupujeme',
        steps: [
          'Pošlete fotku stromu s okolím nebo se domluvíme na obhlídce zdarma.',
          'Posoudíme stav stromu, přístup a co je pod korunou, a zjistíme, jestli je potřeba povolení.',
          'Strom pokácíme vcelku do připraveného směru, nebo ho rozebereme shora po částech.',
          'Větve naštěpkujeme nebo odvezeme, kmen nařežeme na špalky.',
          'Na přání odstraníme pařez a místo srovnáme.',
        ],
      },
      {
        h2: 'Kdy kácet',
        paragraphs: [
          'Ideálně od listopadu do března v období vegetačního klidu. Stromy jsou bez listí, je méně větví k likvidaci a ptáci nehnízdí. Pokud strom hrozí pádem po vichřici nebo má prasklý kmen, přijedeme kdykoli během roku.',
        ],
      },
      {
        h2: 'Kudy jezdíme',
        paragraphs: [
          'Kácíme v Jičíně a v obcích kolem – ve Valdicích, Kbelnici, Robousích, Radimi, Podhradí, Železnici, Úlibicích, Lázních Bělohrad, Miletíně, Nové Pace i v Kopidlně. Jičín máme od Dvora Králové asi 35 km a v okruhu 50 km dojezd neúčtujeme. Při jedné cestě můžeme rovnou posekat přerostlou trávu, ostříhat túje nebo vyčistit zarostlý kus pozemku.',
        ],
      },
    ],
    faq: [
      { question: 'Kdo kácí stromy v Jičíně?', answer: 'SeknuTo.cz ze Dvora Králové nad Labem. Do Jičína a okolí jezdíme kácet klasicky i rizikově po částech, se štěpkováním, odvozem dřeva a odstraněním pařezu. Telefon a WhatsApp 730 588 372.' },
      { question: 'Potřebuji v Jičíně povolení ke kácení?', answer: 'Na oplocené zahradě u rodinného domu v zastavěném území a u stromů s obvodem kmene do 80 cm ve výšce 130 cm obvykle ne. V chráněné krajinné oblasti, ve volné krajině nebo u stromořadí mohou platit jiná pravidla – při obhlídce vám poradíme.' },
      { question: 'Účtujete dojezd do Jičína?', answer: 'Ne, Jičín je asi 35 km od Dvora Králové a v okruhu 50 km dojezd neúčtujeme.' },
      { question: 'Pokácíte starou lípu u chalupy?', answer: 'Ano. Velké staré stromy u stavení kácíme po částech shora dolů, aby se nepoškodila střecha ani okolí. U starých stromů je dobré předem ověřit, jestli nejde o památný strom.' },
      { question: 'Jak rychle zjistím cenu?', answer: 'Pošlete fotku přes WhatsApp a ozveme se do 24 hodin. Nebo přijedeme na obhlídku zdarma a cenu řekneme předem.' },
    ],
    related: [
      { to: '/rizikove-kaceni-stromu', label: 'Rizikové kácení stromů' },
      { to: '/kaceni-stromu-horice', label: 'Kácení stromů Hořice' },
      { to: '/sekani-travy-jicin', label: 'Sekání trávy Jičín' },
      { to: '/sekani-travy-nova-paka', label: 'Sekání trávy Nová Paka' },
      { to: '/frezovani-parezu', label: 'Frézování pařezů' },
    ],
  },

  'kaceni-stromu-horice': {
    quickForm: { service: 'tree_shrub_care', heading: 'Kácení v Hořicích – rychlá poptávka' },
    metaTitle: 'Kácení stromů Hořice – i rizikové | SeknuTo.cz',
    metaDescription: 'Kácení a rizikové kácení stromů v Hořicích, Miletíně, Ostroměři a okolí. Štěpkování, odvoz dřeva, pařezy. Obhlídka zdarma, cena předem, asi 20 km od nás.',
    keywords: 'kácení stromů Hořice, rizikové kácení Hořice, pokácení stromu Hořice, prořez stromů Hořice, kácení stromů Miletín, kácení stromů Ostroměř',
    badge: 'Hořice · Miletín · Ostroměř · Jeřice',
    h1: 'Kácení stromů Hořice',
    lead: 'Hořice máme od Dvora Králové asi 20 kilometrů, takže sem jezdíme kácet i ořezávat stromy pravidelně. Pomůžeme se stromem, který je suchý, stíní, zvedá dlažbu nebo se naklání nad dům. Kde je místo, položíme ho vcelku, kde ne, rozebereme ho po částech – a na konci po sobě uklidíme.',
    areaServed: 'Hořice',
    photoTopic: 'kaceni',
    sections: [
      {
        h2: 'Kácení, nebo stačí ořez?',
        paragraphs: [
          'Ne každý problémový strom je nutné kácet. Když strom jen přerostl, stíní nebo zasahuje do střechy, často stačí bezpečnostní nebo redukční ořez – strom zůstane a zahrada se prosvětlí. Když je ale strom suchý, nahnilý u paty, napadený houbou nebo jeho kořeny poškozují stavbu, je kácení bezpečnější volba. Při obhlídce vám poctivě řekneme, co dává smysl.',
        ],
      },
      {
        h2: 'Typické zakázky v Hořicích a okolí',
        bullets: [
          'Kácení přerostlých smrků a borovic u rodinných domů.',
          'Odstranění suchých ovocných stromů na starších zahradách a v sadech.',
          'Rizikové kácení bříz a javorů těsně u fasády nebo nad garáží.',
          'Kácení stromů, které musí ustoupit přístavbě, bazénu nebo nové cestě.',
          'Odstranění pařezů po starém kácení, aby šlo založit trávník.',
        ],
      },
      {
        h2: 'Jak to u nás probíhá',
        steps: [
          'Ozvete se telefonem, formulářem nebo pošlete fotku stromu přes WhatsApp.',
          'Domluvíme obhlídku zdarma, posoudíme strom i okolí a řekneme cenu předem.',
          'V domluvený den strom pokácíme – vcelku, nebo po částech shora dolů.',
          'Větve zpracujeme štěpkovačem na místě nebo naložíme a odvezeme, ze kmene nařežeme polena na topení.',
          'Na přání pařez odfrézujeme nebo vyklučíme a místo srovnáme.',
        ],
      },
      {
        h2: 'Povolení ke kácení v Hořicích',
        paragraphs: [
          'Strom na oplocené zahradě u rodinného domu v zastavěném území a strom s obvodem kmene do 80 cm měřeným ve výšce 130 cm povolení nepotřebují. U stromů na volně přístupných pozemcích, ve stromořadích a u památných stromů rozhoduje městský nebo obecní úřad. Pokud si nejste jistí, při obhlídce vám poradíme, jestli se vás povolení týká.',
        ],
      },
      {
        h2: 'Kde v okolí Hořic kácíme',
        paragraphs: [
          'Jezdíme do Hořic a jejich částí, jako jsou Libonice, Chlum nebo Doubrava, a do obcí v okolí – do Miletína, Ostroměře, Jeřic, Bašnic, Sobčic, Dobré Vody u Hořic i do Lázní Bělohrad. V okruhu 50 km od Dvora Králové dojezd neúčtujeme. Kromě kácení u vás rovnou posekáme přerostlou trávu, ostříháme túje nebo vyčistíme zarostlý kus zahrady.',
        ],
      },
    ],
    faq: [
      { question: 'Kdo kácí stromy v Hořicích?', answer: 'SeknuTo.cz – místní firma ze Dvora Králové nad Labem, asi 20 km od Hořic. Kácíme klasicky i rizikově po částech, se štěpkováním, odvozem dřeva a odstraněním pařezu. Telefon a WhatsApp 730 588 372.' },
      { question: 'Děláte v Hořicích i ořez stromů?', answer: 'Ano. Pokud strom jde zachránit bezpečnostním nebo redukčním ořezem, doporučíme ořez místo kácení.' },
      { question: 'Účtujete dojezd do Hořic?', answer: 'Ne, v okruhu 50 km od Dvora Králové dojezd neúčtujeme. Hořice jsou od nás asi 20 km.' },
      { question: 'Co se stane s dřevem po kácení?', answer: 'Kmen nařežeme na špalky, které si můžete nechat na topení, nebo ho odvezeme. Větve naštěpkujeme na místě nebo odvezeme.' },
      { question: 'Kolik stojí pokácení stromu v Hořicích?', answer: 'Paušální cenu nemáme, záleží na velikosti stromu, okolí a odvozu. Přesnou částku se dozvíte předem – stačí fotka přes WhatsApp, nebo přijedeme na obhlídku, která nic nestojí.' },
    ],
    related: [
      { to: '/rizikove-kaceni-stromu', label: 'Rizikové kácení stromů' },
      { to: '/kaceni-stromu-jicin', label: 'Kácení stromů Jičín' },
      { to: '/sekani-travy-horice', label: 'Sekání trávy Hořice' },
      { to: '/strihani-keru-kaceni-stromu', label: 'Ořez stromů a stříhání keřů' },
      { to: '/frezovani-parezu', label: 'Frézování pařezů' },
    ],
  },

  'kaceni-stromu-vrchlabi': {
    quickForm: { service: 'tree_shrub_care', heading: 'Kácení ve Vrchlabí a Hostinném – rychlá poptávka' },
    metaTitle: 'Kácení stromů Vrchlabí a Hostinné | SeknuTo.cz',
    metaDescription: 'Kácení a rizikové kácení stromů ve Vrchlabí, Hostinném a v podhůří Krkonoš. Stromy u chalup, ve svahu i po vichřici. Štěpkování, odvoz dřeva, obhlídka zdarma.',
    keywords: 'kácení stromů Vrchlabí, kácení stromů Hostinné, rizikové kácení Vrchlabí, pokácení stromu Vrchlabí, kácení stromů u chalupy Krkonoše, kácení smrků Vrchlabí',
    badge: 'Vrchlabí · Hostinné · podhůří Krkonoš',
    h1: 'Kácení stromů Vrchlabí a Hostinné',
    lead: 'Do Hostinného to máme ze Dvora Králové kolem 15 km, do Vrchlabí asi 30 km. Kácíme stromy u domů a chalup v podhůří Krkonoš – smrky nad střechou, stromy zlomené po vichřici nebo pod sněhem i stromy, které stíní a zabírají zahradu. Kde strom nemá kam spadnout, rozebereme ho po částech.',
    areaServed: 'Vrchlabí',
    photoTopic: 'kaceni',
    sections: [
      {
        h2: 'Chalupy, svahy a sníh',
        paragraphs: [
          'V okolí Vrchlabí a Hostinného stojí mnoho domů a chalup na svazích a na okraji lesa. Smrky, které kdysi někdo vysadil u stavení, dnes převyšují střechu o několik metrů. Mokrý těžký sníh a vítr je ohýbají a lámou a po vichřicích bývají stromy nakloněné nebo s ulomenou korunou. Takový strom je potřeba řešit rychle, ale opatrně – napnuté dřevo se chová jinak než zdravý strom.',
          'Ve svahu a u stavení proto kácíme po částech: nejdřív odvětvíme, pak kmen zkracujeme shora a kusy spouštíme na lanech. Při obhlídce projdeme i příjezd, protože ke spoustě chalup se dá dojet jen úzkou cestou a v zimě vůbec.',
        ],
      },
      {
        h2: 'Krkonošský národní park a povolení',
        paragraphs: [
          'Na běžné oplocené zahradě u domu v zastavěném území a u stromů s obvodem kmene do 80 cm ve výšce 130 cm povolení obvykle potřeba není. Na území Krkonošského národního parku a v jeho okolí ale může o kácení rozhodovat Správa KRNAP místo obce a mohou platit přísnější pravidla. U chalup ve volné krajině a v blízkosti parku si proto vždy nejdřív ověříme, kdo je příslušný, a poradíme vám, jak postupovat.',
        ],
      },
      {
        h2: 'Co tady kácíme nejčastěji',
        bullets: [
          'Smrky u chalup a domů, které stíní a ohrožují střechu.',
          'Stromy zlomené nebo nakloněné po vichřici a pod sněhem.',
          'Břízy a jasany u plotů a cest, ze kterých padají suché větve.',
          'Stromy na pozemcích připravovaných ke stavbě nebo rekonstrukci chalupy.',
          'Náletové stromy na zarůstajících loukách a zahradách.',
        ],
      },
      {
        h2: 'Kdy přijet',
        paragraphs: [
          'Plánované kácení je nejlepší na podzim nebo na jaře, kdy ještě nebo už neleží sníh, příjezd je sjízdný a ptáci nehnízdí. V zimě termíny plánujeme podle počasí. Strom, který po vichřici hrozí pádem na dům nebo na cestu, řešíme co nejdřív – zavolejte nám nebo pošlete fotku.',
        ],
      },
      {
        h2: 'Obce, kam jezdíme',
        paragraphs: [
          'Kácíme ve Vrchlabí, v Hostinném a v obcích kolem – v Dolní Branné, Kunčicích nad Labem, Podhůří, Lánově, Prosečném, Čisté u Horek, Rudníku, Dolní Kalné, Klášterské Lhotě nebo v Chotěvicích. V okruhu 50 km od Dvora Králové dojezd neúčtujeme. Kromě kácení u chalupy rádi posekáme zarostlou louku nebo vyčistíme pozemek od náletů.',
        ],
      },
    ],
    faq: [
      { question: 'Kdo kácí stromy ve Vrchlabí a Hostinném?', answer: 'SeknuTo.cz ze Dvora Králové nad Labem. Do Hostinného, Vrchlabí a podhůří Krkonoš jezdíme kácet klasicky i rizikově po částech, se štěpkováním a odvozem dřeva. Telefon a WhatsApp 730 588 372.' },
      { question: 'Pokácíte strom zlomený po vichřici?', answer: 'Ano. Zlomené a nakloněné stromy řešíme přednostně a opatrně, protože napnuté dřevo je nebezpečné. Pošlete fotku a domluvíme co nejbližší termín.' },
      { question: 'Potřebuji povolení ke kácení u chalupy v Krkonoších?', answer: 'Na oplocené zahradě v zastavěném území obvykle ne. Na území Krkonošského národního parku a v jeho okolí ale může rozhodovat Správa KRNAP. Při obhlídce si ověříme, kdo je příslušný.' },
      { question: 'Účtujete dojezd do Vrchlabí?', answer: 'Ne. Vrchlabí je od nás asi 30 km, Hostinné asi 15 km a v okruhu 50 km dojezd neúčtujeme.' },
      { question: 'Jak rychle zjistím cenu?', answer: 'Když pošlete fotku přes WhatsApp, ozveme se do 24 hodin. U složitějších stromů přijedeme na obhlídku zdarma a cenu řekneme předem.' },
    ],
    related: [
      { to: '/rizikove-kaceni-stromu', label: 'Rizikové kácení stromů' },
      { to: '/kaceni-stromu-trutnov', label: 'Kácení stromů Trutnov' },
      { to: '/sekani-travy-vrchlabi', label: 'Sekání trávy Vrchlabí' },
      { to: '/sekani-travy-hostinne', label: 'Sekání trávy Hostinné' },
      { to: '/likvidace-naletu', label: 'Likvidace náletů' },
    ],
  },

  'likvidace-naletu': {
    quickForm: { service: 'land_clearing', heading: 'Zarůstá vám pozemek náletem? Pošlete rychlou poptávku' },
    metaTitle: 'Likvidace náletů a křovin Dvůr Králové | SeknuTo.cz',
    metaDescription: 'Likvidace náletových dřevin, mulčování a vyřezání křovin, klučení pařezů a odvoz biomasy. Dvůr Králové, Trutnov, Hradec Králové do 50 km. Obhlídka zdarma.',
    keywords: 'likvidace náletů, likvidace náletových dřevin, odstranění náletů, vyřezání křovin, mulčování křovin, klučení pařezů, likvidace náletů Dvůr Králové, likvidace náletů Trutnov, likvidace náletů Hradec Králové',
    badge: 'Nálety · křoviny · pařezy · odvoz biomasy',
    h1: 'Likvidace náletů a křovin',
    lead: 'Bříza, osika, javor, akát, trnka nebo ostružiní – stačí pár let bez sekání a z louky nebo zahrady je houština. Nálety a křoviny vyřežeme, zmulčujeme nebo naštěpkujeme, na přání vyklučíme pařezy a biomasu odvezeme. Pozemek předáme průchozí a připravený k dalšímu použití.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'cisteni',
    bookingParam: 'likvidace',
    sections: [
      {
        h2: 'Co jsou nálety a proč je řešit včas',
        paragraphs: [
          'Nálety jsou dřeviny, které nikdo nesázel – semena přinese vítr nebo ptáci a na neudržované ploše rychle vzejdou. Nejčastěji jde o břízu, osiku, vrbu jívu, javor, akát, borovici nebo trnku, k tomu se přidává ostružiní a šípek. Prvním rokem jsou to jen proutky, které sekačka ještě zvládne. Za tři až pět let už jsou z nich kmínky silné jako zápěstí a pozemek bez motorové pily neprojdete.',
          'Čím déle se nálety nechají růst, tím víc práce a peněz stojí jejich odstranění. Silnější kořeny navíc rozrušují zídky, podezdívky plotů i zpevněné plochy a stromy rostoucí pod vedením nebo u sousedů se mohou stát problémem. Zarostlý pozemek také ztrácí hodnotu – před prodejem, stavbou nebo dědickým řízením se proto vyplatí ho vyčistit.',
        ],
      },
      {
        h2: 'Jak likvidace náletů probíhá',
        steps: [
          'Vyřezání: náletové dřeviny a křoviny řežeme motorovou pilou a křovinořezem co nejníž u země. Zdravé stromy nebo keře, které mají zůstat, předem vyznačíme a necháme stát.',
          'Štěpkování nebo mulčování: silnější kmínky a větve naštěpkujeme, slabší porost, ostružiní a buřeň zmulčujeme přímo na ploše. Štěpka může zůstat na pozemku jako mulč.',
          'Pařezy: kde má vzniknout trávník, stavba nebo výsadba, pařezy a kořenové náběhy vyklučíme nebo odfrézujeme, aby z nich nálety znovu nevyrážely.',
          'Odvoz: biomasu, která nemá zůstat na místě, naložíme a odvezeme k ekologické likvidaci. Po nás zůstane čistá a průchozí plocha.',
        ],
      },
      {
        h2: 'Kdy je na likvidaci nejlepší doba',
        paragraphs: [
          'Nejvhodnější je období vegetačního klidu, zhruba od října do března. Dřeviny jsou bez listí, porost je přehledný a biomasy je méně. Hlavně ale nehnízdí ptáci, kteří si v křovinách a náletech rádi stavějí hnízda – kácení a vyřezávání v jarních a letních měsících by je rušilo. Na suché nebo zamrzlé půdě navíc technika nenadělá koleje.',
          'Po vyčištění doporučujeme pozemek jednou až dvakrát ročně posekat nebo zmulčovat. Pařezy totiž rády obrážejí a bez navazující údržby by plocha za pár let zarostla znovu. I tuhle pravidelnou péči rádi převezmeme.',
        ],
      },
      {
        h2: 'Potřebujete k odstranění náletů povolení?',
        paragraphs: [
          'Ke kácení dřevin rostoucích mimo les je obecně potřeba povolení obecního úřadu. Bez povolení se ale smí kácet stromy s obvodem kmene do 80 cm ve výšce 130 cm nad zemí a souvislé keřové porosty do celkové plochy 40 m², stejně jako dřeviny na oplocených zahradách u rodinných domů v zastavěném území. Většina mladých náletů tak povolení nevyžaduje.',
          'Jinak je tomu u větších souvislých ploch křovin, u silnějších stromů na volně přístupných pozemcích a v chráněných územích. Pravidla se v jednotlivých případech mohou lišit, proto je u větších zakázek dobré se předem zeptat na odboru životního prostředí obce. Při obhlídce vám řekneme, jestli se vás to týká.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu',
        bullets: [
          'Velikost plochy a hustota porostu.',
          'Síla náletových dřevin – proutky, nebo kmínky silné jako paže.',
          'Jestli se mají klučit nebo frézovat i pařezy.',
          'Jestli biomasu zmulčujeme na místě, nebo ji odvezeme.',
          'Terén a přístup techniky – svah, mokřina, úzký vjezd.',
        ],
        paragraphs: [
          'Nejrychlejší cestu k ceně máte přes fotku: vyfoťte pozemek z několika stran, ideálně i s něčím pro představu měřítka, a pošlete ji přes WhatsApp. U větších ploch se vyplatí obhlídka, kterou děláme zdarma a bez závazku. Velký pozemek můžeme rozdělit do etap, aby šla nejdůležitější část používat co nejdřív.',
        ],
      },
      {
        h2: 'Obce, kde nálety likvidujeme',
        paragraphs: [
          'Pracujeme ve Dvoře Králové nad Labem a v okolí do 50 km. Nálety a křoviny čistíme v Trutnově, Hradci Králové, Jaroměři, Náchodě, Vrchlabí, Hostinném, Hořicích, Jičíně, Úpici i v menších obcích, jako jsou Kuks, Bílá Třemešná, Vítězná, Dubenec nebo Choustníkovo Hradiště. Pracujeme pro majitele zahrad a chalup, dědice zanedbaných pozemků, realitní kanceláře, firmy i obce. Firmám a obcím vystavíme fakturu na IČO, větší zakázky rádi rozplánujeme do etap.',
        ],
        links: [
          { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
          { to: '/kaceni-stromu', label: 'Kácení stromů' },
          { to: '/frezovani-parezu', label: 'Frézování a odstranění pařezů' },
        ],
      },
    ],
    faq: [
      { question: 'Vyklučíte i pařezy po náletech?', answer: 'Ano. Kde má vzniknout trávník, stavba nebo výsadba, pařezy a kořenové náběhy vyklučíme nebo odfrézujeme. Na ploše, která má zůstat loukou, často stačí seříznutí u země a pravidelné mulčování.' },
      { question: 'Kdy je nejlepší doba na likvidaci náletů?', answer: 'Od října do března, kdy dřeviny nemají listí a nehnízdí ptáci. Menší plochy a mladé nálety lze mulčovat i během sezóny.' },
      { question: 'Potřebuji k odstranění náletů povolení?', answer: 'U mladých náletů většinou ne – bez povolení se smí kácet stromy s obvodem kmene do 80 cm ve výšce 130 cm a souvislé keřové porosty do 40 m². U větších ploch křovin, silnějších stromů nebo v chráněných územích doporučujeme se zeptat na obecním úřadě.' },
      { question: 'Co uděláte s větvemi a dřevem?', answer: 'Větve a slabší porost naštěpkujeme nebo zmulčujeme na místě, silnější dřevo nařežeme nebo odvezeme. Co nemá zůstat na pozemku, naložíme a odvezeme k ekologické likvidaci.' },
      { question: 'Kolik stojí likvidace náletů?', answer: 'Paušální cenu nezveřejňujeme, protože každý pozemek je jiný. Záleží na ploše, hustotě a síle porostu, na pařezech a na tom, jestli biomasu necháme na místě, nebo odvezeme. Přijedeme na obhlídku zdarma, nebo stačí fotka přes WhatsApp, a cenu řekneme předem.' },
    ],
    related: [
      { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
      { to: '/kaceni-stromu', label: 'Kácení stromů' },
      { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
      { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
      { to: '/cenik', label: 'Ceník' },
    ],
  },

  'sekani-travy-dvur-kralove': {
    metaTitle: 'Sekání trávy Dvůr Králové nad Labem | SeknuTo.cz',
    metaDescription: 'Sekání trávy ve Dvoře Králové nad Labem: jednorázové i pravidelné sekání, přerostlá tráva, úklid a odvoz posečené trávy. Místní firma, obhlídka zdarma.',
    keywords: 'sekání trávy Dvůr Králové, sekání trávy Dvůr Králové nad Labem, sekání zahrady Dvůr Králové, pravidelné sekání trávy Dvůr Králové, sekání přerostlé trávy Dvůr Králové',
    badge: 'Sekání · pravidelná údržba · odvoz trávy',
    h1: 'Sekání trávy Dvůr Králové nad Labem',
    lead: 'Ve Dvoře Králové jsme doma – sídlíme tu, takže na vaši zahradu to máme pár minut. Posekáme trávník u rodinného domu, předzahrádku, zahradu u chalupy i zanedbaný pozemek. Posečenou trávu uklidíme a odvezeme, vy se o nic nestaráte.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'sekani',
    sections: [
      {
        h2: 'Jednorázové i pravidelné sekání',
        paragraphs: [
          'Jednorázově sekáme zahrady před prodejem domu, po dovolené, před oslavou nebo když se vám sezóna prostě vymkla z ruky. Pravidelná údržba znamená, že k vám jezdíme podle domluvy zhruba každé dva až tři týdny a termíny plánujeme sami – nemusíte nikomu volat ani hlídat, kdy je potřeba sekat.',
          'Protože jsme přímo ve Dvoře Králové, zvládneme i rychlý termín. Na poptávku odpovídáme do 24 hodin.',
        ],
      },
      {
        h2: 'Co sekání zahrnuje',
        bullets: [
          'Posekání trávníku sekačkou a dosekání okrajů, okolí plotu, stromů a záhonů křovinořezem.',
          'Úklid posečené trávy – odvezeme ji, nebo ji necháme na vašem kompostu.',
          'Zametení chodníků a teras od posečené trávy.',
          'U přerostlé trávy nejdřív hrubé sekání křovinořezem, pak čistý střih sekačkou.',
        ],
      },
      {
        h2: 'Sezóna sekání ve Dvoře Králové',
        paragraphs: [
          'V Podkrkonoší začíná tráva růst obvykle v polovině dubna a první sekání se hodí koncem dubna nebo začátkem května. Nejvíc práce je od května do července, kdy trávník roste nejrychleji a za suchého léta naopak zpomalí. Poslední sekání před zimou děláme v říjnu nebo začátkem listopadu, aby trávník nešel do zimy příliš dlouhý a nehnil pod sněhem.',
          'K sekání rádi přidáme i další péči, kterou zahrada během roku potřebuje: jarní vertikutaci, hnojení, stříhání živých plotů a tújí, podzimní hrabání listí nebo odvoz větví a bioodpadu. Všechno domluvíte u jedné místní party a nemusíte shánět víc firem.',
        ],
      },
      {
        h2: 'Kde ve Dvoře Králové sekáme',
        paragraphs: [
          'Sekáme ve všech částech města – v centru, na sídlištích i v okrajových částech, jako jsou Žireč, Verdek, Lipnice, Zboží, Sylvárov nebo Podharť. Jezdíme i do obcí v okolí: Kuks, Bílá Třemešná, Dubenec, Vítězná nebo Choustníkovo Hradiště. Celé okolí do 50 km je bez příplatku za dojezd.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu',
        bullets: [
          'Velikost plochy a výška trávy – pravidelně udržovaný trávník, nebo přerostlá louka.',
          'Členitost zahrady – svahy, záhony, stromy a místa, kam se sekačka nedostane.',
          'Jestli trávu odvezeme, nebo ji necháme na kompostu.',
          'Jednorázové sekání, nebo pravidelná údržba po celou sezónu.',
        ],
        paragraphs: [
          'Cenu řekneme předem po bezplatné obhlídce, nebo stačí poslat pár fotek zahrady přes WhatsApp.',
        ],
      },
    ],
    faq: [
      { question: 'Jak rychle ve Dvoře Králové přijedete?', answer: 'Sídlíme přímo ve Dvoře Králové, takže termín bývá do pár dnů, v hlavní sezóně obvykle do týdne. Na poptávku odpovídáme do 24 hodin.' },
      { question: 'Odvezete posečenou trávu?', answer: 'Ano, trávu uklidíme a odvezeme. Pokud máte kompost, rádi ji necháme u vás.' },
      { question: 'Jak často je potřeba sekat?', answer: 'Od května do července, kdy tráva roste nejrychleji, ideálně každé 1–2 týdny. V srpnu a na podzim stačí každé 2–3 týdny. Interval domluvíme podle vaší zahrady.' },
      { question: 'Posekáte i hodně přerostlou trávu?', answer: 'Ano. Přerostlou trávu nejdřív posekáme křovinořezem a pak dočistíme sekačkou. Zarostlý pozemek s náletem zvládneme taky.' },
    ],
    related: [
      { to: '/pravidelne-sekani-travy', label: 'Pravidelné sekání trávy' },
      { to: '/sekani-prerostle-travy', label: 'Sekání přerostlé trávy' },
      { to: '/zahradnik-dvur-kralove', label: 'Zahradník Dvůr Králové' },
      { to: '/kaceni-stromu', label: 'Kácení stromů Dvůr Králové' },
      { to: '/likvidace-naletu', label: 'Likvidace náletů' },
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
      { to: '/cenik', label: 'Ceník' },
      { to: '/sekani-travy-hradec-kralove', label: 'Sekání trávy Hradec Králové' },
      { to: '/blog/jak-spravne-sekat-travu', label: 'Jak správně sekat trávu' },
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
      { to: '/blog/jak-spravne-sekat-travu', label: 'Jak správně sekat trávu' },
      { to: '/blog/proc-roste-mech-v-travniku', label: 'Proč roste mech v trávníku' },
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

  'hrabani-listi': {
    metaTitle: 'Hrabání listí a podzimní úklid zahrady | SeknuTo.cz',
    metaDescription: 'Hrabání a odvoz listí, poslední seč, úklid záhonů a příprava zahrady na zimu ve Dvoře Králové a okolí 50 km. Termín do týdne, obhlídka zdarma.',
    badge: 'Podzim · listí · příprava na zimu',
    h1: 'Hrabání listí a podzimní úklid zahrady',
    lead: 'Shrabeme a odvezeme listí z trávníku, záhonů i dlažby, posečeme trávu naposledy před zimou a připravíme zahradu tak, aby na jaře nezačínala plísní a holými místy. Jednorázově i v několika termínech během podzimu.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'cisteni',
    sections: [
      {
        h2: 'Proč listí na trávníku nenechávat',
        paragraphs: [
          'Vrstva mokrého listí přes zimu trávu udusí: pod listím chybí světlo a vzduch, tráva žloutne a zahnívá a na jaře se objevuje sněžná plíseň a holá místa, která je potřeba dosévat. Listí na dlažbě a chodnících navíc klouže a ucpává okapy i vpusti.',
          'Neznamená to, že musí pryč všechno. Pod keře a do záhonů může zůstat jako přirozený mulč a úkryt pro ježky – při úklidu vám rádi poradíme, co kde nechat.',
        ],
      },
      {
        h2: 'Co podzimní úklid zahrnuje',
        bullets: [
          'Hrabání nebo sběr listí z trávníku, dlažby, příjezdových cest a záhonů.',
          'Poslední seč trávníku na kratší výšku, aby tráva přes zimu neplesnivěla.',
          'Ostříhání odkvetlých trvalek a úklid záhonů, odstranění plevele.',
          'Vyčištění okapů a vpustí od listí v dosahu ze země.',
          'Podzimní vertikutace a hnojení, pokud o ně máte zájem.',
          'Naložení a ekologický odvoz listí, trávy a větví.',
        ],
      },
      {
        h2: 'Jednou, nebo průběžně?',
        paragraphs: [
          'Na menší zahradě obvykle stačí jeden důkladný úklid, až spadne většina listí – zhruba od konce října do poloviny listopadu. Pod velkými stromy, v sadech a ve firemních areálech se vyplatí domluvit dva až tři termíny, aby se listí nestihlo slehnout a nepoškodilo trávník. Termíny naplánujeme za vás.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu',
        bullets: [
          'Velikost zahrady a množství stromů, ze kterých listí padá.',
          'Počet termínů během podzimu.',
          'Rozsah dalších prací – seč, záhony, okapy, vertikutace.',
          'Objem odvozu, nebo kompostování listí přímo u vás.',
        ],
      },
      {
        h2: 'Kde uklízíme',
        paragraphs: [
          'Podzimní úklid zahrad a hrabání listí děláme ve Dvoře Králové nad Labem a v okolí do 50 km – v Jaroměři, Trutnově, Hradci Králové, Náchodě, Vrchlabí, Hostinném, Hořicích a Jičíně. Za dojezd v této oblasti nic neúčtujeme.',
        ],
      },
    ],
    faq: [
      { question: 'Kdy je nejlepší hrabat listí?', answer: 'Až spadne většina listí, obvykle od konce října do poloviny listopadu. Pod velkými stromy se vyplatí hrabat dvakrát až třikrát během podzimu.' },
      { question: 'Odvezete listí?', answer: 'Ano, listí naložíme a ekologicky zlikvidujeme. Pokud máte kompost, můžeme ho nechat u vás.' },
      { question: 'Uklízíte listí i ve firemních areálech a u bytových domů?', answer: 'Ano. U větších ploch domluvíme pravidelné termíny během podzimu a fakturujeme na IČO.' },
      { question: 'Jak rychle můžete přijet?', answer: 'Na poptávku odpovídáme do 24 hodin. Termín podle sezóny obvykle domluvíme během několika dnů.' },
      { question: 'Kolik stojí hrabání listí?', answer: 'Záleží na velikosti zahrady, množství listí a odvozu. Pošlete fotku přes WhatsApp nebo si objednejte obhlídku zdarma – cenu řekneme předem.' },
    ],
    related: [
      { to: '/cisteni-zahrady', label: 'Čištění a úklid zahrady' },
      { to: '/vertikutace-travniku', label: 'Vertikutace trávníku' },
      { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
      { to: '/uklid-snehu', label: 'Úklid sněhu' },
    ],
  },

  'uklid-snehu': {
    metaTitle: 'Úklid sněhu Dvůr Králové – zimní údržba | SeknuTo.cz',
    metaDescription: 'Úklid sněhu z chodníků, vjezdů a parkovišť pro domácnosti, firmy a bytové domy ve Dvoře Králové a okolí. Zimní údržba po celou sezónu, domluva předem.',
    badge: 'Zima · chodníky · vjezdy · areály',
    h1: 'Úklid sněhu a zimní údržba',
    lead: 'Postaráme se o odklízení sněhu z chodníků, vjezdů, příjezdových cest a parkovišť u rodinných domů, bytových domů i firem. Zimní údržbu je dobré domluvit předem – když napadne sníh, přijedeme podle dohodnutých pravidel a vy nemusíte nic řešit.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'snih',
    sections: [
      {
        h2: 'Pro koho je zimní údržba',
        bullets: [
          'Rodinné domy – vjezd do garáže, chodník před domem, cesta ke vchodu.',
          'Bytové domy a SVJ – chodníky, vstupy a parkovací místa.',
          'Firmy a provozovny – vjezdy, parkoviště zákazníků a zaměstnanců, zásobovací plochy.',
          'Chalupy a rekreační objekty – příjezd a vstup před vaším příjezdem.',
          'Senioři a lidé, kteří odklízet sníh sami nemohou.',
        ],
      },
      {
        h2: 'Jak to funguje',
        steps: [
          'Na podzim se domluvíme, které plochy uklízet a od jaké výšky sněhu přijíždět.',
          'Na obhlídce si plochy projdeme a řekneme cenu předem – za jeden výjezd nebo za sezónu.',
          'Když napadne sníh, přijedeme podle dohody bez dalšího volání.',
          'Odklidíme sníh z domluvených ploch a uložíme ho tam, kde nepřekáží.',
        ],
      },
      {
        h2: 'Proč domluvit zimní údržbu včas',
        paragraphs: [
          'Při první větší sněhové nadílce mají všichni, kdo sníh uklízejí, plné ruce práce a noví zákazníci čekají. Kdo má údržbu domluvenou dopředu, je na řadě podle pořadí, které jsme si stanovili na podzim. A protože za bezpečný vstup a vjezd na svůj pozemek odpovídá jeho majitel, je domluvená údržba i klidnější spaní.',
        ],
      },
      {
        h2: 'Zimní práce na zahradě',
        paragraphs: [
          'Zima není jen o sněhu. V období vegetačního klidu je ideální čas na kácení stromů, zmlazovací řez a vyčištění zarostlých pozemků. Když se domluvíme na zimní údržbě, můžeme spojit výjezdy a ušetřit vám čas i peníze.',
          'Před zimou se vyplatí i poslední seč trávníku na kratší výšku, shrabání listí a ostříhání živých plotů, aby je těžký mokrý sníh nerozlomil. Všechno to zvládneme v jednom termínu ještě před prvním sněžením.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu',
        bullets: [
          'Velikost a druh ploch – chodník, vjezd, parkoviště.',
          'Od jaké výšky sněhu přijíždíme a jak rychle po sněžení.',
          'Platba za výjezd, nebo paušál na celou sezónu.',
          'Vzdálenost a možnost spojit více zákazníků na jedné trase.',
        ],
      },
    ],
    faq: [
      { question: 'Uklízíte sníh i pro firmy a bytové domy?', answer: 'Ano. Pro firmy, SVJ a správce nemovitostí domlouváme zimní údržbu na celou sezónu a fakturujeme na IČO.' },
      { question: 'Kdy se o zimní údržbě domluvit?', answer: 'Ideálně na podzim, než napadne první sníh. Kapacita v sezóně je omezená a zákazníci s domluvou předem mají přednost.' },
      { question: 'Musím vám při sněžení volat?', answer: 'Ne. Na podzim domluvíme, od jaké výšky sněhu přijíždíme, a dál to hlídáme sami.' },
      { question: 'Kde zimní údržbu děláte?', answer: 'Ve Dvoře Králové nad Labem a okolí. U vzdálenějších míst se domluvíme individuálně podle trasy.' },
      { question: 'Kolik stojí úklid sněhu?', answer: 'Záleží na velikosti ploch a domluveném režimu. Cenu za výjezd nebo za celou sezónu řekneme předem po bezplatné obhlídce.' },
    ],
    related: [
      { to: '/kaceni-stromu', label: 'Kácení stromů v zimě' },
      { to: '/udrzba-zelene-pro-firmy', label: 'Údržba zeleně pro firmy a SVJ' },
      { to: '/udrzba-zahrady', label: 'Celoroční údržba zahrady' },
    ],
  },

  'rez-ovocnych-stromu': {
    metaTitle: 'Řez ovocných stromů Dvůr Králové a okolí | SeknuTo.cz',
    metaDescription: 'Řez ovocných stromů – jabloně, hrušně, švestky, třešně. Výchovný, udržovací i zmlazovací řez, úklid a odvoz větví. Dvůr Králové a okolí, obhlídka zdarma.',
    badge: 'Jabloně · hrušně · peckoviny · sady',
    h1: 'Řez ovocných stromů',
    lead: 'Správný řez znamená zdravější strom, víc světla v koruně a lepší úrodu. Prořežeme jabloně, hrušně, švestky i třešně na zahradě i ve starém sadu – od výchovného řezu mladých stromků po zmlazení zanedbaných korun. Větve odvezeme nebo naštěpkujeme.',
    areaServed: 'Dvůr Králové nad Labem',
    photoTopic: 'stromy',
    sections: [
      {
        h2: 'Kdy ovocné stromy řezat',
        bullets: [
          'Jádroviny (jabloně, hrušně) – hlavní řez v předjaří, zhruba od února do března, kdy nemrzne pod −5 °C.',
          'Peckoviny (třešně, višně, švestky, meruňky) – raději v létě po sklizni nebo těsně před rašením; hůř snášejí zimní řez a rány se jim špatně hojí.',
          'Letní řez – odstranění vlků a zahušťujících výhonů, zklidní bujný růst.',
          'Zmlazovací řez starých stromů rozkládáme do dvou až tří let, aby strom nebyl přetížen.',
        ],
      },
      {
        h2: 'Jaké řezy děláme',
        bullets: [
          'Výchovný řez mladých stromků – založení pevné a vzdušné koruny.',
          'Udržovací řez – prosvětlení koruny, odstranění křížících se a dovnitř rostoucích větví.',
          'Zmlazovací řez – obnova plodnosti starých a zanedbaných stromů.',
          'Zdravotní řez – odstranění suchých, nemocných a poškozených větví.',
          'Úklid, štěpkování a odvoz větví.',
        ],
      },
      {
        h2: 'Jak řez probíhá',
        steps: [
          'Na obhlídce posoudíme stáří, druh a stav stromů a navrhneme, jak je řezat.',
          'Domluvíme termín podle druhu stromů a počasí.',
          'Řežeme čistým a ostrým nářadím na větevní kroužek, větší rány ošetříme.',
          'Větve uklidíme a odvezeme, nebo naštěpkujeme na mulč.',
        ],
      },
      {
        h2: 'Když strom zachránit nejde',
        paragraphs: [
          'Pokud je strom vykotlaný, nahnilý nebo ohrožuje okolí, řez už nepomůže. Pak poradíme s bezpečným pokácením a případnou novou výsadbou.',
        ],
      },
      {
        h2: 'Nejčastější chyby při řezu',
        bullets: [
          'Příliš silný řez najednou – strom pak vyhání spoustu vlků a plodí méně.',
          'Pahýly místo řezu na větevní kroužek – špatně se hojí a zahnívají.',
          'Zimní řez peckovin – zvyšuje riziko klejotoku a houbových chorob.',
          'Tupé nebo neošetřené nářadí, které přenáší choroby mezi stromy.',
        ],
      },
      {
        h2: 'Kde řežeme',
        paragraphs: [
          'Ovocné stromy řežeme ve Dvoře Králové nad Labem a okolí do 50 km – na zahradách rodinných domů, chalupách i ve větších sadech, například kolem Hořic, Jaroměře nebo Trutnova.',
        ],
      },
    ],
    faq: [
      { question: 'Kdy je nejlepší doba na řez jabloní?', answer: 'Hlavní řez jabloní a hrušní děláme v předjaří, obvykle od února do března, v bezmrazých dnech. Letní řez pak zklidní příliš bujný růst.' },
      { question: 'Můžu švestky a třešně řezat v zimě?', answer: 'Raději ne. Peckoviny se řežou v létě po sklizni nebo těsně před rašením, protože zimní rány se jim hůř hojí a hrozí klejotok.' },
      { question: 'Zachráníte starý zanedbaný strom?', answer: 'Často ano – zmlazovacím řezem rozloženým do dvou až tří let. Na obhlídce posoudíme, jestli se to stromu vyplatí.' },
      { question: 'Odvezete větve?', answer: 'Ano, větve uklidíme a odvezeme nebo naštěpkujeme přímo na místě.' },
      { question: 'Kolik stojí řez ovocných stromů?', answer: 'Záleží na počtu, velikosti a stavu stromů. Cenu řekneme předem po bezplatné obhlídce nebo z fotek přes WhatsApp.' },
    ],
    related: [
      { to: '/strihani-keru-kaceni-stromu', label: 'Stříhání keřů a ořez stromů' },
      { to: '/kaceni-stromu', label: 'Kácení stromů' },
      { to: '/odvoz-bioodpadu', label: 'Odvoz bioodpadu' },
    ],
  },

  'udrzba-zelene-pro-firmy': {
    metaTitle: 'Údržba zeleně pro firmy, SVJ a obce | SeknuTo.cz',
    metaDescription: 'Údržba zeleně firemních areálů, bytových domů a obcí: sekání, živé ploty, kácení, úklid listí i sněhu. Faktura na IČO, jeden kontakt. Hradec Králové a okolí.',
    badge: 'Firmy · SVJ · správci nemovitostí · obce',
    h1: 'Údržba zeleně pro firmy a SVJ',
    lead: 'Staráme se o zeleň kolem provozoven, firemních areálů, bytových domů a veřejných prostranství. Od jednorázového vyčištění zarostlého areálu po pravidelnou údržbu po celý rok – s jedním kontaktem, jasnou cenou předem a fakturou na IČO.',
    areaServed: 'Hradec Králové',
    photoTopic: 'pravidelna-udrzba',
    // Skutečné fotky ze zakázky (areál v Libišanech, 10/2026) – vlastní snímky před a po
    realizace: {
      title: 'Firemní areál v Libišanech – před a po',
      text: 'Vyčištění zarostlého pásu podél haly a odplevelení zpevněné plochy, včetně odvozu veškerého bioodpadu.',
      items: [
        { name: 'libisany-pas', alt: 'Zarostlý pás trávy podél haly před a po vyčištění – Libišany' },
        { name: 'libisany-dlazba', alt: 'Zarostlá zpevněná plocha u haly před a po odplevelení a posečení – Libišany' },
      ],
    },
    sections: [
      {
        h2: 'Co pro firmy a SVJ děláme',
        bullets: [
          'Pravidelné sekání trávníků a travnatých ploch areálu.',
          'Stříhání živých plotů a keřů, ořez a kácení stromů.',
          'Jednorázové vyčištění zarostlých částí areálu, náletů a křovin.',
          'Jarní a podzimní úklid, hrabání a odvoz listí.',
          'Odplevelení zpevněných ploch v rámci údržby zeleně.',
          'Výsadba a obnova zeleně, nové trávníky.',
          'Zimní údržba – úklid sněhu z vjezdů, chodníků a parkovišť.',
        ],
      },
      {
        h2: 'Jak spolupráce funguje',
        steps: [
          'Projdeme s vámi areál a sepíšeme, co a jak často udržovat.',
          'Pošleme cenovou nabídku s rozpisem prací – jednorázově i na celou sezónu.',
          'Termíny plánujeme sami, přístup do areálu domluvíme předem.',
          'Po každé práci vám pošleme krátkou zprávu, případně fotky.',
          'Fakturujeme na IČO s běžnou splatností.',
        ],
      },
      {
        h2: 'Proč s námi',
        paragraphs: [
          'Jsme místní firma ze Dvora Králové nad Labem a s firmami komunikujeme tak, jak potřebují: písemná cenová nabídka s rozpisem, potvrzené termíny a jeden kontakt pro všechno. Odpad z areálu odvážíme sami, takže nemusíte objednávat kontejner.',
          'Na podzim 2026 jsme například kompletně vyčistili a upravili zeleň ve firemním areálu v Libišanech u Hradce Králové, včetně odvozu veškerého bioodpadu.',
        ],
      },
      {
        h2: 'Co ovlivňuje cenu',
        bullets: [
          'Rozloha a druh ploch – trávníky, živé ploty, stromy, zpevněné plochy.',
          'Četnost údržby během roku.',
          'Stav areálu při převzetí – udržovaný, nebo zarostlý.',
          'Odvoz bioodpadu a přístup techniky do areálu.',
        ],
      },
      {
        h2: 'Kde působíme',
        paragraphs: [
          'Firmám, bytovým domům a obcím se věnujeme ve Dvoře Králové nad Labem, Hradci Králové, Jaroměři, Trutnově, Náchodě, Hořicích, Jičíně, Vrchlabí, Hostinném a v okolních obcích do 50 km.',
          'Pro správce více nemovitostí můžeme údržbu naplánovat souhrnně – jedna nabídka, jeden harmonogram a přehledná fakturace za všechny objekty. Kontaktní osoba na naší straně zůstává po celou dobu spolupráce stejná.',
        ],
      },
    ],
    faq: [
      { question: 'Fakturujete na IČO?', answer: 'Ano. Firmám, SVJ i obcím vystavujeme fakturu s běžnou splatností.' },
      { question: 'Můžete se o areál starat celý rok?', answer: 'Ano – od jarního úklidu přes sekání a stříhání plotů až po podzimní listí a zimní úklid sněhu. Termíny plánujeme za vás.' },
      { question: 'Potřebujeme kontejner na odpad?', answer: 'Obvykle ne. Bioodpad a větve nakládáme a odvážíme sami.' },
      { question: 'Uděláte i jednorázové vyčištění zarostlého areálu?', answer: 'Ano. Zarostlé plochy, nálety a křoviny vyčistíme jednorázově a pak můžeme navázat pravidelnou údržbou.' },
      { question: 'Kolik údržba zeleně pro firmu stojí?', answer: 'Každý areál je jiný. Po bezplatné prohlídce pošleme písemnou cenovou nabídku s rozpisem prací.' },
    ],
    related: [
      { to: '/likvidace-pozemku', label: 'Likvidace zarostlých pozemků' },
      { to: '/hrabani-listi', label: 'Hrabání listí' },
      { to: '/uklid-snehu', label: 'Úklid sněhu' },
      { to: '/pravidelne-sekani-travy', label: 'Pravidelné sekání' },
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
