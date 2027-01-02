// Regras do passeio, sem desenho nenhum (dá para testar e simular).
import { MEIA, emLoop, zonaEm } from './pista.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export function sorteio(semente) { let a = semente >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const ALTO = 2.7;       // altura do voo com os braços para cima
export const FIM = 34;         // a chegada fica tantos metros antes do fim da pista

// Espalha as coisas pela pista. tipo: estrela, alta (só voando), bolha, turbo, obst, especial, baixo (arco de folhas)
export function criaItens(pi, def) {
  const r = sorteio(def.semente), I = [], tem = p => def.poderes.includes(p), fim = pi.L - FIM - 14;
  const por = (tipo, s, x, h = 0) => { if (s < fim) I.push({ tipo, s: Math.round(s * 10) / 10, x: lim(x, -MEIA + .3, MEIA - .3), h, id: I.length, pego: false }); };
  let s = 42, lado = r() < .5 ? -1 : 1, ult = '', voos = 0;
  const livre = (a, b) => !pi.loops.some(l => b > l[0] - 12 && a < l[1] + 6);
  while (s < fim - 20) {
    const l = pi.loops.find(l => s > l[0] - 14 && s < l[1] + 6);
    if (l) { const n = 9; for (let i = 0; i < n; i++) por('estrela', l[0] + (l[1] - l[0]) * (i + .5) / n, 0); s = l[1] + 16; ult = 'loop'; continue; }
    const op = ['fila', 'onda', 'onda', 'fila']; if (s > 90) op.push('bolhas');
    if (tem('voar')) op.push('voar', 'voar'); if (tem('turbo')) op.push('turbo'); if (tem('obst')) op.push('obst', 'obst'); if (tem('baixo')) op.push('baixo');
    let p = op[Math.floor(r() * op.length)]; if (p === ult && p !== 'onda') p = op[Math.floor(r() * op.length)];
    if (tem('voar') && !voos && s > 110) p = 'voar';
    const esp = 3.1 + def.vel * .06; lado = r() < .68 ? -lado : lado;
    if (p === 'fila') { const n = 6, x = lado * (1.1 + r() * 1.5); if (!livre(s, s + n * esp)) { s += 8; continue; } for (let i = 0; i < n; i++) por('estrela', s + i * esp, x); s += n * esp + 11; }
    if (p === 'onda') { const n = 10, a = lado * (1.6 + r() * .9); if (!livre(s, s + n * esp)) { s += 8; continue; } for (let i = 0; i < n; i++) por('estrela', s + i * esp, a * Math.sin(i / (n - 1) * Math.PI * 2)); s += n * esp + 11; }
    if (p === 'bolhas') { const n = 7; if (!livre(s, s + n * 4.4)) { s += 8; continue; } for (let i = 0; i < n; i++) por('bolha', s + i * 4.4, (r() * 2 - 1) * 2.6, .5 + r() * .5); s += n * 4.4 + 10; }
    if (p === 'voar') { const n = 9, a = lado * 1.2; if (!livre(s - 6, s + 16 + n * esp) || zonaEm(pi, s) || zonaEm(pi, s + 16 + n * esp)) { s += 9; continue; } voos++; s += 16; for (let i = 0; i < n; i++) por('alta', s + i * esp, a * Math.sin(i / (n - 1) * Math.PI), ALTO); I.push({ tipo: 'dica_voar', s: s - 20, x: 0, h: 0, id: I.length, pego: false }); s += n * esp + 14; }
    if (p === 'turbo') { const x = lado * 1.5; if (!livre(s, s + 46)) { s += 8; continue; } por('turbo', s, x); for (let i = 0; i < 6; i++) por('estrela', s + 9 + i * (esp + 1), x * (1 - i / 5)); s += 9 + 6 * (esp + 1) + 10; }
    if (p === 'obst') { const x = lado * 1.7; if (!livre(s, s + 24)) { s += 8; continue; } por('obst', s + 9, x); if (def.vel > 15) por('obst', s + 10.5, x * .35); for (let i = 0; i < 6; i++) por('estrela', s + i * esp, -x * 1.15); s += 6 * esp + 12; }
    if (p === 'baixo') { if (!livre(s - 4, s + 34) || zonaEm(pi, s + 18, 'agua')) { s += 8; continue; } por('baixo', s + 18, 0); I.push({ tipo: 'dica_baixo', s: s - 3, x: 0, h: 0, id: I.length, pego: false }); s += 38; }
    ult = p;
  }
  // três figurinhas especiais, sempre dentro do alcance e longe de loop
  for (const q of [.24, .52, .82]) { let t = pi.L * q; for (let k = 0; k < 90 && (emLoop(pi, t, 16) || I.some(i => ['alta', 'obst', 'turbo', 'baixo'].includes(i.tipo) && Math.abs(i.s - t) < 12)); k++) t += 1.5; lado = -lado; por('especial', t, lado * 2); for (let k = I.length - 1; k >= 0; k--) if ((I[k].tipo === 'estrela' || I[k].tipo === 'bolha') && I[k].s > t - 9 && I[k].s < t + 7 && I[k].tipo !== 'especial') I.splice(k, 1); }
  I.sort((a, b) => a.s - b.s); I.forEach((i, k) => i.id = k); return I;
}

