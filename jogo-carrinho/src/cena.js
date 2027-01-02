// A tela: desenha o mundo, o carrinho e cuida da câmera e da qualidade automática.
import * as T from 'three';
import { criaMundo } from './mundo.js';
import { criaCarro } from './carro.js';
import { criaItens3D } from './itens3d.js';
import { criaFx } from './fx.js';
import { criaPista, le, emLoop } from './pista.js';
import { Jogo } from './jogo.js';
import { NEVOA } from './mats.js';
const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const NIVEIS = [{ px: .62, som: 0, gr: .35 }, { px: .8, som: 1024, gr: .6 }, { px: 1, som: 1536, gr: .85 }, { px: 1.25, som: 2048, gr: 1 }];
export class Cena {
  constructor(canvas, nivel = 2) {
    const r = this.r = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false }); r.toneMapping = T.NeutralToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.info.autoReset = true;
    this.cam = new T.PerspectiveCamera(62, 16 / 9, .25, 2600); this.scene = new T.Scene(); this.fx = criaFx(this.scene); this.nivel = nivel; this.auto = true; this.t = 0; this.cp = V(); this.cl = V(); this.cu = V(0, 1, 0); this.o = { p: V(), f: V(), u: V(), r: V() }; this.o2 = { p: V(), f: V(), u: V(), r: V() }; this.M = new T.Matrix4(); this.vel3 = V(); this.pc = V(); this.trem = 0; this.fov = 62; this.med = []; this.modo = 'corre'; this.foco = new T.PointLight('#ffe6c8', 0, 30, 1.1); this.scene.add(this.foco); this.ajusta(); addEventListener('resize', () => this.ajusta());
  }
  ajusta() { const q = NIVEIS[this.nivel], w = innerWidth, h = innerHeight, lim2 = this.nivel === 3 ? 2560 * 1440 : 1920 * 1080, d = Math.min(devicePixelRatio || 1, 2) * q.px, pr = Math.min(d, Math.sqrt(lim2 / (w * h))); this.r.setPixelRatio(pr); this.r.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); if (this.mundo) this.mundo.g.traverse(o => { if (o.userData.grama) o.geometry.instanceCount = Math.round(o.userData.total * q.gr); }); }
  sombra() { const q = NIVEIS[this.nivel], l = this.mundo?.luz; if (!l) return; l.castShadow = q.som > 0; if (q.som && l.shadow.mapSize.x !== q.som) { l.shadow.mapSize.set(q.som, q.som); l.shadow.map?.dispose(); l.shadow.map = null; } }
  async carrega(def) {
    if (!this.carro) { this.carro = await criaCarro(); this.carro.dois = false; }
    const pi = criaPista(def.pedacos), jogo = new Jogo(pi, def), mundo = await criaMundo(def, pi, this.r), it = await criaItens3D(jogo, def);
    return { def, pi, jogo, mundo, it };
  }
  async mostra(c) { // troca para a pista carregada
    if (this.mundo) { this.scene.remove(this.mundo.g, this.it.g); this.it.g.traverse(o => { o.dispose?.(); o.geometry?.dispose(); for (const m of [].concat(o.material || [])) for (const k of ['map', 'emissiveMap']) if (m[k]?.isCanvasTexture) m[k].dispose(); }); this.mundo.descarta(); }
    Object.assign(this, c); const s = this.scene; s.add(c.mundo.g, c.it.g, this.carro.g); s.fog = c.mundo.neblina; s.environment = c.mundo.env; s.environmentIntensity = c.mundo.A.env; const l = c.mundo.luz, S = l.shadow; S.camera.left = S.camera.bottom = -58; S.camera.right = S.camera.top = 58; S.camera.near = 10; S.camera.far = 420; S.bias = -.0012; S.normalBias = .14; S.radius = 2; this.ajusta(); this.sombra(); this.med = []; this.espera = 60; this.teto = this.teto === undefined ? undefined : Math.min(3, this.teto + 1); this.corte = true; this.foco0 = 0; this.desenhaLuz(c.jogo.s); await this.r.compileAsync(s, this.cam);
  }
  desenhaLuz(s) { const l = this.mundo.luz, o = le(this.pi, s + 26, this.o2), q = 116 / (l.shadow.mapSize.x || 1024); l.target.position.set(Math.round(o.p.x / q) * q, Math.round(o.p.y / q) * q, Math.round(o.p.z / q) * q); l.position.copy(l.target.position).addScaledVector(this.mundo.sol, 200); }
  quadro(dt, ctl) { // ctl: {poses, asas}
    const j = this.jogo, pi = this.pi, o = le(pi, j.s, this.o), C = this.carro; this.t += dt; const t = this.t;
    C.g.position.copy(o.p).addScaledVector(o.r, j.x).addScaledVector(o.u, j.alt + .02); C.g.quaternion.setFromRotationMatrix(this.M.makeBasis(this.pc.copy(o.r).negate(), o.u, o.f)); const ac = (j.v - (this.v0 ?? j.v)) / Math.max(dt, .001); this.v0 = j.v; this.acS = (this.acS || 0) + (lim(ac, -12, 12) - (this.acS || 0)) * (1 - Math.exp(-dt * 5)); const lp0 = emLoop(pi, j.s, 3), k = Math.floor(j.s) * 3, vert = (pi.fwd[Math.min(pi.N - 1, Math.floor(j.s) + 6) * 3 + 1] - pi.fwd[k + 1]) * j.v * .5;
    C.move(dt, t, { poses: ctl.poses, asas: ctl.asas && j.alt > .05 || ctl.asasLivre, vel: j.v, buz: this.buz = Math.max(0, (this.buz || 0) - dt), vx: j.vx, acel: this.acS, vert, noite: this.mundo.noite || this.dentro, bat: j.batida, perigo: j.perigo, fora: j.curvas[j.ic]?.lado || 0, curva: lp0 ? 0 : pi.curv[Math.min(pi.N - 1, Math.floor(j.s) + 2)] }); this.vel3.copy(o.f).multiplyScalar(j.v);
    this.camera(dt, t, o, j); this.foco.position.copy(this.cp).addScaledVector(o.u, 1.5).lerp(C.g.position, .25); const cam = this.cam, cy = cam.position.y; const tz = this.mundo.tuneis.find(z => j.s > z.a - 2 && j.s < z.b + 2 && z.z !== 'agua' && z.z !== 'portal'); this.dentro = !!tz; cam.userData.dentro = this.dentro; this.escuro = (this.escuro ?? 1) + ((tz ? .55 : 1) - (this.escuro ?? 1)) * (1 - Math.exp(-dt * 4)); this.scene.environmentIntensity = this.mundo.A.env * this.escuro; NEVOA.fogMar.value = this.mundo.temMar && cy < -.05 ? 1 : 0; this.molhado = NEVOA.fogMar.value; const fa = this.mundo.noite || this.dentro ? 9 : 0; this.foco.intensity += (fa - this.foco.intensity) * (this.foco0 ? 1 - Math.exp(-dt * 4) : 1); this.foco0 = 1;
    this.mundo.anima(t, dt, cam, j.s); this.it.anima(t, dt, j.s, cam, j.fase === 'chegou'); this.fx.anima(dt); this.desenhaLuz(j.s); this.r.render(this.scene, cam);
  }
  camera(dt, t, o, j) {
    const pi = this.pi, lp = emLoop(pi, j.s, 3), alvo = V(), pos = V(), up = V(); let fv = 61 + lim((j.v - 11) * 1.15, 0, 13) + (j.turbo > 0 ? 7 : 0);
    if (this.modo === 'titulo') { const a = .45 + Math.sin(t * .2) * .75, R = 7.6, c = this.carro.g.position; pos.copy(c).addScaledVector(o.f, Math.cos(a) * R).addScaledVector(o.r, Math.sin(a) * R).addScaledVector(o.u, 2.2 + Math.sin(t * .31) * .6); alvo.copy(c).addScaledVector(o.u, 1.7); alvo.addScaledVector(V().subVectors(pos, alvo).cross(o.u).normalize(), 1.15); up.set(0, 1, 0); fv = 50; }
    else if (this.modo === 'chegada') { const a = -.35 + Math.sin(t * .3) * .7, c = this.carro.g.position; pos.copy(c).addScaledVector(o.f, Math.cos(a) * 7.4).addScaledVector(o.r, Math.sin(a) * 4).addScaledVector(o.u, 2.7); alvo.copy(c).addScaledVector(o.u, 1.7); alvo.addScaledVector(V().subVectors(pos, alvo).cross(o.u).normalize(), -1.7); up.set(0, 1, 0); fv = 54; }
    else { const tras = 6.1, a = le(pi, Math.max(0, j.s - tras), this.o2); pos.copy(a.p).addScaledVector(a.r, j.x * .62).addScaledVector(a.u, 3.25 + j.alt * .72).addScaledVector(o.u, .35); alvo.copy(o.p).addScaledVector(o.r, j.x * .72).addScaledVector(o.u, 1.55 + j.alt * .75); const b = le(pi, Math.min(pi.L - 1, j.s + 13), this.o2); alvo.lerp(pos.clone().set(b.p.x, b.p.y, b.p.z).addScaledVector(b.r, j.x * .45).addScaledVector(b.u, 1.3 + j.alt * .5), .52); up.copy(o.u).lerp(V(0, 1, 0), lp ? .0 : .45).normalize(); }
    const vista = this.modo === 'corre' && !!j.batida && j.batida.t > .1 && j.batida.t < j.batida.d - .6; if (vista !== this.vista) { this.vista = vista; this.corte = true; } // corta de uma vez: girar a câmera enjoa
    if (vista) { const b = j.batida, c = this.carro.g.position; { const g = .5 + b.t * .28; pos.copy(c).addScaledVector(o.f, Math.cos(g) * 7.8).addScaledVector(o.r, -b.lado * Math.sin(g) * 3.8).addScaledVector(o.u, 3.3); alvo.copy(c).addScaledVector(o.u, 2.15); up.set(0, 1, 0); fv = 56; } }
    const k = this.corte ? 1 : 1 - Math.exp(-dt * (this.modo === 'corre' ? 13 : 5)), ku = this.corte ? 1 : 1 - Math.exp(-dt * (lp ? 14 : 7)); this.cp.lerp(pos, k); this.cl.lerp(alvo, k); this.cu.lerp(up, ku).normalize(); this.corte = false; this.trem = Math.max(0, this.trem - dt * 2); this.fov += (fv - this.fov) * (1 - Math.exp(-dt * 3)); this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); this.cam.position.copy(this.cp); this.cam.up.copy(this.cu); this.cam.lookAt(this.cl); if (this.trem) { this.cam.rotateX(Math.sin(t * 47) * .012 * this.trem); this.cam.rotateZ(Math.sin(t * 39) * .012 * this.trem); }
  }
  // mede a fluidez e troca a qualidade sozinho, sem ficar indo e voltando
  mede(ms) { if (!this.auto || document.hidden) return; if (this.espera > 0) { this.espera--; return; } this.med.push(ms); if (this.med.length < 90) return; const o = this.med.slice().sort((a, b) => a - b)[60]; this.med = []; this.bom = o < 18.5 ? (this.bom || 0) + 1 : 0; this.lento = o > 26 ? (this.lento || 0) + 1 : 0; if ((this.lento > 1 || o > 42) && this.nivel > 0) { this.lento = 0; this.espera = 20; this.nivel--; this.teto = this.nivel; this.ajusta(); } else if (this.bom >= 6 && this.nivel < Math.min(this.teto ?? 3, 3)) { this.nivel++; this.bom = 0; this.ajusta(); } }
}
