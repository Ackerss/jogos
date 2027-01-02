// Desenha tudo que se mexe numa tela só (o fundo é uma imagem parada atrás). Só colagem de figuras: nada de luz ou sombra em tempo real.
import { fig, MINI } from './figuras.js';
import { FOCO, HOR } from './regras.js';
const TAM = { bola: 2.06, ouro: 2.06, torta: 2.3, ovo: 2.1, neve: 2.1, bexiga_a: 2.5, bexiga_r: 2.5, melancia: 2.15, praia: 2.05 }, MAN = { torta: 1.25, galinha: 1.3, ovo: 1.15, neve: 1.25, melancia: 1.25, agua: 1.35 };
export class Desenho {
  constructor(cv) { this.cv = cv; this.c = cv.getContext('2d', { alpha: true, desynchronized: false }); this.P = []; this.nivel = 0; this.trem = 0; this.t = 0; this.ajusta(); }
  ajusta() { const [w, h] = [[1920, 1080], [1600, 900], [1280, 720], [960, 540]][this.nivel]; if (this.cv.width !== w) { this.cv.width = w; this.cv.height = h; } this.k = w / 1920; }
  fig(im, x, y, w, h = w, ang = 0, a = 1) { const c = this.c; if (!im || w < 1) return; if (a !== 1) c.globalAlpha = a; if (ang) { c.save(); c.translate(x, y); c.rotate(ang); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); } else c.drawImage(im, x - w / 2, y - h / 2, w, h); if (a !== 1) c.globalAlpha = 1; }
  solta(x, y, n, tipos, { v = 620, g = 1100, r = 26, vida = .8, sobe = 240 } = {}) { for (let i = 0; i < n && this.P.length < 110; i++) { const a = Math.random() * 6.283, q = v * (.35 + Math.random() * .75); this.P.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - sobe, g, r: r * (.6 + Math.random() * .8), t: 0, vida: vida * (.7 + Math.random() * .6), im: tipos[i % tipos.length], a: a, w: (Math.random() - .5) * 9 }); } }
  voa(o) { this.P.push({ t: 0, a: 0, w: 0, g: 0, vx: 0, vy: 0, ...o }); } // figura grande com destino próprio
  fundo(quem, t) {
    const c = this.c; for (const q of [...quem].sort((a, b) => b.d - a.d)) {
      const k = FOCO / q.d * 1.2, chao = HOR + FOCO * 1.5 / q.d, x = 960 + FOCO * q.x / q.d, tom = q.tomba ? Math.min(1, q.tomba / 1.1) : 0; let ang = 0, y = 0, sx = 1, sy = 1;
      if (q.b === 'canhao') { const rec = q.pose === 'chuta' ? Math.max(0, 1 - (t - (q.ate - .55)) / .35) : 0, tr = q.arma ? Math.sin(t * 60) * 4 : 0; if (tom) { y = -Math.sin(tom * 3.14) * 260; ang = tom * 6.28; } this.fig(MINI.sombra, x, chao - 6, k * 1.9, k * .42); this.fig(fig('canhao'), x + tr, chao - k * .80 + y + rec * 18, k * 1.9 * (1 + rec * .1), k * 1.9 * (1 - rec * .12), ang); continue; }
      if (tom) { y = -Math.sin(tom * 3.14) * 330; ang = tom * 6.28 * (q.x < 0 ? -1 : 1); } else if (q.pose === 'festa') { y = -Math.abs(Math.sin(t * 9)) * 42; ang = Math.sin(t * 9) * .1; } else if (q.pose === 'prepara') { const b = Math.abs(Math.sin(t * 11)); y = -b * 14; sy = 1 - b * .04; ang = Math.sin(t * 11) * .05; } else if (q.pose === 'triste') ang = Math.sin(t * 7) * .05; else { const b = Math.sin(t * 3.2 + q.x * 2); sy = 1 + b * .018; sx = 1 - b * .012; }
      this.fig(MINI.sombra, x, chao, k * 1.25 * (1 + y / 900), k * .3, 0, 1); const h = 2.2 * k; if (ang) { c.save(); c.translate(x, chao + y - (tom ? h * .45 : 0)); c.rotate(ang); c.drawImage(fig(`${q.b}_${q.pose}`), -h / 2, -h * .955 + (tom ? h * .45 : 0), h, h); c.restore(); } else c.drawImage(fig(`${q.b}_${q.pose}`), x - h * sx / 2, chao + y - h * sy * .955, h * sx, h * sy);
    }
  }
  coisa(o) {
    const c = this.c, n = o.tipo; if (n === 'bola' || n === 'ouro') { const im = fig(n), L = im.width / 10, q = Math.floor(((o.ang * 1.6 + o.t * 9) % 10 + 10) % 10), w = o.r * 2.06; if (n === 'ouro') this.fig(MINI.brilho, o.x, o.y, o.r * 4.2, o.r * 4.2, 0, .75); c.drawImage(im, q * L, 0, L, L, o.x - w / 2, o.y - w / 2, w, w); return; }
    if (n === 'galinha') { const q = [0, 1, 2, 3, 2, 1][Math.floor(o.t * 15) % 6]; this.fig(fig('galinha_' + q), o.x, o.y, o.r * 5.0, o.r * 5.0, Math.sin(o.t * 5) * .13); return; }
    if (n === 'bexiga') { o.cor ||= Math.random() < .5 ? 'bexiga_a' : 'bexiga_r'; const b = Math.sin(o.t * 18) * .06; this.fig(fig(o.cor), o.x, o.y, o.r * 2.5 * (1 + b), o.r * 2.5 * (1 - b), Math.sin(o.t * 4) * .3); return; }
    this.fig(fig(n), o.x, o.y, o.r * TAM[n], o.r * TAM[n], n === 'torta' ? Math.sin(o.t * 6) * .25 : o.ang);
  }
  alvo(o) { if (o.cai || o.fase !== 'voa') return; const p = o.p, r = 92, n = (o.j || 0) + 1, e = .35 + .65 * Math.min(1, p * 4); this.fig(MINI['mira' + n], o.tx, o.ty, r * 2, r * 2, 0, e); this.fig(MINI['anel' + n], o.tx, o.ty, 2.3 * (r + (1 - p) * 190), 2.3 * (r + (1 - p) * 190), 0, e); }
  goleiro(g, frente) {
    const c = this.c, n = g.j + 1, b = g.corpo, e = g.dois ? .85 : 1, D = 480 * e, ca = Math.cos(b.ang), sa = Math.sin(b.ang);
    if (!frente) { const im = fig('costas_' + n), h = im.height; c.save(); c.translate(b.x + sa * 40, b.y - 26 * e); c.rotate(b.ang); c.drawImage(im, 0, h * .9, im.width, h * .095, -D / 2, D * .39, D, 330); c.drawImage(im, 0, 0, im.width, h * .9, -D / 2, -D / 2, D, D * .9); c.restore(); return; } // a barra da camisa estica até o pé da tela
    for (const h of g.maos) {
      const ox = b.x + h.lado * 92 * e * ca, oy = b.y + 8 + h.lado * 92 * e * sa, L = Math.hypot(h.x - h.ex, h.y - h.ey) || 1, pu = 78 * e, px = h.x - (h.x - h.ex) / L * Math.min(pu, L * .8), py = h.y - (h.y - h.ey) / L * Math.min(pu, L * .8), w = 76 * e;
      this.fig(fig('junta_' + n), ox, oy, w * 1.12); this.tubo(n, ox, oy, h.ex, h.ey, w * 1.05, w * .98); this.fig(fig('junta_' + n), h.ex, h.ey, w); this.tubo(n, h.ex, h.ey, px, py, w * .98, w * .9);
      let a = Math.atan2(h.x - h.ex, -(h.y - h.ey)); if (Math.abs(a) > 2.2) a = Math.sign(a) * 2.2; const s = 318 * e * (1 + h.aperta * .22); c.save(); c.translate(h.x, h.y); c.rotate(a * .9); if (h.lado < 0) c.scale(-1, 1); c.drawImage(fig('luva_' + n + (h.aperta > .35 ? 'f' : '')), -s / 2 - s * .041, -s / 2 - s * .097, s, s); c.restore();
    }
  }
  tubo(n, x0, y0, x1, y1, w) { const c = this.c, L = Math.hypot(x1 - x0, y1 - y0); if (L < 4) return; c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0) - Math.PI / 2); c.drawImage(fig('manga_' + n), -w / 2, 0, w, L + 2); c.restore(); }
  // manchas na tela: cada uma tem a própria folha, que a mão vai apagando
  mancha(m) {
    const q = m.r * 2 * MAN[m.tipo], im = m.tipo === 'agua' ? MINI.poca : fig(m.tipo === 'torta' ? (m.v ||= Math.random() < .5 ? 'splat_1' : 'splat_2') : { galinha: 'gal_vidro', ovo: 'frito', neve: 'splat_n', melancia: 'splat_m' }[m.tipo]);
    if (!m.cv) { m.cv = document.createElement('canvas'); m.cv.width = m.cv.height = 360; m.g = m.cv.getContext('2d'); m.g.drawImage(im, 0, 0, 360, 360); m.q = q; }
    const e = m.t < .16 ? .55 + m.t / .16 * .6 : 1 + Math.max(0, .15 - (m.t - .16) * .6), sai = m.fim ? 0 : m.tipo === 'galinha' ? Math.min(1, 6 - m.t) : m.t > 8 ? 9 - m.t : 1, tr = m.tipo === 'galinha' ? Math.sin(m.t * 24) * 3 * Math.max(0, 1 - m.t / 3) : 0; this.fig(m.cv, m.x + tr, m.y, q * e * (m.tipo === 'galinha' ? 1 + Math.sin(m.t * 5) * .03 : 1), q * e, 0, Math.max(0, sai));
  }
  apaga(m, h) { if (!m.g || m.tipo === 'galinha') return; const k = 360 / m.q, c = m.g, x = (h.x - m.x) * k + 180, y = (h.y - m.y) * k + 180; c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(x, y, 112 * k, 0, 7); c.fill(); }
  gigante(g) { const im = fig(g.tipo), d = g.r * TAM[g.tipo]; this.fig(im, g.x, g.y, d, d, g.tipo === 'torta' ? Math.sin(g.ang) * .3 : g.ang); }
  quadro(dt, { jogo, goleiros, enfeite }) {
    const c = this.c; this.t += dt; this.trem = Math.max(0, this.trem - dt * 2.4); c.setTransform(this.k, 0, 0, this.k, 0, 0); c.clearRect(0, 0, 1920, 1080); if (this.trem > 0) c.translate(Math.sin(this.t * 71) * this.trem * 16, Math.cos(this.t * 83) * this.trem * 12);
    if (jogo) { this.fundo(jogo.quem, jogo.t); const V = jogo.coisas.filter(o => o.fase === 'voa').sort((a, b) => (b.d || 2) - (a.d || 2)); for (const o of V) if (!o.cai) this.fig(MINI.sombra, o.x, o.chao, o.r * 2.4, o.r * .8, 0, .8); for (const g of goleiros) this.goleiro(g, false); for (const o of V) this.alvo(o); if (jogo.gig && jogo.parte === 'gig') this.gigante(jogo.gig); for (const o of V) this.coisa(o); } else for (const g of goleiros) this.goleiro(g, false);
    enfeite?.(this); for (const g of goleiros) this.goleiro(g, true);
    for (const p of this.P) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; const k = p.t / p.vida, a = k > .7 ? Math.max(0, (1 - k) / .3) : 1; if (p.desenha) p.desenha(this, p, k, a); else this.fig(MINI[p.im] || fig(p.im), p.x, p.y, p.r * 2 * (p.cresce ? 1 + p.cresce * k : 1), undefined, p.a + p.w * p.t, a); } this.P = this.P.filter(p => p.t < p.vida);
    if (jogo) for (const m of jogo.manchas) this.mancha(m);
    if (jogo?.manchas.length) for (const g of goleiros) this.maosPorCima(g);
  }
  // luva por cima da sujeira, para ver a mão limpando
  maosPorCima(g) { const c = this.c, e = g.dois ? .85 : 1; for (const h of g.maos) { const s = 318 * e, a = Math.atan2(h.x - h.ex, -(h.y - h.ey)); c.save(); c.translate(h.x, h.y); c.rotate(Math.max(-2, Math.min(2, a)) * .9); if (h.lado < 0) c.scale(-1, 1); c.drawImage(fig('luva_' + (g.j + 1)), -s / 2 - s * .041, -s / 2 - s * .097, s, s); c.restore(); } }
}
