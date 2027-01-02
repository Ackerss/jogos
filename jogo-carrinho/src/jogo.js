// Regras do passeio, sem desenho nenhum (dá para testar e simular).
import { MEIA, emLoop, zonaEm } from './pista.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export function sorteio(semente) { let a = semente >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const ALTO = 2.7;       // altura do voo com os braços para cima
export const FIM = 34;         // a chegada fica tantos metros antes do fim da pista

// Curvas fortes: quem não inclina para dentro escorrega para fora e bate. lado = para onde a curva empurra (1 = direita da tela)
export function curvasFortes(pi) {
  const C = []; let i = 24;
  while (i < pi.L - FIM - 30) { if (Math.abs(pi.curv[i]) > .002 && !emLoop(pi, i, 8)) { let j = i, soma = 0, pico = 0; const sg = Math.sign(pi.curv[i]); while (j < pi.L && pi.curv[j] * sg > .002) { soma += pi.curv[j]; pico = Math.max(pico, Math.abs(pi.curv[j])); j++; } if (Math.abs(soma) > .5) C.push({ a: i, b: j, lado: sg, pico }); i = j + 1; } else i++; }
  return C;
}
export const EFEITOS = ['cabecao', 'gelatina', 'esquilo', 'arco', 'bexigas', 'carona'];

// Espalha as coisas pela pista. tipo: estrela, alta (só voando), bolha, turbo, obst, especial, baixo (arco de folhas)
export function criaItens(pi, def) {
  const r = sorteio(def.semente), I = [], tem = p => def.poderes.includes(p), fim = pi.L - FIM - 14, curvas = curvasFortes(pi);
  // dentro de curva forte tudo fica do lado de dentro (é para lá que se inclina) e os obstáculos do lado de fora
  const por = (tipo, s, x, h = 0) => { const c = curvas.find(c => s > c.a + 4 && s < c.b - 2); if (c && tipo !== 'alta' && tipo !== 'baixo') x = (tipo === 'obst' ? c.lado : -c.lado) * Math.max(tipo === 'obst' ? 1.2 : 1, Math.abs(x)); if (s < fim) I.push({ tipo, s: Math.round(s * 10) / 10, x: lim(x, -MEIA + .3, MEIA - .3), h, id: I.length, pego: false }); };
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
    if (p === 'voar') { const n = 9, a = lado * 1.2; if (!livre(s - 6, s + 16 + n * esp) || zonaEm(pi, s) || zonaEm(pi, s + 16 + n * esp) || curvas.some(c => s > c.a - 26 && s < c.b - 14)) { s += 9; continue; } voos++; s += 16; for (let i = 0; i < n; i++) por('alta', s + i * esp, a * Math.sin(i / (n - 1) * Math.PI), ALTO); I.push({ tipo: 'dica_voar', s: s - 20, x: 0, h: 0, id: I.length, pego: false }); s += n * esp + 14; }
    if (p === 'turbo') { const x = lado * 1.5; if (!livre(s, s + 46)) { s += 8; continue; } por('turbo', s, x); for (let i = 0; i < 6; i++) por('estrela', s + 9 + i * (esp + 1), x * (1 - i / 5)); s += 9 + 6 * (esp + 1) + 10; }
    if (p === 'obst') { const x = lado * 1.7; if (!livre(s, s + 24)) { s += 8; continue; } por('obst', s + 9, x); if (def.vel > 15) por('obst', s + 10.5, x * .35); for (let i = 0; i < 6; i++) por('estrela', s + i * esp, -x * 1.15); s += 6 * esp + 12; }
    if (p === 'baixo') { if (!livre(s - 4, s + 34) || zonaEm(pi, s + 18, 'agua')) { s += 8; continue; } por('baixo', s + 18, 0); I.push({ tipo: 'dica_baixo', s: s - 3, x: 0, h: 0, id: I.length, pego: false }); s += 38; }
    ult = p;
  }
  // três figurinhas especiais, sempre dentro do alcance e longe de loop
  for (const q of [.24, .52, .82]) { let t = pi.L * q; for (let k = 0; k < 90 && (emLoop(pi, t, 16) || I.some(i => ['alta', 'obst', 'turbo', 'baixo'].includes(i.tipo) && Math.abs(i.s - t) < 12)); k++) t += 1.5; const cv = curvas.find(c => t > c.a - 14 && t < c.b + 4); lado = cv ? -cv.lado : -lado; por('especial', t, lado * 2); for (let k = I.length - 1; k >= 0; k--) if ((I[k].tipo === 'estrela' || I[k].tipo === 'bolha') && I[k].s > t - 9 && I[k].s < t + 7 && I[k].tipo !== 'especial') I.splice(k, 1); }
  // duas caixas-surpresa, cada uma com uma maluquice diferente
  [.37, .68].forEach((q, n) => { let t = pi.L * q; for (let k = 0; k < 150 && (emLoop(pi, t, 18) || curvas.some(c => t > c.a - (k < 80 ? 52 : 24) && t < c.b + 4) || I.some(i => ['alta', 'obst', 'turbo', 'baixo', 'especial'].includes(i.tipo) && Math.abs(i.s - t) < 11)); k++) t += 1.5; if (t > fim - 20) return; for (let k = I.length - 1; k >= 0; k--) if ((I[k].tipo === 'estrela' || I[k].tipo === 'bolha') && Math.abs(I[k].s - t) < 7) I.splice(k, 1); I.push({ tipo: 'caixa', s: t, x: 0, h: 0, id: I.length, pego: false, q: EFEITOS[(def.semente + n * 2) % EFEITOS.length] }); });
  // bicho parado na pista, nos trechos mais vazios: sai pulando quando a criança buzina
  const E = [60, fim, ...curvas.flatMap(c => [c.a - 16, c.b]), ...pi.loops.flatMap(l => [l[0] - 20, l[1] + 10]), ...I.filter(i => !['estrela', 'bolha'].includes(i.tipo)).map(i => i.s)].filter(v => v >= 60).sort((a, b) => a - b), V = []; for (let k = 1; k < E.length; k++) { const a = E[k - 1], b = E[k], m = (a + b) / 2 + 6; if (b - a > 34 && !curvas.some(c => m > c.a - 20 && m - 26 < c.b) && !emLoop(pi, m, 20)) V.push([b - a, m]); }
  V.sort((a, b) => b[0] - a[0]).slice(0, 2).forEach(([, m], n) => { if (n && Math.abs(m - V[0][1]) < 150) return; I.push({ tipo: 'bicho', s: m, x: n ? -1.6 : 1.6, h: 0, id: I.length, pego: false }); for (let k = I.length - 1; k >= 0; k--) if (I[k].tipo === 'estrela' && Math.abs(I[k].s - m) < 3) I.splice(k, 1); });
  I.sort((a, b) => a.s - b.s); I.forEach((i, k) => i.id = k); return I;
}

