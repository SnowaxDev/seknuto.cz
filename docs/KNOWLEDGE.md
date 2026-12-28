# SeknuTo.cz – znalostní báze projektu (předávka mezi chaty)

Shrnutí dlouhého chatu „Landing page footer information“ (červen – 1. 10. 2026,
větev `claude/lucid-ptolemy-vfyf5n`, 90 commitů). Chat narazil na limit kontextu,
práce pokračuje v novém chatu na větvi `claude/gracious-dirac-xxwaw3`, která
obsahuje veškerý kód ze staré větve + tento soubor.

## Projekt v kostce

- **Web:** SeknuTo.cz – zahradnické služby (sekání trávy, údržba zahrad, likvidace
  pozemků, túje, kácení, travní koberec), Dvůr Králové nad Labem + okolí ~50 km.
- **Provozovatel:** Dušan Macháček, IČO 24889229, Fibichova 1294, 544 01 Dvůr Králové n. L.,
  tel. 730 588 372, info@seknuto.cz. Hodnocení: 4,5/5 ze 17 na Firmy.cz k 28. 12. 2026 (jediný zdroj, žádné „5/5“).
- **Architektura:** Vercel (React 18 SPA, CRA + craco, Tailwind, prerender) →
  Render (FastAPI, Python 3.11) → MongoDB Atlas. E-maily přes Resend.
  Podrobně viz `DEPLOY.md`.
- **Jazyk:** veškerá komunikace, commity a texty webu česky.

### Důležité soubory

| Oblast | Kde |
|---|---|
| Kontakty, hodnocení | `frontend/src/config/contact.js` |
| Pracovní doba, ceny (PRICES) | `frontend/src/config/business.js` – jediný zdroj pro patičku, /kontakt, JSON-LD |
| Stránky služeb/měst, témata | `frontend/src/data/topicPages.js`, `scripts/routes.js` (sdílený seznam rout) |
| Build pipeline | `frontend/scripts/fetch-content.js` (prebuild), `prerender.js` + `verify-prerender.js` (postbuild) |
| SEO/GEO audit | `frontend/scripts/seo-geo-audit.js` → `yarn audit:seo` |
| Rozšířený admin (backend) | `backend/admin_ext/` (evidence práce, insights, mapa, AI) |
| E-mailové šablony | `backend/emails.py` (jeden rámec, escapování vstupů) |
| Měření GA4 / Ads | `docs/mereni-ga4.md` |

### Testy a kontroly (spouštět před pushem)

- Frontend: `cd frontend && yarn test:unit` (jest, naposledy 96/96),
  `yarn test:e2e` (Playwright, naposledy 216 passed / 6 skipped / 3 failed – admin test
  „Dokončeno bez ceny“ padá i na původním kódu, viz otevřená práce),
  `yarn build` (prerender selže, když stránka nemá obsah nebo HTML > 500 kB),
  `yarn audit:seo`.
- Backend: `pytest` (naposledy 58/58).

## Co bylo uděláno (chronologicky)

### Červenec 2026
- Oprava galerie (500), nové ukládání obrázků, obrázky jako cachované URL místo base64,
  server-side cache zmenšených fotek (LCP); galerie jen se skutečnými fotkami, skeletony,
  retry kvůli uspanému Renderu.
- Právní identifikace provozovatele na /o-nas.
- Admin: přehled objednávek, úpravy voucherů/kupónů, graf trendů, skutečné tržby;
  CRM databáze klientů propojená s rezervacemi a zprávami.

### Srpen 2026
- Admin: šablonované e-maily podle fáze zakázky (s odkazem na recenzi), živý náhled, test-send.
- ErrorBoundary (žádná bílá stránka), Vercel build nepadá na ESLint warningách (CI=false).
- SEO landing pages pro likvidaci pozemků a všechny služby.
- Hromadné e-mailové kampaně (všichni klienti + odběratelé), personalizované vouchery
  na klienta, statistiky, společná kampaň SeknuTo + Smyjeme to; voucher odkaz vede rovnou
  do rezervace se slevou.

