# Měření konverzí – přehled (stav 11/2026)

Tenhle soubor je **hlavní přehled**. Podrobnosti k nastavení GA4 jsou
v [`mereni-ga4.md`](./mereni-ga4.md).

## Proměnné prostředí (Vercel → Settings → Environment Variables)

| Proměnná | Stav | Co tam patří |
|---|---|---|
| `REACT_APP_GA_ID` | ✅ nastaveno | ID měření GA4 (`G-…`) |
| `REACT_APP_GADS_ID` | ⛔ **doplnit** | ID účtu Google Ads, tvar `AW-1234567890` |
| `REACT_APP_GADS_LEAD_LABEL` | ⛔ **doplnit** | Štítek konverze „Poptávka“, např. `AbC-D_efG-h12_34-567` |

Obě hodnoty Google Ads najdete v Ads: **Cíle → Konverze → (akce Poptávka) →
Nastavení značky → Použít Google tag sami**. V úryvku
`send_to: 'AW-1234567890/AbC-D_efG-h12_34-567'` je část před lomítkem
`REACT_APP_GADS_ID`, část za ním `REACT_APP_GADS_LEAD_LABEL`.

Proměnné nastavte pro **Production i Preview** a pak web znovu nasaďte
(CRA je zapéká při buildu). Dokud nejsou vyplněné, přímý konverzní tag Ads se
neposílá a funguje jen import `generate_lead` z GA4.

> Používejte **buď** přímý tag, **nebo** import z GA4 jako primární konverzi.
> Obojí jako primární by poptávku započítalo dvakrát. Doporučení: přímý tag
> (`conversion`) primární, importovaný `generate_lead` sekundární.

## Události

| Událost | Kdy | Parametry |
|---|---|---|
| `generate_lead` | **až po 2xx odpovědi API** (rezervace, krátký formulář, kontakt) | `service`, `city`, `form_location`, `form_id`, `service_type`, `preferred_channel`, `currency` |
| `conversion` (Google Ads) | hned po `generate_lead`, jen když jsou vyplněné `REACT_APP_GADS_*` | `send_to`, `transaction_id` (= ID poptávky, brání dvojímu započtení), `currency` |
| `click_call` | klik na jakýkoli `tel:` odkaz | `location` |
| `click_phone` | totéž co `click_call` – **zastaralé**, posílá se dál kvůli historii v GA4 | `location` |
| `click_whatsapp` | klik na `wa.me` / `api.whatsapp.com` | `location` |
| `click_email` | klik na `mailto:` | `location` |
| `form_start`, `form_step`, `form_error` | průběh formulářů | viz `mereni-ga4.md` |

Kliky na kontakty chytá **jeden globální listener** (`initContactTracking`
v `src/lib/analytics.js`), žádné tlačítko se neznačí zvlášť.

### Hodnoty parametrů

- `service` – ID služby z formuláře (`tree_felling`, `land_clearing`, `hedge_trimming`, `other`…).
- `city` – **jen název obce ze seznamu** (`src/lib/city.js`), jinak `jina-obec`.
  Adresa ani text, který zákazník napsal, do GA nikdy neodejde.
- `form_location` – `rezervace`, `kontakt`, nebo `kratky-formular:<stránka>`
  (např. `kratky-formular:kaceni-stromu-trutnov`).

`click_phone` po čase (až nebude potřeba srovnání s historií) vypněte
v `onDocumentClick` v `src/lib/analytics.js`.

## Děkovací stránka `/dekujeme`

- Po úspěšném odeslání rezervace i krátkého formuláře se přesměruje sem.
- `noindex` (meta robots + `X-Robots-Tag` ve `vercel.json`), není v sitemapě ani v prerenderu.
- Samotné zobrazení stránky **není konverze** – konverze se posílá před
  přesměrováním. Nepoužívejte v Ads konverzi typu „návštěva URL /dekujeme“,
  počítala by i obnovení stránky.

## Zdroj poptávky (admin)

Při vstupu na web se uloží (sessionStorage, se souhlasem s marketingem
i localStorage na 90 dní): `gclid`, `gbraid`, `wbraid`, `utm_*`, vstupní
stránka a **doména refereru** (jen doména, např. `www.firmy.cz`). S poptávkou
odchází v `attribution` spolu s `source` a `form_location`.

`source`: `google_ads` · `google_organic` · `seznam_organic` · `firmy.cz` ·
`sklik` · `social` · `smyjemeto.cz` · `referral` · `direct` (nebo hodnota `utm_source`).

Admin ukazuje zdroj přes `lead_source()` (`backend/admin_ext/insights.py`):
Google Ads → utm → doména refereru (Firmy.cz, Google organicky, Seznam organicky…).

## Consent Mode v2

Cookie lišta (`src/components/CookieConsent.jsx`) řídí všechny čtyři signály:
`analytics_storage`, `ad_storage`, `ad_user_data`, `ad_personalization`.
Výchozí stav je `denied` – bez souhlasu Google posílá jen anonymní pingy
(cookieless). Tag Google Ads běží s `url_passthrough: true`, aby se gclid
předal i bez cookies.

## Ověření po nasazení

1. Tag Assistant / GA4 DebugView → odeslat krátký formulář na `/kaceni-stromu`.
2. Pořadí: `form_start` → `generate_lead` (s `service`, `city`, `form_location`) → `conversion` → page_view `/dekujeme`.
3. V Ads: Cíle → Konverze → stav akce „Poptávka“ se do 24 h změní na „Zaznamenává konverze“.
