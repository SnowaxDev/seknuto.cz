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
<p>Túje a živé ploty stříháme ve Dvoře Králové nad Labem a okolí do 50 km, včetně odvozu větví. Podívejte se na <a href="/strihani-keru-kaceni-stromu">stříhání živých plotů a keřů</a> nebo na to, <a href="/strihani-tuji-cena">na čem závisí cena stříhání tújí</a>. Přerostlé túje, které už zachránit nejde, pokácíme – viz <a href="/kaceni-stromu">kácení stromů</a>.</p>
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
        "published": True,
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