### Září 2026
- Změna stavu objednávky bez automatického e-mailu klientovi; 7 nových e-mailových šablon.
- Fáze A–C konverzí: analytics modul, jednotné kontakty, sticky lišta na mobilu,
  „do kdy“ místo pevného termínu, inline chyby, e2e + unit testy. Rezervace na jednu
  obrazovku, odklon od telefonu k poptávce a WhatsAppu. E-mail v poptávce je **povinný**
  (revert). Telefon se sám formátuje na trojčíslí.
- **Audit 2026-09 (P0–P2):**
  - P0: prerender na Vercelu skutečně běží (@sparticuz/chromium, čeká na data, 3 pokusy,
    bez obsahu build selže); `generate_lead` i z kontaktu; cookie lišta + Consent Mode v2,
    stránky /gdpr a /obchodni-podminky; offline konverze poptávka → obhlídka → zakázka do Google Ads.
  - P1: pryč s vymyšlenými recenzemi a „5/5“; rezervace na 3 kroky (Služba → Kontakt → Hotovo);
    jednotná pracovní doba; ceník připravený na ceny; fotky před/po ze skutečných zakázek pod hero.
    (Sezónní hero „Kácení a ořez“ byl na přání majitele **zrušen** – H1 je celý rok
    „Perfektní sekání vašeho trávníku“, sekání je vždy první služba.)
  - P2: vlastní title/description/H1 pro články blogu, obálky jako soubory (ne base64),
    jeden LocalBusiness JSON-LD na stránku, self-hostovaná písma (Poppins 600/700 + Inter),
    LCP z prerenderu a menší hlavní balíček (121 kB gzip), nové stránky
    `/travni-koberec-hradec-kralove` a `/strihani-tuji-cena`, silnější Hradec Králové.
  - Galerie: API ani HTML /nase-prace už neobsahuje base64 (bylo 15 MB).
- **Admin 2.0:** nový vzhled (boční panel na desktopu, spodní lišta na mobilu), přehled
  s KPI a srovnáním období, evidence práce na zakázce (termín, hodiny × lidi, náklady,
  výnosnost, stopky), mapa zákazníků a realizací (Leaflet/OSM, geokódování Nominatim
  nebo Mapy.cz, statistiky podle obcí, automatické doplnění z historie každých 6 h –
  vypnout `AUTO_BACKFILL=0`), AI asistent (Claude Sonnet 5.5 přes Anthropic API) –
  čte data, změny jen **navrhuje** a zapíše je až po „Potvrdit a zapsat“, nemaže a neposílá e-maily.
  Oprava chyby 400 (limit union parametrů ve strict tools).
- Admin hlásí, když backend na Renderu zaostává za frontendem (`/api/health` vrací větev + commit).
- E-maily: jednotný vzhled (funguje i v Outlooku), escapování vstupů zákazníků (bezpečnostní oprava).
- GDPR: doplněni zpracovatelé Anthropic (AI) a OpenStreetMap / Mapy.cz.

### 1. 10. 2026
- SEO + GEO audit a opravy: SEO 56 → 97, GEO 97 → 100, Lighthouse SEO 100 na všech
  26 stránkách. Unikátní texty stránek měst, zkrácené title/description, FAQ na /sluzby,
  llms.txt, NAP konzistence, kontrast patičky, drobečky, `sameAs` s Firmy.cz.

### 10. 10. 2026 (nový chat, větev `claude/gracious-dirac-xxwaw3`)
- A11y: karta provozovatele na /o-nas bez `<dl>`, kontrast „Platné od“ na právních stránkách.
- **Ceny pryč z webu** (rozhodnutí majitele): smazán `PRICES`/`priceFor`, tabulka na /cenik,
  „170–260 Kč/m²“ z FAQ i llms.txt. Unit test hlídá, že topic stránky ani llms.txt nemají částky v Kč.
