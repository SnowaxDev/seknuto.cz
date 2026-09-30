/**
 * Tematické SEO stránky (audit bod 17). Každá má vlastní text – žádné
 * kopírování ze stránek služeb, jinak by je vyhledávač bral jako duplicitu.
 *
 * Ceny: konkrétní částka se ukáže jen tehdy, když ji majitel vyplní
 * v config/business.js (PRICES, `priceKey`). Do té doby stránka vysvětluje,
 * co cenu ovlivňuje, a nabízí nacenění zdarma.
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
    priceKey: 'turf',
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
    priceKey: 'hedges',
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
