// Quem está brincando? Segue até 3 pessoas e dá a vez a no máximo 2. A primeira entra só por aparecer; a segunda entra levantando a mão.
import { Corpo, escreveCorpo } from './corpo.js';
const vis = (p, v) => p && Number.isFinite(p.x) && (p.visibility ?? 1) >= v;
const mede = (p, a) => ({ p, x: (p[11].x + p[12].x) / 2, y: (p[11].y + p[12].y) / 2, topo: p[0]?.y ?? p[11].y, h: Math.max(.02, Math.hypot((p[11].x - p[12].x) * a, p[11].y - p[12].y), .85 * ((p[11].y + p[12].y) / 2 - (p[0]?.y ?? 1))) });
const adulto = (a, b) => a.h > b.h * 1.05 && b.topo - a.topo > .8 * b.h;
export class Grupo {
  constructor() { this.zera(); }
  zera() { this.g = []; this.vaga = [null, null]; this.t = null; }
  le(poses, t, a) {
    const dt = this.t === null ? 0 : Math.min(.3, (t - this.t) / 1000); this.t = t; let L = (poses || []).filter(p => vis(p[11], .4) && vis(p[12], .4)).map(p => mede(p, a)).filter(o => o.h > .04).sort((x, y) => y.h - x.h);
    L = L.filter((o, i) => !L.slice(0, i).some(q => Math.hypot((o.x - q.x) * a, o.y - q.y) < .55 * q.h)); // a mesma pessoa lida duas vezes
    const pares = []; for (const g of this.g) for (const o of L) { const d = Math.hypot((o.x - g.x) * a, o.y - g.y) / g.h, k = o.h / g.h; if (d < 1.5 + (t - g.t) / 350 && k > .5 && k < 2) pares.push([d, g, o]); }
    pares.sort((x, y) => x[0] - y[0]); const ja = new Set(); for (const [, g, o] of pares) if (!ja.has(g) && !ja.has(o)) { ja.add(g); ja.add(o); Object.assign(g, o, { t, cara: o.p }); }
    for (const o of L) if (!ja.has(o) && this.g.length < 4) this.g.push({ ...o, t, t0: t, cara: o.p, corpo: new Corpo(), sobe: 0, mexeu: -1e9 });
    for (const g of this.g) {
      if (g.t !== t) g.cara = null; g.r = g.corpo.le(g.cara, t, a); const m = g.r.s?.maos; const alta = m && g.r.estado === 'vendo' && m.some(q => q.ok && q.y < -.1);
      g.sobe = Math.max(0, Math.min(1, g.sobe + (alta ? dt : -dt * .7))); if (alta) g.mexeu = t;
    }
    this.g = this.g.filter(g => t - g.t < (this.vaga.includes(g) ? 3500 : 900)); this.vaga = this.vaga.map(g => this.g.includes(g) ? g : null);
    const fora = () => this.g.filter(g => !this.vaga.includes(g) && g.cara && t - g.t0 > 450), nota = g => g.h * 6 - Math.abs(g.x - .5) * .8 + (this.g.some(o => o !== g && adulto(g, o)) ? -3 : 0) + g.sobe;
    if (!this.vaga[0] && !this.vaga[1]) { const c = fora().sort((x, y) => nota(y) - nota(x))[0]; if (c) this.vaga[0] = c; }
    else {
      const quer = fora().filter(g => g.sobe > .4).sort((x, y) => nota(y) - nota(x))[0], i = this.vaga.indexOf(null);
      if (quer) { if (i >= 0) { const o = this.vaga[1 - i]; if (quer.h > o.h * .42) this.vaga[i] = quer; } else { const k = this.vaga.findIndex(v => adulto(v, quer)); if (k >= 0) this.vaga[k] = quer; } }
      // entrou sem querer (adulto no sofá, por exemplo) e não mexe os braços: devolve a vaga
      if (this.vaga[0] && this.vaga[1]) for (const k of [0, 1]) { const v = this.vaga[k], o = this.vaga[1 - k]; if (v && o && t - v.mexeu > (adulto(v, o) ? 7000 : 18000) && t - o.mexeu < 4000) { v.sobe = 0; this.vaga[k] = null; } }
    }
    return this.vaga;
  }
  texto() { return this.vaga.map(g => g?.r?.s && g.r.estado === 'vendo' ? escreveCorpo(g.r.s) : '').join('|'); }
}
