export const CONFIG = { baseURL: '' };
export function apiURL(path){ const b=(CONFIG.baseURL||'').replace(/\/+$/,''); return b+path; }
export function wsURL(path){ const proto=location.protocol==='https:'?'wss':'ws'; const host = CONFIG.baseURL? new URL(CONFIG.baseURL).host : location.host; return `${proto}://${host}${path}`; }