- Nové SEO/GEO stránky (data v `src/data/topicPages.js`): `/kaceni-stromu`, `/cisteni-zahrady`,
  `/sekani-travy-cena`, `/pravidelne-sekani-travy`, `/zahradnik-dvur-kralove`; nová města
  `/sekani-travy-horice`, `/sekani-travy-jicin`. Celkem 33 stránek.
- Stránky měst: správné skloňování (`loc`/`gen`), karty služeb odkazují na stránky služeb.
- Každá služba má úvodní text (`about`), prolinkování: homepage, /sluzby (rozcestník), patička,
  kontakt, galerie, blog (kalendář péče o zahradu).
- JSON-LD: OfferCatalog se všemi 11 službami + URL, areaServed = 9 měst + GeoCircle 50 km,
  founder, IČO, slogan, knowsAbout; Organization v index.html s adresou a Firmy.cz.
- llms.txt přepsán: základní údaje, všechny služby a města, sekce „Časté otázky“ pro AI.
- Audit: SEO 100/100, GEO 100/100 (33 stránek).
- Homepage: sekce „Spolupracují s námi“ (`components/PartnersSection.jsx`) – nekonečný pruh
  + reference. Data v `src/config/partners.js`: dokud je `PARTNERS` prázdné, pruh ukazuje typy
  zákazníků (nabídka pro firmy). Partnery a reference doplňovat jen skutečné a se souhlasem.
- 12. 10. 2026: první partner INEREZ (logo `public/partners/inerez.png`), souhlas e-mailem od
  Jany Dudkové 12. 10. (povoleno jednatelem). Zakázka: areál 3Q Metal, Libišany. Při 1–3 partnerech
  jsou loga staticky pod pruhem, od 4 běží v pruhu. Recenzi slíbila poslat → doplnit `quote` + `person`.

