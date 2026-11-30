// IČO: 8 číslic s kontrolní číslicí (vážený součet mod 11). Kratší IČO se doplní nulami zleva.
// Stejné pravidlo kontroluje backend (server.py normalize_ico) i systém seknuto-ops (ARES).
export function normalizeIco(value) {
  const raw = String(value ?? '').replace(/\s/g, '');
  if (!/^\d{1,8}$/.test(raw)) return null;
  const ico = raw.padStart(8, '0');
  const sum = [...ico.slice(0, 7)].reduce((s, d, i) => s + Number(d) * (8 - i), 0);
  const mod = sum % 11;
  const check = mod === 0 ? 1 : mod === 1 ? 0 : 11 - mod;
  return Number(ico[7]) === check ? ico : null;
}

export const VAT_NOTE = 'Nejsme plátci DPH – uvedené ceny jsou konečné.';
