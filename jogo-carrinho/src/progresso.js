// Guarda no aparelho: pistas abertas, melhor medalha, opções. O nome dos pilotos, se alguém escrever, fica só neste aparelho.
const K = 'voa-carrinho'; const padrao = () => ({ abertas: 1, tudo: false, melhor: {}, ultima: 0, dois: false, musica: true, piloto: 0, nomes: ['', ''] });
const caixa = () => { try { return globalThis.localStorage; } catch { return null; } };
export function le(guarda = caixa()) { try { const o = JSON.parse(guarda.getItem(K) || '{}'); return { ...padrao(), ...(o && typeof o === 'object' ? o : {}) }; } catch { return padrao(); } }
export function grava(p, guarda = caixa()) { try { guarda.setItem(K, JSON.stringify(p)); } catch { /* sem espaço: segue jogando */ } }
export const aberta = (p, i) => p.tudo || i < p.abertas;
export function terminou(p, i, id, r, total) { const a = p.melhor[id] || { m: 0, p: 0, f: 0 }, novo = i + 2 > p.abertas && i + 1 < total; p.melhor[id] = { m: Math.max(a.m, r.m), p: Math.max(a.p, r.p), f: Math.max(a.f, r.f) }; p.abertas = Math.max(p.abertas, Math.min(total, i + 2)); return { novo, recorde: a.p > 0 && r.p > a.p }; }
