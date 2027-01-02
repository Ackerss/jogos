// Regras do jogo, sem imagem nem som. O mundo tem 16 x 9; y cresce para baixo. passo() devolve a lista do que aconteceu.
import { FASES } from './fases.js';
export const W = 16, H = 9, GX = 32, GY = 18;
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), segue = (v, a, tau, dt) => v + (a - v) * (1 - Math.exp(-dt / tau));
const RAIO = { bicho: [.95, 1.15], fujona: [.95, 1.1], estrela: [.72, .85], meleca: [.95, 1.1], pum: [.8, .95], gelo: [1, 1.15], magica: [.85, .95], coracao: [1.35, 1.35], mini: [.3, .55], inicio: [1.5, 1.5] };
// Distância do ponto c ao caminho a→b que a mão fez neste quadro
export function perto(ax, ay, bx, by, cx, cy) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, h = l ? lim(((cx - ax) * dx + (cy - ay) * dy) / l, 0, 1) : 0; return Math.hypot(ax + dx * h - cx, ay + dy * h - cy); }
export class Mao {
  constructor(lado) { this.lado = lado; this.x = W / 2; this.y = H + 2; this.px = this.x; this.py = this.y; this.tx = this.x; this.ty = this.y; this.ex = this.x; this.ey = this.y; this.tex = this.x; this.tey = this.y; this.v = 0; this.ok = false; this.r = .6; this.dentro = new Map(); this.some = 0; }
  get fora() { return this.y > H + .1; }
}
export class Jogador {
  constructor(i) { this.i = i; this.maos = [new Mao(-1), new Mao(1)]; this.visto = -1e9; this.ativo = false; this.x = W / 2; this.casa = W / 2; this.c0 = null; this.tilt = 0; this.pulo = 0; this.susto = 0; this.mega = 0; this.zera(); this.cx = 0; }
  zera() { this.pops = 0; this.bichos = 0; this.limpou = 0; this.puns = 0; }
  // s = corpo lido pela câmera (larguras de ombro, espelhado)
  corpo(s, t, dois) {
    const dt = lim((t - (this.tc ?? t)) / 1000, 0, .3); this.tc = t; if (t - this.visto > 3000) this.c0 = null; this.visto = t; this.cx = s.cx; this.c0 = this.c0 === null ? s.cx : segue(this.c0, s.cx, Math.abs(s.cx - this.c0) > 1.6 ? 1.2 : 7, dt);
    const KX = dois ? 3.45 : 4.1, KY = 3.75; this.alvoX = lim(this.casa + (s.cx - this.c0) * (dois ? 1.3 : 1.9), 1.6, W - 1.6); this.tilt = s.tilt; this.pulo = s.jump;
    s.maos.forEach((m, i) => { const M = this.maos[i], o = this.alvoX + M.lado * .55, nova = !M.ok && m.ok; M.ok = !!m.ok; M.tx = lim(o + m.x * KX, .55, W - .55); M.ty = lim(6.75 + m.y * KY, .95, H + 2.4); M.tex = o + m.ex * KX * .8; M.tey = 7.6 + m.ey * KY * .6; if (nova && Math.hypot(M.tx - M.x, M.ty - M.y) > 3) M.salta = true; });
  }
  passo(dt) {
    if (this.alvoX !== undefined) this.x = segue(this.x, this.alvoX, .08, dt); this.susto = Math.max(0, this.susto - dt); this.mega = Math.max(0, this.mega - dt);
    for (const M of this.maos) { M.px = M.x; M.py = M.y; M.x = segue(M.x, M.tx, .042, dt); M.y = segue(M.y, M.ty, .042, dt); M.ex = segue(M.ex, M.tex, .07, dt); M.ey = segue(M.ey, M.tey, .07, dt); if (M.salta) { M.salta = false; M.x = M.px = M.tx; M.y = M.py = M.ty; } M.v = dt ? Math.hypot(M.x - M.px, M.y - M.py) / dt : 0; M.r = segue(M.r, this.mega ? 1.35 : .6, .12, dt); }
  }
}
export class Jogo {
  constructor(rnd = Math.random) { this.rnd = rnd; this.jog = [new Jogador(0), new Jogador(1)]; this.fase = 0; this.estado = 'titulo'; this.bolhas = []; this.bichos = []; this.suja = new Float32Array(GX * GY); this.sujo = 0; this.t = 0; this.id = 0; this.tudo = { pops: 0, bichos: 0 }; this.recomeca(0, 'titulo'); }
  get def() { return FASES[this.fase]; }
  get ativos() { return this.jog.filter(j => j.ativo); }
  get meta() { return this.ativos.length > 1 ? 78 : 52; }
  entre(a, b) { return a + (b - a) * this.rnd(); }
  recomeca(fase, estado = 'joga') { this.fase = fase; this.estado = estado; this.te = 0; this.medida = 0; this.bolhas = []; if (estado === 'titulo') this.bichos = []; this.proxima = .2; this.chuva = 0; this.choveu = false; this.ultCor = 0; this.sacola = []; this.chefe = null; this.seq = 0; this.ultPop = -9; this.soltos = 0; this.esperaChefe = 0; for (const j of this.jog) j.zera(); this.suja.fill(0); this.sujo = 0; this.ev = []; }
  // sorteio sem repetir bicho até passar por todos
  sorteiaBicho() { if (!this.sacola.length) this.sacola = this.def.bichos.map(q => [this.rnd(), q]).sort((a, b) => a[0] - b[0]).map(a => a[1]); return this.sacola.pop(); }
  sorteiaTipo() {
    const P = { ...this.def.pesos }; const tem = k => this.bolhas.some(b => b.tipo === k); if (tem('coracao') || this.te < 12 || this.te - this.ultCor < 16) P.coracao = 0; if (tem('magica') || this.jog.some(j => j.mega)) P.magica = 0; if (this.sujo > .1 || this.bolhas.filter(b => b.tipo === 'meleca').length > 1) P.meleca = 0; if (tem('pum')) P.pum = 0; if (this.te < 5) { P.pum = P.meleca = P.fujona = P.gelo = P.magica = 0; }
    let s = 0; for (const k in P) s += P[k]; let r = this.rnd() * s; for (const k in P) if ((r -= P[k]) < 0) return k; return 'bicho';
  }
  poe(tipo, o = {}) {
    const [a, b] = RAIO[tipo] || [1, 1], r = o.r || this.entre(a, b); let x = o.x;
    if (x === undefined) { let m = -1; for (let i = 0; i < 6; i++) { const c = tipo === 'coracao' ? this.entre(7, 9) : this.entre(1.9, W - 1.9); let d = 9; for (const q of this.bolhas) if (q.y > H - 2.6) d = Math.min(d, Math.abs(q.x - c) - q.r); if (d > m) { m = d; x = c; } } }
    const B = { id: ++this.id, tipo, r, x, y: o.y ?? H + r + .1, vx: o.vx || 0, vy: o.vy ?? -this.def.vel * this.entre(.85, 1.2), vel: this.def.vel * this.entre(.85, 1.2) * (tipo === 'mini' ? 1.35 : tipo === 'coracao' ? .72 : 1), f: this.entre(0, 6.28), t: 0, vida: tipo === 'gelo' ? 2 : 1, q: o.q ?? (tipo === 'bicho' || tipo === 'fujona' || tipo === 'gelo' ? this.sorteiaBicho() : ''), bate: 0, folego: 3, susto: 0, prende: 0, gira: this.entre(-.25, .25), sopro: !!o.sopro };
    this.bolhas.push(B); if (tipo === 'coracao') { this.ultCor = this.te; this.ev.push({ t: 'coracao_vem' }); } return B;
  }
  solta(q, x, y, o = {}) { this.bichos.push({ q, x, y, vx: o.vx ?? this.entre(-2, 2), vy: o.vy ?? -3.4, a: 0, va: this.entre(-4, 4), r: o.r || .62, t: 0, ar: true, amassa: 0, quica: 0, bat: 0, sai: 0 }); const max = this.ativos.length > 1 ? 15 : 13, V = this.bichos.filter(b => !b.sai); if (V.length > max) V[0].sai = .001; }
  estoura(b, j, modo = '') {
    if (b.morta) return; b.morta = true; const e = { t: 'pop', tipo: b.tipo, q: b.q, x: b.x, y: b.y, r: b.r, j: j ? j.i : -1, modo }; if (this.t - this.ultPop < 1.3) this.seq++; else this.seq = 0; this.ultPop = this.t; e.seq = this.seq; this.tudo.pops++; if (j) { j.pops++; j.susto = .5; }
    const conta = this.estado === 'joga'; let v = 1;
    if (b.tipo === 'bicho' || b.tipo === 'fujona' || b.tipo === 'gelo') { this.solta(b.q, b.x, b.y); this.soltos++; this.tudo.bichos++; if (j) j.bichos++; v = b.tipo === 'bicho' ? 1 : 1.5; }
    if (b.tipo === 'estrela') v = 2.5; if (b.tipo === 'mini') v = .1; if (b.tipo === 'pum') { if (j) j.puns++; for (const q of this.jog) q.susto = .9; for (const q of this.bichos) { q.vy -= this.entre(3, 6); q.vx += this.entre(-2, 2); q.ar = true; } }
    if (b.tipo === 'meleca') { this.sujar(b.x, b.y, 2.1); for (const q of this.jog) q.susto = .9; } if (b.tipo === 'magica' && j) j.mega = 9;
    if (b.tipo === 'coracao') { v = 3; this.bolhas.filter(q => q !== b && !q.morta && q.tipo !== 'chefe').forEach(q => { q.pavio = .12 + Math.hypot(q.x - b.x, q.y - b.y) * .09; q.dono = j; }); }
    if (conta) this.medida = Math.min(this.meta, this.medida + v); this.ev.push(e);
  }
  sujar(x, y, r) { for (let j = 0; j < GY; j++) for (let i = 0; i < GX; i++) if (Math.hypot((i + .5) * W / GX - x, (j + .5) * H / GY - y) < r * .72) this.suja[j * GX + i] = 1; this.tSujo = 0; this.ev.push({ t: 'suja', x, y, r }); this.contaSujo(); }
  contaSujo() { let n = 0; for (const v of this.suja) n += v; this.sujo = n / (GX * GY); }
  limpa(x, y, r) { const c = W / GX; let n = 0; for (let j = Math.max(0, Math.floor((y - r) / c)); j < Math.min(GY, (y + r) / c); j++) for (let i = Math.max(0, Math.floor((x - r) / c)); i < Math.min(GX, (x + r) / c); i++) if (this.suja[j * GX + i] && Math.hypot((i + .5) * c - x, (j + .5) * c - y) < r) { this.suja[j * GX + i] = 0; n++; } return n; }
  comeca(fase = 0) { const t = this.tudo; if (!fase) { t.pops = t.bichos = 0; } this.recomeca(fase); this.ev.push({ t: 'fase', fase }); }
  poeChefe() { const r = this.ativos.length > 1 ? 2.35 : 2.15; this.estado = 'chefe'; this.te = 0; this.chefe = this.poe('chefe', { r, x: W / 2, q: this.def.chefe, y: H + r }); const n = this.ativos.length > 1 ? 11 : 7; Object.assign(this.chefe, { vida: n, max: n }); this.ev.push({ t: 'chefe' }); }
  toca(b, j, M) { // a mão encostou na bolha
    const k = j.i * 2 + (M.lado > 0 ? 1 : 0), ult = M.dentro.get(b.id);
    if (b.tipo === 'chefe') { const livre = ult === undefined || this.t - ult.t > (ult.saiu ? .16 : .5); if (!livre || !ult?.saiu && ult && M.v < 2.2 || b.y > H - .6) return; M.dentro.set(b.id, { t: this.t }); b.vida--; b.bate = 1; b.vx += (b.x - M.x) * 1.1; b.vy += (b.y - M.y) * .8; j.susto = .25; j.pops++; this.ev.push({ t: 'chefe_toque', x: M.x, y: M.y, vida: b.vida, j: j.i }); if (b.vida > 0) { for (let i = 0; i < 2; i++) { const a = this.entre(0, 6.28); this.poe('mini', { x: b.x + Math.cos(a) * b.r, y: b.y + Math.sin(a) * b.r, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3 }); } } else this.fimChefe(b, j); return; }
    if (b.tipo === 'coracao') { b.toques ||= {}; b.toques[k] = this.t; const V = Object.keys(b.toques).filter(q => this.t - b.toques[q] < .3), A = this.ativos.length > 1, junto = A ? new Set(V.map(q => q >> 1)).size > 1 : V.length > 1; if (junto) { b.prende += this.dt * (V.length > 1 ? 1 : .5); if (b.prende > .22) this.estoura(b, j, 'junto'); } else { if (b.bate <= 0) { b.bate = 1; this.ev.push({ t: 'coracao_um', x: b.x, y: b.y }); } } return; }
    if (b.tipo === 'gelo' && b.vida > 1) { if (ult !== undefined && !ult.saiu && this.t - ult.t < .6) return; b.vida--; b.bate = 1; M.dentro.set(b.id, { t: this.t }); b.trava = this.t + .35; this.ev.push({ t: 'gelo', x: b.x, y: b.y, r: b.r }); return; }
    if (b.trava > this.t || b.tipo === 'inicio' && b.t < 1.2) return; this.estoura(b, j);
  }
  fimChefe(b, j) { b.morta = true; this.estado = 'festa'; this.te = 0; this.medida = this.meta; this.tudo.pops++; this.tudo.bichos++; this.soltos++; this.ev.push({ t: 'chefe_pop', x: b.x, y: b.y, r: b.r, q: b.q, j: j ? j.i : -1 }); this.solta(b.q, b.x, b.y, { r: 1.25, vy: -5, vx: this.entre(-1, 1) }); if (this.def.chefeTipo === 'meleca') { this.sujar(b.x - 3.4, b.y, 2.3); this.sujar(b.x + 3.4, b.y + .4, 2.3); this.sujar(b.x, b.y - 1, 2.3); } for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28, v = this.entre(2.5, 7); this.poe('mini', { x: b.x + Math.cos(a) * 1.5, y: b.y + Math.sin(a) * 1.5, vx: Math.cos(a) * v, vy: Math.sin(a) * v }); } }
  // lugar livre no ar, longe das mãos e das outras bolhas: a bolha é "soprada" ali e a criança precisa esticar o braço
  vaga() { let m = null, md = 1.15; for (let i = 0; i < 9; i++) { const x = this.entre(1.9, W - 1.9), y = this.entre(2.3, 6.3); let d = 9; for (const b of this.bolhas) if (b.tipo !== 'mini') d = Math.min(d, Math.hypot(b.x - x, b.y - y) - b.r); for (const j of this.ativos) { for (const M of j.maos) d = Math.min(d, Math.hypot(M.x - x, M.y - y) - .9); if (y > 5) d = Math.min(d, Math.abs(j.x - x) - .5); } if (d > md) { md = d; m = [x, y]; } } return m; }
  // ritmo: quantas bolhas ficam na tela
  repoe(dt) {
    const n = this.ativos.length, J = this.estado === 'joga'; this.proxima -= dt; if (this.estado === 'festa' || this.estado === 'chefe' && this.te > 1) { if (this.estado === 'festa' && this.proxima < 0 && this.te < 7) { this.proxima = .16; this.poe('mini'); } return; }
    if (this.estado === 'titulo') { if (this.proxima < 0 && this.bolhas.length < 7) { this.proxima = 1.1; this.poe(this.rnd() < .75 ? 'bicho' : 'estrela'); } return; }
    if (J && this.chuva > 0) { this.chuva -= dt; if (this.proxima < 0) { this.proxima = n > 1 ? .085 : .12; this.poe('mini', { r: this.entre(.34, .6) }); } return; }
    const quero = (n > 1 ? 10 : 7) + Math.min(2, this.te / 40), tem = this.bolhas.filter(b => b.tipo !== 'mini').length; if (J && this.proxima < 0 && tem < quero) { this.proxima = tem < 5 ? .26 : n > 1 ? .5 : .7; const tipo = this.sorteiaTipo(), l = tipo !== 'coracao' && this.rnd() < .6 && this.vaga(); this.poe(tipo, l ? { x: l[0], y: l[1], vy: -.2, sopro: true } : {}); }
  }
  passo(dt, t = this.t + dt) {
    this.dt = dt; this.t = t; this.te += dt; this.ev = this.ev || []; const d = this.def, J = this.jog; for (const j of J) j.passo(dt); this.repoe(dt);
    if (this.estado === 'joga') { this.medida = Math.min(this.meta, this.medida + (this.ativos.length ? dt * .08 : 0)); if (!this.choveu && this.medida > this.meta * .52) { this.choveu = true; this.chuva = 7; this.proxima = .6; this.ev.push({ t: 'chuva' }); } if (this.medida >= this.meta && this.chuva <= 0) { this.esperaChefe += dt; if (this.esperaChefe > .9) this.poeChefe(); } }
    if (this.estado === 'festa' && this.te > 11.5) { this.estado = 'troca'; this.ev.push({ t: 'fim_fase' }); }
    // bolhas
    const luvas = []; for (const j of J) if (j.ativo) for (const M of j.maos) if (!M.fora) luvas.push([j, M]);
    for (const b of this.bolhas) {
      b.t += dt; b.bate = Math.max(0, b.bate - dt * 2.2); b.susto = Math.max(0, b.susto - dt);
      if (b.pavio !== undefined && (b.pavio -= dt) < 0) { this.estoura(b, b.dono, 'cadeia'); continue; }
      if (b.tipo === 'chefe') { const ay = this.te < 2.2 ? (4.2 - b.y) * 1.5 : (4.1 + Math.sin(b.t * .9) * .7 - b.y) * 1.3, ax = (W / 2 + Math.sin(b.t * .55) * (this.ativos.length > 1 ? 1.6 : 3) - b.x) * .9; b.vx = segue(b.vx + ax * dt * 2, 0, .9, dt); b.vy = segue(b.vy + ay * dt * 3, 0, .7, dt); }
      else {
        let ax = Math.sin(b.t * 1.3 + b.f) * .55, alvo = -b.vel; if (b.tipo === 'inicio') { ax = (b.casa - b.x) * 2; alvo = (4.35 - b.y) * .9 + Math.sin(b.t * 1.6) * .12; } if (b.tipo === 'coracao' && b.y < 4.6) alvo = b.t > 17 ? -b.vel : (3.6 - b.y) * .4;
        if (b.tipo === 'fujona' && b.folego > 0) { let m = null, md = 2.7; for (const [, M] of luvas) { const q = Math.hypot(M.x - b.x, M.y - b.y) - b.r * .4; if (q < md) { md = q; m = M; } } if (m) { const q = Math.hypot(b.x - m.x, b.y - m.y) || 1, k = b.folego / 3; b.vx += (b.x - m.x) / q * 26 * k * dt; b.vy += (b.y - m.y) / q * 16 * k * dt; b.folego = Math.max(0, b.folego - dt * 1.9); if (b.susto <= 0) this.ev.push({ t: 'foge', q: b.q, x: b.x, y: b.y }); b.susto = .8; } }
        else if (b.tipo !== 'mini' && b.tipo !== 'coracao' && b.tipo !== 'inicio') for (const [, M] of luvas) { const q = Math.hypot(M.x - b.x, M.y - b.y); if (q < 2.4) { b.vx += (M.x - b.x) / q * 1.5 * dt; b.vy += (M.y - b.y) / q * 1.1 * dt; } } // ajudinha: a bolha se deixa pegar
        b.vx = segue(b.vx + ax * dt, 0, 1.1, dt); b.vy = segue(b.vy, alvo, .8, dt); if (b.x < b.r && b.vx < 0 || b.x > W - b.r && b.vx > 0) b.vx *= -.6; if (b.x < b.r) b.x = b.r; if (b.x > W - b.r) b.x = W - b.r;
      }
      b.x += b.vx * dt; b.y += b.vy * dt; if (b.y < -b.r - .2) b.saiu = true;
    }
    for (let i = 0; i < this.bolhas.length; i++) { const a = this.bolhas[i]; if (a.tipo === 'mini') continue; for (let k = i + 1; k < this.bolhas.length; k++) { const b = this.bolhas[k]; if (b.tipo === 'mini') continue; const dx = b.x - a.x, dy = b.y - a.y, q = Math.hypot(dx, dy) || 1, f = a.r + b.r - q; if (f > 0) { const m = 2.2 * f * dt / q, fixa = q => q.tipo === 'chefe' || q.tipo === 'inicio' ? 0 : 1, A = fixa(a), B = fixa(b); a.x -= dx * m * A; a.y -= dy * m * A; b.x += dx * m * B; b.y += dy * m * B; } } }
    for (const [j, M] of luvas) for (const b of this.bolhas) { if (b.morta || b.y > H - b.r * .5 || b.sopro && b.t < .55) continue; const D = perto(M.px, M.py, M.x, M.y, b.x, b.y), toque = D < b.r * .9 + M.r * .62; if (toque) this.toca(b, j, M); else { const u = M.dentro.get(b.id); if (u) u.saiu = true; } }
    if (this.sujo > 0) { let n = 0; for (const [j, M] of luvas) { const k = Math.min(8, Math.ceil(M.v * dt / .5) || 1); for (let i = 1; i <= k; i++) { const x = M.px + (M.x - M.px) * i / k, y = M.py + (M.y - M.py) * i / k, c = this.limpa(x, y, M.r * 1.55); if (c) { n += c; j.limpou += c; } } } this.tSujo += dt; if (n) { this.ev.push({ t: 'esfrega' }); this.contaSujo(); } if (this.sujo < .012 || this.tSujo > 15) { this.suja.fill(0); this.sujo = 0; this.ev.push({ t: this.tSujo > 15 ? 'secou' : 'limpou' }); } }
    this.bolhas = this.bolhas.filter(b => !b.morta && !b.saiu); if (this.bolhas.length > 70) this.bolhas.splice(0, this.bolhas.length - 70);
    // bichos soltos: caem, quicam, empilham e podem levar tapa
    const q = this.bichos; for (const c of q) { c.t += dt; c.bat = Math.max(0, c.bat - dt); c.amassa = Math.max(0, c.amassa - dt * 3.2); if (c.sai) { c.sai += dt; continue; } c.vy += d.g * dt; if (d.g < 5) { c.vx *= 1 - dt * .1; } c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; const ch = d.chao - c.r * .88; if (c.y > ch) { c.y = ch; const v = c.vy; if (v > 1.2) { c.vy = -v * (c.quica < 5 ? .58 : .3); c.vx *= .8; c.va = c.va * .5 + c.vx * .5; c.amassa = Math.min(1, v / 8); c.quica++; if (v > 2.5) this.ev.push({ t: 'quica', q: c.q, v, r: c.r }); } else { c.vy = 0; c.ar = false; c.vx *= 1 - Math.min(1, dt * 5); } } if (!c.ar) { c.va = 0; c.a = segue(Math.atan2(Math.sin(c.a), Math.cos(c.a)), 0, .14, dt); } if (c.x < c.r && c.vx < 0 || c.x > W - c.r && c.vx > 0) c.vx *= -.7; c.x = lim(c.x, c.r, W - c.r); if (c.y < c.r && c.vy < 0) c.vy *= -.4; }
    for (let i = 0; i < q.length; i++) { const a = q[i]; if (a.sai) continue; for (let k = i + 1; k < q.length; k++) { const b = q[k]; if (b.sai) continue; const dx = b.x - a.x, dy = b.y - a.y, D = Math.hypot(dx, dy) || .01, f = (a.r + b.r) * .84 - D; if (f > 0) { const nx = dx / D || 1, ny = dy / D, m = f * .5; a.x -= nx * m; b.x += nx * m; if (a.ar || b.ar) { a.y -= ny * m * .5; b.y += ny * m * .5; } const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { a.vx += v * nx * .7; a.vy += v * ny * .7; b.vx -= v * nx * .7; b.vy -= v * ny * .7; } } } for (const [, M] of luvas) { if (M.v > 3.5 && a.bat <= 0 && a.t > .7 && Math.hypot(M.x - a.x, M.y - a.y) < a.r + M.r * .8) { a.bat = .4; a.ar = true; a.quica = 1; const g = Math.sqrt(d.g / 15); a.vx = lim((M.x - M.px) / dt * .55, -8, 8) * g; a.vy = Math.min(lim((M.y - M.py) / dt * .5, -10, 0), -6) * g; a.va = this.entre(-6, 6); this.ev.push({ t: 'tapa', q: a.q, x: a.x, y: a.y }); } } }
    this.bichos = q.filter(c => c.sai < .35); const E = this.ev; this.ev = []; return E;
  }
}