// Avisos para o narrador: o que vem pela frente
export function criaAvisos(pi, itens, buzina) {
  const A = curvasFortes(pi).map(c => ({ s: Math.max(22, c.a - 16), t: c.lado > 0 ? 'esquerda' : 'direita' }));
  for (const l of pi.loops) { A.push({ s: l[0] - 42, t: 'loop' }); A.push({ s: l[1] + 6, t: 'loop_ok' }); }
  for (let k = 20; k < pi.L - 60; k++) if (pi.pos[k * 3 + 1] - pi.pos[Math.min(pi.N - 1, k + 50) * 3 + 1] > 7.5 && !emLoop(pi, k, 50)) { A.push({ s: k - 4, t: 'descida' }); k += 90; }
  let ant = null; for (const z of pi.zonas) { if (!ant || z.z !== ant.z || z.a > ant.b + 3) A.push({ s: Math.max(20, z.a - 28), t: 'zona_' + z.z }); ant = z; }
  for (const t of itens) { if (t.tipo === 'dica_voar') A.push({ s: t.s - 6, t: 'voar' }); if (t.tipo === 'dica_baixo') A.push({ s: t.s - 2, t: 'baixo' }); if (t.tipo === 'especial') A.push({ s: t.s - 26, t: 'especial' }); }
  if (buzina) { let s = pi.L * .2; for (let k = 0; k < 80 && (emLoop(pi, s, 25) || A.some(a => Math.abs(a.s - s) < 26)); k++) s += 2; A.push({ s, t: 'buzina_dica' }); }
  A.push({ s: pi.L * .5, t: 'metade' }, { s: pi.L - FIM - 95, t: 'final' });
  return A.sort((a, b) => a.s - b.s);
}

