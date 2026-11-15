/**
 * Doplňky poptávky z auditu 11/2026: kácení stromů a fotky.
 *
 * U kácení se formulář ptal na m² pozemku – pro cenu kácení nesmysl. Ptáme se
 * proto na to, co cenu opravdu určuje (počet, výška, co je kolem stromu), a
 * odpovědi přidáme na začátek poznámky. Admin, e-mail i kalendář poznámku už
 * zobrazují, takže nic dalšího se měnit nemusí.
 */

export const TREE_SERVICE = 'tree_felling';

export const TREE_COUNT_CHOICES = [
  { id: '1', label: '1 strom' },
  { id: '2-3', label: '2–3' },
  { id: '4+', label: '4 a víc' },
];

export const TREE_HEIGHT_CHOICES = [
  { id: 'do5', label: 'do 5 m' },
  { id: '5-10', label: '5–10 m' },
  { id: '10-15', label: '10–15 m' },
  { id: '15+', label: 'přes 15 m' },
  { id: 'nevim', label: 'nevím' },
];

// Kvůli tomu se rozhoduje, jestli jde o rizikové kácení po částech
export const TREE_NEAR_CHOICES = [
  { id: 'dum', label: 'U domu / stavby' },
  { id: 'vedeni', label: 'U el. vedení' },
  { id: 'plot', label: 'U plotu / souseda' },
  { id: 'volno', label: 'Volný prostor' },
];

const labelOf = (choices, id) => choices.find((c) => c.id === id)?.label;

export function treeDetailsNote({ tree_count: count, tree_height: height, tree_near: near = [] } = {}) {
  const parts = [];
  const c = labelOf(TREE_COUNT_CHOICES, count);
  const h = labelOf(TREE_HEIGHT_CHOICES, height);
  const n = near.map((id) => labelOf(TREE_NEAR_CHOICES, id)).filter(Boolean);
  if (c) parts.push(`Počet: ${c}`);
  if (h) parts.push(`Výška: ${h}`);
  if (n.length) parts.push(`Kolem: ${n.join(', ')}`);
  if (near.includes('dum') || near.includes('vedeni')) parts.push('→ pravděpodobně rizikové kácení');
  return parts.length ? `[KÁCENÍ] ${parts.join(' · ')}` : '';
}

export function notesWithTreeDetails(formData) {
  if (formData.service !== TREE_SERVICE) return formData.notes || '';
  const head = treeDetailsNote(formData);
  return [head, formData.notes].filter(Boolean).join('\n');
}

// ─── Fotky ───────────────────────────────────────────────────────────────────
// Zmenšíme je v prohlížeči: fotka z mobilu má 3–8 MB, po zmenšení na 1600 px
// a JPEG 0,75 typicky 200–400 kB. Backend víc než 3 fotky ani větší soubor nepřijme.

export const MAX_PHOTOS = 3;
export const MAX_PHOTO_EDGE = 1600;
export const MAX_PHOTO_CHARS = 2_000_000; // musí sedět s backendem (server.py)

export function fitWithin(width, height, maxEdge = MAX_PHOTO_EDGE) {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

const loadImage = (file) => new Promise((resolve, reject) => {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
  img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Obrázek nejde načíst')); };
  img.src = url;
});

export async function compressPhoto(file) {
  if (!file || !/^image\//.test(file.type)) throw new Error('Vyberte prosím fotku');
  const img = await loadImage(file);
  const { width, height } = fitWithin(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  canvas.getContext('2d').drawImage(img, 0, 0, width, height);
  let quality = 0.75;
  let dataUrl = canvas.toDataURL('image/jpeg', quality);
  while (dataUrl.length > MAX_PHOTO_CHARS && quality > 0.4) {
    quality -= 0.15;
    dataUrl = canvas.toDataURL('image/jpeg', quality);
  }
  if (dataUrl.length > MAX_PHOTO_CHARS) throw new Error('Fotka je příliš velká');
  return dataUrl;
}
