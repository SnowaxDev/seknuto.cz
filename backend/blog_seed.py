"""
Úvodní články blogu (SEO audit 10/2026 – témata, která lidé hledají).

Při startu backendu se vloží do kolekce blog_posts, ale jen JEDNOU: slug si
zapamatujeme v blog_seed_log. Když článek v administraci upravíte, smažete
nebo skryjete, seed ho už nikdy nepřepíše ani nevrátí zpět.

Texty: bez cen v Kč (ceny jen po obhlídce), bez vymyšlených čísel a recenzí.
"""
import logging
from datetime import datetime, timezone
import uuid

logger = logging.getLogger(__name__)

ARTICLES = [
    {
        "slug": "zmlazeni-prerostlych-tuji",
        "title": "Přerostlé túje: jak je zmladit a zmenšit, aby zespodu nebyly holé",
        "category": "Živé ploty",
        "read_time": 5,
        "published_at": "2026-10-13T08:00:00+00:00",
        "excerpt": "Túje vyrostly přes plot a zespodu holí? Poradíme, jak přerostlý tújový plot postupně zmenšit a zahustit, kdy řezat a kdy už je lepší vysadit nový.",
        "content": """
<p>Tújový plot (někdy psáno i tůjový) je oblíbený, protože rychle roste a celý rok drží zelenou barvu. Právě rychlý růst je ale i jeho slabina: stačí pár let bez pravidelného stříhání a z úhledné stěny je dvoumetrová hradba, která zespodu holí a do zahrady stíní.</p>

<h2>Proč túje nejde jen tak „seříznout“</h2>
<p>Na rozdíl od habru, ptačího zobu nebo buxusu túje neobrážejí ze starého, hnědého dřeva. Když řez zajede až pod zelené šupiny, vznikne holé místo, které už nikdy nezazelená. Proto se přerostlé túje nezmenšují jedním radikálním řezem, ale postupně.</p>

<h2>Jak zmenšit přerostlý tújový plot</h2>
<ol>
  <li><strong>Výška:</strong> vršek lze zkrátit i o větší kus, túje pak zhoustnou do stran. Nejlépe tak, aby horní hrana byla trochu užší než spodek – plot je pak světlý až k zemi.</li>
  <li><strong>Šířka:</strong> boky ubírejte jen tolik, aby na nich zůstaly zelené výhony. Pokud je plot příliš široký, rozložte zmenšení do dvou až tří sezón.</li>
  <li><strong>Tvar „A“:</strong> mírně zkosené boky (dole širší, nahoře užší) zajistí, že na spodní větve dopadá světlo a plot neholí.</li>
  <li><strong>Úklid vnitřku:</strong> suché šupiny a odumřelé větvičky uvnitř keře vyčistěte, plot lépe dýchá.</li>
</ol>

<h2>Kdy túje stříhat</h2>
<p>Hlavní řez dělejte od konce května do června, po jarním růstu. Lehčí, udržovací řez se hodí koncem léta, zhruba v srpnu, aby nové výhonky stihly před zimou vyzrát. Nestříhejte za velkých veder, sucha ani za mrazu.</p>

<h2>Když je plot holý zespodu</h2>
<p>Holá spodní část bývá důsledkem stínu – plot je nahoře širší než dole. Pomůže postupné zúžení horní části, přihnojení a pravidelná zálivka v suchých obdobích. Místa, kde už žádné zelené výhony nejsou, ale obvykle nezazelenají. Pak je řešením dosadba nebo nový plot.</p>

<h2>Kdy se zmlazování nevyplatí</h2>
<ul>
  <li>Plot je z velké části hnědý a suchý i na vnější straně.</li>
  <li>Túje jsou vysoké několik metrů a stíní dům nebo sousedy.</li>
  <li>Kořeny poškozují dlažbu, zídku nebo přípojky.</li>
</ul>
<p>V takových případech bývá rozumnější túje odstranit a vysadit nový, nižší plot. Při obhlídce vám poctivě řekneme, co se vyplatí.</p>

<h2>S čím vám pomůžeme</h2>
<p>Túje a živé ploty stříháme ve Dvoře Králové nad Labem a okolí do 50 km, včetně odvozu větví. Podívejte se na <a href="/strihani-tuji-cena">stříhání živých plotů a keřů</a> nebo na to, <a href="/strihani-tuji-cena">na čem závisí cena stříhání tújí</a>. Přerostlé túje, které už zachránit nejde, pokácíme – viz <a href="/kaceni-stromu">kácení stromů</a>.</p>
""",
    },
    {
        "slug": "kaceni-stromu-povoleni-kdy-kacet",
        "title": "Kácení stromů na zahradě: kdy kácet a kdy potřebujete povolení",
        "category": "Stromy",
        "read_time": 5,
        "published_at": "2026-10-13T08:10:00+00:00",
        "excerpt": "Potřebujete ke kácení stromu na zahradě povolení? Kdy je nejlepší doba na kácení a jak poznat strom, který je nebezpečný. Přehledně a bez paragrafů navíc.",
        "content": """
<p>Strom u domu stíní, padají z něj suché větve nebo kořeny zvedají dlažbu? Než sáhnete po pile, vyplatí se vědět, kdy kácet a jestli k tomu potřebujete souhlas úřadu.</p>

<h2>Potřebuji ke kácení povolení?</h2>
<p>Kácení dřevin rostoucích mimo les obecně vyžaduje povolení obecního úřadu (zákon o ochraně přírody a krajiny). Existují ale výjimky, které se týkají většiny zahrad u rodinných domů. Povolení obvykle <strong>nepotřebujete</strong>:</p>
<ul>
  <li>u stromu, jehož obvod kmene ve výšce 130 cm nad zemí nepřesahuje 80 cm,</li>
  <li>u stromů na zahradě – tedy na pozemku u rodinného nebo bytového domu v zastavěném území obce, který je oplocený nebo jinak nepřístupný veřejnosti.</li>
</ul>
<p>Povolení naopak potřebujete vždy u památných stromů, stromořadí (alejí) a u dřevin ve zvláště chráněných územích. Pokud si nejste jistí, zeptejte se na odboru životního prostředí vaší obce – je to rychlejší než řešit pokutu.</p>

<h2>Kdy je nejlepší doba na kácení</h2>
<p>Ideální je období vegetačního klidu, zhruba od listopadu do března. Strom je bez listí, je dobře vidět stavba koruny, práce je bezpečnější a méně odpadu. Navíc nerušíte hnízdění ptáků, které je chráněné po celý rok. Nebezpečný strom, který hrozí pádem, ale pokácíme kdykoli.</p>

<h2>Jak poznat nebezpečný strom</h2>
<ul>
  <li>Suchá koruna nebo velké suché větve.</li>
  <li>Dutiny, praskliny a plodnice hub na kmeni nebo u paty stromu.</li>
  <li>Strom se náhle naklonil, kořeny se zvedají ze země.</li>
  <li>Větve zasahují do střechy, okapů nebo elektrického vedení.</li>
</ul>

<h2>Rizikové kácení po částech</h2>
<p>Strom těsně u domu, plotu nebo vedení se nekácí celý. Postupuje se shora: nejdřív větve, pak kmen po kusech, které se bezpečně spouštějí. U vedení vysokého napětí je nutné vypnutí proudu ze strany distributora.</p>

<h2>Kácet, nebo jen ořezat?</h2>
<p>Ne každý problémový strom musí pryč. Často stačí zdravotní nebo bezpečnostní ořez, prosvětlení koruny nebo redukce větví nad střechou. Ořez je levnější a strom zůstane. Při obhlídce vám řekneme, co je pro váš strom rozumné.</p>

<h2>Pomůžeme vám</h2>
<p>Kácíme stromy ve Dvoře Králové nad Labem a okolí do 50 km, včetně štěpkování a odvozu dřeva. Více najdete na stránce <a href="/kaceni-stromu">kácení stromů</a>, ovocné stromy řežeme v předjaří – viz <a href="/rez-ovocnych-stromu">řez ovocných stromů</a>.</p>
""",
    },
    {
        "slug": "priprava-travniku-na-zimu",
        "title": "Jak připravit trávník na zimu: poslední seč, listí a hnojení",
        "category": "Trávník",
        "read_time": 4,
        "published_at": "2026-10-13T08:20:00+00:00",
        "excerpt": "Na jaře se odvděčí jen trávník, který jste správně připravili na zimu. Kdy naposledy sekat, proč hrabat listí, kdy hnojit a co dělat s mechem.",
        "content": """
<p>Jaký bude trávník na jaře, se rozhoduje na podzim. Pár jednoduchých kroků v říjnu a listopadu ušetří spoustu práce s holými místy, plísní a mechem.</p>

<h2>1. Poslední seč</h2>
<p>Trávník sekejte, dokud roste – obvykle do konce října, v teplém podzimu i v listopadu. Poslední seč dělejte o něco níž, zhruba na 4–5 cm. Příliš vysoká tráva se pod sněhem slehne a zahnívá, příliš nízká zase hůř snáší mráz.</p>

<h2>2. Hrabání listí</h2>
<p>Listí na trávníku přes zimu nenechávejte. Pod mokrou vrstvou tráva nemá světlo ani vzduch, žloutne a na jaře se objevuje sněžná plíseň. Hrabejte průběžně, pod velkými stromy klidně dvakrát až třikrát za podzim. Listí můžete kompostovat nebo nechat pod keři jako mulč.</p>

<h2>3. Podzimní hnojení</h2>
<p>Na podzim trávník potřebuje hlavně draslík, který zpevňuje buňky a zvyšuje odolnost vůči mrazu a chorobám. Používejte podzimní hnojivo s nízkým obsahem dusíku – dusík by naopak podpořil měkký růst, který v zimě namrzá.</p>

<h2>4. Vertikutace a dosev</h2>
<p>Pokud je v trávníku hodně mechu a stařiny, je začátek podzimu (září) dobrý čas na vertikutaci a dosev holých míst. Později v říjnu už semena nestihnou vzejít, pak je lepší počkat na jaro.</p>

<h2>5. Úklid a ochrana</h2>
<ul>
  <li>Uklidit z trávníku nábytek, bazén a hračky – pod nimi tráva přes zimu zahyne.</li>
  <li>Po zmrzlém trávníku nechodit, stébla se lámou.</li>
  <li>Na jaře trávník vyhrabat a podle potřeby provzdušnit.</li>
</ul>

<h2>Nejčastější chyby na podzim</h2>
<ul>
  <li><strong>Sekání příliš nízko „na zimu“</strong> – trávník pak hůř snáší mráz a na jaře prořídne.</li>
  <li><strong>Dusíkaté hnojivo v říjnu</strong> – podpoří měkký růst, který v zimě namrzá a snadno onemocní.</li>
  <li><strong>Listí ponechané do jara</strong> – nejčastější příčina žlutých a plesnivých skvrn po zimě.</li>
  <li><strong>Vertikutace pozdě v říjnu</strong> – narušený trávník už nestihne zregenerovat a jde do zimy oslabený.</li>
</ul>
<p>Pokud máte trávník ve stínu nebo pod stromy, počítejte s tím, že je slabší a citlivější. Hrabejte ho častěji a na jaře zvažte dosev směsí pro stinná místa.</p>

<h2>Nechcete to dělat sami?</h2>
<p>Postaráme se o poslední seč, <a href="/hrabani-listi">hrabání a odvoz listí</a>, <a href="/vertikutace-travniku">vertikutaci</a> i podzimní hnojení. Ve Dvoře Králové nad Labem a okolí do 50 km, cenu řekneme předem po bezplatné obhlídce. Na celou sezónu si můžete domluvit i <a href="/pravidelne-sekani-travy">pravidelné sekání trávy</a>.</p>
""",
    },
    {
        "slug": "udrzba-zelene-firemniho-arealu",
        "title": "Údržba zeleně firemního areálu: na co myslet a jak vybrat firmu",
        "category": "Pro firmy",
        "read_time": 4,
        "published_at": "2026-10-13T08:30:00+00:00",
        "excerpt": "Zarostlý areál nedělá dobrý dojem na zákazníky ani zaměstnance. Jak udržovat zeleň kolem firmy, co zahrnout do zadání a podle čeho vybrat dodavatele.",
        "content": """
<p>Zeleň kolem provozovny je první, co zákazník, dodavatel nebo nový zaměstnanec uvidí. Zarostlé okraje, nálety u plotu a plevel v dlažbě působí zanedbaně – a navíc se s každým rokem hůř a dráž odstraňují.</p>

<h2>Co údržba zeleně areálu obvykle zahrnuje</h2>
<ul>
  <li>pravidelné sekání trávníků a travnatých pásů,</li>
  <li>stříhání živých plotů a keřů, ořez stromů,</li>
  <li>odstranění náletů a křovin podél plotů a budov,</li>
  <li>odplevelení zpevněných ploch,</li>
  <li>jarní a podzimní úklid, hrabání listí,</li>
  <li>v zimě úklid sněhu z vjezdů, chodníků a parkovišť.</li>
</ul>

<h2>Začněte jednorázovým vyčištěním</h2>
<p>Pokud se areál delší dobu neudržoval, vyplatí se nejdřív jednorázově vyčistit zarostlé plochy – vysekat vysokou trávu a buřeň, vyřezat nálety a odvézt biomasu. Pravidelná údržba pak už je rychlá a levnější.</p>

<h2>Co dát do zadání</h2>
<ol>
  <li>Plán areálu nebo aspoň fotky jednotlivých ploch.</li>
  <li>Jak často sekat a které plochy jsou prioritní (vstup, parkoviště, okolí kanceláří).</li>
  <li>Kdy je přístup do areálu možný a kdo zajistí otevření brány.</li>
  <li>Jestli je k dispozici voda a kam s odpadem.</li>
  <li>Požadavky na fakturaci a kontaktní osobu.</li>
</ol>

<h2>Podle čeho vybrat dodavatele</h2>
<ul>
  <li><strong>Písemná nabídka s rozpisem prací</strong> – víte, za co platíte.</li>
  <li><strong>Prohlídka na místě</strong> – nabídka „od stolu“ často nesedí.</li>
  <li><strong>Odvoz odpadu</strong> – zda je v ceně, nebo musíte objednat kontejner.</li>
  <li><strong>Jeden kontakt</strong> – kdo řeší termíny a změny.</li>
  <li><strong>Reference</strong> – ideálně z podobných areálů v okolí.</li>
</ul>

<h2>Jak často údržbu plánovat</h2>
<p>V hlavní sezóně, od dubna do září, se trávníky v areálech obvykle sečou jednou za dva až tři týdny, u reprezentativních ploch u vstupu častěji. Živé ploty stačí stříhat jednou až dvakrát ročně, nálety u plotu kontrolovat při každé návštěvě. Na podzim přibývá listí, v zimě sníh. Pevný harmonogram na celý rok vám ušetří starosti s objednáváním každé jednotlivé práce.</p>

<h2>Bezpečnost a provoz</h2>
<p>V areálu se často pohybují zaměstnanci, auta i zásobování. Domluvte s dodavatelem, kdy je práce nejméně rušivá, kde může parkovat technika a jak se zajistí bezpečnost při sekání u parkoviště nebo vchodů. Dobrý dodavatel si to vyjasní při prohlídce sám.</p>

<h2>Jak to děláme my</h2>
<p>Firmám, SVJ a obcím v okolí Dvora Králové nad Labem a Hradce Králové nabízíme <a href="/udrzba-zelene-pro-firmy">údržbu zeleně areálu</a> jednorázově i dlouhodobě. Po prohlídce pošleme písemnou nabídku s rozpisem, odpad odvážíme sami a fakturujeme na IČO. Zarostlé plochy vyčistíme v rámci <a href="/likvidace-pozemku">likvidace zarostlých pozemků</a>, v zimě zajistíme <a href="/uklid-snehu">úklid sněhu</a>.</p>
""",
    },
    # ── DRAFTY (audit 11/2026) – vloží se SKRYTÉ (published: False). Zveřejnit
    # až po schválení majitelem: Administrace → Blog → přepnout „Publikováno“.
    {
        "slug": "kdy-kacet-stromy-a-povoleni-ke-kaceni",
        "title": "Kdy je nejlepší čas na kácení stromů a jestli potřebujete povolení",
        "category": "Stromy",
        "read_time": 6,
        "published": False,
        "published_at": "2026-11-11T08:00:00+00:00",
        "excerpt": "Kdy strom pokácet, aby to bylo bezpečné, šetrné k přírodě a v souladu s pravidly? Vysvětlujeme vegetační klid, ochranu hnízdících ptáků i to, kdy je potřeba povolení a kde o něj požádat.",
        "content": """
<p>Strom, který stíní dům, zvedá kořeny dlažbu nebo začíná být po vichřici nebezpečný, chce mít většina majitelů z krku co nejdřív. Než ale sáhnete po pile nebo zavoláte firmu, vyplatí se vědět dvě věci: kdy je na kácení nejvhodnější doba a jestli k němu nepotřebujete povolení. Obojí ušetří starosti, peníze i případné nepříjemnosti s úřadem.</p>

<h2>Nejlepší doba na kácení: vegetační klid</h2>
<p>Za ideální období pro kácení se považuje <strong>vegetační klid, tedy zhruba od října do března</strong>. Má to několik praktických důvodů:</p>
<ul>
  <li><strong>Strom je bez listí.</strong> Koruna je přehledná, je dobře vidět, kde jsou suché nebo nalomené větve, a práce je bezpečnější.</li>
  <li><strong>Méně materiálu.</strong> Bez listí je větví na štěpkování a odvoz méně a úklid je rychlejší.</li>
  <li><strong>Šetrnost k okolí.</strong> Zmrzlá nebo suchá půda unese techniku i padající kusy dřeva, takže po práci nezůstanou koleje v trávníku ani rozbité záhony.</li>
  <li><strong>Nehnízdí ptáci.</strong> To je možná nejdůležitější důvod – viz další kapitola.</li>
</ul>
<p>Pozdní podzim a zima jsou zároveň obdobím, kdy zahradníci mívají volnější kapacitu. Termín se proto obvykle dá domluvit rychleji než na jaře, kdy se všichni pouštějí do zahrad najednou.</p>

<h2>Proč nekácet na jaře a v létě</h2>
<p>Od jara do léta ve stromech hnízdí ptáci a žijí v nich další živočichové. Ptáci jsou chránění bez ohledu na to, jestli ke kácení samotného stromu povolení potřebujete, nebo ne. Pokácením stromu s obsazeným hnízdem byste tak mohli porušit pravidla ochrany přírody, i když strom roste na vaší zahradě. Proto se plánované kácení vyplatí odložit na podzim.</p>
<p>Výjimkou jsou stromy, které <strong>bezprostředně ohrožují</strong> lidi nebo majetek – nakloněný strom po vichřici, prasklý kmen, vylomená větev nad střechou nebo nad chodníkem. Takový strom je potřeba řešit hned, nebezpečí na podzim nepočká. Pokud si nejste jistí, jestli jde o havarijní stav, poraďte se s odborníkem nebo s úřadem.</p>

<h2>Potřebujete ke kácení povolení?</h2>
<p>Obecně platí, že ke kácení dřevin rostoucích mimo les je potřeba povolení. Pravidla ale počítají s řadou situací, kdy povolení potřeba <strong>není</strong>. Nejčastěji jde o:</p>
<ul>
  <li><strong>menší stromy</strong> – pokud je obvod kmene ve výšce 130 cm nad zemí menší než zákonem stanovená hranice (v současnosti 80 cm),</li>
  <li><strong>stromy na zahradách</strong> – tedy na pozemcích u rodinných nebo bytových domů v zastavěném území, které jsou oplocené nebo jinak veřejnosti nepřístupné,</li>
  <li><strong>ovocné stromy</strong> na takových zahradách.</li>
</ul>
<p>Naopak <strong>vždy</strong> je potřeba zpozornět u památných stromů, stromořadí, stromů ve veřejném prostoru, na nezaplocených parcelách nebo v chráněných územích. Tam se povolení vyžaduje i u stromů, které by jinak pod výjimky spadaly.</p>
<p>Pravidla se čas od času mění a v detailech záleží na konkrétní situaci, proto berte výše uvedené jako orientační přehled, ne jako právní radu. Pokud si nejste jistí, ověřte si podmínky předem.</p>

<h2>Kde o povolení požádat</h2>
<p>O povolení ke kácení obvykle rozhoduje <strong>odbor životního prostředí příslušného úřadu</strong> – v menších obcích obecní úřad, ve větších městech městský úřad nebo magistrát. Žádost bývá jednoduchá: popis stromu (druh, obvod kmene), důvod kácení, umístění na pozemku a doložení vlastnictví nebo souhlasu vlastníka. Úřad někdy strom posoudí na místě a může uložit náhradní výsadbu.</p>
<p>Počítejte s tím, že vyřízení může trvat několik týdnů. Pokud chcete kácet v zimě, je dobré podat žádost už na podzim. Při obhlídce vám rádi poradíme, jestli povolení podle nás potřebovat budete a co do žádosti uvést.</p>

<h2>Kácení po částech: když strom nejde položit</h2>
<p>Stromy na zahradách často rostou těsně u domu, garáže, plotu nebo nad přípojkami. Takový strom nejde jednoduše podříznout a nechat padnout. Používá se proto <strong>rizikové kácení po částech</strong>: nejdřív se odstraní větve, potom se kmen zkracuje shora po kratších kusech, které se spouštějí na lanech nebo směrují na volné místo. Je to pomalejší a náročnější práce, ale dům, plot ani záhony nepřijdou k úhoně.</p>
<p>Rizikové kácení patří do rukou lidí s praxí a vybavením. Stromy v blízkosti elektrického vedení navíc vyžadují koordinaci s provozovatelem sítě – o vypnutí proudu se nežádá na poslední chvíli.</p>

<h2>Co ovlivňuje cenu kácení</h2>
<p>Paušální ceník u kácení nedává smysl, protože každý strom a jeho okolí je jiné. Cenu ovlivňuje hlavně:</p>
<ul>
  <li>výška stromu, průměr kmene a rozložitost koruny,</li>
  <li>jestli jde strom položit vcelku, nebo je nutné kácení po částech,</li>
  <li>překážky pod stromem – střecha, plot, vedení, skleník,</li>
  <li>zdravotní stav dřeva – suchý a nahnilý strom vyžaduje opatrnější postup,</li>
  <li>co bude se dřevem a větvemi – štěpkování na místě, špalky na topení, nebo kompletní odvoz,</li>
  <li>přístup na pozemek a možnost příjezdu techniky.</li>
</ul>
<p>Nejrychlejší cesta k ceně je poslat fotku stromu a jeho okolí. U jednodušších případů řekneme cenu rovnou, u složitějších se domluvíme na obhlídce, která je zdarma.</p>

<h2>Jak se na kácení připravit</h2>
<p>Pár drobností před termínem kácení práci zrychlí a ušetří vám starosti:</p>
<ul>
  <li><strong>Domluvte se se sousedy.</strong> Pokud strom roste u hranice pozemku nebo bude potřeba projít k sousedům, dejte jim vědět předem.</li>
  <li><strong>Uvolněte prostor.</strong> Přeparkujte auto, odneste zahradní nábytek, květináče a dětské hračky z místa, kam budou padat větve.</li>
  <li><strong>Rozmyslete si dřevo.</strong> Chcete si nechat špalky na topení, nebo má všechno odjet? Štěpku můžete využít jako mulč pod keře.</li>
  <li><strong>Mějte po ruce povolení,</strong> pokud jste ho potřebovali – případně rozhodnutí o náhradní výsadbě.</li>
</ul>
<p>Po kácení zůstane pařez. Ten může zůstat a zetlít, nebo ho lze vyfrézovat, pokud má na místě vzniknout trávník, záhon nebo dlažba. I to je dobré domluvit předem.</p>

<h2>Shrnutí</h2>
<ol>
  <li>Plánované kácení nechte na období vegetačního klidu, zhruba od října do března.</li>
  <li>Na jaře a v létě kácejte jen stromy, které bezprostředně ohrožují lidi nebo majetek.</li>
  <li>Ověřte si, jestli potřebujete povolení – rozhoduje velikost stromu a místo, kde roste.</li>
  <li>Žádost podejte s předstihem na odbor životního prostředí příslušného úřadu.</li>
  <li>Strom u domu nebo u vedení svěřte firmě, která umí kácet po částech.</li>
</ol>

<p>Kácíme stromy ve Dvoře Králové nad Labem a v okolí do 50 km – podívejte se na <a href="/kaceni-stromu">kácení stromů</a>, případně na stránky <a href="/kaceni-stromu-dvur-kralove">kácení stromů Dvůr Králové</a>, <a href="/kaceni-stromu-jaromer">Jaroměř</a>, <a href="/kaceni-stromu-hradec-kralove">Hradec Králové</a> a <a href="/kaceni-stromu-trutnov">Trutnov</a>. Obhlídka je zdarma a cenu znáte předem. <a href="/rezervace?sluzba=kaceni">Pošlete nezávaznou poptávku</a> – ozveme se do 24 hodin.</p>
""",
    },
    {
        "slug": "jak-vycistit-zarostly-pozemek",
        "title": "Jak vyčistit zarostlý pozemek: nálety, křoviny, pařezy",
        "category": "Pozemky",
        "read_time": 6,
        "published": False,
        "published_at": "2026-11-11T08:10:00+00:00",
        "excerpt": "Zdědili jste zarostlou zahradu, koupili parcelu plnou náletů nebo chcete konečně uklidit kout za domem? Krok za krokem: od vysoké trávy přes křoviny a nálety až po pařezy a odvoz biomasy.",
        "content": """
<p>Pozemek, o který se pár let nikdo nestaral, se změní k nepoznání. Nejdřív přeroste tráva, pak se objeví kopřivy, ostružiní a první nálety – břízy, osiky, javory nebo trnky. Za pět let je z louky houština, přes kterou se nedá projít. Dobrá zpráva je, že i takový pozemek jde vyčistit. Stačí postupovat ve správném pořadí a vědět, co udělat se vším, co z něj odstraníte.</p>

<h2>1. Prohlídka: co na pozemku vlastně je</h2>
<p>Než začnete, projděte pozemek a udělejte si přehled. Zajímá vás hlavně:</p>
<ul>
  <li><strong>Co tam roste:</strong> vysoká tráva a buřeň, keře a ostružiní, nálety tenké jako prst, nebo už stromky silné jako paže?</li>
  <li><strong>Co tam má zůstat:</strong> vzrostlé zdravé stromy, ovocné stromy, keře u plotu. Označte si je hned na začátku, aby se nestaly obětí úklidu.</li>
  <li><strong>Co je pod porostem:</strong> staré zídky, studna, šachta, hromady kamení nebo odpadu. Zarostlý pozemek umí překvapit a o skrytou překážku se snadno zničí technika – nebo zraní člověk.</li>
  <li><strong>Přístup:</strong> dostane se na pozemek auto s vozíkem, mulčovač nebo štěpkovač?</li>
</ul>
<p>U stromů, které mají jít pryč, si zároveň ověřte, jestli k jejich kácení nepotřebujete povolení. U náletů o tloušťce pár centimetrů to obvykle neřešíte, u vzrostlých stromů ano.</p>

<h2>2. Vysoká tráva a buřeň</h2>
<p>Začíná se tím nejjednodušším – vysekáním vysoké trávy, kopřiv a buřeně. Běžná sekačka na to nestačí, zahltí se a přehřeje. Používá se <strong>křovinořez</strong> nebo <strong>mulčovač</strong>, který porost rovnou podrtí. Po vysekání je pozemek přehledný, je vidět terén i překážky a dá se pokračovat dál.</p>
<p>Pokud je hmoty hodně, je lepší ji shrabat a odvézt. Silná vrstva zmulčované trávy by pod sebou dusila trávník, který chcete na pozemku později obnovit.</p>

<h2>3. Křoviny a ostružiní</h2>
<p>Keře, ostružiní a šípky se vyřezávají u země. Tenké výhony zvládne křovinořez s ocelovým nožem, silnější keře se řežou motorovou pilou. Ostružiní je zrádné – jeho výhony zakořeňují všude, kde se dotknou země, takže je potřeba ho vyřezat důkladně a hmotu z pozemku odklidit. Jinak za rok vyroste znovu.</p>

<h2>4. Likvidace náletů</h2>
<p>Nálety jsou samovolně vyrostlé dřeviny – nejčastěji bříza, osika, vrba, javor, akát nebo trnka. Čím déle rostou, tím je jejich likvidace pracnější. Tenké nálety se zmulčují nebo vyřežou spolu s křovinami, silnější kmínky se uříznou u země, nařežou a buď odvezou, nebo naštěpkují.</p>
<p>Některé dřeviny – typicky akát, topol nebo osika – po uříznutí obrážejí z pařezu i z kořenů. Samotné seříznutí je tak jen polovina práce. Pokud má plocha zůstat čistá, je potřeba ji v dalších letech pravidelně sekat nebo mulčovat, případně pařezy vyklučit.</p>

<h2>5. Pařezy: frézovat, klučit, nebo nechat?</h2>
<p>Co s pařezy, záleží na tom, k čemu má pozemek sloužit:</p>
<ul>
  <li><strong>Trávník nebo zahrada:</strong> pařezy překážejí sekačce a obrážejí. Vyplatí se je odstranit – frézováním nebo vyklučením kořenových náběhů.</li>
  <li><strong>Stavba, příjezdová cesta:</strong> pařezy a kořeny musí pryč, jinak by narušily základy nebo podloží.</li>
  <li><strong>Okraj pozemku, sad, louka:</strong> nízké pařezy uříznuté u země mohou zůstat a postupně zetlít, pokud nevadí při sekání.</li>
</ul>

<h2>6. Co s biomasou</h2>
<p>Při čištění zarostlého pozemku vznikne překvapivě hodně materiálu. Možnosti jsou tři:</p>
<ol>
  <li><strong>Mulčování na místě</strong> – podrcená hmota zůstane na pozemku a zetlí. Hodí se pro trávu, buřeň a tenké větve na plochách, kde nevadí.</li>
  <li><strong>Štěpkování</strong> – větve a kmínky se naštěpkují. Štěpka se dá použít jako mulč pod keře nebo na cestičky.</li>
  <li><strong>Odvoz</strong> – co na pozemku nemá zůstat, se naloží a odveze k ekologické likvidaci.</li>
</ol>
<p>Pálení větví bývá omezené místními pravidly a obtěžuje sousedy kouřem. Mulčování, štěpkování nebo odvoz jsou spolehlivější.</p>

<h2>7. Kdy čistit a jak udržet výsledek</h2>
<p>Vysokou trávu a buřeň lze sekat většinu roku. Vyřezávání křovin a náletů je ale nejlepší dělat <strong>mimo hnízdní období, tedy od podzimu do brzkého jara</strong>. Keře a nálety jsou útočištěm ptáků a jejich hnízda jsou chráněná.</p>
<p>Vyčištěný pozemek začne bez péče rychle zarůstat znovu. Proto ho v dalších letech jednou až dvakrát ročně posekejte nebo zmulčujte. Na plochách, kde má být trávník, pomůže dosetí a pravidelné sekání – hustý trávník nálety sám utlumí.</p>

<h2>Bezpečnost při práci</h2>
<p>Čištění zarostlého pozemku patří k fyzicky nejnáročnějším zahradním pracím. Křovinořez i motorová pila vyžadují ochranné pomůcky – brýle nebo štít, chrániče sluchu, rukavice a pevnou obuv, u pily i protipořezové kalhoty. Kameny a kusy dřeva odletují překvapivě daleko, proto by se v okolí neměly pohybovat děti ani zvířata. Opatrnost je na místě i u starých studní, sklepů a šachet, které mohou být v porostu skryté a jejichž poklopy už nemusí unést váhu člověka.</p>

<h2>Zvládnete to sami, nebo s firmou?</h2>
<p>Menší kout zahrady s vysokou trávou a pár keři zvládne s křovinořezem a trochou trpělivosti většina majitelů sama. Firmu se vyplatí přizvat, když:</p>
<ul>
  <li>jde o větší plochu nebo hustý porost, na který nemáte techniku,</li>
  <li>na pozemku jsou silnější nálety nebo stromy a pařezy, které je potřeba odstranit,</li>
  <li>nemáte jak odvézt větší množství biomasy,</li>
  <li>potřebujete mít pozemek hotový k určitému datu – před prodejem, stavbou nebo geodetickým zaměřením.</li>
</ul>
<p>Profesionální mulčovač a štěpkovač udělají za den práci, která by ručně zabrala několik víkendů, a po práci zůstane pozemek uklizený.</p>

<h2>Na čem závisí cena</h2>
<p>Cena vyčištění pozemku se odvíjí od plochy, hustoty a druhu porostu, síly náletů, toho, jestli se klučí pařezy, a jak naložit s biomasou. Roli hraje i přístup techniky. Proto vždy začínáme bezplatnou obhlídkou, případně stačí fotky přes WhatsApp, a cenu řekneme předem.</p>

<p>Zarostlé pozemky čistíme ve Dvoře Králové nad Labem a okolí do 50 km – podívejte se na <a href="/likvidace-pozemku">likvidaci zarostlých pozemků</a> a podrobněji na <a href="/likvidace-naletu">likvidaci náletů a křovin</a>. Pokud jde spíš o běžný úklid zahrady, pomůže <a href="/cisteni-zahrady">čištění a úklid zahrady</a>, u vzrostlých stromů <a href="/kaceni-stromu">kácení stromů</a>. <a href="/rezervace?sluzba=likvidace">Pošlete nezávaznou poptávku</a> – ozveme se do 24 hodin.</p>
""",
    },
]


