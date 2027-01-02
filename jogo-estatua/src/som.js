// Sons: efeitos feitos na hora e músicas em arquivo. A música sabe a batida e freia como disco de vinil.
import LOOPS from './loops.json';
const B = new URL('./', document.baseURI).href, BPM = { baile: 126, forro: 115.7, disco: 121.9 };
export class Som {
  constructor() { this.musica = true; this.buf = new Map(); this.nome = ''; this.t0 = 0; }
  acorda() {
    if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A({ latencyHint: 'interactive' }); const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -12; cmp.ratio.value = 5; cmp.connect(c.destination); this.geral = c.createGain(); this.geral.connect(cmp); this.gM = c.createGain(); this.gM.gain.value = .5; this.gM.connect(this.geral); this.gE = c.createGain(); this.gE.gain.value = .8; this.gE.connect(this.geral); this.gV = c.createGain(); this.gV.gain.value = 1.3; this.gV.connect(cmp); const n = c.sampleRate * 2, r = this.ru = c.createBuffer(1, n, c.sampleRate), d = r.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
    if (this.c.state !== 'running') this.c.resume().then(() => this.nome && !this.src && this.toca(this.nome)).catch(() => {}); return this.c.state === 'running';
  }
  get mudo() { return !this.c || this.c.state !== 'running'; }
  async carrega(u) { if (!this.buf.has(u)) this.buf.set(u, fetch(B + u).then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error(u))).then(a => new Promise((ok, no) => this.c.decodeAudioData(a, ok, no))).catch(e => { this.buf.delete(u); throw e; })); return this.buf.get(u); }
  // toca do começo; a batida certa vem de batida()
  async toca(nome, vol = 1) {
    this.nome = nome; if (!this.c) return; const b = await this.carrega('musica/' + nome + '.mp3').catch(() => null); if (!b || this.nome !== nome) return; this._solta(.12); const c = this.c, s = c.createBufferSource(), g = c.createGain(), L = LOOPS[nome]; s.buffer = b; s.loop = true; s.loopStart = L.ini; s.loopEnd = L.fim; g.gain.value = 0; g.gain.setTargetAtTime(vol, c.currentTime, .03); s.connect(g).connect(this.gM); s.start(0, L.ini); this.src = s; this.srcG = g; this.t0 = c.currentTime + (c.outputLatency || 0); this.bpm = BPM[nome];
  }
  _solta(k) { const s = this.src; if (!s) return; const t = this.c.currentTime; this.srcG.gain.setTargetAtTime(0, t, k); s.stop(t + k * 6); this.src = null; }
  // a música para de repente, com o risco do disco
  freia() { const s = this.src; this.nome = ''; if (!s) return; const t = this.c.currentTime; s.playbackRate.setValueAtTime(1, t); s.playbackRate.linearRampToValueAtTime(.12, t + .32); this.srcG.gain.setValueAtTime(1, t + .2); this.srcG.gain.linearRampToValueAtTime(0, t + .36); s.stop(t + .4); this.src = null; this.risco(); }
  risco() { if (this.mudo) return; [[0, 500, 2600], [.11, 2400, 420], [.24, 600, 1900]].forEach(([q, a, b]) => this.sopro(.13, a, b, .9, 3, q)); }
  get batida() { return this.src && this.c ? (this.c.currentTime - this.t0) * this.bpm / 60 : performance.now() / 500; }
  move(falando) { if (this.mudo) return; this.gM.gain.setTargetAtTime(this.musica ? (falando ? .2 : .55) : 0, this.c.currentTime, falando ? .07 : .4); }
  nota(f, d = .3, { tipo = 'sine', v = .2, quando = 0, sobe = 0, a = .005 } = {}) { const c = this.c, t = c.currentTime + quando, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (sobe) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * sobe), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(this.gE); o.start(t); o.stop(t + d + .03); }
  sopro(d, f0, f1, v = .3, q = 1, quando = 0) { const c = this.c, t = c.currentTime + quando, s = c.createBufferSource(), fi = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ru; fi.type = 'bandpass'; fi.Q.value = q; fi.frequency.setValueAtTime(f0, t); fi.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .25); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(fi).connect(g).connect(this.gE); s.start(t, Math.random()); s.stop(t + d + .05); }
  toim(q = 0, m = 1) { if (this.mudo) return; const c = this.c, t = c.currentTime + q, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190 * m, t); o.frequency.exponentialRampToValueAtTime(340 * m, t + .5); l.frequency.setValueAtTime(24, t); l.frequency.linearRampToValueAtTime(11, t + .5); lg.gain.value = 75 * m; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.34, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + .55); o.connect(g).connect(this.gE); o.start(t); l.start(t); o.stop(t + .6); l.stop(t + .6); }
  sino(f, v = .2, quando = 0) { this.nota(f, .55, { v, quando }); this.nota(f * 2.76, .22, { v: v * .28, quando }); this.nota(f * 5.4, .09, { v: v * .14, quando }); }
  ef(n, k = 0) {
    if (this.mudo) return; const N = (...a) => this.nota(...a);
    if (n === 'clique') N(700, .07, { tipo: 'triangle', v: .16, sobe: 1.4 });
    if (n === 'troca') { this.toim(0, 1.3); this.sino(880, .12, .12); }
    if (n === 'estatua') { this.nota(98, .7, { v: .5, sobe: .6 }); this.sino(1318, .16); this.sino(1976, .1, .05); }
    if (n === 'tic') N(k ? 1250 : 940, .05, { tipo: 'triangle', v: .13 });
    if (n === 'grilo') for (let i = 0; i < 3; i++) N(4200, .035, { v: .035, quando: i * .06 });
    if (n === 'treme') for (let i = 0; i < 5; i++) N(300 + k * 260 + (i % 2) * 50, .05, { tipo: 'square', v: .035, quando: i * .045 });
    if (n === 'ergue') N(300, .5, { sobe: 2.2, v: .12 });
    if (n === 'agua') { this.sopro(1.1, 2600, 500, .95, .6); this.sopro(.7, 900, 260, .8, .7, .05); for (let i = 0; i < 14; i++) N(300 + Math.random() * 700, .1, { sobe: 1.9, v: .1, quando: .2 + i * .07 }); }
    if (n === 'gosma') { for (let i = 0; i < 9; i++) { N(170 + Math.random() * 130, .17, { sobe: 2.4, v: .26, quando: i * .08 }); this.sopro(.12, 420, 1100, .4, 3, i * .08 + .03); } this.ef('pum'); }
    if (n === 'espuma') { this.sopro(1, 5200, 2600, .4, .5); for (let i = 0; i < 18; i++) N(700 + Math.random() * 1100, .06, { sobe: 1.8, v: .1, quando: i * .055 }); }
    if (n === 'pato') for (let i = 0; i < 6; i++) { N(430 + (i % 3) * 60, .14, { tipo: 'sawtooth', v: .12, sobe: .7, quando: i * .15, a: .01 }); this.toim(.1 + i * .13, 1.5 + Math.random()); }
    if (n === 'estrela') [0, 4, 7, 12, 16, 19].forEach((s, i) => this.sino(523.25 * 2 ** (s / 12), .18, i * .07 + k * .1));
    if (n === 'galinha') [0, .16, .32, .62].forEach((q, i) => N(i < 3 ? 620 : 760, i < 3 ? .09 : .38, { tipo: 'sawtooth', v: .09, sobe: i < 3 ? .7 : 1.5, quando: q, a: .01 }));
    if (n === 'mosca') { const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'sawtooth'; o.frequency.value = 185; l.frequency.value = 1.3; lg.gain.value = 45; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .8); g.gain.setValueAtTime(.05, t + 4); g.gain.linearRampToValueAtTime(0, t + 5); o.connect(g).connect(this.gE); o.start(t); l.start(t); o.stop(t + 5); l.stop(t + 5); }
    if (n === 'borboleta') [1568, 1976, 2349, 1976, 2637].forEach((f, i) => this.sino(f, .05, i * .16));
    if (n === 'palmas') for (let i = 0; i < 70; i++) this.sopro(.05, 1400 + Math.random() * 1400, 900, .2 * (1 - i / 110), 1.5, Math.random() * 2.6);
    if (n === 'fanfarra') [[0, 0], [4, .13], [7, .26], [12, .39], [7, .56], [12, .69], [16, .82]].forEach(([s, q]) => { const f = 392 * 2 ** (s / 12); N(f, .42, { tipo: 'sawtooth', v: .075, quando: q, a: .02 }); N(f * 1.005, .42, { tipo: 'square', v: .04, quando: q, a: .02 }); this.sino(f * 2, .1, q); });
    if (n === 'tromba') { N(240, .8, { tipo: 'sawtooth', sobe: 2.3, v: .13, a: .07 }); N(363, .8, { tipo: 'sawtooth', sobe: 2.2, v: .09, a: .07 }); this.sopro(.8, 500, 1500, .2, 2); }
    if (n === 'pum') { const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), fi = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(105, t); o.frequency.linearRampToValueAtTime(150, t + .25); o.frequency.linearRampToValueAtTime(70, t + .75); l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(18, t + .75); lg.gain.value = .22; fi.type = 'lowpass'; fi.frequency.value = 850; g.gain.setValueAtTime(.3, t); g.gain.linearRampToValueAtTime(0, t + .78); l.connect(lg).connect(g.gain); o.connect(fi).connect(g).connect(this.gE); o.start(t); l.start(t); o.stop(t + .8); l.stop(t + .8); }
  }
}
// Narrador: uma fala por vez; a mais importante passa na frente, comentário velho é jogado fora.
export class Narrador {
  constructor(som, falas) { this.s = som; this.f = falas; this.ult = {}; this.fim = 0; this.prio = 0; this.liga = true; this.hist = []; }
  get falando() { return !!this.src; }
  prepara(ks) { if (!this.s.c) return Promise.resolve(); return Promise.all(ks.flatMap(k => (this.f[k] || []).map((_, i) => this.s.carrega(`voz/${k}_${i}.mp3`).catch(() => {})))); }
  async fala(k, prio = 1, { fila = false } = {}) {
    const L = this.f[k]; if (!L || !this.liga || this.s.mudo) return 0; const t = performance.now(), g = this.ger; if (this.src && prio <= this.prio && !fila) return 0; if (!this.src && prio < 2 && t - this.fim < 1400) return 0;
    if (fila && this.src) await new Promise(r => { const q = this.src; q.addEventListener('ended', r, { once: true }); setTimeout(r, 7000); }); if (g !== this.ger || this.src && this.prio > prio) return 0;
    let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === this.ult[k]) i = (i + 1) % L.length; this.ult[k] = i; const vez = this.vez = (this.vez || 0) + 1; this.prio = prio; const b = await this.s.carrega(`voz/${k}_${i}.mp3`).catch(() => null); if (!b || vez !== this.vez || performance.now() - t > 2500 && !fila) return 0;
    if (g !== this.ger) return 0; this._para(); this.prio = prio; const s = this.s.c.createBufferSource(); s.buffer = b; s.connect(this.s.gV); s.start(); this.src = s; this.hist.push(k); s.onended = () => { if (this.src === s) { this.src = null; this.fim = performance.now(); this.prio = 0; } }; return b.duration / s.playbackRate.value;
  }
  cala() { this.ger = (this.ger || 0) + 1; this._para(); }
  _para() { const s = this.src; this.src = null; if (s) try { s.stop(); } catch { /* */ } }
}
