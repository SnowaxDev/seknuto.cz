/**
 * Sezóna webu: „zima" (říjen–únor) prodává kácení, túje a likvidaci pozemků,
 * „léto" (březen–září) sekání trávy.
 *
 * Sezóna se určuje JEDNOU při buildu (měsíc v Europe/Prague, viz
 * craco.config.js → REACT_APP_BUILD_MONTH). Prerenderované HTML i React
 * v prohlížeči tak vykreslí stejnou variantu a po hydrataci nic neposkočí.
 * Přepnutí sezóny = nový deploy (ideálně 1. 3. a 1. 10.). Ruční přepis:
 * proměnná REACT_APP_SEASON=winter|summer na Vercelu.
 */

export const seasonForMonth = (month) => (month >= 10 || month <= 2 ? 'winter' : 'summer');

export const pragueMonth = (date = new Date()) => Number(
  new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Prague', month: 'numeric' }).format(date),
);

const forced = process.env.REACT_APP_SEASON;
const buildMonth = Number(process.env.REACT_APP_BUILD_MONTH) || pragueMonth();

export const SEASON = forced === 'winter' || forced === 'summer' ? forced : seasonForMonth(buildMonth);
export const IS_WINTER = SEASON === 'winter';
