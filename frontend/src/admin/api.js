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
