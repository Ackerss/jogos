// Regras puras do Goleiro Maluco: o que voa, quando chega, quem pegou. Nada de tela aqui; testado em tests/.
// Tela de 1920 x 1080. Câmera: 1,5 m de altura, horizonte em y = 430. O gol fica a 1,5 m: lá, 1 metro = 1000 pontos.
export const GOL = 1.5, FOCO = 1500, HOR = 430;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
export const tela = (x, z, d) => ({ x: 960 + FOCO * x / d, y: HOR + FOCO * (1.5 - z) / d, k: FOCO / d });
// r = raio em metros; arco = altura da curva; suja = o que fica na tela quando passa
export const COISAS = {
  bola: { r: .135, arco: .7, pts: 1 }, ouro: { r: .135, arco: .9, pts: 3 }, torta: { r: .17, arco: .8, pts: 1, suja: 'torta' }, galinha: { r: .18, arco: .5, pts: 1, suja: 'galinha', voa: 1 },
  ovo: { r: .10, arco: .9, pts: 1, suja: 'ovo' }, neve: { r: .135, arco: .8, pts: 1, suja: 'neve' }, bexiga: { r: .14, arco: 1, pts: 1, suja: 'agua' }, melancia: { r: .16, arco: .8, pts: 1, suja: 'melancia' }
};
// quem = bichos no campo (x em metros, d = distância, joga = o que ele manda)
export const FASES = [
  { id: 'campo', nome: 'Campinho', quem: [{ b: 'cachorro', x: -1.5, d: 10.5, joga: ['bola'] }, { b: 'urso', x: 1.6, d: 11, joga: ['bola'] }], n: 13, chuva: 'bola', gig: 'praia', voo: [2.5, 1.9], pausa: [1.15, .6], dupla: .0 },
  { id: 'festa', nome: 'Festa das Tortas', quem: [{ b: 'porco', x: -1.3, d: 9.5, joga: ['torta'] }, { b: 'macaco', x: 1.9, d: 10.5, joga: ['bexiga', 'bola'] }], n: 14, chuva: 'bexiga', gig: 'torta', voo: [2.35, 1.8], pausa: [1.05, .5], dupla: .1 },
  { id: 'fazenda', nome: 'Galinhas Voadoras', quem: [{ b: 'canhao', x: 0, d: 9.5, joga: ['galinha'] }, { b: 'vaca', x: 2.5, d: 10.5, joga: ['ovo', 'melancia'] }], n: 15, chuva: 'galinha', gig: 'melancia', voo: [2.5, 1.85], pausa: [1, .5], dupla: .15 },
  { id: 'gelo', nome: 'Guerra de Neve', quem: [{ b: 'pinguim', x: -2, d: 9.5, joga: ['neve'] }, { b: 'pinguim', x: 2, d: 10, joga: ['neve', 'bola'] }, { b: 'urso', x: 0, d: 12, joga: ['neve', 'torta'] }], n: 16, chuva: 'neve', gig: 'neve', voo: [2.2, 1.65], pausa: [.9, .45], dupla: .25 },
  { id: 'noite', nome: 'A Grande Final', quem: [{ b: 'canhao', x: 0, d: 11, joga: ['galinha', 'melancia'] }, { b: 'porco', x: -2.4, d: 9.5, joga: ['torta', 'bexiga'] }, { b: 'cachorro', x: 2.4, d: 9.8, joga: ['bola', 'neve', 'ovo'] }], n: 20, chuva: 'ouro', gig: 'praia', voo: [2.2, 1.55], pausa: [.85, .4], dupla: .35 }
];
// Limpeza: a mancha é um quadriculado de 10 x 10; passar a mão apaga os quadradinhos.
export class Mancha {
  constructor(tipo, x, y, r) { Object.assign(this, { tipo, x, y, r, t: 0, n: 0, cel: new Uint8Array(100), fim: false, limpa: false }); this.tem = 0; for (let i = 0; i < 100; i++) { const [a, b] = this.centro(i); if (Math.hypot(a, b) < .78) { this.cel[i] = 1; this.tem++; } } }
  centro(i) { return [(i % 10 - 4.5) / 5, (Math.floor(i / 10) - 4.5) / 5]; }
  esfrega(mx, my, raio) { let n = 0; for (let i = 0; i < 100; i++) if (this.cel[i] === 1) { const [a, b] = this.centro(i); if (Math.hypot(this.x + a * this.r - mx, this.y + b * this.r - my) < raio) { this.cel[i] = 2; n++; } } this.n += n; return n; }
  get parte() { return this.n / this.tem; }
}
export class Partida {
  constructor(fase, { dois = false, volta = 0, ajuda = .5, sorte = Math.random } = {}) {
    Object.assign(this, { f: fase, dois, volta, ajuda, sorte, t: 0, coisas: [], manchas: [], lanc: 0, prox: 1.1, parte: 'jogo', def: 0, pts: 0, seq: 0, melhor: 0, passou: 0, limpas: 0, conta: {}, tParte: 0, gig: null, lado: 1, seqFora: 0, ouros: 0, pontosDe: [0, 0] });
    this.quem = fase.quem.map(q => ({ ...q, pose: 'parado', ate: 0, pulo: 0, tomba: 0, arma: null }));
  }
  get avanco() { return this.parte === 'jogo' ? this.lanc / this.f.n * .7 : this.parte === 'chuva' ? .7 + .12 * Math.min(1, this.tParte / 9) : this.parte === 'gig' ? .82 + .18 * (this.gig?.forca || 0) : 1; }
  alvo(j) { // perto o bastante para alcançar sem sair do lugar
    const s = this.sorte; this.lado = s() < .72 ? -this.lado : this.lado; const base = this.dois ? (j ? 1400 : 520) : 960, [a, b] = this.dois ? [130, 320] : [210, 600], alto = s();
    return { x: base + this.lado * mix(a, b, s()), y: alto < .42 ? mix(190, 330, s()) : alto < .8 ? mix(330, 520, s()) : mix(520, 680, s()) };
  }
  atira(q, tipo, j, demora = 0) { const c = COISAS[tipo], k = Math.min(1, this.lanc / this.f.n + this.volta * .25), T = lim(mix(this.f.voo[0], this.f.voo[1], k) + this.ajuda * .45 + (tipo === 'galinha' ? .3 : 0) - this.volta * .12, 1.3, 3.2), a = this.alvo(j); this.coisas.push({ tipo, c, q, j, T, t: 0, tx: a.x, ty: a.y, x0: q.x + (q.b === 'canhao' ? 0 : .15), z0: q.b === 'canhao' ? 1.5 : q.b === 'porco' || q.b === 'pinguim' || q.b === 'vaca' ? 1.1 : .25, d0: q.d - .5, fase: 'espera', espera: demora, gira: (this.sorte() - .5) * 5, ang: 0, zig: this.sorte() < .5 ? -1 : 1 }); this.pos(this.coisas.at(-1)); }
  pos(o) { const p = Math.min(1, o.t / o.T), d = mix(o.d0, GOL, p), X = (o.tx - 960) / 1000, Z = 1.5 + (HOR - o.ty) / 1000, x = mix(o.x0, X, p) + (o.c.voa ? Math.sin(p * 9.4) * .55 * (1 - p) * o.zig : 0), z = mix(o.z0, Z, p) + o.c.arco * 4 * p * (1 - p) + (o.c.voa ? Math.sin(p * 20) * .1 * (1 - p) : 0), s = tela(x, z, d); Object.assign(o, { p, d, x: s.x, y: s.y, r: o.c.r * s.k, chao: HOR + FOCO * 1.5 / d }); return o; }
  // mãos = [{x, y, j, vx, vy}] em pontos da tela; corpos = [{x, y, r, j}] (cabeça)
  passo(dt, maos, corpos = []) {
    const E = [], s = this.sorte; this.t += dt; this.tParte += dt;
    for (const q of this.quem) { if (q.tomba) { q.tomba += dt; if (q.tomba > 2.4) q.tomba = 0; } if (q.arma) { q.arma.t -= dt; if (q.arma.t <= 0) { const a = q.arma; q.arma = null; q.pose = 'chuta'; q.ate = this.t + .55; for (const [tipo, j, dem] of a.lista) this.atira(q, tipo, j, dem); E.push({ t: 'lanca', q, tipo: a.lista[0][0] }); } } else if (q.pose !== 'parado' && this.t > q.ate) q.pose = 'parado'; }
    if (this.parte === 'jogo') this.dirige(dt, E); else if (this.parte === 'chuva') this.chove(dt, E); else if (this.parte === 'gig') this.gigante(dt, maos, E);
    const R = 92 + 85 * this.ajuda;
    for (const o of this.coisas) {
      if (o.espera > 0) { o.espera -= dt; continue; } o.ang += o.gira * dt;
      if (o.cai) { o.vy = Math.min(330, o.vy + 260 * dt); o.y += o.vy * dt; o.x += Math.sin(o.t * 3 + o.zig * 2) * 50 * dt; o.t += dt; const m = maos.find(m => Math.hypot(m.x - o.x, m.y - o.y) < R + o.r * .7); if (m && o.y > 20) this.pegou(o, m, E, true); else if (o.y > 1250) o.fase = 'fora'; continue; }
      o.fase = 'voa'; o.t += dt; this.pos(o); if (o.p < .80) continue;
      // um pouco antes e um pouco depois de chegar ainda vale: a câmera atrasa
      const m = maos.find(m => Math.hypot(m.x - o.x, m.y - o.y) < R + o.r * .62) || o.p > .9 && corpos.map(c => Math.hypot(c.x - o.x, c.y - o.y) < c.r + o.r * .6 ? { ...c, cabeca: true } : null).find(Boolean);
      if (m) this.pegou(o, m, E); else if (o.t > o.T + .14) this.passouUma(o, E);
    }
    this.coisas = this.coisas.filter(o => o.fase === 'voa' || o.fase === 'espera');
    for (const m of this.manchas) { m.t += dt; m.y += (m.tipo === 'galinha' ? 62 : m.tipo === 'agua' ? 40 : 9) * dt * Math.min(1, m.t); if (m.t > .25) for (const h of maos) { const n = m.esfrega(h.x, h.y, 105 + 40 * this.ajuda); if (n) E.push({ t: 'esfrega', m, h, n }); } if (!m.limpa && m.parte > (m.tipo === 'galinha' ? .14 : .6)) { m.limpa = m.fim = true; this.limpas++; this.pts++; E.push({ t: 'limpou', m }); } if (m.t > (m.tipo === 'galinha' ? 6 : 9) || m.y > 1080 + m.r) m.fim = true; }
    this.manchas = this.manchas.filter(m => !m.fim || (E.push({ t: 'some', m }), false)); return E;
  }
  pegou(o, m, E, chuva = false) {
    o.fase = 'pega'; this.def += chuva ? 0 : 1; this.pts += chuva ? 1 : o.c.pts; this.pontosDe[m.j || 0]++; this.conta[o.tipo] = (this.conta[o.tipo] || 0) + 1; if (!chuva) { this.seq++; this.seqFora = 0; this.melhor = Math.max(this.melhor, this.seq); this.ajuda = Math.max(0, this.ajuda - .07); const q = o.q; if (!q.arma && !q.tomba) { q.pose = 'triste'; q.ate = this.t + 1.1; } }
    E.push({ t: 'pega', o, m, chuva, seq: this.seq });
  }
  passouUma(o, E) { o.fase = 'passa'; this.passou++; this.seq = 0; this.seqFora++; this.ajuda = Math.min(1, this.ajuda + .22); const q = o.q; if (!q.arma && !q.tomba) { q.pose = 'festa'; q.ate = this.t + 1.4; } let m = null; if (o.c.suja) { m = new Mancha(o.c.suja, lim(o.x, 260, 1660), lim(o.y, 230, 780), o.tipo === 'ovo' ? 210 : o.tipo === 'galinha' ? 270 : 290); m.cor = o.cor; this.manchas.push(m); if (this.manchas.length > 3) { const v = this.manchas.shift(); E.push({ t: 'some', m: v }); } } E.push({ t: 'passa', o, m }); }
  dirige(dt, E) {
    const noAr = this.coisas.filter(o => o.fase !== 'pega').length, armados = this.quem.some(q => q.arma); this.prox -= dt; const k = Math.min(1, this.lanc / this.f.n + this.volta * .25), max = this.dois ? 3 : 2;
    if (this.lanc >= this.f.n) { if (!noAr && !armados && this.prox < -.5) { this.parte = 'chuva'; this.tParte = 0; this.choveu = 0; E.push({ t: 'chuva', tipo: this.f.chuva }); } return; }
    if (this.prox > 0 || armados || noAr >= max) return; if (noAr && this.sorte() > .012 + .03 * k) return; // quase sempre espera a anterior chegar
    const livres = this.quem.filter(q => !q.tomba), novo = this.lanc === 0 ? this.quem[0] : livres[Math.floor(this.sorte() * livres.length)], j = this.dois ? this.lanc % 2 : 0; let tipo = novo.joga[this.lanc < 3 ? 0 : Math.floor(this.sorte() * novo.joga.length)]; if (this.lanc > 3 && (this.lanc - 5) % 7 === 0) { tipo = 'ouro'; this.ouros++; }
    const lista = [[tipo, j, 0]]; if (tipo !== 'ouro' && this.lanc > 4 && this.sorte() < this.f.dupla + (this.dois ? .25 : 0)) lista.push([novo.joga[0], this.dois ? 1 - j : 0, this.dois ? .1 : .75]);
    novo.arma = { t: .85, lista }; novo.pose = 'prepara'; novo.ate = this.t + 2; this.lanc += 1; this.prox = mix(this.f.pausa[0], this.f.pausa[1], k) + .85 + this.ajuda * .3; E.push({ t: 'arma', q: novo, tipo });
  }
  chove(dt, E) { const T = 7.5; this.proxC = (this.proxC ?? .8) - dt; if (this.tParte < T && this.proxC <= 0) { this.proxC = this.dois ? .26 : .36; const tipo = this.sorte() < .16 ? 'ouro' : this.f.chuva, c = COISAS[tipo]; this.coisas.push({ tipo, c, cai: 1, fase: 'voa', x: mix(230, 1690, this.sorte()), y: -140, vy: 120 + this.sorte() * 90, r: c.r * (c.voa ? 500 : 820), t: 0, ang: this.sorte() * 6, gira: (this.sorte() - .5) * 5, zig: this.sorte(), T: 1, p: 1, j: 0 }); this.choveu++; } if (this.tParte > T + .5 && !this.coisas.length || this.tParte > T + 5) { this.coisas = []; this.parte = 'gig'; this.tParte = 0; this.gig = { tipo: this.f.gig, t: 0, forca: 0, r: 0, x: 960, y: 420, estado: 'vem', toca: 0, ang: 0 }; E.push({ t: 'gig', tipo: this.f.gig }); } }
  gigante(dt, maos, E) {
    const g = this.gig; g.t += dt; if (g.estado === 'vem') { const p = Math.min(1, g.t / 3.4), d = mix(16, 2.15, 1 - (1 - p) ** 1.5), s = tela(0, mix(.9, 1.5, p) + Math.abs(Math.sin(p * 9)) * .9 * (1 - p), d); g.x = s.x; g.y = s.y; g.r = .47 * s.k; g.ang += dt * 2.5; if (p >= 1) { g.estado = 'empurra'; g.t = 0; E.push({ t: 'empurra' }); } }
    else if (g.estado === 'empurra') { const H = maos.filter(m => Math.hypot(m.x - g.x, m.y - g.y) < g.r + 95); g.toca = H.length; let v = 0; for (const m of H) v += .11 + Math.min(.16, Math.hypot(m.vx || 0, m.vy || 0) / 7000); g.forca = lim(g.forca + dt * Math.min(.5, v) - (H.length ? 0 : dt * .03), 0, 1); if (H.length && (g.bate = (g.bate || 0) - dt) <= 0) { g.bate = .32; E.push({ t: 'forca', n: H.length, h: H[0] }); } g.y = 420 + Math.sin(g.t * 5) * 9; g.ang += dt * (H.length ? -1.4 : .3); g.r = 328 * (1 - .22 * g.forca) + (H.length ? Math.sin(g.t * 22) * 5 : 0); if (g.forca >= 1 || g.t > 15) { g.estado = 'vai'; g.t = 0; this.pts += 5; this.def++; E.push({ t: 'vai', forte: g.forca >= 1 }); } }
    else if (g.estado === 'vai') { const p = Math.min(1, g.t / 1.0), s = tela(0, mix(1.5, .75, p) + Math.sin(p * Math.PI) * .5, mix(2.15, 11.5, p)); g.x = s.x; g.y = s.y; g.r = .47 * s.k * .8; g.ang -= dt * 9; if (p >= 1 && !g.pin) { g.pin = 1; for (const q of this.quem) { q.tomba = .001; q.pose = 'tomba'; q.ate = this.t + 2.4; q.arma = null; } E.push({ t: 'strike' }); } if (g.t > 2.9) { this.parte = 'fim'; E.push({ t: 'fim' }); } }
  }
  get medalha() { const k = this.def / Math.max(1, this.def + this.passou); return k >= .68 ? 3 : k >= .4 ? 2 : 1; }
}