def _post_doc(article):
    """Dokument ve stejném tvaru, jaký ukládá administrace (BlogPost v server.py)."""
    return {
        "id": str(uuid.uuid4()),
        "title": article["title"],
        "slug": article["slug"],
        "excerpt": article["excerpt"],
        "content": article["content"].strip(),
        "category": article["category"],
        "cover_image": None,
        "author": "SeknuTo.cz",
        "read_time": article["read_time"],
        # Drafty (published: False) se vloží skryté – zveřejní je majitel v adminu
        "published": article.get("published", True),
        "published_at": article["published_at"],
        "updated_at": None,
    }


async def seed_blog_posts(db):
    """Vloží články, které ještě nikdy nebyly vloženy. Vrací seznam nových slugů."""
    added = []
    for article in ARTICLES:
        slug = article["slug"]
        if await db.blog_seed_log.find_one({"slug": slug}):
            continue  # už jednou vloženo – úpravy/smazání v adminu respektujeme
        if not await db.blog_posts.find_one({"slug": slug}):
            await db.blog_posts.insert_one(_post_doc(article))
            added.append(slug)
        await db.blog_seed_log.insert_one({"slug": slug, "seeded_at": datetime.now(timezone.utc).isoformat()})
    if added:
        logger.info("Blog: vloženy úvodní články %s", ", ".join(added))
    return added
