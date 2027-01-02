// O palco: fundo pronto (imagem), elefante com o balde, bichinhos, respingos e brilhos. Tudo 2D, para a TV não sofrer.
import PECAS from './pecas.json'; import { Bicho, BICHOS, coreografia, neutra } from './bicho.js';
const lim = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, suave = k => k * k * (3 - 2 * k), B = new URL('./', document.baseURI).href, R = Math.random;
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const CHAO = 965, LIQ = { agua: ['#e9fbff', '#8fe0ff', '#37b4ff'], gosma: ['#e2ffb0', '#9df04a', '#58c81e'], espuma: ['#ffffff', '#f2fbff', '#cfe9ff'], pato: ['#fff3a8', '#ffd21f', '#ff9a1f'], estrela: ['#fff6c9', '#ffd23a', '#ff9f1c'] };
export class Cena {
  constructor(cv) { this.cv = cv; this.c = cv.getContext('2d'); this.A = { pecas: {}, inv: new DOMMatrix() }; this.bichos = []; this.g = []; this.ex = 960; this.exAlvo = 960; this.alt = 1080; this.t = 0; this.tr = { x: 1100, y: 620, giro: 0, modo: 'solto' }; this.fila = []; this.olho = { x: 0, y: 0 }; this.gs = []; this.batida = 0; this.pocas = []; this.brilho = [0, 0]; this.ele = { molhado: 0, cara: 'feliz', tampa: null }; this.nivel = [0, 0]; this.perto = 1; this.pertoAlvo = 1; }
  async carrega(passo = () => {}) {
    const N = Object.keys(PECAS); let n = 0; const um = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => { passo(++n / N.length); ok(i); }; i.onerror = () => no(Error(u)); i.src = B + 'arte/' + u + '.webp'; });
    const um3 = async u => { for (let k = 0; ; k++) try { return await um(u); } catch (e) { if (k > 3) throw e; await new Promise(r => setTimeout(r, 800 * (k + 1))); } };
    this.im = Object.fromEntries(await Promise.all(N.map(async k => [k, await um3(k)]))); this.enfeites();
  }
  enfeites() {
    const A = this.A, rad = (w, h, P) => { const c = tela(w, h), x = c.getContext('2d'); x.scale(w / 2, h / 2); x.translate(1, 1); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); P.forEach(([p, k]) => g.addColorStop(p, k)); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); return c; };
    A.sombra = rad(256, 64, [[0, 'rgba(20,10,30,1)'], [.45, 'rgba(20,10,30,.75)'], [1, 'rgba(20,10,30,0)']]); A.bochecha = rad(64, 48, [[0, 'rgba(255,90,120,1)'], [.5, 'rgba(255,90,120,.55)'], [1, 'rgba(255,90,120,0)']]); A.luz = rad(512, 128, [[0, 'rgba(255,240,190,.85)'], [.55, 'rgba(255,225,140,.45)'], [1, 'rgba(255,220,120,0)']]);
    const gota = L => { const c = tela(48, 48), x = c.getContext('2d'), g = x.createRadialGradient(18, 16, 2, 24, 24, 23); g.addColorStop(0, L[0]); g.addColorStop(.5, L[1]); g.addColorStop(1, L[2]); x.fillStyle = g; x.beginPath(); x.arc(24, 24, 21, 0, 7); x.fill(); x.fillStyle = 'rgba(255,255,255,.85)'; x.beginPath(); x.ellipse(17, 15, 5, 3.5, -.6, 0, 7); x.fill(); return c; };
    A.gotas = Object.fromEntries(Object.entries(LIQ).map(([k, L]) => [k, gota(L)]));
    A.estrela = (() => { const c = tela(64, 64), x = c.getContext('2d'); x.translate(32, 33); x.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 13 : 29, a = i * Math.PI / 5 - Math.PI / 2; x.lineTo(Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = x.fillStyle = '#ffc61f'; x.stroke(); const g = x.createLinearGradient(0, -28, 0, 28); g.addColorStop(0, '#fff3a0'); g.addColorStop(1, '#ffb400'); x.fillStyle = g; x.fill(); return c; })();
    A.notas = ['#ff5a8a', '#ffd23a', '#38c8ff', '#7be04e', '#b98bff'].map(k => { const c = tela(56, 64), x = c.getContext('2d'); x.strokeStyle = '#fff'; x.fillStyle = k; for (const w of [1, 0]) { x.lineWidth = w ? 9 : 5; x.strokeStyle = w ? '#fff' : k; x.beginPath(); x.moveTo(20, 48); x.lineTo(20, 12); x.lineTo(44, 7); x.lineTo(44, 42); x.stroke(); for (const [a, b] of [[14, 49], [38, 43]]) { x.beginPath(); x.ellipse(a, b, 9, 7, -.4, 0, 7); w ? x.stroke() : x.fill(); } } return c; });
    A.nuvem = rad(96, 96, [[0, 'rgba(214,232,120,.95)'], [.6, 'rgba(190,214,90,.6)'], [1, 'rgba(180,205,80,0)']]);
  }
  // prepara as peças no tamanho exato em que vão aparecer: desenhar fica muito mais barato
  ajusta(alt = this.alt) {
    this.alt = alt; const L = innerWidth / innerHeight > 1.2 ? 16 / 9 : Math.max(.6, innerWidth / innerHeight); this.cv.height = alt; this.cv.width = Math.round(alt * L); this.f = alt / 1080; this.LX = 1080 * L; this.escalas();
  }
  escala(nome) { const s = PECAS[nome]; return s; }
  escalas() {
    const dupla = this.bichos.length > 1; this.U = dupla ? 172 : 190; this.UE = 112; this.UM = 118; this.UB = 84; const usa = new Set(this.bichos.map(b => b.nome));
    for (const [k, im] of Object.entries(this.im)) {
      const dono = k.split('_')[0], bicho = BICHOS.includes(dono); if (bicho && !usa.has(dono)) { delete this.A.pecas[k]; continue; }
      const U = bicho ? this.U : { elefante: this.UE, elecorpo: this.UE, tromba: this.UE, mesa: this.UM, balde: this.UB }[k] || this.U, px = U * this.f, [x, y, w, h] = PECAS[k], v = this.A.pecas[k]; if (v && v.px === px) continue;
      const a = tela(w * px, h * px), g = a.getContext('2d'); g.imageSmoothingQuality = 'high'; let src = im; // diminui em etapas para não serrilhar
      while (src.width > a.width * 2) { const m = tela(src.width / 2, src.height / 2), q = m.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(src, 0, 0, m.width, m.height); src = m; } g.drawImage(src, 0, 0, a.width, a.height); const P = { im: a, x, y, w, h, px };
      if (bicho) { const d = tela(a.width, a.height), q = d.getContext('2d'); q.drawImage(a, 0, 0); q.globalCompositeOperation = 'saturation'; q.fillStyle = '#808080'; q.fillRect(0, 0, d.width, d.height); q.globalCompositeOperation = 'soft-light'; q.fillStyle = '#c9d2ea'; q.fillRect(0, 0, d.width, d.height); q.globalCompositeOperation = 'source-over'; q.globalAlpha = .3; q.fillStyle = '#aeb8cc'; q.fillRect(0, 0, d.width, d.height); q.globalAlpha = 1; q.globalCompositeOperation = 'destination-in'; q.drawImage(a, 0, 0); P.pd = d; }
      this.A.pecas[k] = P;
    }
  }
  // quem está no palco: lista de nomes
  elenco(nomes) {
    const novo = nomes.length !== this.bichos.length; this.bichos = nomes.map((n, i) => { const v = this.bichos[i]; if (v && v.nome === n) return v; const b = new Bicho(n, v ? v.px : i ? 2200 : nomes.length > 1 ? -300 : 620); if (v) { b.p = v.p; b.chega = 0; this.poeira(v.px, CHAO - 320, 16); } return b; });
    const X = this.LX < 1300 ? .5 : 0; void X; if (nomes.length > 1) { this.bichos[0].alvoX = 395; this.bichos[1].alvoX = 1525; this.exAlvo = 960; } else { this.bichos[0].alvoX = 640; this.exAlvo = 1390; } if (novo && this.t < 1) { this.ex = this.exAlvo; this.bichos.forEach(b => { b.px = b.alvoX; }); } this.escalas();
  }
  // ---- brilhos e respingos
  solta(o) { if (this.g.length < 230) this.g.push({ vx: 0, vy: 0, ay: 1500, r: R() * 6, vr: 0, v: 0, d: 1, e: 1, ...o }); }
  poeira(x, y, n = 12) { for (let i = 0; i < n; i++) { const a = R() * 7; this.solta({ im: 'estrela', x, y, vx: Math.cos(a) * (150 + R() * 320), vy: Math.sin(a) * 320 - 120, ay: 500, e: .35 + R() * .4, vr: R() * 8 - 4, d: .7 + R() * .4 }); } }
  confete(n = 60) { for (let i = 0; i < n; i++) this.solta({ cor: ['#ff5a5f', '#ffd23a', '#38c0ff', '#5fd66a', '#ff8ad0', '#b98bff'][i % 6], x: R() * 1920, y: -40 - R() * 300, vx: R() * 120 - 60, vy: 160 + R() * 180, ay: 60, vr: R() * 10 - 5, d: 4.5, e: .7 + R() * .6 }); }
  nota(x, y) { this.solta({ im: 'nota', k: Math.floor(R() * 5), x, y, vx: R() * 120 - 60, vy: -190 - R() * 130, ay: 40, r: R() * .5 - .25, vr: R() - .5, d: 1.3, e: .8 + R() * .35 }); }
  espirra(x, y, tipo, n = 46, f = 1) { for (let i = 0; i < n; i++) { const a = -Math.PI * (.05 + R() * .9), v = (260 + R() * 720) * f; this.solta({ im: tipo, x: x + (R() - .5) * 150, y: y + (R() - .5) * 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ay: tipo === 'espuma' ? 700 : 1900, e: .3 + R() * .75, d: .7 + R() * .6 }); } }
  // ---- o balde
  banho(k, tipo) { this.fila.push({ k, tipo, t: 0 }); }
  banhoElefante() { this.fila.push({ k: -1, tipo: 'agua', t: 0 }); }
  balde(dt) {
    const T = this.tr, F = this.fila[0]; let tx, ty, giro = 0, rap = .12; const ex = this.ex, ba = Math.sin(this.batida * Math.PI);
    if (F) {
      F.t += dt; const b = this.bichos[F.k], p = b ? b.pontos(this.U, CHAO) : { topo: { x: ex, y: 330 } }, l = b ? (p.topo.x < ex ? -1 : 1) : 1; tx = p.topo.x - l * 62 * (b ? 1 : 1.3); ty = Math.max(66, p.topo.y - 190); rap = .07;
      const vira = lim((F.t - .32) / .2, 0, 1), volta = lim((F.t - 1.25) / .3, 0, 1); giro = l * 2.15 * suave(vira) * (1 - suave(volta)); F.l = l;
      if (F.t > .42 && F.t < 1.12) { const bx = T.x + Math.sin(T.giro) * -70 + l * 46, by = T.y + 90; for (let i = 0; i < 3; i++) this.solta({ im: F.tipo, x: bx + (R() - .5) * 90, y: by + R() * 30, vx: l * 30 + (R() - .5) * 90, vy: 380 + R() * 260, ay: 2400, e: .65 + R() * .75, d: .34 }); if (R() < .6 && !F.cai) this.espirra(p.topo.x, p.topo.y + 30, F.tipo, 5, .55); }
      F.jx = T.x + Math.sin(T.giro) * -60 + l * 58; F.jy = T.y + 84; F.ax = p.topo.x; F.ay = p.topo.y + 30;
      if (F.t > .6 && !F.cai) { F.cai = true; this.espirra(p.topo.x, p.topo.y + 30, F.tipo, 46); if (b) { b.tapa = 1; b.molhado = 1; b.cara = 'molhado'; b.pedraAlvo = 0; b.pedra = 0; b.tampa = F.tipo === 'agua' ? 'peixe' : F.tipo; b.tampaT = 0; } else { this.ele.molhado = 1; this.ele.cara = 'molhado'; } if (b) this.pocas.push({ x: b.px, y: CHAO + 4, tipo: F.tipo, t: 0 }); this.aoCair?.(F.k, F.tipo); }
      if (F.t > 1.6) this.fila.shift();
    } else if (T.modo === 'ameaca') { // balde no alto, pendendo para o lado de quem treme
      const a = this.nivel, k = this.bichos.length > 1 ? (a[1] > a[0] ? 1 : 0) : 0, q = lim(a[k] || 0, 0, 1), b = this.bichos[k], l = b && b.px > ex ? 1 : -1, passeia = Math.sin(this.t * 1.3); tx = mix(ex + (this.bichos.length > 1 ? passeia * 230 : -190 + passeia * 60), b ? mix(ex, b.px, .72) : ex, q); ty = mix(168, 150, q); giro = l * q * .75 + Math.sin(this.t * 3) * .05 + (q > .5 ? Math.sin(this.t * 30) * .06 : 0); rap = .16;
    } else if (T.modo === 'dj') { tx = ex + 150 + ba * 34; ty = 742 + Math.abs(ba) * -22; rap = .06; }
    else { tx = ex + Math.sin(this.t * 1.6) * 60 + 40; ty = 700; }
    const k = 1 - Math.exp(-dt / rap); T.x += (tx - T.x) * k; T.y += (ty - T.y) * k; T.giro += (giro - T.giro) * (1 - Math.exp(-dt / .07)); T.tem = T.modo === 'ameaca' || !!F; T.mostra = (T.mostra || 0) + ((T.tem ? 1 : 0) - (T.mostra || 0)) * (1 - Math.exp(-dt / .08));
  }
  elefante(c, dt) {
    const A = this.A, U = this.UE, ex = this.ex, ba = Math.abs(Math.sin(this.batida * Math.PI)), T = this.tr, dj = T.modo === 'dj', E = this.ele, hy = 470 - ba * (dj ? 16 : 3), gi = dj ? Math.sin(this.batida * Math.PI / 2) * .07 : lim((T.x - ex) / 2600, -.12, .12); E.molhado = Math.max(0, E.molhado - dt / 7);
    const P = (n, x, y, u, r = 0, sx = 1, sy = 1) => { const s = A.pecas[n]; c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(u * sx, u * sy); c.drawImage(s.im, s.x, s.y, s.w, s.h); c.restore(); };
    P('elecorpo', ex, 690, U, 0, 1, 1); c.save(); c.translate(ex, hy); c.rotate(gi); c.scale(U, U); { const s = A.pecas.elefante, o = 1 + (dj ? Math.sin(this.batida * Math.PI) * .035 : 0); c.save(); c.scale(o, 1); c.drawImage(s.im, s.x, s.y, s.w, s.h); c.restore(); }
    // olhos do elefante: seguem o balde e quem treme
    const F = this.fila[0], ox = lim((T.x - ex) / 500, -1, 1), oy = T.tem ? -.7 : .3; this.olho.x += (ox - this.olho.x) * .15; this.olho.y += (oy - this.olho.y) * .15; c.lineCap = 'round';
    for (const l of [-1, 1]) { const x = l * .46, y = -.18; c.strokeStyle = '#2b3152'; c.lineWidth = .075; if (E.cara === 'molhado') { c.beginPath(); c.moveTo(x - l * .16, y - .14); c.lineTo(x + l * .08, y); c.lineTo(x - l * .16, y + .14); c.stroke(); } else if (dj || F && F.cai) { c.beginPath(); c.moveTo(x - .18, y + .06); c.quadraticCurveTo(x, y - .24, x + .18, y + .06); c.stroke(); } else { c.fillStyle = '#fff'; c.beginPath(); c.ellipse(x, y, .2, .22, 0, 0, 7); c.fill(); c.fillStyle = '#20243c'; c.beginPath(); c.arc(x + this.olho.x * .08, y + this.olho.y * .08, .12, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x + this.olho.x * .08 - .04, y + this.olho.y * .08 - .05, .045, 0, 7); c.fill(); c.beginPath(); c.moveTo(x - l * .2, y - .28); c.lineTo(x + l * .2, y - .4); c.stroke(); } }
    c.restore();
    // tromba: bolinhas ao longo de uma curva
    const rx = ex - Math.sin(gi) * 40, ry = hy + 46, tem = T.mostra, sg = T.x < rx ? -1 : 1, x1 = rx + sg * mix(10, 90, tem), y1 = ry + mix(120, 135, tem), x2 = T.x - sg * mix(-30, 130, tem), y2 = mix(T.y + 10, T.y + 190, tem), s = A.pecas.tromba, D = Math.hypot(T.x - rx, T.y - ry), N = Math.round(lim(D / 15, 20, 44));
    const desenhaTromba = () => { for (let i = 0; i <= N; i++) { const t = i / N, q = 1 - t, x = q * q * q * rx + 3 * q * q * t * x1 + 3 * q * t * t * x2 + t * t * t * T.x, y = q * q * q * ry + 3 * q * q * t * y1 + 3 * q * t * t * y2 + t * t * t * T.y, r = U * mix(.86, .4, t ** .8) * (1 + .05 * Math.sin(i * 2.1)); c.drawImage(s.im, x + s.x * r, y + s.y * r, s.w * r, s.h * r); } };
    const mesa = () => { c.globalAlpha = .4; c.drawImage(A.sombra, ex - 420, 838, 840, 110); c.globalAlpha = 1; P('mesa', ex, 800, this.UM, 0, 1 + (dj ? ba * .008 : 0), 1 - (dj ? ba * .012 : 0)); };
    if (tem < .5) { mesa(); desenhaTromba(); } else { mesa(); this.porCima = () => { desenhaTromba(); if (T.tem) { c.save(); c.translate(T.x, T.y); c.rotate(T.giro); c.scale(this.UB, this.UB); const b = A.pecas.balde; c.drawImage(b.im, b.x, b.y + .98, b.w, b.h); c.restore(); } }; }
  }
  // o jorro que cai do balde
  jorro(c) {
    const F = this.fila[0]; if (!F || F.t < .42 || F.t > 1.22) return; const L = LIQ[F.tipo], d = lim((F.t - .42) / .16, 0, 1), some = lim((F.t - 1) / .22, 0, 1), y0 = mix(F.jy, F.ay, some), y1 = mix(F.jy, F.ay, d), w = 62; if (y1 - y0 < 6) return;
    for (const [q, k] of [[1, L[2]], [.72, L[1]], [.28, L[0]]]) { c.fillStyle = k; c.globalAlpha = F.tipo === 'agua' ? .88 : .96; c.beginPath(); const o = Math.sin(this.t * 40) * 6, x0 = mix(F.jx, F.ax, some); c.moveTo(x0 - w * .8 * q, y0); c.bezierCurveTo(x0 - w * .7 * q, mix(y0, y1, .5), F.ax - w * q + o, mix(y0, y1, .6), F.ax - w * 1.25 * q, y1); c.quadraticCurveTo(F.ax, y1 + 46 * q, F.ax + w * 1.25 * q, y1); c.bezierCurveTo(F.ax + w * q - o, mix(y0, y1, .6), x0 + w * .7 * q, mix(y0, y1, .5), x0 + w * .8 * q, y0); c.closePath(); c.fill(); } c.globalAlpha = 1;
  }
  // ---- quem tenta fazer rir
  poeGraca(q) { this.gs.push({ q, t: 0, k: Math.floor(R() * this.bichos.length) }); }
  gracas(c, dt) { this.gs = this.gs.filter(G => !G.fim); for (const G of this.gs) this.umaGraca(G, c, dt); }
  umaGraca(G, c, dt) {
    G.t += dt; const t = G.t, A = this.A, b = this.bichos[G.k] || this.bichos[0], nz = b.pontos(this.U, CHAO).nariz;
    if (G.q === 'galinha') { const x = -160 + t * 400, s = A.pecas.galinha, p = A.pecas.galinha_pe, U = 92, y = 1000 - Math.abs(Math.sin(t * 9)) * 16; if (x > 2100) { G.fim = true; return; } c.globalAlpha = .35; c.drawImage(A.sombra, x - 80, 1052, 160, 34); c.globalAlpha = 1; for (const l of [0, 1]) { const a = Math.sin(t * 9 + l * Math.PI); c.save(); c.translate(x + a * 24, 1046 - Math.max(0, Math.cos(t * 9 + l * Math.PI)) * 20); c.scale(U, U); c.drawImage(p.im, p.x, p.y, p.w, p.h); c.restore(); } c.save(); c.translate(x, y - 32); c.rotate(Math.sin(t * 9) * .1); c.scale(U, U); c.drawImage(s.im, s.x, s.y, s.w, s.h); c.restore(); this.bichos.forEach(q => { q.olha = { x: lim((x - q.px) / 400, -1, 1), y: .8 }; }); }
    else if (G.q === 'pum') { if (t < 1 && R() < .28) { const l = R() < .5 ? -1 : 1; this.solta({ im: 'nuvem', x: this.ex + l * (190 + R() * 60), y: 770 + R() * 50, vx: l * (40 + R() * 110), vy: -50 - R() * 90, ay: -50, e: .8 + R() * .7, d: 1.9 }); } if (t > 4) G.fim = true; }
    else { const mosca = G.q === 'mosca', chega = suave(lim(t / 1.5, 0, 1)), vai = suave(lim((t - 4.2) / 1.2, 0, 1)), sx = b.px < 960 ? -100 : 2020; let x = mix(sx, nz.x, chega), y = mix(250, nz.y - 14, chega) - Math.sin(chega * 3.14) * 130; if (mosca) { x += Math.sin(t * 5) * 120 * (1 - .3 * chega); y += Math.cos(t * 7.3) * 70; } x = mix(x, 960, vai); y = mix(y, -140, vai); if (t > 5.4) { G.fim = true; return; } const q = mosca ? Math.abs(Math.sin(t * 60)) : Math.abs(Math.sin(t * (chega > .98 && !vai ? 3.5 : 13))), e = mosca ? .42 : 1; c.save(); c.translate(x, y); c.rotate(Math.sin(t * 4) * .15); c.scale(e, e);
      for (const l of [-1, 1]) { c.save(); c.scale(l * mix(.25, 1, q), 1); if (mosca) { c.fillStyle = 'rgba(225,240,255,.8)'; c.beginPath(); c.ellipse(44, -26, 46, 22, -.5, 0, 7); c.fill(); } else for (const [a, d, w, h, r, k] of [[34, -28, 40, 30, -.6, '#ff7ab8'], [28, 20, 28, 22, .6, '#ffb347'], [38, -32, 20, 14, -.6, '#ffe06b'], [30, 21, 12, 9, .6, '#fff2b8']]) { c.fillStyle = k; c.beginPath(); c.ellipse(a, d, w, h, r, 0, 7); c.fill(); } c.restore(); } c.fillStyle = mosca ? '#2c3040' : '#5a3a6a'; c.beginPath(); c.ellipse(0, 0, mosca ? 26 : 8, mosca ? 34 : 32, 0, 0, 7); c.fill(); if (mosca) { c.fillStyle = '#ff4b5b'; for (const l of [-1, 1]) { c.beginPath(); c.arc(l * 16, -30, 14, 0, 7); c.fill(); } } else { c.strokeStyle = '#5a3a6a'; c.lineWidth = 3; for (const l of [-1, 1]) { c.beginPath(); c.moveTo(0, -28); c.quadraticCurveTo(l * 8, -48, l * 18, -50); c.stroke(); } } c.restore(); b.olha = { x: lim((x - nz.x) / 200, -1, 1), y: lim((y - nz.y + 90) / 150, -1, 1) }; }
  }
  // o = { dt, luz: 0..1 danca, aro: [nivel|null] }
  quadro(dt, o = {}) {
    this.t += dt; const c = this.c, A = this.A, f = this.f; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.cv.width, this.cv.height); const z = Math.min(1, this.LX / 1920), dx = (this.LX - 1920 * z) / 2; this.perto += (this.pertoAlvo - this.perto) * (1 - Math.exp(-dt / .28)); const pz = this.perto, lz = (1 - pz) / .26; c.setTransform(f * z * pz, 0, 0, f * z * pz, (dx + 6 * lz * z) * f, ((1080 - 1080 * z) * .6 + 191 * lz * z) * f); A.inv = c.getTransform().inverse(); this.ex += (this.exAlvo - this.ex) * (1 - Math.exp(-dt / .3)); this.porCima = null; this.balde(dt); this.elefante(c, dt);
    this.pocas = this.pocas.filter(p => (p.t += dt) < 9); for (const p of this.pocas) { const e = suave(lim(p.t / .5, 0, 1)), L = LIQ[p.tipo]; c.globalAlpha = .7 * lim((9 - p.t) / 2, 0, 1); c.fillStyle = L[2]; c.beginPath(); c.ellipse(p.x, p.y, 215 * e, 38 * e, 0, 0, 7); c.fill(); c.fillStyle = L[1]; c.beginPath(); c.ellipse(p.x, p.y - 3, 200 * e, 32 * e, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.6)'; c.beginPath(); c.ellipse(p.x - 70 * e, p.y - 12, 46 * e, 6 * e, 0, 0, 7); c.fill(); } c.globalAlpha = 1;
    this.bichos.forEach((b, i) => { b.quadro(dt); const a = o.aro?.[i]; if (a !== undefined && a !== null) { c.globalAlpha = .9; c.drawImage(A.luz, b.px - 330, CHAO - 76, 660, 160); c.globalAlpha = 1; c.lineWidth = 15; c.lineCap = 'round'; c.strokeStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(b.px, CHAO + 4, 235, 46, 0, 0, 7); c.stroke(); if (a > .04) { c.strokeStyle = a < .5 ? '#6fe05a' : a < .8 ? '#ffc21f' : '#ff4b4b'; const q = lim(a, 0, 1) * Math.PI; c.beginPath(); c.ellipse(b.px, CHAO + 4, 235, 46, 0, Math.PI / 2 - q, Math.PI / 2 + q); c.stroke(); } } b.desenha(c, A, this.U, CHAO, b.pedraAlvo ? 0 : Math.abs(Math.sin(this.batida * Math.PI)) * (o.pulo ?? 1)); if (b.molhado > 0 && R() < b.molhado * .35) { const p = b.pontos(this.U, CHAO); this.solta({ im: this.ultLiq?.[i] || 'agua', x: p.topo.x + (R() - .5) * 300, y: p.topo.y + 150 + R() * 200, vy: 30, ay: 1100, e: .25 + R() * .25, d: .7 }); } });
    this.jorro(c); this.porCima?.(); this.gracas(c, dt);
    let j = 0; for (const p of this.g) { p.v += dt; if (p.v > p.d) continue; p.vy += p.ay * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; this.g[j++] = p; const s = Math.min(1, (p.d - p.v) / Math.min(.3, p.d * .5)); c.globalAlpha = p.im === 'nuvem' ? s * .55 : Math.min(1, s * 1.5); if (p.cor) { c.save(); c.translate(p.x + Math.sin(p.v * 5 + p.r) * 20, p.y); c.rotate(p.r); c.fillStyle = p.cor; const w = 34 * p.e; c.fillRect(-w / 2, -w * .35 * Math.cos(p.v * 7), w, w * .7 * Math.cos(p.v * 7)); c.restore(); } else if (p.im === 'estrela' || p.im === 'nota') { const im = p.im === 'nota' ? A.notas[p.k] : A.estrela; c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.scale(p.e, p.e); c.drawImage(im, -im.width / 2, -im.height / 2); c.restore(); } else { const im = p.im === 'nuvem' ? A.nuvem : A.gotas[p.im], w = im.width * p.e * (p.im === 'nuvem' ? 1 + p.v : 1), est = Math.min(1.9, 1 + Math.abs(p.vy) / 1400); c.drawImage(im, p.x - w / 2, p.y - w * est / 2, w, p.im === 'nuvem' ? w : w * est); } } this.g.length = j; c.globalAlpha = 1;
  }
}
export { coreografia, neutra, CHAO };
