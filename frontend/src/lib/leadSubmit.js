/**
 * Společné odesílání poptávky (/rezervace) a zprávy (/kontakt).
 *
 * Backend běží na Renderu a po delší nečinnosti se probouzí – první požadavek
 * tak může trvat i desítky sekund. Globální timeout axiosu (15 s, App.js) je
 * na to krátký: zákazník dostal chybu, ačkoli poptávka často dorazila, zkusil
 * to znovu a vznikly duplicity. Proto:
 *  - formuláře mají vlastní, delší timeout (LEAD_TIMEOUT_MS),
 *  - každé vyplnění formuláře nese client_request_id, které se při opakovaném
 *    odeslání nemění → backend podle něj duplicity zahodí.
 */

export const LEAD_TIMEOUT_MS = 45000;

// Po jaké době ukázat „Odesíláme… může to trvat pár sekund"
export const SLOW_HINT_MS = 4000;

const fallbackUuid = () => {
  // RFC 4122 v4 – pro starší prohlížeče bez crypto.randomUUID
  const bytes = new Uint8Array(16);
  const c = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
  if (c && typeof c.getRandomValues === 'function') c.getRandomValues(bytes);
  else for (let i = 0; i < 16; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

/** Jednorázové ID jednoho vyplnění formuláře (≤ 64 znaků, backend deduplikuje). */
export const newClientRequestId = () => {
  try {
    const c = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;
    if (c && typeof c.randomUUID === 'function') return c.randomUUID();
  } catch { /* nezabezpečený kontext (http) – randomUUID není k dispozici */ }
  return fallbackUuid();
};

/**
 * Rozliší, proč odeslání selhalo – podle toho zákazníkovi řekneme, co dál.
 *  - timeout:    server neodpověděl včas (poptávka mohla dorazit)
 *  - network:    vůbec se nespojil (offline, výpadek, CORS)
 *  - validation: server odmítl údaje (4xx)
 *  - server:     chyba na naší straně (5xx a vše ostatní)
 */
export const classifySubmitError = (error) => {
  if (!error) return 'server';
  const code = error.code || '';
  const msg = String(error.message || '').toLowerCase();
  if (code === 'ECONNABORTED' || code === 'ETIMEDOUT' || msg.includes('timeout')) return 'timeout';
  if (!error.response) return 'network';
  const status = error.response.status;
  if (status === 408 || status === 504) return 'timeout';
  if (status >= 400 && status < 500 && status !== 429) return 'validation';
  return 'server';
};

export const SUBMIT_ERROR_TEXT = {
  timeout: 'Server odpovídá pomaleji než obvykle. Zkuste to prosím znovu – i kdyby první pokus dorazil, nic se nezdvojí. Nebo nám rovnou zavolejte či napište.',
  network: 'Nepodařilo se spojit se serverem. Zkontrolujte připojení a zkuste to znovu, nebo nám rovnou zavolejte či napište na WhatsApp.',
  validation: 'Některý z údajů se nám nepodařilo zpracovat. Zkontrolujte prosím kontakt a zkuste to znovu, nebo nám rovnou zavolejte či napište.',
  server: 'Na naší straně se něco pokazilo. Zkuste to prosím za chvíli znovu, nebo nám rovnou zavolejte či napište na WhatsApp.',
};

export const submitErrorText = (kind) => SUBMIT_ERROR_TEXT[kind] || SUBMIT_ERROR_TEXT.server;
