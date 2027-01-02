// Desenho da pista: piso de tábuas, vigas de aço pintado, corrimão, pilares, túneis.
import * as T from 'three';
import { padrao, liga, LUZ, seg, PERFIL } from './mats.js';
import { fbm } from './terreno.js';
import { emLoop } from './pista.js';
export class Fita { // junta pedaços numa malha só
  constructor(esc) { this.esc = esc; this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.s = []; }
  v(x, y, z, nx, ny, nz, u, v, c, s = 0, l = -9) { this.s.push(s, l); this.p.push(x, y, z); this.n.push(nx, ny, nz); this.u.push(u, v); const e = this.esc ? this.esc(s) : 1; this.c.push(c[0] * e, c[1] * e, c[2] * e); return this.p.length / 3 - 1; }
  q(a, b, c, d) { this.i.push(a, b, c, a, c, d); }
  geo() { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(this.c, 3)); g.setAttribute('aS', new T.Float32BufferAttribute(this.s, 2)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
const cor = h => { const c = new T.Color(h); return [c.r, c.g, c.b]; };
// varre um perfil (lista de [x,y,nx,ny]) ao longo da pista
function varre(F, pi, a, b, passo, perfil, corDe, fecha, uvx = null, uvs = .25) {
  let ant = null; const n = perfil.length;
  for (let s = a; ; s = Math.min(b, s + passo)) {
    const k = Math.min(pi.N - 1, s) * 3, L = pi.lad, U = pi.up, P = pi.pos, at = [];
    for (let j = 0; j < n + (fecha ? 1 : 0); j++) { const [x, y, nx, ny] = perfil[j % n]; at.push(F.v(P[k] + L[k] * x + U[k] * y, P[k + 1] + L[k + 1] * x + U[k + 1] * y, P[k + 2] + L[k + 2] * x + U[k + 2] * y, L[k] * nx + U[k] * ny, L[k + 1] * nx + U[k + 1] * ny, L[k + 2] * nx + U[k + 2] * ny, uvx ? uvx(x, y, j) : j / n, s * uvs, corDe(s, j), s, ny < -.5 && !fecha ? -9 : x / 3.95)); }
    if (ant) for (let j = 0; j < at.length - 1; j++) F.q(ant[j], ant[j + 1], at[j + 1], at[j]);
    ant = at; if (s >= b) break;
  }
}
const cano = (cx, cy, r, n = 6) => Array.from({ length: n }, (_, i) => { const a = -i / n * Math.PI * 2; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r, Math.cos(a), Math.sin(a)]; });
const caixa = (x0, x1, y0, y1) => [[x0, y1, 0, 1], [x1, y1, 0, 1], [x1, y1, 1, 0], [x1, y0, 1, 0], [x1, y0, 0, -1], [x0, y0, 0, -1], [x0, y0, -1, 0], [x0, y1, -1, 0]];

export const ESTILO = {
  vale: { piso: 'tabua', tom: '#fff0dc', viga: ['#d8352a', '#f6efe2'], cano: '#f3ead8', pilar: '#efe6d3', corr: '#d8352a' },
  praia: { piso: 'tabua_b', tom: '#ffffff', viga: ['#0fa3b1', '#f7f3e8'], cano: '#f4f7f5', pilar: '#e9efec', corr: '#ff8a3d' },
  neve: { piso: 'tabua_b', tom: '#d9c0a4', viga: ['#2b62c4', '#eef5ff'], cano: '#dfeaf8', pilar: '#5d7fb5', corr: '#e23b4e' },
  canion: { piso: 'tabua', tom: '#e0b48c', viga: ['#8a4b2a', '#c98a52'], cano: '#7a4a2e', pilar: '#8b5a38', corr: '#5b3a26' },
  cidade: { piso: null, tom: '#20242e', viga: ['#ff2e88', '#23d5ff'], cano: '#3a4152', pilar: '#39404f', corr: '#8a93a8', neon: 1 },
  espaco: { piso: null, tom: '#d9dde8', viga: ['#ffffff', '#ffffff'], cano: '#aeb6c8', pilar: '#9aa4b8', corr: '#dfe5f2', neon: 2 }
};
const arco = s => { const c = new T.Color().setHSL(((s / 64) % 1 + 1) % 1, .95, .55); return [c.r, c.g, c.b]; };

export function criaTrilho(pi, def, ter, tex) {
  const g = new T.Group(), reta = seg(2, 4), e = ESTILO[def.mundo], neon = e.neon, arcoiris = def.id === 'espaco2', CH = 104;
  const mPiso = padrao({ map: e.piso ? tex[e.piso] : null, normalMap: e.piso ? tex[e.piso + '_n'] : null, color: e.piso ? (PERFIL.leve && def.mundo === 'canion' ? '#cb9a86' : e.tom) : '#fff', vertexColors: true, roughness: e.piso ? .82 : .32, metalness: e.piso ? 0 : .25 }, 'p');
  const mAco = padrao({ vertexColors: true, roughness: seg(.36, .5), metalness: .25 }, 'v'), mLuz = liga(new T.MeshBasicMaterial({ vertexColors: true })), mHalo = liga(new T.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide, opacity: .5 }), s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.a*=pow(1.-abs(vUvH.x*2.-1.),2.);').replace('#include <common>', '#include <common>\nvarying vec2 vUvH;'); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vUvH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvUvH=uv;'); });
  // no modo leve o escuro de dentro dos túneis já vai pintado nas tábuas
  const fe = pi.zonas.filter(z => ['tunel', 'mina', 'caverna', 'neon'].includes(z.z)), esc = PERFIL.leve && fe.length ? s => { let d = -99; for (const z of fe) d = Math.max(d, Math.min(s - z.a, z.b - s)); return 1 - .5 * Math.max(0, Math.min(1, (d + 2) / 9)); } : null;
  const ca = cor(e.viga[0]), cb = cor(e.viga[1]), cc = cor(e.cano), co = cor(e.corr), bra = [1, 1, 1], tom = cor(e.tom);
  g.userData.pisos = []; for (let a = 0; a < pi.N - 1; a += CH) {
    const b = Math.min(pi.N - 1, a + CH), F = new Fita(esc), M = new Fita(esc), N = new Fita(), HL = new Fita();
    const cp = e.piso ? (s, j) => { const q = .86 + .14 * Math.sin(s * 1.7 + j); return [q, q, q]; } : arcoiris ? s => { const c = arco(s); return c.map(v => v * .8 + .12); } : (s, j) => { const q = (Math.floor(s / 4) % 2 ? 1 : .82); return tom.map(v => v * q); };
    varre(F, pi, a, b, arcoiris ? 1 : 2, [[-3.95, 0, 0, 1], [0, 0, 0, 1], [3.95, 0, 0, 1]], cp, false, x => x / 3.95, .25);
    varre(F, pi, a, b, reta, [[3.95, -.22, 0, -1], [-3.95, -.22, 0, -1]], () => e.piso ? [.5, .45, .4] : tom, false, x => x / 3.95, .25);
    const lista = s => Math.floor(s / 4) % 2 ? ca : cb;
    for (const l of [-1, 1]) {
      const x0 = l > 0 ? 3.9 : -4.25, x1 = l > 0 ? 4.25 : -3.9;
      // viga listrada: um pedaço por cor
      for (let s = a; s < b; s += 4) { const c = neon ? [.06, .07, .1] : lista(s); varre(M, pi, s, Math.min(b, s + 4), reta, caixa(x0, x1, -.34, .16), () => c, true); }
      varre(M, pi, a, b, reta, cano(l * 4.2, 1.02, .06, seg(6, 4)), () => co, true); varre(M, pi, a, b, reta, cano(l * 4.2, .58, .035, seg(5, 3)), () => co, true);
      varre(M, pi, a, b, reta, cano(l * 2.2, -.62, .17, seg(7, 5)), () => cc, true);
      for (let s = a + 2; s < b; s += 4) poste(M, pi, s, l * 4.2, .1, 1.06, .055, co);
      if (neon) { const q = s => neon === 2 ? arco(s + (l > 0 ? 0 : 20)) : (l > 0 ? ca : cb); varre(N, pi, a, b, reta, caixa(l * 4.07 - .07, l * 4.07 + .07, .16, .25), s => q(s).map(v => v * 1.25 + .15), true); varre(HL, pi, a, b, reta, [[l * 4.07 - 1.5, .05, 0, 1], [l * 4.07 + 1.5, .05, 0, 1]], q, false, (x, y, j) => j, .25); }
    }
    varre(M, pi, a, b, reta, cano(0, -1.15, .26, seg(8, 5)), () => cc, true);
    for (let s = a + 2; s < b; s += 4) { for (const l of [-1, 1]) barra(M, pi, s, [0, -1.15], [l * 2.2, -.62], .09, cc); barra(M, pi, s, [-4, -.35], [4, -.35], .11, cc); }
    const m1 = new T.Mesh(F.geo(), mPiso); m1.castShadow = m1.receiveShadow = true; const m2 = new T.Mesh(M.geo(), mAco); m2.castShadow = m2.receiveShadow = true; m1.userData.a = a; m1.userData.b = b; g.userData.pisos.push(m1); g.add(m1, m2);
    if (neon) { g.add(new T.Mesh(N.geo(), mLuz)); const h = new T.Mesh(HL.geo(), mHalo); h.renderOrder = 3; g.add(h); }
  }
  g.add(pilares(pi, def, ter, e)); return g;
}
function poste(M, pi, s, x, y0, y1, r, c) { barra(M, pi, s, [x, y0], [x, y1], r, c); }
function barra(M, pi, s, A, B, r, c) { // cilindro de 4 lados entre dois pontos do corte
  const k = Math.min(pi.N - 1, s) * 3, P = pi.pos, L = pi.lad, U = pi.up, W = pi.fwd, pt = (q) => [0, 1, 2].map(i => P[k + i] + L[k + i] * q[0] + U[k + i] * q[1]), a = pt(A), b = pt(B), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, e1 = [0, 1, 2].map(i => (L[k + i] * -dy + U[k + i] * dx) / l), e2 = [0, 1, 2].map(i => W[k + i]), id = [];
  for (let j = 0; j <= 4; j++) { const t = -j / 4 * Math.PI * 2 + .785, n = [0, 1, 2].map(i => e1[i] * Math.cos(t) + e2[i] * Math.sin(t)); id.push(M.v(...a.map((v, i) => v + n[i] * r), ...n, j / 4, 0, c, s, A[0] / 3.95), M.v(...b.map((v, i) => v + n[i] * r), ...n, j / 4, 1, c, s, B[0] / 3.95)); }
  for (let j = 0; j < 4; j++) M.q(id[j * 2], id[j * 2 + 1], id[j * 2 + 3], id[j * 2 + 2]);
}
function pilares(pi, def, ter, e) {
  const L = [], so = (a, b, r) => L.push([a, b, r]), rio = def.mundo === 'canion' || def.mundo === 'vale';
  for (let s = 6; s < pi.N - 4; s += 9) {
    if (emLoop(pi, s, 2) || pi.zonas.some(z => !['lago', 'portal'].includes(z.z) && s > z.a - 3 && s < z.b + 3)) continue;
    const k = s * 3, P = pi.pos, l = pi.lad, U = pi.up, pt = (x, y) => new T.Vector3(P[k] + l[k] * x + U[k] * y, P[k + 1] + l[k + 1] * x + U[k + 1] * y, P[k + 2] + l[k + 2] * x + U[k + 2] * y);
    const alt = P[k + 1] - ter.alt(P[k], P[k + 2]); if (alt < 1.4) continue;
    const ab = 1 + Math.min(alt, 30) * .07, pes = [-1, 1].map(q => { const v = pt(q * (2.2 + ab), 0); v.y = ter.alt(v.x, v.z) - .5; return v; });
    let bate = false; for (let j = 0; j < pi.N && !bate; j += 3) if (Math.abs(j - s) > 12 && P[j * 3 + 1] < P[k + 1] - 1) for (const p of pes) if (Math.hypot(P[j * 3] - p.x, P[j * 3 + 2] - p.z) < 6.2) bate = true; if (bate) continue;
    const top = [-1, 1].map(q => pt(q * 2.2, -.62)); so(top[0], pes[0], .19); so(top[1], pes[1], .19);
    if (alt > 5) { const n = Math.floor(alt / 6); for (let i = 1; i <= n; i++) { const t = i / (n + 1), a = top[0].clone().lerp(pes[0], t), b = top[1].clone().lerp(pes[1], t); so(a, b, .1); if (rio || i % 2) { const t2 = (i - 1) / (n + 1) + .02; so(top[0].clone().lerp(pes[0], t2), b, .07); } } }
  }
  const g = new T.CylinderGeometry(1, 1, 1, 7, 1, true), m = new T.InstancedMesh(g, padrao({ color: e.pilar, roughness: .5, metalness: .2 }), L.length), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Vector3(), d = new T.Vector3(), Y = new T.Vector3(0, 1, 0);
  L.forEach(([a, b, r], i) => { d.subVectors(b, a); const h = d.length(); c.addVectors(a, b).multiplyScalar(.5); q.setFromUnitVectors(Y, d.divideScalar(h)); M.compose(c, q, new T.Vector3(r, h, r)); m.setMatrixAt(i, M); });
  m.castShadow = m.receiveShadow = true; m.frustumCulled = false; return m;
}

