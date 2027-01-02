// Um bichinho de pelúcia que imita a criança. As peças são imagens prontas (feitas por código em 3D); aqui só se monta a pose.
// Unidade = 1 "u"; o chão é y = 0 e para cima é negativo.
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
export const BICHOS = ['macaco', 'leao', 'panda', 'coelho', 'sapo', 'porco'];
export const COR = { macaco: '#ff9a3c', leao: '#ffcb2e', panda: '#7fd4ff', coelho: '#c9a5ff', sapo: '#8be04e', porco: '#ff9dbb' };
const ROSTO = {
  macaco: { ox: .33, oy: -.17, r: .2, by: .52, bw: .34 }, leao: { ox: .36, oy: -.2, r: .19, by: .5, bw: .26 }, panda: { ox: .41, oy: -.08, r: .185, by: .53, bw: .22 },
  coelho: { ox: .42, oy: -.1, r: .2, by: .5, bw: .2 }, sapo: { ox: .56, oy: -.62, r: .3, by: .42, bw: .62 }, porco: { ox: .47, oy: -.24, r: .19, by: .46, bw: .3 }
};
const TOPO = { macaco: .9, leao: 1.2, panda: .98, coelho: .85, sapo: 1, porco: .95 };
const OMBRO = .6, OY = -1.6, CAB = -2.5, PESCOCO = -1.72, QUADRIL = -.62;
export const neutra = () => ({ x: 0, drop: 0, sobe: 0, tilt: 0, head: 0, maos: [{ x: -.45, y: 1.15, ex: -.45, ey: .6 }, { x: .45, y: 1.15, ex: .45, ey: .6 }] });
// corpo da criança -> pose do bichinho
export function deCorpo(s, c0) {
  const p = { x: lim(s.cx - c0, -1.6, 1.6), drop: lim(s.drop, 0, 1), sobe: lim((s.jump - .1) * 1.3, 0, 1.1), tilt: lim(s.tilt, -.6, .6), head: lim(s.head, -.6, .6), maos: [] };
  s.maos.forEach((m, i) => { const l = i ? 1 : -1, k = m.y < 0 ? .95 : .68, alto = lim(-m.y / 1.1, 0, 1); p.maos[i] = { x: m.x * mix(.72, .8, alto) + l * (.2 + .5 * alto * lim(1 - m.x * l, 0, 1)), y: m.y * k, ex: m.ex * .75 + l * .2, ey: m.ey * k }; });
  return p;
}
// danças prontas: usadas na abertura e quando não há câmera. b = batida da música
export function coreografia(estilo, b, v = 0) {
  const p = neutra(), a = b * Math.PI + v * .9, s = Math.sin(a), c = Math.cos(a), s2 = Math.sin(a * 2);
  const M = (x, y, x2, y2) => { p.maos = [{ x: -x, y, ex: -Math.abs(x) * .6 - .2, ey: y * .5 }, { x: x2, y: y2, ex: Math.abs(x2) * .6 + .2, ey: y2 * .5 }]; };
  if (estilo === 'bracos') { M(.75 - s * .35, -1.35, .75 + s * .35, -1.35); p.tilt = s * .16; p.x = s * .2; }
  else if (estilo === 'rebola') { M(.75, .35 + s * .25, .75, .35 - s * .25); p.x = s * .5; p.tilt = -s * .24; p.head = s * .2; }
  else if (estilo === 'pula') { const q = (1 - c) / 2; M(.7, mix(.9, -1, q), .7, mix(.9, -1, q)); p.drop = (1 - q) * .55; p.sobe = Math.max(0, q - .6) * 1.2; }
  else if (estilo === 'voa') { M(1.2, s2 * .6 - .1, 1.2, s2 * .6 - .1); p.tilt = s * .12; p.sobe = Math.max(0, s2) * .15; }
  else if (estilo === 'maluca') { M(.9 + c * .3, s2 * 1.1 - .2, .9 - c * .3, -s2 * 1.1 - .2); p.tilt = s * .25; p.head = -s * .3; p.x = c * .4; p.drop = Math.max(0, s2) * .25; }
  else { M(.7, .5 - s * .5, .7, .5 + s * .5); p.tilt = s * .1; p.x = s * .22; p.head = -s * .15; }
  return p;
}
export class Bicho {
  constructor(nome, px = 0) { this.nome = nome; this.p = neutra(); this.px = px; this.alvoX = px; this.cara = 'feliz'; this.pedra = 0; this.pedraAlvo = 0; this.olha = { x: 0, y: 0 }; this.ol = { x: 0, y: 0 }; this.pisca = 2; this.tampa = null; this.tampaT = 0; this.molhado = 0; this.tapa = 0; this.pulso = 0; this.treme = 0; this.chega = 1; this.t = 0; }
  // vai suave até a pose nova
  segue(a, dt, rapido = .055) {
    const k = 1 - Math.exp(-dt / rapido), p = this.p; for (const c of ['x', 'drop', 'sobe', 'tilt', 'head']) p[c] += (a[c] - p[c]) * k;
    p.maos.forEach((m, i) => { for (const c of ['x', 'y', 'ex', 'ey']) m[c] += (a.maos[i][c] - m[c]) * k; });
  }
  quadro(dt) {
    this.t += dt; this.px += (this.alvoX - this.px) * (1 - Math.exp(-dt / .25)); this.pedra += Math.sign(this.pedraAlvo - this.pedra) * Math.min(Math.abs(this.pedraAlvo - this.pedra), dt / .28); this.molhado = Math.max(0, this.molhado - dt / 9); this.tapa = Math.max(0, this.tapa - dt * 2.2); this.pulso = Math.max(0, this.pulso - dt * 2); this.chega = Math.min(1, this.chega + dt / .5); this.tampaT += dt;
    this.pisca -= dt; if (this.pisca < -.14) this.pisca = 1.6 + Math.random() * 3; const k = 1 - Math.exp(-dt / .09); this.ol.x += (this.olha.x - this.ol.x) * k; this.ol.y += (this.olha.y - this.ol.y) * k;
  }
  // U = pixels por unidade; devolve onde estão cabeça e mãos (em pixels do mundo)
  pontos(U, chao) { return this.pt || { topo: { x: this.px, y: chao - 3.5 * U }, nariz: { x: this.px, y: chao - 2.4 * U }, maos: [{ x: this.px, y: chao }, { x: this.px, y: chao }] }; }
  desenha(c, A, U, chao, bate = 0) {
    const p = this.p, n = this.nome, pz = this.pedra, trem = this.treme * Math.sin(this.t * 70) * .03, ch = this.chega < 1 ? 1 + Math.sin(this.chega * Math.PI * 2.5) * .18 * (1 - this.chega) : 1;
    const ab = lim(p.drop * .62 + this.tapa * .35 - bate * .0, 0, .52), sobe = p.sobe * .75 + bate * .07 * (1 - pz), X = this.px + p.x * U * .5 + trem * U, Y = chao - sobe * U;
    const som = lim(1 - sobe * .5, .4, 1); c.globalAlpha = .34 * som; c.drawImage(A.sombra, X - U * 1.05 * som, chao - U * .17 * som, U * 2.1 * som, U * .4 * som); c.globalAlpha = 1;
    c.save(); c.translate(X, Y); c.scale(U * ch * (1 + this.pulso * .06), U * (2 - ch) * (1 + this.pulso * .06));
    const P = (parte, x, y, rot = 0, sx = 1, sy = 1) => { const s = A.pecas[n + '_' + parte]; c.save(); c.translate(x, y); if (rot) c.rotate(rot); if (sx !== 1 || sy !== 1) c.scale(sx, sy); if (pz < 1) c.drawImage(s.im, s.x, s.y, s.w, s.h); if (pz > 0) { c.globalAlpha = pz; c.drawImage(s.pd, s.x, s.y, s.w, s.h); c.globalAlpha = 1; } c.restore(); };
    const osso = (x1, y1, x2, y2, g = 1) => { const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || .01; P('membro', (x1 + x2) / 2, (y1 + y2) / 2, Math.atan2(dy, dx), (L + .4) / 1.4, g); };
    // pernas e pés: os pés ficam no chão, o corpo balança por cima
    const abre = ab * .5, tx = p.tilt * .5; for (const l of [-1, 1]) { const px = l * (.4 + abre); osso(l * .33 + tx * .3, QUADRIL + ab * .8, px, -.2, 1.05); P('pe', px + l * .06, -.15, l * -.05, l, 1); }
    c.translate(0, ab); c.translate(0, QUADRIL); c.rotate(p.tilt * .75); c.translate(0, -QUADRIL);
    P('corpo', 0, -1.1 + ab * .1, 0, 1 + ab * .22, 1 - ab * .25);
    // cabeça gira no pescoço
    const giro = p.head * .5 - p.tilt * .25; c.save(); c.translate(0, PESCOCO + ab * .25); c.rotate(giro); c.translate(0, CAB - PESCOCO); P('cabeca', 0, 0); this.rosto(c, A); this.chapeu(c, A); const m = c.getTransform(); c.restore();
    const inv = A.inv, W = (x, y, t = m) => { const q = new DOMPoint(x, y).matrixTransform(t).matrixTransform(inv); return { x: q.x, y: q.y }; }, maos = [];
    for (const i of [0, 1]) {
      const l = i ? 1 : -1, ox = l * OMBRO, oy = OY + ab * .25, q = p.maos[i]; let hx = q.x, hy = q.y; if (hy > .2 && hx * l < .28) hx = l * .28; const d0 = Math.hypot(hx, hy); if (d0 > 1.75) { hx *= 1.75 / d0; hy *= 1.75 / d0; } const d = Math.max(.3, Math.min(1.75, d0)), L = Math.max(.6, d * .505), h = Math.sqrt(Math.max(0, L * L - d * d / 4)), nx = -hy / d, ny = hx / d;
      const e1 = [hx / 2 + nx * h, hy / 2 + ny * h], e2 = [hx / 2 - nx * h, hy / 2 - ny * h], D = e => Math.hypot(e[0] - q.ex * .9 - l * .12, e[1] - q.ey * .9); const e = D(e1) < D(e2) ? e1 : e2;
      osso(ox, oy, ox + e[0], oy + e[1], .95); osso(ox + e[0], oy + e[1], ox + hx, oy + hy, .88); P('mao', ox + hx, oy + hy, Math.atan2(hx - e[0], -(hy - e[1])), l < 0 ? 1 : -1, 1); maos[i] = W(ox + hx, oy + hy, c.getTransform());
    }
    c.restore(); this.pt = { topo: W(0, -TOPO[n]), nariz: W(0, .22), maos };
  }
  chapeu(c, A) {
    if (!this.tampa) return; const s = A.pecas[this.tampa], e = lim(this.tampaT / .18, 0, 1), y = -TOPO[this.nome], k = { peixe: .5, pato: .5, gosma: .86, espuma: .9 }[this.tampa] * e, baixo = { peixe: -.16, pato: -.28, gosma: .2, espuma: .22 }[this.tampa];
    c.save(); c.translate(0, y + baixo); if (this.tampa === 'peixe') c.rotate(Math.sin(this.tampaT * 9) * .25 * Math.max(.15, 1 - this.tampaT / 3)); c.scale(k, k * (1 + .2 * Math.sin(this.tampaT * 14) * Math.exp(-this.tampaT * 4))); c.drawImage(s.im, s.x, s.y, s.w, s.h); c.restore();
  }
  rosto(c, A) {
    const R = ROSTO[this.nome], cara = this.cara, fecha = this.pisca < 0 && cara !== 'segura' && cara !== 'susto', ri = cara === 'rindo', molh = cara === 'molhado'; c.lineCap = 'round'; c.lineJoin = 'round';
    c.globalAlpha = (cara === 'segura' ? .75 : .42) * (1 - this.pedra * .8); for (const l of [-1, 1]) c.drawImage(A.bochecha, l * (R.ox + .24) - .2, R.by - .32, .4, .3); c.globalAlpha = 1;
    for (const l of [-1, 1]) {
      const x = l * R.ox, y = R.oy; c.strokeStyle = this.nome === 'panda' && (ri || fecha || molh) ? '#fff' : '#3a2430'; c.lineWidth = .062;
      if (ri || fecha) { c.beginPath(); if (fecha && !ri) { c.moveTo(x - R.r * .8, y); c.quadraticCurveTo(x, y + R.r * .35, x + R.r * .8, y); } else { c.moveTo(x - R.r * .85, y + R.r * .3); c.quadraticCurveTo(x, y - R.r * 1.1, x + R.r * .85, y + R.r * .3); } c.stroke(); continue; }
      if (molh) { c.beginPath(); c.moveTo(x - l * R.r * .7, y - R.r * .6); c.lineTo(x + l * R.r * .4, y); c.lineTo(x - l * R.r * .7, y + R.r * .6); c.scale(1, 1); c.stroke(); continue; }
      const k = cara === 'segura' || cara === 'susto' ? 1.18 : 1, r = R.r * k; c.fillStyle = 'rgba(40,20,30,.25)'; c.beginPath(); c.ellipse(x, y + .02, r * 1.1, r * 1.18, 0, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, r, r * 1.08, 0, 0, 7); c.fill();
      const ir = r * (cara === 'segura' ? .46 : cara === 'susto' ? .36 : .68), fx = x + this.ol.x * (r - ir) * .95, fy = y + this.ol.y * (r - ir) * .95; c.fillStyle = '#2a1822'; c.beginPath(); c.arc(fx, fy, ir, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(fx - ir * .32, fy - ir * .38, ir * .34, 0, 7); c.fill(); c.globalAlpha = .7; c.beginPath(); c.arc(fx + ir * .35, fy + ir * .35, ir * .16, 0, 7); c.fill(); c.globalAlpha = 1;
      if (cara === 'segura' || cara === 'susto') { c.lineWidth = .055; c.beginPath(); c.moveTo(x - r * .7 * l, y - r * 1.55); c.quadraticCurveTo(x, y - r * 1.85, x + r * .75 * l, y - r * 1.35); c.stroke(); }
    }
    const y = R.by, w = R.bw; c.strokeStyle = '#5a2335'; c.lineWidth = .058;
    if (cara === 'segura') { c.beginPath(); for (let i = 0; i <= 10; i++) c.lineTo((i / 10 - .5) * w * 1.1, y + Math.sin(i * 1.9 + this.t * 11) * .025); c.stroke(); }
    else if (cara === 'susto') { c.fillStyle = '#6b1f35'; c.beginPath(); c.ellipse(0, y + .06, w * .36, .15, 0, 0, 7); c.fill(); }
    else if (molh) { c.beginPath(); c.moveTo(-w * .6, y + .1); c.quadraticCurveTo(0, y - .1, w * .6, y + .1); c.stroke(); c.fillStyle = '#ff7f9c'; c.beginPath(); c.ellipse(w * .25, y + .1, .075, .12, .1, 0, 7); c.fill(); }
    else { const ab = ri ? .3 : .17 + Math.max(0, Math.sin(this.t * 5)) * .05; c.fillStyle = '#7a1f38'; c.beginPath(); c.moveTo(-w, y - .03); c.quadraticCurveTo(0, y + .05, w, y - .03); c.quadraticCurveTo(w * .7, y + ab * 1.25, 0, y + ab * 1.25); c.quadraticCurveTo(-w * .7, y + ab * 1.25, -w, y - .03); c.fill(); c.save(); c.clip(); c.fillStyle = '#ff7f9c'; c.beginPath(); c.ellipse(0, y + ab * 1.25, w * .55, ab * .5, 0, 0, 7); c.fill(); c.restore(); }
  }
}