### 13. 10. 2026 – opravy podle SEO auditu (Search Console)
- Soft 404 pryč: `vercel.json` už nepřepisuje všechno na index.html (jen /admin, /poukaz/*,
  /nase-prace/*, /blog/*), prerender ukládá `build/404.html` (NotFoundPage, noindex),
  `trailingSlash: false`. Trutnov na produkci ověřen – má vlastní title/canonical.
- Vercel: preset projektu přepnut z „create-react-app“ na „Other“ (framework null) a `vercel.json`
  používá explicitní `routes`: hlavičky → soubory → klientské routy (/admin, /poukaz/*, /nase-prace/*,
  /blog/*) → vše ostatní `404.html` se statusem 404; koncové lomítko 308. Ověřeno na preview nasazení.
  Nové stránky/routy, které nejsou prerenderované, je nutné doplnit do `routes`, jinak vrátí 404.
- FAQ odpovědi jsou v HTML i zavřené (`forceMount` v `ui/accordion.jsx`, zavřené jen CSS hidden).
- Noscript H1 se odstraňuje i na homepage (dřív 2× H1). H1 homepage zůstává podle přání majitele.
- Titulky: /strihani-tuji-cena (+ varianta „tůjí“), /sluzby, /rezervace, města „Sekání trávy
  a zahradník [město]“, „Travní koberce Hradec Králové“. /strihani-keru-kaceni-stromu přeostřena
  na stříhání (kácení má /kaceni-stromu). Meta keywords jen tam, kde jsou vlastní.
- Nové stránky: /hrabani-listi, /uklid-snehu, /rez-ovocnych-stromu, /udrzba-zelene-pro-firmy
  (odkaz z partnerské sekce). Celkem 37 stránek, audit SEO 100 / GEO 100.

### 13. 10. 2026 – blog, města, recenze
- Blog: 4 nové články v `backend/blog_seed.py` (túje, kácení a povolení, trávník na zimu, zeleň
  areálu). Backend je při startu vloží do `blog_posts` jen jednou (evidence v `blog_seed_log`),
  pak se upravují v adminu – úpravy ani smazání seed nepřepíše. Projeví se po nasazení backendu na Renderu.
- Nová města: Česká Skalice, Nová Paka, Úpice, Hronov, Smiřice (13 měst, 42 stránek).
- Recenze INEREZ (Firmy.cz, 12. 10. 2026, 5★, „Laanja“) doslovně v `config/partners.js`, karta pod logem.
- Fotky před/po z areálu v Libišanech: `public/reference/libisany-*` na /udrzba-zelene-pro-firmy.
- Majitel chtěl celkově „5/5 Google/Firmy“ – NEUDĚLÁNO: zobrazujeme jen skutečné hodnocení se zdrojem.

- IndexNow (Seznam, Bing): klíč `frontend/public/222c8160490f63beb3c14f62c01a4539.txt`, po nasazení
  do produkce spustit `cd frontend && node scripts/indexnow.js` – oznámí všechny URL ze sitemapy.

- 13. 10. 2026: produkce (seknuto.cz) nasazena z commitu c611ab4 (redeploy s target production –
  preview nejde „promote“ přes API). Ověřeno živě: recenze, nová města, 404, robots, index/follow.
  IndexNow z tohoto prostředí nejde odeslat (síť) – majitel spustí `node scripts/indexnow.js` lokálně.

- Oprava „bílého okna“ po kliknutí (13. 10.): otevřená stránka ze starší verze po novém nasazení
  stahovala neexistující soubory; auto-reload byl jen 1× za relaci a Toaster mimo ErrorBoundary
  shodil celou aplikaci. Teď `lib/chunkReload.js` (reload kdykoli, max 1× za 10 s, i globální
  handler), ErrorBoundary obaluje vše a podstránky mají vlastní Suspense (hlavička zůstává).

## Rozdělaná / otevřená práce

1. E2E test admina „Dokončeno bez ceny nejdřív vyžádá cenu…“ (`e2e/konverze.spec.js:61`) padá
   i na původním kódu – admin s mockovaným API spadne do ErrorBoundary. Prověřit (může jít o skutečnou
   chybu adminu při prázdných datech).
2. **Čeká na majitele:**
   - napsat články na blog (zmlazení tújí, kácení a povolení, příprava trávníku na zimu) – přidávají se v adminu,
   - další města (Česká Skalice, Nová Paka, Úpice, Hronov, Smiřice) – zatím nedělána,
   - doplnit recenzi od INEREZ, až ji paní Dudková pošle; poslat další skutečné partnery (název, obor, případně logo a doslovnou referenci se jménem) do `config/partners.js`,
   - potvrdit skutečnou pracovní dobu (teď Po–Pá 8–18, So 9–15, Ne zavřeno) v `config/business.js`,
   - na Renderu nasadit stejnou větev jako na Vercelu, nastavit `ANTHROPIC_API_KEY`,
     volitelně `MAPYCZ_API_KEY`, `REVIEW_URL` (viz `DEPLOY.md`),
   - mimo web (největší vliv na doporučení od AI): Google Business Profile se všemi službami a fotkami,
     sbírat recenze (Google + Firmy.cz), stejné NAP údaje v katalozích.
3. Větev ještě není sloučená do `main` – `main` končí na commitu 61a9b6b (10. 9. 2026).

## Pravidla, která si majitel přeje

- Žádné vymyšlené recenze, počty zákazníků ani stock fotky vydávané za vlastní práci.
- Primární kontakt je poptávkový formulář a WhatsApp, ne telefon.
- Změna stavu zakázky nesmí automaticky poslat e-mail klientovi.
- Hlavní služba je sekání trávy – vždy první.
- **Žádné ceny na webu** – ani „od“, ani orientační částky. Cena vždy po bezplatné obhlídce.
- Commity česky, malé a otestované; před pushem projít unit, e2e a build.