// ---------- túneis ----------
const ARCO = 15;
function corte(rx, ry, cy) { return Array.from({ length: ARCO }, (_, i) => { const a = (-.16 + 1.32 * i / (ARCO - 1)) * Math.PI; return [Math.cos(a) * rx, Math.sin(a) * ry + cy]; }); }
export function criaTuneis(pi, def, ter, tex, matChao) {
  const g = new T.Group(), M = def.mundo; g.userData.zonas = []; g.userData.montes = [];
  const juntas = []; for (const z of pi.zonas) { if (z.z === 'lago') continue; const u = juntas[juntas.length - 1]; if (u && u.z === z.z && z.a - u.b < 4) u.b = z.b; else juntas.push({ ...z }); }
  for (const z of juntas) {
    g.userData.zonas.push(z); const P = pi.pos, L = pi.lad, U = pi.up;
    const em = (s, x, y, o) => { const k = Math.min(pi.N - 1, Math.round(s)) * 3; o.set(P[k] + L[k] * x + U[k] * y, P[k + 1] + L[k + 1] * x + U[k + 1] * y, P[k + 2] + L[k + 2] * x + U[k + 2] * y); return o; }, v = new T.Vector3();
    if (z.z === 'agua') { tuboVidro(g, pi, z, em); continue; }
    if (z.z === 'portal') { aneis(g, pi, z); continue; }
    const irr = z.z === 'neon' ? 0 : z.z === 'tunel' ? .25 : .95, prof = corte(6.3, 6.6, .4), R = z.b - z.a, passo = 2, n = Math.floor(R / passo), pd = [], id = [], uv = [], cr = [];
    const cl = { tunel: [[1, .78, .5], 14], caverna: [[.45, .8, 1], 12], mina: [[1, .62, .28], 12], neon: [[1, .3, .8], 10] }[z.z];
    for (let i = 0; i <= n; i++) { const s = z.a + Math.min(R, i * passo); for (let j = 0; j < ARCO; j++) { const [x, y] = prof[j], k = irr ? 1 + irr * (fbm(s * .19 + 40, j * .62, 7, 3) - .32) * .55 : 1; em(s, x * k, y * k, v); pd.push(v.x, v.y, v.z); uv.push(j / (ARCO - 1) * 4, s / 5.2);
      const fase = (s - z.a) / cl[1], pe = Math.exp(-(((fase - Math.round(fase)) * cl[1] / 4.2) ** 2)), bo = Math.exp(-Math.min(s - z.a, z.b - s) / 7) * .9, yy = Math.max(0, y / 7); const lz = .17 + pe * (.35 + .75 * yy);
      const c2 = z.z === 'neon' ? arco(s * 2 + j * 3) : cl[0]; cr.push(...c2.map((q, w) => q * lz * (z.z === 'caverna' ? 1.5 : 1.25) + bo * [.9, .95, 1][w] * .5)); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < ARCO - 1; j++) { const a = i * ARCO + j, b = a + ARCO; id.push(a, b, a + 1, b, b + 1, a + 1); }
    const gi = new T.BufferGeometry(); gi.setAttribute('position', new T.Float32BufferAttribute(pd, 3)); gi.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gi.setAttribute('color', new T.Float32BufferAttribute(cr, 3)); gi.setIndex(id); gi.computeVertexNormals();
    const parede = { tunel: tex.pedra, caverna: tex.rocha, mina: tex.rocha_canion || tex.rocha, neon: null }[z.z];
    const mi = liga(new T.MeshBasicMaterial({ map: parede, vertexColors: true, side: T.DoubleSide, color: z.z === 'caverna' ? '#a8dcff' : z.z === 'neon' ? '#8a86b8' : '#ffffff' }), z.z === 'caverna' ? s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', 'vec3 gl0=texture2D(map,vMapUv).rgb;float lg=dot(gl0,vec3(.4,.35,.25));diffuseColor.rgb*=mix(vec3(.05,.20,.42),vec3(.85,.98,1.05),smoothstep(.02,.42,lg));'); } : z.z === 'neon' ? s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vU9;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvU9=uv;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vU9;uniform float uT;').replace('#include <color_fragment>', '#include <color_fragment>\n{vec2 q=vU9*vec2(4.,2.6);vec2 f=fract(q);vec2 i=floor(q);float b=smoothstep(0.,.07,min(f.x,1.-f.x))*smoothstep(0.,.07,min(f.y,1.-f.y));float h=fract(sin(dot(i,vec2(12.9,78.2)))*437.5);float on=.35+.9*pow(.5+.5*sin(uT*2.5+h*40.-i.y*.9),3.);diffuseColor.rgb*=b*on+.08;}'); } : null); if (z.z === 'caverna') mi.color.multiplyScalar(1.7); const me = new T.Mesh(gi, mi); g.add(me);
    // monte por fora, feito do mesmo chão do mundo
    const neon = z.z === 'neon', p2 = [], i2 = [], larg = []; for (let i = 0; i <= n; i++) { const s = Math.round(z.a + Math.min(R, i * passo)); let w = 99; for (let j = 0; j < pi.N; j += 4) if (Math.abs(j - s) > 60 && Math.abs(pi.pos[j * 3 + 1] - P[s * 3 + 1]) < 13) w = Math.min(w, Math.hypot(P[j * 3] - P[s * 3], P[j * 3 + 2] - P[s * 3 + 2]) - 9); larg.push(neon ? 8 : Math.max(9.5, Math.min(23, w))); }
    for (let i = 0; i <= n; i++) { const s = z.a + Math.min(R, i * passo), k = Math.round(s) * 3, hx = L[k] / Math.hypot(L[k], L[k + 2]), hz = L[k + 2] / Math.hypot(L[k], L[k + 2]); for (let j = 0; j < ARCO; j++) { const t = j / (ARCO - 1), a = t * Math.PI, no = neon ? 0 : fbm(s * .09, j * .4, 21, 3) - .5; const x = Math.cos(a) * (larg[i] + no * 6), px = P[k] + hx * x, pz = P[k + 2] + hz * x, ch = ter.alt(px, pz), al = Math.sin(a) ** (neon ? .5 : .75), topo = P[k + 1] + (neon ? 7.7 : 9.6 + no * 4.5); const bo = neon ? 1 : 1; p2.push(px, al < .02 ? ch - 2 : ch - 1 + (topo - ch + 1) * al * bo, pz); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < ARCO - 1; j++) { const a = i * ARCO + j, b = a + ARCO; PERFIL.leve && !neon ? i2.push(a, b, a + 1, b, b + 1, a + 1) : i2.push(a, a + 1, b, b, a + 1, b + 1); }
    const go = new T.BufferGeometry(); go.setAttribute('position', new T.Float32BufferAttribute(p2, 3)); go.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p2.length / 3 * 2), 2)); go.setIndex(i2); go.computeVertexNormals();
    const mo = new T.Mesh(go, neon ? padrao({ color: '#171b26', roughness: .35, metalness: .5, side: T.DoubleSide }) : matChao); mo.castShadow = mo.receiveShadow = true; g.add(mo); if (!neon) g.userData.montes.push(mo);
    // bocas do túnel
    for (const [i, vira] of [[0, 0], [n, 1]]) { const p3 = [], uv3 = [], i3 = [], s = z.a + Math.min(R, i * passo), k = Math.round(s) * 3, fx = P[k], fy = P[k + 1]; for (let j = 0; j < ARCO; j++) { const a = (i * ARCO + j) * 3; for (const A of [pd, p2]) { p3.push(A[a], A[a + 1], A[a + 2]); const d = (A[a] - P[k]) * L[k] + (A[a + 2] - P[k + 2]) * L[k + 2]; uv3.push(d / 6, A[a + 1] / 6); } }
      for (let j = 0; j < ARCO - 1; j++) { const a = j * 2; i3.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } const gb = new T.BufferGeometry(); gb.setAttribute('position', new T.Float32BufferAttribute(p3, 3)); gb.setAttribute('uv', new T.Float32BufferAttribute(uv3, 2)); gb.setIndex(i3); gb.computeVertexNormals();
      const nr = z.z === 'mina' && tex.rocha_canion ? 'rocha_canion' : z.z === 'caverna' ? 'rocha' : 'pedra'; const mb = new T.Mesh(gb, padrao({ map: neon ? null : tex[nr], normalMap: neon ? null : tex[nr + '_n'], color: z.z === 'mina' ? '#ffffff' : z.z === 'caverna' ? '#dcebff' : neon ? '#1b2030' : '#ffffff', roughness: .9, side: T.DoubleSide })); mb.castShadow = true; g.add(mb);
      const ar = []; for (let j = 1; j < ARCO - 1; j++) { const a = (i * ARCO + j) * 3; ar.push(new T.Vector3(pd[a], pd[a + 1], pd[a + 2])); } const ga = new T.TubeGeometry(new T.CatmullRomCurve3(ar), 40, neon ? .16 : .42, 7); const ma = neon ? liga(new T.MeshBasicMaterial({ color: '#ff5ac0' })) : padrao(z.z === 'mina' ? { map: tex.tabua, color: '#b88a62' } : z.z === 'caverna' ? { color: '#bfe4ff', roughness: .12, metalness: 0 } : { map: tex.pedra, normalMap: tex.pedra_n, color: '#e9dcc4' }); if (ma.map && z.z !== 'mina') { ga.attributes.uv.array.forEach((_, q, A) => { A[q] *= q % 2 ? 1 : 9; }); } const me2 = new T.Mesh(ga, ma); me2.castShadow = true; g.add(me2); }
    // luminárias ou vigas
    const cada = cl[1], F = new Fita(), G = new Fita(); for (let s = z.a + 3; s < z.b - 1; s += z.z === 'mina' ? 6 : cada) { const r = prof.filter((_, j) => j % 2 === 0); if (z.z === 'mina') { for (const l of [-1, 1]) barra(F, pi, Math.round(s), [l * 5.3, -.6], [l * 4.7, 5.6], .26, [.62, .42, .26]); barra(F, pi, Math.round(s), [-5.4, 5.5], [5.4, 5.5], .3, [.7, .48, .3]); } if (neon) for (let j = 0; j < r.length - 1; j++) barra(G, pi, Math.round(s), r[j].map(q => q * .97), r[j + 1].map(q => q * .97), .09, arco(s * 3)); }
    if (F.p.length) { const m = new T.Mesh(F.geo(), liga(new T.MeshBasicMaterial({ map: tex.tabua, vertexColors: true }))); g.add(m); } if (G.p.length) g.add(new T.Mesh(G.geo(), liga(new T.MeshBasicMaterial({ vertexColors: true }))));
  }
  return g;
}
function tuboVidro(g, pi, z, em) {
  const a = z.a - 4, b = z.b + 4, n = Math.floor((b - a) / 2), M = 22, p = [], nn = [], id = [], v = new T.Vector3(), c = new T.Vector3();
  for (let i = 0; i <= n; i++) for (let j = 0; j <= M; j++) { const t = j / M * Math.PI * 2; em(a + i * 2, Math.cos(t) * 6.4, Math.sin(t) * 6.4 + 1.9, v); em(a + i * 2, 0, 1.9, c); p.push(v.x, v.y, v.z); c.subVectors(v, c).normalize(); nn.push(c.x, c.y, c.z); }
  for (let i = 0; i < n; i++) for (let j = 0; j < M; j++) { const q = i * (M + 1) + j, r = q + M + 1; id.push(q, r, q + 1, r, r + 1, q + 1); }
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); ge.setIndex(id);
  const m = new T.Mesh(ge, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { uSol: LUZ.uSol, uT: LUZ.uT }, vertexShader: 'varying vec3 n,w;void main(){n=normal;w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}', fragmentShader: 'varying vec3 n,w;uniform vec3 uSol;uniform float uT;void main(){vec3 V=normalize(cameraPosition-w);vec3 N=normalize(n);float f=pow(1.-abs(dot(V,N)),3.);float s=pow(max(dot(reflect(-V,-N),uSol),0.),30.);float c=abs(sin(w.x*.6+uT*.7+sin(w.z*.5))*sin(w.z*.7-uT*.5));gl_FragColor=vec4(vec3(.72,.95,1.)*(.55+s*2.),.05+f*.42+s*.5+pow(1.-c,9.)*.10*max(N.y,0.));}' })); m.renderOrder = 6; g.add(m);
  const t = new T.TorusGeometry(6.45, .13, seg(7, 5), seg(40, 26)), I = []; for (let s = a; s <= b; s += 9) I.push(s); const im = new T.InstancedMesh(t, padrao({ color: '#ffb347', metalness: .5, roughness: .3 }), I.length), Q = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3();
  I.forEach((s, i) => { const k = Math.min(pi.N - 1, Math.round(s)) * 3; X.fromArray(pi.lad, k); Y.fromArray(pi.up, k); Z.fromArray(pi.fwd, k).negate(); Q.makeBasis(X, Y, Z); em(s, 0, 1.9, v); Q.setPosition(v); im.setMatrixAt(i, Q); const gr = s === I[0] || i === I.length - 1; if (gr) { Q.scale(new T.Vector3(1.03, 1.03, 4)); im.setMatrixAt(i, Q); } }); im.frustumCulled = false; g.add(im);
}
function aneis(g, pi, z) {
  const I = []; for (let s = z.a; s <= z.b; s += 7) I.push(s); const im = new T.InstancedMesh(new T.TorusGeometry(6.6, .16, seg(8, 5), seg(48, 32)), liga(new T.MeshBasicMaterial({ color: '#fff' })), I.length), ha = new T.InstancedMesh(new T.TorusGeometry(6.6, .7, seg(6, 4), seg(40, 26)), liga(new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .16, blending: T.AdditiveBlending, depthWrite: false })), I.length), Q = new T.Matrix4(), X = new T.Vector3(), Y = new T.Vector3(), Z = new T.Vector3(), c = new T.Color();
  I.forEach((s, i) => { const k = Math.min(pi.N - 1, Math.round(s)) * 3; X.fromArray(pi.lad, k); Y.fromArray(pi.up, k); Z.fromArray(pi.fwd, k).negate(); Q.makeBasis(X, Y, Z); Q.setPosition(pi.pos[k] + Y.x * 1.6, pi.pos[k + 1] + Y.y * 1.6, pi.pos[k + 2] + Y.z * 1.6); im.setMatrixAt(i, Q); ha.setMatrixAt(i, Q); c.setRGB(...arco(s * 1.6)); im.setColorAt(i, c); ha.setColorAt(i, c); }); im.frustumCulled = ha.frustumCulled = false; g.add(im, ha);
}