// Avisos para o narrador: o que vem pela frente
export function criaAvisos(pi, itens) {
  const A = []; let i = 30;
  while (i < pi.L - FIM - 60) {
    if (Math.abs(pi.curv[i]) > .009) { let j = i, soma = 0; while (j < pi.L && Math.abs(pi.curv[j]) > .002) soma += pi.curv[j++]; if (Math.abs(soma) > .8 && !emLoop(pi, i, 10)) A.push({ s: i - 22, t: soma > 0 ? 'esquerda' : 'direita' }); i = j + 25; } else i++;
  }
  for (const l of pi.loops) { A.push({ s: l[0] - 42, t: 'loop' }); A.push({ s: l[1] + 6, t: 'loop_ok' }); }
  for (let k = 20; k < pi.L - 60; k++) if (pi.pos[k * 3 + 1] - pi.pos[Math.min(pi.N - 1, k + 50) * 3 + 1] > 7.5 && !emLoop(pi, k, 50)) { A.push({ s: k - 4, t: 'descida' }); k += 90; }
  let ant = null; for (const z of pi.zonas) { if (!ant || z.z !== ant.z || z.a > ant.b + 3) A.push({ s: Math.max(20, z.a - 28), t: 'zona_' + z.z }); ant = z; }
  for (const t of itens) { if (t.tipo === 'dica_voar') A.push({ s: t.s - 6, t: 'voar' }); if (t.tipo === 'dica_baixo') A.push({ s: t.s - 2, t: 'baixo' }); if (t.tipo === 'especial') A.push({ s: t.s - 26, t: 'especial' }); }
  A.push({ s: pi.L * .5, t: 'metade' }, { s: pi.L - FIM - 95, t: 'final' });
  return A.sort((a, b) => a.s - b.s);
}

