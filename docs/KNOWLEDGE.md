# SeknuTo.cz – znalostní báze projektu (předávka mezi chaty)

Shrnutí dlouhého chatu „Landing page footer information“ (červen – 1. 10. 2026,
větev `claude/lucid-ptolemy-vfyf5n`, 90 commitů). Chat narazil na limit kontextu,
práce pokračuje v novém chatu na větvi `claude/gracious-dirac-xxwaw3`, která
obsahuje veškerý kód ze staré větve + tento soubor.

## Projekt v kostce

- **Web:** SeknuTo.cz – zahradnické služby (sekání trávy, údržba zahrad, likvidace
  pozemků, túje, kácení, travní koberec), Dvůr Králové nad Labem + okolí ~50 km.
- **Provozovatel:** Dušan Macháček, IČO 24889229, Fibichova 1294, 544 01 Dvůr Králové n. L.,
  tel. 730 588 372, info@seknuto.cz. Hodnocení: 4,7/5 na Firmy.cz (jediný zdroj, žádné „5/5“).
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

- Frontend: `cd frontend && yarn test:unit` (jest, naposledy 90/90),
  `yarn test:e2e` (Playwright, naposledy 231 passed / 6 skipped),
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

## Rozdělaná / otevřená práce

1. **Neuložená A11y oprava z posledního tahu** (chat spadl na limit před commitem):
   - `frontend/src/pages/AboutPage.jsx`: v kartě provozovatele nahradit `<dl>/<dt>/<dd>`
     za `<div>/<p>` (Lighthouse hlásil chybnou strukturu definition-list, A11y 93).
   - `frontend/src/pages/LegalPage.jsx`: „Platné od …“ `text-gray-400` → `text-gray-500`
     (kontrast 2,53:1, A11y 96 na /gdpr a /obchodni-podminky).
   - Po opravě měly obě stránky A11y 100. Commitnout a pushnout.
2. SEO audit – zbývající varování (málo textu v `<main>`): `/kontakt` 118 slov,
   `/nase-prace` 65 slov, `/blog` 30 slov (cíl ≥ 300).
3. **Čeká na majitele:**
   - potvrdit skutečnou pracovní dobu (teď Po–Pá 8–18, So 9–15, Ne zavřeno) v `config/business.js`,
   - doplnit ceny „od“ do `PRICES` v `config/business.js` (bez nich se tabulka cen nezobrazí),
   - na Renderu nasadit stejnou větev jako na Vercelu, nastavit `ANTHROPIC_API_KEY`,
     volitelně `MAPYCZ_API_KEY`, `REVIEW_URL` (viz `DEPLOY.md`).
4. Větev ještě není sloučená do `main` – `main` končí na commitu 61a9b6b (10. 9. 2026).

## Pravidla, která si majitel přeje

- Žádné vymyšlené recenze, počty zákazníků ani stock fotky vydávané za vlastní práci.
- Primární kontakt je poptávkový formulář a WhatsApp, ne telefon.
- Změna stavu zakázky nesmí automaticky poslat e-mail klientovi.
- Hlavní služba je sekání trávy – vždy první.
- Commity česky, malé a otestované; před pushem projít unit, e2e a build.