export class Jogo {
  constructor(pi, def) {
    this.pi = pi; this.def = def; this.itens = criaItens(pi, def); this.avisos = criaAvisos(pi, this.itens, def.vel < 13.5);
    this.s = 8; this.x = 0; this.vx = 0; this.v = 0; this.alt = 0; this.valt = 0; this.turbo = 0; this.baixa = 0; this.pontos = 0; this.seq = 0; this.figuras = 0; this.estouros = 0;
    this.t = 0; this.fase = 'parado'; this.ia = 0; this.ii = 0; this.chance = []; this.freada = 0; this.mexe = 0; this.ux = 0;
    this.curvas = curvasFortes(pi); this.bichos = this.itens.filter(i => i.tipo === 'bicho'); this.ic = 0; this.desliza = 0; this.perigo = 0; this.batida = null; this.batidas = 0; this.ultBat = -99; this.teimou = 0; this.efeito = null; this.sb = sorteio(def.semente * 7 + 3); this.jeito = Math.floor(this.sb() * 3);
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
    const B = this.batida; if (B) { B.t += dt; if (B.t >= B.d) { this.batida = null; this.turbo = Math.max(this.turbo, .9); E.push({ t: 'recupera' }); } } if (this.efeito && (this.efeito.t -= dt) <= 0) { E.push({ t: 'efeito_fim', q: this.efeito.q }); this.efeito = null; }
    const alvo = this.fase === 'chegou' ? Math.max(0, (pi.L - 9 - this.s) * .55) : d.vel * (1 + (this.turbo > 0 ? .42 : 0) + .1 * this.baixa - (this.freada > 0 ? .25 : 0));
    this.v += (alvo - this.v) * Math.min(1, dt * (this.fase === 'chegou' ? 2.2 : this.turbo > 0 ? 2.2 : .8)); if (this.batida) this.v += ((this.batida.t < .35 ? 0 : 1.6) - this.v) * Math.min(1, dt * 7); else if (this.fase === 'indo') { this.v -= (lp ? 1.2 : 4.6) * incl * dt; this.v = lim(this.v, this.t < 2.5 || this.t - this.ultBat < 4.5 ? 0 : d.vel * .74, d.vel * 1.75); }
    this.s = Math.min(pi.L - 2, this.s + this.v * dt);
    // direção: o carrinho vai para onde o corpo está. Mola macia, sem balançar.
    // Na curva forte a força empurra para fora: inclinou para dentro, segura; ficou parado, escorrega até bater na proteção.
    while (this.ic < this.curvas.length && this.s > this.curvas[this.ic].b) { const c = this.curvas[this.ic++]; if (c.segurou > 1 && !c.bateu) { this.teimou = 0; E.push({ t: 'curva_ok' }); } }
    const cv = this.curvas[this.ic], na = cv && this.s > cv.a && !cv.bateu && this.fase === 'indo' && ctl.vivo !== false && this.alt < .8 && !this.batida && !lp, dentro = na ? -cv.lado * lim(ctl.x || 0, -1, 1) : 0, precisa = this.teimou > 1 ? .2 : .34;
    const k = na ? Math.abs(pi.curv[Math.min(pi.N - 1, Math.floor(this.s))]) / cv.pico : 0, segura = lim(dentro / precisa, 0, 1); if (na && segura > .7) cv.segurou = (cv.segurou || 0) + dt;
    const puxa = k * (1 - segura) * (1 + Math.max(0, -dentro) * .5); this.desliza += (puxa - this.desliza) * (1 - Math.exp(-dt * (puxa > this.desliza ? (.9 + d.vel * .035) * (this.perigo > .4 ? .5 : 1) : 5))); const fora = na ? cv.lado * this.desliza * 4.8 : 0; this.perigo = na ? lim(this.desliza / .62, 0, 1) : this.perigo * Math.exp(-dt * 6);
    if (na && this.perigo > .42 && !cv.avisou) { cv.avisou = true; E.push({ t: 'derrapa', lado: cv.lado }); }
    const B2 = this.batida, alvoX = B2 ? -B2.lado * .6 : this._alvo(ctl) + fora, w = B2 ? 3.2 : 5.2; this.vx += ((alvoX - this.x) * w * w - 2 * w * (B2 ? .8 : 1) * this.vx) * Math.min(dt, .05); this.x = lim(this.x + this.vx * dt, -MEIA, MEIA);
    if (na && this.desliza > .45 && this.x * cv.lado >= MEIA - .02) { if (this.t - this.ultBat > 9) { cv.bateu = true; this.batidas++; this.teimou++; this.ultBat = this.t; this.desliza = 0; this.jeito = (this.jeito + 1) % 3; this.batida = { t: 0, d: 2.7, lado: cv.lado, jeito: this.jeito, v: this.v }; this.vx = -cv.lado * 8; this.v *= .15; this.turbo = 0; E.push({ t: 'batida', lado: cv.lado, jeito: this.jeito, n: this.batidas }); } else { this.vx = -cv.lado * 3; this.desliza *= .6; if (!cv.raspou) { cv.raspou = true; E.push({ t: 'raspa', lado: cv.lado }); } } }
    // voo: braços para cima sobe, baixou desce
    const podeVoar = d.poderes.includes('voar') && !lp && this.fase === 'indo' && !zonaEm(pi, this.s, 'tunel') && !zonaEm(pi, this.s, 'mina'), ah = podeVoar && ctl.asas > .5 && !this.batida ? ALTO : this.efeito?.q === 'bexigas' && !lp && !this.batida ? .85 : 0, wa = ah ? 4.2 : 3.4;
    this.valt += ((ah - this.alt) * wa * wa - 2 * wa * .92 * this.valt) * Math.min(dt, .05); const antes = this.alt; this.alt += this.valt * dt; if (this.alt < 0) { if (antes > .05 && this.valt < -1.2) E.push({ t: 'pouso' }); this.alt = 0; this.valt = Math.max(0, this.valt); }
    if (ah > 1 && !this.voando) { this.voando = true; E.push({ t: 'asas' }); } if (ah < 1 && this.alt < 1) this.voando = false;
    this.baixa += ((ctl.baixo > .5 ? 1 : 0) - this.baixa) * (1 - Math.exp(-dt * 7));
    // o que o carrinho encostou entre o quadro passado e este
    const ima = this.ima; while (this.ii < this.itens.length && this.itens[this.ii].s < s0 - 4) this.ii++;
    for (let k = this.ii; k < this.itens.length && this.itens[k].s < this.s + 1.1; k++) {
      const i = this.itens[k]; if (i.pego || i.foi || i.tipo === 'bicho' || i.tipo.startsWith('dica')) continue; const perto = i.s <= this.s + .9 && i.s >= s0 - 1.1; if (!perto) { if (i.s < s0 - 1.1) { i.foi = true; if (i.tipo === 'estrela' || i.tipo === 'alta') { this.chance.push(0); this.seq = 0; } } continue; }
      const dx = Math.abs(i.x - this.x), dh = Math.abs(i.h - this.alt);
      if (i.tipo === 'estrela' || i.tipo === 'alta') { if (dx < ima && dh < 1.5) { i.pego = true; this.pontos++; this.seq++; this.chance.push(1); E.push({ t: 'estrela', i, seq: this.seq }); } }
      else if (i.tipo === 'bolha') { if (dx < 1.5 && dh < 2.2) { i.pego = true; this.estouros++; E.push({ t: 'bolha', i }); } }
      else if (i.tipo === 'especial') { if (dx < ima + .35 && dh < 3) { i.pego = true; this.figuras++; E.push({ t: 'especial', i, n: this.figuras }); } }
      else if (i.tipo === 'turbo') { if (dx < 1.7 && this.alt < 1.2) { i.pego = true; this.turbo = 2.1; E.push({ t: 'turbo', i }); } }
      else if (i.tipo === 'caixa') { if (dx < 2.3 && dh < 3) { i.pego = true; this.efeito = { q: i.q, t: 10 }; E.push({ t: 'caixa', i, q: i.q }); } }
      else if (i.tipo === 'obst') { if (dx < 1.3 && this.alt < .8 && !this.batida) { i.pego = true; this.freada = .9; this.v *= .55; this.ultObst = this.t; this.vx += Math.sign(this.x - i.x || 1) * 3.5; E.push({ t: 'obst', i }); } }
      else if (i.tipo === 'baixo' && i.s <= this.s) { i.pego = true; E.push({ t: this.baixa > .45 ? 'baixo_ok' : 'baixo_ops', i }); if (this.baixa > .45) this.turbo = Math.max(this.turbo, 1.2); }
    }
    for (const i of this.bichos) { if (!i.viu && i.s - this.s < 34 && i.s > this.s) { i.viu = true; E.push({ t: 'bicho', i }); } if (!i.correu && !i.pulou && i.s - this.s < 6.5 && i.s > this.s) { i.pulou = true; i.t = 0; E.push({ t: 'bicho_pulo', i }); } if (i.t !== undefined) i.t += dt; }
    while (this.ia < this.avisos.length && this.avisos[this.ia].s <= this.s) E.push({ t: 'aviso', q: this.avisos[this.ia++].t });
    if (this.fase === 'indo' && this.s >= fim) { this.fase = 'chegou'; E.push({ t: 'chegada' }); }
    if (this.fase === 'chegou' && !this.parou && (this.v < .6 || this.s > pi.L - 9.5)) { this.parou = true; E.push({ t: 'parou' }); }
    return E;
  }
  // a buzina espanta o bicho que está logo à frente
  buzinou() { const E = []; for (const i of this.itens) if (i.tipo === 'bicho' && !i.correu && !i.pulou && i.s > this.s + 2 && i.s < this.s + 40) { i.correu = true; i.t = 0; E.push({ t: 'bicho_ok', i }); } return E; }
  _alvo(ctl) { const k = emLoop(this.pi, this.s, 6) ? .35 : 1; return (ctl.vivo === false ? 0 : lim(ctl.x, -1, 1)) * MEIA * .97 * k; }
  get medalhas() { const q = this.pontos / Math.max(1, this.total); return q >= .7 ? 3 : q >= .35 ? 2 : 1; }
  get progresso() { return lim((this.s - 8) / (this.pi.L - FIM - 8), 0, 1); }
}
