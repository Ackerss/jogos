// Mede o corpo de UMA criança: quanto ela dança e quanto ela treme na hora da estátua. Conta pura, testada em tests/.
// s = o que o corpo.js devolve (medidas em larguras de ombro, já espelhadas).
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
// Quanto cada parte pode mexer sem contar como "se mexeu". Criança de 4 anos balança bastante: é folgado de propósito.
const FOLGA = { cx: .30, drop: .24, tilt: .17, head: .26, mao: .56, cot: .5 };
export class Movimento {
  constructor() { this.zera(); this.jeito = 1; }
  zera() { this.s = null; this.t = null; this.visto = -1e9; this.desde = null; this.danca = 0; this.vel = 0; this.ancora = null; this.nivel = 0; this.c0 = null; this.um = 0; this.dois = 0; this.ultY = [0, 0]; }
  get presente() { return this.desde !== null; }
  vivo(t, folga = 800) { return t - this.visto < folga; }
  le(s, t) {
    const dt = this.t === null ? .04 : lim((t - this.t) / 1000, .001, .7), a = this.s;
    if (!this.vivo(t, 2500)) { this.desde = t; this.c0 = s.cx; this.danca = 0; }
    this.t = t; this.visto = t; this.s = s;
    // o meio dela: aprende devagar, para o bichinho não fugir da tela
    this.c0 += (s.cx - this.c0) * (1 - Math.exp(-dt / (Math.abs(s.cx - this.c0) > 1.8 ? .7 : 9)));
    if (a && dt < .6) {
      let v = Math.abs(s.cx - a.cx) * 1.3 + Math.abs(s.drop - a.drop) * 1.6 + Math.abs(s.tilt - a.tilt) * 2 + Math.abs(s.head - a.head) * .7;
      s.maos.forEach((m, i) => { const b = a.maos[i]; if (m.ok && b.ok) v += Math.min(.5, Math.hypot(m.x - b.x, m.y - b.y)) * .55; });
      v /= dt; this.vel += (v - this.vel) * (1 - Math.exp(-dt / .18));
      const e = lim((this.vel - .25) / 1.9, 0, 1); this.danca += (e - this.danca) * (1 - Math.exp(-dt / (e > this.danca ? .35 : 1.1)));
    }
    // gestos do começo: dois braços para cima começa, um braço troca de bichinho
    const [A, B] = s.maos, ca = A.ok && A.y < -.25, cb = B.ok && B.y < -.25;
    this.dois = ca && cb ? this.dois + dt : 0; this.um = (ca && B.y > .25) || (cb && A.y > .25) ? this.um + dt : 0;
    if (this.ancora) this.treme(s, dt);
    return this;
  }
  // começou a estátua: guarda a pose
  prende() { const s = this.s; this.nivel = 0; this.cheio = 0; this.ancora = s ? JSON.parse(JSON.stringify(s)) : null; }
  solta() { this.ancora = null; this.nivel = 0; this.cheio = 0; }
  treme(s, dt) {
    const a = this.ancora, d = [Math.abs(s.cx - a.cx) / FOLGA.cx, Math.abs(s.drop - a.drop) / FOLGA.drop, Math.abs(s.tilt - a.tilt) / FOLGA.tilt, Math.abs(s.head - a.head) / FOLGA.head];
    s.maos.forEach((m, i) => { const b = a.maos[i];
      if (m.ok && b.ok) { d.push(Math.hypot(m.x - b.x, m.y - b.y) / FOLGA.mao, Math.hypot(m.ex - b.ex, m.ey - b.ey) / FOLGA.cot); } else if (m.ok && !b.ok) a.maos[i] = { ...m }; }); // a mão reapareceu: recomeça dali, sem culpa
    d.sort((x, y) => y - x); const bruto = (d[0] * .8 + d[1] * .3) / this.jeito;
    this.nivel += (bruto - this.nivel) * (1 - Math.exp(-dt / .13));
    // braço cansado que desce devagar não conta
    const k = 1 - Math.exp(-dt / 5); for (const c of ['cx', 'drop', 'tilt', 'head']) a[c] += (s[c] - a[c]) * k; a.maos.forEach((b, i) => { const m = s.maos[i]; if (m.ok && b.ok) for (const c of ['x', 'y', 'ex', 'ey']) b[c] += (m[c] - b[c]) * k; });
    this.cheio = this.nivel >= 1 ? (this.cheio || 0) + dt : 0;
  }
  get mexeu() { return this.cheio > .16; }
  // fica mais fácil para quem molhou, um pouquinho mais difícil para quem ficou parado
  ajusta(molhou) { this.jeito = lim(this.jeito * (molhou ? 1.22 : .94), .8, 1.9); }
}
