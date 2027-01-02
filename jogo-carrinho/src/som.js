import { Ritmo } from './ritmo.js';
// Sons: efeitos feitos na hora, músicas em arquivo e o barulho do carrinho que muda com a velocidade.
const B = new URL('./', document.baseURI).href;
export class Som {
  constructor() { this.musica = true; this.pron = false; this.buf = new Map(); this.nome = ''; this.ativo = false; this.ambiente = true; this.prox = 0; this.trilho = 0; }
  acorda() {
    if (!this.c) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; const c = this.c = new A({ latencyHint: 'interactive' }); const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -12; cmp.ratio.value = 5; cmp.connect(c.destination); this.geral = c.createGain(); this.geral.connect(cmp); this.gM = c.createGain(); this.fM = c.createBiquadFilter(); this.fM.type = 'lowpass'; this.fM.frequency.value = 18000; this.gM.gain.value = 0; this.gM.connect(this.fM).connect(this.geral); this.gE = c.createGain(); this.gE.gain.value = .8; this.gE.connect(this.geral); this.gV = c.createGain(); this.gV.gain.value = 1.02; this.gV.connect(cmp); const n = c.sampleRate * 2, r = this.ru = c.createBuffer(1, n, c.sampleRate), d = r.getChannelData(0); let b = 0; for (let i = 0; i < n; i++) { const w = Math.random() * 2 - 1; b = b * .97 + w * .03; d[i] = w * .5 + b * 4; }
      const cont = (tipo, f, q) => { const s = c.createBufferSource(); s.buffer = r; s.loop = true; const fi = c.createBiquadFilter(); fi.type = tipo; fi.frequency.value = f; fi.Q.value = q; const g = c.createGain(); g.gain.value = 0; s.connect(fi).connect(g).connect(this.gE); s.start(); return { fi, g }; }; this.roda = cont('bandpass', 190, .9); this.vento = cont('bandpass', 900, .5); this.gente = cont('bandpass', 1150, .7); }
    if (this.c.state !== 'running') this.c.resume().then(() => this.toca(this.nome)).catch(() => {}); return this.c.state === 'running';
  }
  // de segundo em segundo tenta ligar sozinho: muitas TVs deixam tocar sem apertar nada
  vigia() { if (!document.hidden && this.mudo) this.acorda(); }
  get mudo() { return !this.c || this.c.state !== 'running'; }
  async carrega(u) { if (!this.buf.has(u)) this.buf.set(u, fetch(B + u).then(r => r.ok ? r.arrayBuffer() : Promise.reject(Error(u))).then(a => new Promise((ok, no) => this.c.decodeAudioData(a, ok, no))).catch(e => { this.buf.delete(u); throw e; })); return this.buf.get(u); }
  async toca(nome) { if (this.nome !== nome) { this.prox = 0; this.trilho = 0; } this.nome = nome; for (const k of this.buf.keys()) if (k.startsWith('musica/') && k !== `musica/${nome}.mp3`) this.buf.delete(k); if (!nome || !this.c || this.tocando === nome) return; const b = await this.carrega('musica/' + nome + '.mp3').catch(() => null); if (!b || this.nome !== nome || this.tocando === nome) return; const c = this.c, t = c.currentTime; if (this.src) { const s = this.src, g = this.srcG; g.gain.setTargetAtTime(0, t, .4); s.stop(t + 2); } const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = .03; s.loopEnd = b.duration - .03; g.gain.value = 0; g.gain.setTargetAtTime(1, t, .5); s.connect(g).connect(this.gM); s.start(); this.src = s; this.srcG = g; this.tocando = nome; }
  move(dt, { vel = 0, falando = false, agua = false, turbo = false, corre = false, torcida = 0, dentro = false }) { if (this.mudo) return; const t = this.c.currentTime;
    // Até 20 ajustes por segundo, sem agendar automação a cada quadro.
    if (t < (this.mixEm || 0)) return;
    this.mixEm = t + .047;
    const q = Math.min(1.6, vel / 14); const ab = t < (this.abafa || 0); this.gM.gain.setTargetAtTime(this.musica ? (ab ? .06 : falando ? .13 : corre ? .29 : .36) : 0, t, falando || ab ? .06 : .5); this.fM.frequency.setTargetAtTime(agua ? 900 : 18000, t, .25); if (this.ambiente && corre && vel > 1 && !ab && !falando) this.paisagem(t, q, agua, dentro);
    const fundo = this.ambiente ? (ab ? .18 : falando ? .5 : 1) : 0;
    this.roda.g.gain.setTargetAtTime(fundo * q * (dentro ? .17 : .10), t, .1); this.roda.fi.frequency.setTargetAtTime(130 + q * 150, t, .1); this.vento.g.gain.setTargetAtTime(fundo * (agua ? .02 : Math.max(0, q - .5) * .10 + (turbo ? .12 : 0)), t, .15); this.vento.fi.frequency.setTargetAtTime(600 + q * 700 + (turbo ? 900 : 0), t, .15); this.gente.g.gain.setTargetAtTime(fundo * torcida * .19, t, .3); this.gente.fi.frequency.setTargetAtTime(1000 + Math.sin(t * 5) * 160, t, .1); }
  // Pequenos detalhes irregulares, acionados pela velocidade e pelo mundo.
  paisagem(t, q, agua, dentro) {
    if (t > this.trilho && q > .32 && !agua) {
      this.trilho = t + 1.3 / q;
      this.sopro(.085, 540, 170, dentro ? .16 : .10, 1.3);
      this.sopro(.068, 410, 150, .075, 1.1, .105 / q);
    }
    if (t < this.prox && agua === this.submerso) return;
    this.submerso = agua;
    this.prox = t + 4.5 + Math.random() * 4;
    if (agua) {
      this.prox = t + 1.9;
      for (let i=0; i<3; i++) this.nota(260+Math.random()*260,.15,{sobe:2.1,v:.055,quando:i*.13});
    } else if (dentro) {
      this.sopro(1.6,260,570,.14,.9);
      this.sopro(1.2,500,180,.08,1.3,.22);
    } else if (this.nome === 'vale') {
      const f = 1750 + Math.random()*750;
      this.nota(f,.15,{v:.036,sobe:1.46,a:.045});
      this.nota(f*1.14,.24,{v:.029,sobe:.71,quando:.18,a:.05});
    } else if (this.nome === 'praia') {
      this.sopro(3.7,460,1750,.17,.58);
      this.sopro(2.9,1450,440,.12,.64,1.2);
    } else if (this.nome === 'neve') {
      this.sopro(3.8,740,380,.135,1.9);
      this.sopro(2.5,470,810,.075,3,.7);
    } else if (this.nome === 'canion') {
      this.sopro(2.7,380,1250,.115,2);
      this.sopro(2.2,890,290,.08,3.4,.5);
    } else if (this.nome === 'cidade') {
      this.sopro(1.8,240,810,.15,1.5);
      this.sopro(1.1,740,210,.1,1.7,.53);
    } else if (this.nome === 'espaco') {
      this.nota(620+Math.random()*260,1.1,{sobe:.25,v:.045,a:.18});
      this.sopro(1.5,1300,260,.09,3,.14);
    }
  }
  // Buzina de pera, com ataque curto, corpo sustentado e queda de afinação.
  // Mede somente o sinal do efeito antes da mixagem. Não usa o microfone.
  // O analisador só existe durante o teste no menu.
  medeBuzina(t, resultado) {
    const c = this.c;
    let canal;
    try {
      canal = c.createAnalyser();
      canal.fftSize = 4096;
      canal.connect(this.gE);
    } catch { resultado(null); return this.gE; }
    const amostras = new Uint8Array(canal.fftSize);
    let pico = 0;
    const inicio = performance.now();
    const ler = () => {
      try {
        canal.getByteTimeDomainData(amostras);
        for (let i=0; i<amostras.length; i++) pico = Math.max(pico, Math.abs(amostras[i]-128));
      } catch { canal.disconnect(); resultado(null); return; }
      if (c.currentTime - t < .54 && performance.now() - inicio < 1400) {
        setTimeout(ler, 42); return;
      }
      canal.disconnect();
      resultado(pico > 3);
    };
    setTimeout(ler, 45);
    return canal;
  }
  buzina(k, resultado) {
    const c = this.c;
    if (!c || document.hidden) return;
    const t = c.currentTime;
    const saida = resultado ? this.medeBuzina(t, resultado) : this.gE;
    this.abafa = t + .72;
    this.gM.gain.setTargetAtTime(this.musica ? .045 : 0,t,.016);
    this.gV.gain.cancelScheduledValues(t);
    this.gV.gain.setTargetAtTime(.48,t,.015);
    this.gV.gain.setTargetAtTime(1.02,t+.48,.12);
    for (const [at,d,f] of [[0,.145,370],[.205,.255, k%2 ? 320 : 368]]) {
      const u=t+at;
      for (const [r,v] of [[1,.33],[1.255,.18],[2.01,.095]]) {
        const o=c.createOscillator(), g=c.createGain();
        o.type=r===1?'triangle':'sine';
        o.frequency.setValueAtTime(f*r*.9,u);
        o.frequency.linearRampToValueAtTime(f*r*1.04,u+.025);
        o.frequency.exponentialRampToValueAtTime(f*r*.89,u+d);
        g.gain.setValueAtTime(0,u);
        g.gain.linearRampToValueAtTime(v,u+.012);
        g.gain.linearRampToValueAtTime(v*.82,u+d*.69);
        g.gain.exponentialRampToValueAtTime(.0001,u+d);
        o.connect(g).connect(saida); o.start(u); o.stop(u+d+.01);
      }
    }
  }
  nota(f, d = .3, { tipo = 'sine', v = .2, quando = 0, sobe = 0, a = .005 } = {}) { const c = this.c, t = c.currentTime + quando, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (sobe) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * sobe), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(this.gE); o.start(t); o.stop(t + d + .03); }
  sopro(d, f0, f1, v = .3, q = 1, quando = 0) { const c = this.c, t = c.currentTime + quando, s = c.createBufferSource(), fi = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ru; fi.type = 'bandpass'; fi.Q.value = q; fi.frequency.setValueAtTime(f0, t); fi.frequency.exponentialRampToValueAtTime(f1, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + d * .25); g.gain.exponentialRampToValueAtTime(.0008, t + d); s.connect(fi).connect(g).connect(this.gE); s.start(t, Math.random()); s.stop(t + d + .05); }
  toim(q = 0, m = 1) { if (this.mudo) return; const c = this.c, t = c.currentTime + q, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(190 * m, t); o.frequency.exponentialRampToValueAtTime(340 * m, t + .5); l.frequency.setValueAtTime(24, t); l.frequency.linearRampToValueAtTime(11, t + .5); lg.gain.value = 75 * m; l.connect(lg).connect(o.frequency); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.34, t + .01); g.gain.exponentialRampToValueAtTime(.0008, t + .55); o.connect(g).connect(this.gE); o.start(t); l.start(t); o.stop(t + .6); l.stop(t + .6); }
  sino(f, v = .2, quando = 0) { this.nota(f, .55, { v, quando }); this.nota(f * 2.76, .22, { v: v * .28, quando }); this.nota(f * 5.4, .09, { v: v * .14, quando }); }
  ef(n, k = 0, resultado) {
    if (n === 'buzina') {
      if (!this.c) this.acorda();
      if (!this.mudo) this.buzina(k, resultado);
      else if (this.c && !document.hidden) {
        const inicio = performance.now();
        this.c.resume().then(() => {
          if (!this.mudo && performance.now() - inicio < 500) this.buzina(k, resultado);
        }).catch(() => {});
      }
      return;
    }
    if (this.mudo) return; const E = [0, 2, 4, 7, 9]; const gr = i => 523.25 * 2 ** ((E[i % 5] + 12 * Math.floor(i / 5)) / 12);
    if (n === 'estrela') this.sino(gr(Math.min(k - 1, 12) % 13), .17); if (n === 'alta') { this.sino(gr(5 + k % 6), .17); this.sino(gr(7 + k % 6), .1, .06); }
    if (n === 'bolha') { this.nota(420 + Math.random() * 260, .09, { sobe: 2.6, v: .3 }); this.sopro(.07, 2400, 900, .22, .8); } if (n === 'turbo') { this.sopro(1.1, 300, 3200, .55, .8); this.nota(150, .7, { tipo: 'sawtooth', sobe: 3.4, v: .09 }); } if (n === 'obst') { this.nota(190, .34, { sobe: .45, v: .45 }); this.nota(330, .45, { tipo: 'triangle', sobe: 2.3, v: .16, quando: .05 }); this.sopro(.16, 700, 250, .35, .7); }
    if (n === 'especial') [0, 4, 7, 12, 16].forEach((s, i) => this.sino(523.25 * 2 ** (s / 12), .2, i * .085)); if (n === 'asas') this.sopro(.5, 350, 1500, .45, .9); if (n === 'pouso') { this.nota(95, .2, { sobe: .5, v: .5 }); this.sopro(.15, 400, 180, .3, .7); } if (n === 'bip') this.nota(587, .26, { tipo: 'triangle', v: .32 }); if (n === 'vai') { this.nota(1174, .6, { tipo: 'triangle', v: .34 }); this.nota(880, .6, { tipo: 'triangle', v: .2 }); } if (n === 'fitas') this.sopro(.5, 3200, 1300, .3, .6);
    if (n === 'derrapa') { for (let i = 0; i < 4; i++) { this.nota(820 + Math.random() * 260, .24, { tipo: 'sawtooth', v: .035, sobe: .86, quando: i * .17, a: .03 }); this.sopro(.24, 2300, 1700, .22, 5, i * .17); } }
    if (n === 'raspa') { this.sopro(.4, 3200, 1500, .35, 2); this.nota(140, .2, { sobe: .6, v: .3 }); }
    if (n === 'batida') { this.sopro(.5, 1800, 120, 1, .5); this.nota(120, .5, { sobe: .3, v: .75 }); this.nota(70, .6, { tipo: 'triangle', sobe: .5, v: .6 }); for (let i = 0; i < 7; i++) { this.nota(500 + Math.random() * 1700, .16, { tipo: 'square', v: .035, quando: .03 + i * .055 }); this.sopro(.09, 2600 + Math.random() * 1500, 900, .3, 2, .05 + i * .07); }
      if (k === 0) { for (let i = 0; i < 9; i++) this.nota(420 + i * 40, .2, { sobe: i % 2 ? .6 : 1.7, v: .14, quando: .25 + i * .17 }); } if (k === 1) { this.nota(330, 1.05, { sobe: 3.6, v: .2, quando: .2, a: .05 }); this.nota(1150, .55, { sobe: .22, v: .2, quando: 1.15 }); this.toim(1.6, 1.2); } if (k === 2) [.05, .72, 1.3, 1.72].forEach((q, i) => this.toim(q + .05, 1 + i * .25)); for (let i = 0; i < 8; i++) this.nota(i % 2 ? 2300 : 2900, .09, { v: .07, sobe: 1.25, quando: 1.9 + i * .16 }); }
    if (n === 'pum') { const c = this.c, t = c.currentTime, o = c.createOscillator(), g = c.createGain(), l = c.createOscillator(), lg = c.createGain(), fi = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(105, t); o.frequency.linearRampToValueAtTime(150, t + .25); o.frequency.linearRampToValueAtTime(70, t + .75); l.type = 'square'; l.frequency.setValueAtTime(34, t); l.frequency.linearRampToValueAtTime(18, t + .75); lg.gain.value = .22; fi.type = 'lowpass'; fi.frequency.value = 850; g.gain.setValueAtTime(.3, t); g.gain.linearRampToValueAtTime(0, t + .78); l.connect(lg).connect(g.gain); o.connect(fi).connect(g).connect(this.gE); o.start(t); l.start(t); o.stop(t + .8); l.stop(t + .8); }
    if (n === 'caixa') { [0, 3, 6, 9, 12, 15, 18].forEach((s, i) => this.nota(440 * 2 ** (s / 12), .14, { tipo: 'square', v: .07, quando: i * .06 })); this.toim(.45, 1.4); } if (n === 'fim_efeito') this.nota(900, .35, { sobe: .3, v: .18 });
    if (n === 'galinha') [0, .16, .32, .62].forEach((q, i) => { this.nota(i < 3 ? 620 : 760, i < 3 ? .09 : .38, { tipo: 'sawtooth', v: .09, sobe: i < 3 ? .7 : 1.5, quando: q, a: .01 }); }); if (n === 'squish') { this.sopro(.25, 500, 1800, .5, 1.4); this.nota(300, .2, { sobe: 2.4, v: .2 }); }
    if (n === 'clique') this.nota(700, .07, { tipo: 'triangle', v: .16, sobe: 1.4 }); if (n === 'chegada') { [[0, 0], [4, .13], [7, .26], [12, .39], [7, .56], [12, .69], [16, .82]].forEach(([s, q]) => { const f = 392 * 2 ** (s / 12); this.nota(f, .42, { tipo: 'sawtooth', v: .075, quando: q, a: .02 }); this.nota(f * 1.005, .42, { tipo: 'square', v: .04, quando: q, a: .02 }); this.sino(f * 2, .1, q); }); for (let i = 0; i < 26; i++) this.sopro(.05, 1500 + Math.random() * 1200, 900, .16, 1.5, .5 + Math.random() * 3); } if (n === 'mergulho') { this.sopro(1.1, 1400, 220, .7, .6); for (let i = 0; i < 9; i++) this.nota(240 + Math.random() * 400, .12, { sobe: 1.9, v: .1, quando: .3 + i * .1 }); } }
}
// Narrador: uma fala por vez; a mais importante passa na frente, comentário velho é jogado fora.
export class Narrador {
  constructor(som, falas) { this.s = som; this.f = falas; this.ult = {}; this.fim = 0; this.prio = 0; this.liga = true; this.hist = []; this.ritmo = new Ritmo(); }
  get falando() { return !!this.src; }
  prepara(ks) { if (!this.liga || !this.s.c) return Promise.resolve(); return Promise.all(ks.flatMap(k => (this.f[k] || []).map((_, i) => this.s.carrega(`voz/${k}_${i}.mp3`).catch(() => {})))); }
  async fala(k, prio = 1, { fila = false } = {}) {
    const L = this.f[k]; if (!L || !this.liga || this.s.mudo) return 0; const t = performance.now(), g = this.ger; if (this.src && prio <= this.prio && !fila) return 0; if (!this.src && prio < 2 && t - this.fim < 1400) return 0;
    if (!this.ritmo.permite(k,t)) return 0;
    if (fila && this.src) await new Promise(r => { const q = this.src; q.addEventListener('ended', r, { once: true }); setTimeout(r, 7000); }); if (g !== this.ger || this.src && this.prio > prio) return 0;
    let i = Math.floor(Math.random() * L.length); if (L.length > 1 && i === this.ult[k]) i = (i + 1) % L.length; this.ult[k] = i; const vez = this.vez = (this.vez || 0) + 1; this.prio = prio; const b = await this.s.carrega(`voz/${k}_${i}.mp3`).catch(() => null); if (!b || vez !== this.vez || performance.now() - t > 2500 && !fila) return 0;
    if (g !== this.ger || !this.liga) return 0; this._para(); this.prio = prio; const s = this.s.c.createBufferSource(); s.buffer = b; s.playbackRate.value = this.fino ? 1.5 : 1; s.connect(this.s.gV); s.start(); this.src = s; this.hist.push(k); if (this.hist.length > 64) this.hist.shift(); s.onended = () => { if (this.src === s) { this.src = null; this.fim = performance.now(); this.prio = 0; } }; return b.duration / s.playbackRate.value;
  }
  cala() { this.ger = (this.ger || 0) + 1; this._para(); }
  _para() { const s = this.src; this.src = null; if (s) try { s.stop(); } catch { /* */ } }
}
