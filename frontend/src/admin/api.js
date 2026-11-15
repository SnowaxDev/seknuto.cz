import axios from 'axios';

export const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Klient pro admin API s tokenem v hlavičce. Chybu 401 (vypršelé přihlášení)
// řeší volající přes handle401 stejně jako staré záložky.
export const adminClient = (token) => axios.create({
  baseURL: API,
  headers: { 'X-Admin-Token': token },
  timeout: 30000,
});

export const errorText = (err, fallback = 'Něco se nepovedlo') => {
  const d = err?.response?.data?.detail;
  if (typeof d === 'string') return d;
  if (Array.isArray(d)) return d.map((x) => x.msg || String(x)).join(', ');
  return fallback;
};

// Srozumitelný popis chyby pro obrazovky adminu – ať je z hlášky poznat, co dělat
export const describeError = (err) => {
  const status = err?.response?.status;
  const detail = typeof err?.response?.data?.detail === 'string' ? err.response.data.detail : '';
  if (!err?.response) {
    return {
      title: 'Server neodpovídá',
      hint: 'Backend na Renderu se po nečinnosti probouzí (může to trvat až minutu). Zkuste to za chvíli znovu.',
    };
  }
  if (status === 404 && (!detail || detail === 'Not Found')) {
    return {
      title: 'Backend tuhle funkci ještě nezná',
      hint: 'Na Renderu běží starší verze backendu, která novou administraci (přehled, mapa, AI) nemá. '
        + 'V Renderu nasaďte stejnou větev jako frontend.',
      code: status,
    };
  }
  if (status >= 500) {
    return { title: `Chyba na serveru (${status})`, hint: detail || 'Podrobnosti najdete v logu služby na Renderu.', code: status };
  }
  return { title: detail || `Požadavek selhal (${status})`, hint: '', code: status };
};

// Zda backend obsahuje rozšířenou administraci (podle /api/health)
export const REQUIRED_BACKEND_FEATURES = ['admin-ext', 'map', 'ai', 'job-log'];
