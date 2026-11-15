/**
 * Obec poptávky pro měření (parametr `city` u generate_lead).
 *
 * Do GA nesmí odejít adresa – zákazník do pole často napíše ulici a číslo.
 * Proto posíláme jen název obce ze seznamu, kde působíme. Cokoli jiného se
 * pošle jako „jina-obec“, nikdy jako text, který zákazník napsal.
 */
export const KNOWN_CITIES = [
  'Dvůr Králové nad Labem', 'Hradec Králové', 'Trutnov', 'Vrchlabí', 'Jaroměř', 'Náchod',
  'Hostinné', 'Hořice', 'Jičín', 'Česká Skalice', 'Nová Paka', 'Úpice', 'Hronov', 'Smiřice',
  'Svoboda nad Úpou', 'Mladé Buky', 'Žacléř', 'Malé Svatoňovice', 'Rtyně v Podkrkonoší',
  'Kuks', 'Bílá Třemešná', 'Choustníkovo Hradiště', 'Dubenec', 'Vítězná', 'Miletín',
  'Lanžov', 'Pilníkov', 'Červený Kostelec', 'Předměřice nad Labem', 'Černilov',
  'Třebechovice pod Orebem', 'Josefov', 'Velichovky', 'Zábřezí-Řečice', 'Libotov',
  'Mostek', 'Dolní Kalná', 'Lázně Bělohrad', 'Pec pod Sněžkou', 'Janské Lázně',
];

// Zkrácené tvary, které lidé běžně píšou
const ALIASES = {
  'dvur kralove': 'Dvůr Králové nad Labem',
  'dvur': 'Dvůr Králové nad Labem',
  'hradec': 'Hradec Králové',
  'svoboda': 'Svoboda nad Úpou',
  'trebechovice': 'Třebechovice pod Orebem',
  'predmerice': 'Předměřice nad Labem',
  'rtyne': 'Rtyně v Podkrkonoší',
};

export const normalize = (s) => String(s || '')
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, ' ')
  .trim();

const ENTRIES = [
  ...KNOWN_CITIES.map((name) => [normalize(name), name]),
  ...Object.entries(ALIASES),
].sort((a, b) => b[0].length - a[0].length); // nejdelší shoda první („Dvůr Králové“ před „Králové“)

export function cityOf(text) {
  const t = ` ${normalize(text)} `;
  if (!t.trim()) return 'neuvedeno';
  const hit = ENTRIES.find(([key]) => t.includes(` ${key} `));
  return hit ? hit[1] : 'jina-obec';
}
