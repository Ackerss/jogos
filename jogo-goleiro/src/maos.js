// Transforma o corpo visto pela câmera no goleiro da TV: onde estão as luvas, os cotovelos e a cabeça, em pontos da tela.
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), S = { um: 470, dois: 400 };
export class Goleiro {
  constructor(j = 0) { this.j = j; this.dois = false; this.palco = ''; this.zera(); }
  zera() { this.c0 = null; this.visto = -1e9; this.t = null; this.cx = 0; this.sobe = 0; this.tilt = 0; this.tec = -1e9; const b = this.base; this.corpo = { x: b, y: 850, ang: 0 }; this.maos = [-1, 1].map(l => ({ x: b + l * 260, y: 980, ex: b + l * 200, ey: 960, ax: b + l * 260, ay: 980, aex: b + l * 200, aey: 960, vx: 0, vy: 0, visto: -1e9, lado: l, j: this.j, aperta: 0 })); }
  // na abertura e no fim ele sai do meio para não cobrir os botões
  get base() { return { titulo: this.dois ? [1130, 1620] : [1240, 1240], fim: this.dois ? [330, 850] : [640, 640] }[this.palco]?.[this.j] ?? (this.dois ? this.j ? 1400 : 520 : 960); }
  get meia() { return this.dois ? 76 : 92; } // do pescoço ao ombro
  le(s, t) {
    if (!s) return; const dt = this.t === null ? .03 : lim((t - this.t) / 1000, 0, .3); this.t = t; if (t - this.visto > 2500) this.c0 = null; this.visto = t;
    if (this.c0 === null) this.c0 = s.cx; this.c0 += (s.cx - this.c0) * (1 - Math.exp(-dt / (Math.abs(s.cx - this.c0) > 1.4 ? 1 : 7))); // aprende sozinho onde a criança está
    this.cx = lim(s.cx - this.c0, -1.1, 1.1); this.sobe = s.jump * 110 - s.drop * 190; this.tilt = s.tilt; const e = S[this.dois ? 'dois' : 'um'], X = this.base + this.cx * (this.dois ? 170 : 330), Y = 850 - this.sobe;
    s.maos.forEach((m, i) => {
      const h = this.maos[i]; if (m.ok) h.visto = t; else if (t - h.visto < 1200) return; // braço cruzado some para a câmera: a luva espera no lugar
      const ox = X + h.lado * this.meia; h.ax = lim(ox + m.x * e, 70, 1850); h.ay = lim(Y + m.y * e, 70, 1130); h.aex = ox + m.ex * e; h.aey = Y + m.ey * e;
    });
  }
  // sem câmera: um ponto só (setas ou mouse) leva as duas luvas
  aponta(x, y, t) { this.tec = t; this.maos.forEach(h => { h.ax = lim(x + h.lado * 95, 70, 1850); h.ay = y; const ox = this.base + h.lado * this.meia; h.aex = (ox + h.ax) / 2 + h.lado * 60; h.aey = (850 + h.ay) / 2 + 40; }); this.cx = lim((x - this.base) / 900, -1, 1); this.sobe = 0; }
  vivo(t, folga = 900) { return t - this.visto < folga; }
  ativo(t) { return this.vivo(t, 1600) || t - this.tec < 6000; }
  quadro(dt) {
    const k = 1 - Math.exp(-dt * 26), k2 = 1 - Math.exp(-dt * 12), c = this.corpo, tx = this.base + this.cx * (this.dois ? 170 : 330); c.x += (tx - c.x) * k2; c.y += (850 - this.sobe - c.y) * k2; c.ang += (lim(this.tilt, -.5, .5) * .6 - c.ang) * k2;
    for (const h of this.maos) { const x = h.x, y = h.y; h.x += (h.ax - h.x) * k; h.y += (h.ay - h.y) * k; h.ex += (h.aex - h.ex) * k; h.ey += (h.aey - h.ey) * k; if (dt > 0) { h.vx = (h.x - x) / dt; h.vy = (h.y - y) / dt; } h.aperta = Math.max(0, h.aperta - dt * 2.2); }
  }
  get cabeca() { const e = this.dois ? .85 : 1; return { x: this.corpo.x + Math.sin(this.corpo.ang) * 150, y: this.corpo.y - 130 * e, r: 88 * e, j: this.j }; }
}
