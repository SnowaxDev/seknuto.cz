/**
 * „Jak jste se o nás dozvěděli?“ – povinná otázka v poptávkovém formuláři.
 *
 * Hodnota se ukládá k poptávce (backend: pole `lead_source`, stejný seznam
 * id hlídá BookingCreate) a jde jako parametr `lead_source` do GA4 události
 * generate_lead. Díky tomu je vidět, kolik poptávek přichází z Google mapy,
 * z hledání a z ChatGPT/AI odpovědí.
 *
 * Id jsou stabilní (navazují na ně reporty v GA4) – nepřejmenovávat, jen
 * přidávat. Popisky lze upravovat.
 */
export const LEAD_SOURCES = [
  { id: 'google_maps', label: 'Google mapa' },
  { id: 'google_search', label: 'Google hledání' },
  { id: 'ai', label: 'ChatGPT nebo jiná AI' },
  { id: 'firmy_cz', label: 'Firmy.cz' },
  { id: 'reklama', label: 'Reklama' },
  { id: 'doporuceni', label: 'Doporučil mi známý' },
  { id: 'videl_pracovat', label: 'Viděl jsem vás pracovat / leták' },
  { id: 'jinak', label: 'Jinak' },
];

export const LEAD_SOURCE_IDS = LEAD_SOURCES.map((s) => s.id);

export const leadSourceLabel = (id) => (LEAD_SOURCES.find((s) => s.id === id) || {}).label || '';