export class Jogo {
  constructor(pi, def) {
    this.pi = pi; this.def = def; this.itens = criaItens(pi, def); this.avisos = criaAvisos(pi, this.itens);
    this.s = 8; this.x = 0; this.vx = 0; this.v = 0; this.alt = 0; this.valt = 0; this.turbo = 0; this.baixa = 0; this.pontos = 0; this.seq = 0; this.figuras = 0; this.estouros = 0;
    this.t = 0; this.fase = 'parado'; this.ia = 0; this.ii = 0; this.chance = []; this.freada = 0; this.mexe = 0; this.ux = 0;
    this.total = this.itens.filter(i => i.tipo === 'estrela' || i.tipo === 'alta').length;
  }
  larga() { if (this.fase === 'parado') this.fase = 'indo'; }
  // Ajuda automática: quem está errando muito ganha um ímã maior, sem ninguém perceber.
  get ima() { const c = this.chance.slice(-14); if (c.length < 6) return 1.35; const q = c.reduce((a, b) => a + b, 0) / c.length; return 1.15 + lim(.8 - q, 0, .6) * 1.6 * this.mexe; }
  passo(dt, ctl) {
    const E = [], pi = this.pi, d = this.def; if (this.fase === 'parado') { this.x += (this._alvo(ctl) - this.x) * (1 - Math.exp(-dt * 4)); return E; }
    this.t += dt; this.mexe = lim(this.mexe * Math.exp(-dt / 14) + Math.abs((ctl.x || 0) - this.ux) * .8, 0, 1); this.ux = ctl.x || 0; const fim = pi.L - FIM, s0 = this.s, lp = emLoop(pi, this.s, 4);
    // velocidade: descida embala, subida segura, turbo empurra
    const incl = pi.fwd[Math.min(pi.N - 1, Math.floor(this.s)) * 3 + 1]; this.turbo = Math.max(0, this.turbo - dt); this.freada = Math.max(0, this.freada - dt);
    const alvo = this.fase === 'chegou' ? Math.max(0, (pi.L - 9 - this.s) * .55) : d.vel * (1 + (this.turbo > 0 ? .42 : 0) + .1 * this.baixa - (this.freada > 0 ? .25 : 0));
    this.v += (alvo - this.v) * Math.min(1, dt * (this.fase === 'chegou' ? 2.2 : this.turbo > 0 ? 2.2 : .8)); if (this.fase === 'indo') { this.v -= (lp ? 1.2 : 4.6) * incl * dt; this.v = lim(this.v, this.t < 2.5 ? 0 : d.vel * .74, d.vel * 1.75); }
    this.s = Math.min(pi.L - 2, this.s + this.v * dt);
    // direção: o carrinho vai para onde o corpo está. Mola macia, sem balançar.
    const alvoX = this._alvo(ctl), w = 5.2; this.vx += ((alvoX - this.x) * w * w - 2 * w * this.vx) * Math.min(dt, .05); this.x = lim(this.x + this.vx * dt, -MEIA, MEIA);
    // voo: braços para cima sobe, baixou desce
    const podeVoar = d.poderes.includes('voar') && !lp && this.fase === 'indo' && !zonaEm(pi, this.s, 'tunel') && !zonaEm(pi, this.s, 'mina'), ah = podeVoar && ctl.asas > .5 ? ALTO : 0, wa = ah ? 4.2 : 3.4;
    this.valt += ((ah - this.alt) * wa * wa - 2 * wa * .92 * this.valt) * Math.min(dt, .05); const antes = this.alt; this.alt += this.valt * dt; if (this.alt < 0) { if (antes > .05 && this.valt < -1.2) E.push({ t: 'pouso' }); this.alt = 0; this.valt = Math.max(0, this.valt); }
    if (ah && !this.voando) { this.voando = true; E.push({ t: 'asas' }); } if (!ah && this.alt < .4) this.voando = false;
    this.baixa += ((ctl.baixo > .5 ? 1 : 0) - this.baixa) * (1 - Math.exp(-dt * 7));
    // o que o carrinho encostou entre o quadro passado e este
    const ima = this.ima; while (this.ii < this.itens.length && this.itens[this.ii].s < s0 - 4) this.ii++;
    for (let k = this.ii; k < this.itens.length && this.itens[k].s < this.s + 1.1; k++) {
      const i = this.itens[k]; if (i.pego || i.foi || i.tipo.startsWith('dica')) continue; const perto = i.s <= this.s + .9 && i.s >= s0 - 1.1; if (!perto) { if (i.s < s0 - 1.1) { i.foi = true; if (i.tipo === 'estrela' || i.tipo === 'alta') { this.chance.push(0); this.seq = 0; } } continue; }
      const dx = Math.abs(i.x - this.x), dh = Math.abs(i.h - this.alt);
      if (i.tipo === 'estrela' || i.tipo === 'alta') { if (dx < ima && dh < 1.5) { i.pego = true; this.pontos++; this.seq++; this.chance.push(1); E.push({ t: 'estrela', i, seq: this.seq }); } }
      else if (i.tipo === 'bolha') { if (dx < 1.5 && dh < 2.2) { i.pego = true; this.estouros++; E.push({ t: 'bolha', i }); } }
      else if (i.tipo === 'especial') { if (dx < ima + .35 && dh < 3) { i.pego = true; this.figuras++; E.push({ t: 'especial', i, n: this.figuras }); } }
      else if (i.tipo === 'turbo') { if (dx < 1.7 && this.alt < 1.2) { i.pego = true; this.turbo = 2.1; E.push({ t: 'turbo', i }); } }
      else if (i.tipo === 'obst') { if (dx < 1.25 && this.alt < 1.1) { i.pego = true; this.freada = .7; E.push({ t: 'obst', i }); } }
      else if (i.tipo === 'baixo' && i.s <= this.s) { i.pego = true; E.push({ t: this.baixa > .45 ? 'baixo_ok' : 'baixo_ops', i }); if (this.baixa > .45) this.turbo = Math.max(this.turbo, 1.2); }
    }
    while (this.ia < this.avisos.length && this.avisos[this.ia].s <= this.s) E.push({ t: 'aviso', q: this.avisos[this.ia++].t });
    if (this.fase === 'indo' && this.s >= fim) { this.fase = 'chegou'; E.push({ t: 'chegada' }); }
    if (this.fase === 'chegou' && !this.parou && (this.v < .6 || this.s > pi.L - 9.5)) { this.parou = true; E.push({ t: 'parou' }); }
    return E;
  }
  _alvo(ctl) { const k = emLoop(this.pi, this.s, 6) ? .35 : 1; return (ctl.vivo === false ? 0 : lim(ctl.x, -1, 1)) * MEIA * .97 * k; }
  get medalhas() { const q = this.pontos / Math.max(1, this.total); return q >= .7 ? 3 : q >= .35 ? 2 : 1; }
  get progresso() { return lim((this.s - 8) / (this.pi.L - FIM - 8), 0, 1); }
}
