// Transforma o corpo visto pela câmera em comandos do carrinho. Conta pura, testada em tests/.
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export class Controle {
  constructor() { this.zera(); }
  zera() { this.c0 = null; this.x = 0; this.asas = 0; this.baixo = 0; this.t = null; this.pose = { x: 0, baixo: 0, maos: [{ x: -.3, y: 1.1 }, { x: .3, y: 1.1 }] }; this.visto = -1e9; this.sobe = 0; this.t0 = 0; this.um = this.voou = this.solto = 0; this.travaBuz = false; this.pulsos = 0; this.buzina = 0; this.aprende = false; this.cru = 0; }
  // s = o que o corpo.js devolve (medidas em larguras de ombro, já espelhado)
  le(s, t) {
    const dt = this.t === null ? .03 : lim((t - this.t) / 1000, 0, .3); this.t = t; if (!s) return this; if (t - this.visto > 700) {
      this.um = this.voou = this.sobe = this.asas = this.buzina = 0;
      this.travaBuz = false;
      if (t - this.visto > 2500) this.c0 = null;
    } this.visto = t;
    // centro do corpo: aprende sozinho onde a criança está sentada
    if (this.c0 === null) this.c0 = s.cx; const reto = Math.abs(s.tilt - this.t0) < .12, longe = Math.abs(s.cx - this.c0); this.c0 += (s.cx - this.c0) * (1 - Math.exp(-dt / (longe > 1.6 ? .8 : this.aprende && reto ? 1.6 : this.aprende ? 3.2 : !reto ? 22 : longe > .2 ? 11 : 5)));
    // celular torto ou criança encostada de lado: aprende devagar qual é o reto dela
    // (antes da corrida aprende depressa)
    this.t0 = lim(this.t0 + (lim(s.tilt, this.t0 - .2, this.t0 + .2) - this.t0) * (1 - Math.exp(-dt / (this.aprende ? Math.abs(s.tilt - this.t0) > .17 ? 3.2 : 1.3 : 16))), -.38, .38);
    this.cru = s.tilt - this.t0; const bruto = (s.tilt - this.t0) * 1.05 + lim(s.cx - this.c0, -.8, .8) * .62 + s.head * .22, m = Math.max(0, Math.abs(bruto) - .045); this.x = lim(Math.sign(bruto) * m / .38, -1, 1);
    // Uma mão escondida não pode transformar uma buzinada em voo.
    // Só sustenta o voo se as duas já o iniciaram juntas.
    const [a, b] = s.maos;
    const A = a.y < -.18, B = b.y < -.18;
    const alto = (A && B) || (this.asas && ((A && !b.ok) || (B && !a.ok)));
    this.sobe = lim(this.sobe + (alto ? dt / .09 : -dt / .16), 0, 1);
    this.asas = this.sobe > .5 ? 1 : 0;
    this.voou = this.asas ? .32 : Math.max(0, this.voou - dt);
    // Pequena histerese para a mão que oscila perto do ombro.
    const limiar = this.um || this.travaBuz ? -.10 : -.20;
    const soUm = !alto && !this.voou && (
      (a.y < limiar && (!b.ok || b.y > -.04)) ||
      (b.y < limiar && (!a.ok || a.y > -.04)));
    const passo = Math.min(dt, .10);
    this.solto = soUm ? 0 : this.solto + passo;
    if (this.solto > .12) this.travaBuz = false;
    this.um = soUm ? this.um + passo : Math.max(0, this.um - passo * 2);
    if (this.um >= (a.ok && b.ok ? .34 : .22) && soUm && !this.travaBuz) {
      this.travaBuz = true; this.pulsos++;
    }
    this.buzina = this.travaBuz && soUm ? 1 : 0;
    this.baixo = s.drop > (this.baixo ? .2 : .32) && !this.asas ? 1 : 0;
    this.pose = { x: this.x, baixo: this.baixo, maos: s.maos.map((q, i) => ({ x: q.x, y: q.y })) }; return this;
  }
  // na contagem só aprende postura quase reta, ou a volta para o reto de verdade: inclinar de brincadeira não vira o novo "reto"
  podeAprender() { return Math.abs(this.cru) < .12 || Math.abs(this.cru + this.t0) < Math.abs(this.t0); }
  vivo(t, folga = 700) { return t - this.visto < folga; }
}
// Junta os pilotos num comando só: a direção é a média, as asas abrem com qualquer um.
export function junta(L, t) { const v = L.filter(c => c.vivo(t)); if (!v.length) return null; return { x: v.reduce((a, c) => a + c.x, 0) / v.length, asas: v.some(c => c.asas) ? 1 : 0, baixo: v.some(c => c.baixo) ? 1 : 0, vivo: true }; }
