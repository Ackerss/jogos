// Regras da Estátua dos Bichos. Conta pura: não sabe de tela, som nem câmera. passo(dt) devolve o que aconteceu.
export const DANCAS = ['livre', 'bracos', 'rebola', 'pula', 'voa', 'maluca'];
export const BANHOS = ['agua', 'gosma', 'espuma', 'pato'];
export const GRACAS = ['borboleta', 'galinha', 'pum', 'mosca'];
const mistura = (L, r) => L.map(v => [r(), v]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
// danca = segundos de música, fica = segundos parado, graca = o que tenta fazer rir
export function monta(r = Math.random) {
  const d = mistura(DANCAS.slice(1, 5), r), g = mistura(GRACAS, r), b = mistura(BANHOS.slice(1), r);
  return [
    { danca: 10, fica: 3.2, d: ['livre'], banho: 'agua' },
    { danca: 11, fica: 4, d: [d[0]], banho: 'agua', graca: g[0] },
    { danca: 11, fica: 4.6, d: [d[1]], banho: b[0], graca: g[1] },
    { danca: 11, fica: 5, d: [d[2]], banho: b[1], graca: g[2] },
    { danca: 11, fica: 5.4, d: [d[3]], banho: b[2], graca: g[3] },
    { danca: 13, fica: 6.5, d: ['maluca'], banho: 'tudo', graca: 'todas' }
  ];
}
export class Jogo {
  constructor(n, r = Math.random) { this.n = n; this.rodadas = monta(r); this.i = -1; this.fase = 'espera'; this.t = 0; this.fica = 0; this.p = Array.from({ length: n }, () => ({ estrelas: 0, banhos: 0, molhado: false, dentro: true })); }
  get r() { return this.rodadas[this.i]; }
  get ultima() { return this.i === this.rodadas.length - 1; }
  comeca() { this.i = 0; this.vai('danca'); return [{ t: 'danca', i: 0 }]; }
  vai(f) { this.fase = f; this.t = 0; }
  entra() { this.p.push({ estrelas: 0, banhos: 0, molhado: false, dentro: true }); this.n++; }
  // o juiz (quem está com o controle) ou a câmera manda molhar
  molha(k) { const p = this.p[k]; if (!p || p.molhado || !p.dentro || (this.fase !== 'estatua' && this.fase !== 'para')) return []; if (this.fase === 'para') return []; p.molhado = true; p.banhos++; return [{ t: 'banho', k, tipo: this.r.banho === 'tudo' ? BANHOS[(k + p.banhos) % 4] : this.r.banho }]; }
  // c = { quieto: todos já pararam, mexeu: [bool], fora: [bool] quem saiu da câmera }
  passo(dt, c) {
    const E = []; this.t += dt;
    if (this.fase === 'danca') { if (this.t >= this.r.danca) { this.vai('para'); E.push({ t: 'para' }); } }
    // dá tempo de frear: no mínimo 1,1 s, e espera até 2,4 s por quem ainda está parando
    else if (this.fase === 'para') { if (this.t > 1.1 && c.quieto || this.t > 2.4) { this.vai('estatua'); this.p.forEach(p => { p.molhado = false; }); E.push({ t: 'estatua' }); } }
    else if (this.fase === 'estatua') {
      this.p.forEach((p, k) => { if (c.mexeu[k] && !c.fora[k]) E.push(...this.molha(k)); });
      const todos = this.p.filter(p => p.dentro).every(p => p.molhado);
      if (this.t >= this.r.fica || todos && this.t > .1) { const salvos = this.p.map((p, k) => p.dentro && !p.molhado && !c.fora[k]); salvos.forEach((s, k) => { if (s) this.p[k].estrelas++; }); this.vai('resultado'); E.push({ t: 'resultado', salvos, todos }); }
    }
    else if (this.fase === 'resultado') { if (this.t > (this.p.some(p => p.molhado) ? 4.6 : 3.4)) { if (this.ultima) { this.vai('fim'); E.push({ t: 'fim' }); } else { this.i++; this.vai('danca'); E.push({ t: 'danca', i: this.i }); } } }
    return E;
  }
  // ninguém perde: cada um ganha um título engraçado
  titulos() { return this.p.map(p => p.estrelas >= 5 ? 'pedra' : p.estrelas >= 3 ? 'campeao' : p.banhos >= 5 ? 'banho' : 'danca'); }
}
