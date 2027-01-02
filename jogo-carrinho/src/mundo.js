// Monta o cenário de cada pista: céu, chão, água, árvores, bichos e construções.
import * as T from 'three';
import { HDRLoader } from 'three/examples/jsm/loaders/HDRLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LUZ, NEVOA, PERFIL, luzDoCeu, liga, padrao, simples, matTerreno, matChaoLeve, matFlora, malhaFlora, matCeu, matAgua } from './mats.js';
import { assaDetalhe, assaFlora, matFloraLeve, assaMundo } from './assado.js';
import { criaTerreno, fbm, ruido, PASSO } from './terreno.js';
import { criaTrilho, criaTuneis } from './trilho.js';
import { sorteio } from './jogo.js';
import { emLoop } from './pista.js';
const B = new URL('./mundo/', document.baseURI).href, lim = (v, a, b) => Math.max(a, Math.min(b, v)), sm = (a, b, v) => { const t = lim((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const tl = new T.TextureLoader(), gl = new GLTFLoader(), cacheT = new Map(), cacheM = new Map();
export const textura = (n, cor = true, rep = true, anis = 4) => { const k = n + cor; if (!cacheT.has(k)) cacheT.set(k, tl.loadAsync(B + n + '.webp').then(t => { if (cor) t.colorSpace = T.SRGBColorSpace; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = anis; return t; })); return cacheT.get(k); };
// modelo pronto: devolve [{geo,mat}] com o pé no chão, centrado, e o maior lado valendo 1 metro
export const modelo = n => { if (!cacheM.has(n)) cacheM.set(n, gl.loadAsync(B + (PERFIL.leve ? 'ml/' : 'm/') + n + '.glb').then(r => { r.scene.updateMatrixWorld(true); const P = []; r.scene.traverse(o => { if (o.isMesh) { const v = o.material; if (v.transmission > 0) { v.transmission = 0; v.transparent = true; v.opacity = .35; v.depthWrite = false; } // vidro com transmissão desenha a cena toda duas vezes: vira vidro simples
    const g = o.geometry.clone(); for (const k of ['position', 'normal', 'uv']) { const a = g.attributes[k]; if (a && !(a.array instanceof Float32Array)) { const f = new Float32Array(a.count * a.itemSize); for (let i = 0; i < a.count; i++) for (let j = 0; j < a.itemSize; j++) f[i * a.itemSize + j] = a.getComponent(i, j); g.setAttribute(k, new T.BufferAttribute(f, a.itemSize)); } } g.applyMatrix4(o.matrixWorld); g.deleteAttribute('tangent'); g.morphAttributes = {}; P.push({ geo: g, mat: liga(PERFIL.leve ? simples(o.material) : o.material) }); } });
  const b = new T.Box3(); for (const p of P) { p.geo.computeBoundingBox(); b.union(p.geo.boundingBox); } const c = b.getCenter(new T.Vector3()), s = b.getSize(new T.Vector3()), e = 1 / Math.max(s.x, s.y, s.z); for (const p of P) { p.geo.translate(-c.x, -b.min.y, -c.z); p.geo.scale(e, e, e); p.geo.computeBoundingSphere(); } P.dim = s.multiplyScalar(e); return P; })); return cacheM.get(n); };
// põe várias cópias de um modelo. lista: {x,y,z,e,r,rx,rz,c}
export async function copias(nome, lista, { sombra = true, mat = null, recebe = true } = {}) {
  const P = await modelo(nome), g = new T.Group(), M = new T.Matrix4(), q = new T.Quaternion(), eu = new T.Euler(), c = new T.Color();
  for (const p of P) { let mm = p.mat; if (mat) { mm = liga(p.mat.clone()); mat(mm); } const m = new T.InstancedMesh(p.geo, mm, lista.length); lista.forEach((l, i) => { q.setFromEuler(eu.set(l.rx || 0, l.r || 0, l.rz || 0, 'YXZ')); const s = l.s || [1, 1, 1]; M.compose(new T.Vector3(l.x, l.y, l.z), q, new T.Vector3(l.e * s[0], l.e * s[1], l.e * s[2])); m.setMatrixAt(i, M); if (l.c) m.setColorAt(i, c.set(l.c)); }); m.castShadow = sombra; m.receiveShadow = recebe; m.frustumCulled = lista.length < 3; if (m.frustumCulled) m.computeBoundingSphere(); if (lista.length >= 3) soPerto(m, lista); g.add(m); }
  return g;
}
// só desenha as cópias que estão perto: economiza muito na TV
const perto = [], matos = [], _c = new T.Color(), _f = new T.Vector3(), _v = { x: 1e9, y: 0, z: 0, f: new T.Vector3() }; let pT = 0; export const MATO = { gr: 1 };
export function soPerto(m, lista) { if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const bs = m.geometry.boundingSphere, br = bs.radius + bs.center.length(); perto.push({ m, L: lista.map((l, i) => { const a = new T.Matrix4(); m.getMatrixAt(i, a); return { a, x: l.x, y: l.y, z: l.z, e: (l.e ?? 1) * br * Math.max(...(l.s || [1])), R: 55 + (l.e ?? 1) * (l.alc || 32), c: l.c, d: 0 }; }) }); }
// plantas separadas em quadrados do mapa: só vão para o chip as que a câmera vê, as da frente primeiro (as de trás nem são pintadas)
function plantaPerto(m, inf, alcance) {
  const g = m.geometry, P = g.attributes.aP.array.slice(), Q = g.attributes.aQ.array.slice(), C = alcance < 500 ? 14 : 30, K = new Map(); for (let i = 0; i < P.length; i += 4) { const k = Math.floor(P[i] / C) + ',' + Math.floor(P[i + 2] / C); if (!K.has(k)) K.set(k, []); K.get(k).push(i); }
  const cel = [...K.values()].map(I => { const p = new Float32Array(I.length * 4), q = new Float32Array(I.length * 4); let x = 0, y = 0, z = 0, r = 0; I.forEach((i, n) => { p.set(P.subarray(i, i + 4), n * 4); q.set(Q.subarray(i, i + 4), n * 4); x += P[i]; y += P[i + 1]; z += P[i + 2]; }); x /= I.length; y /= I.length; z /= I.length; for (const i of I) r = Math.max(r, Math.hypot(P[i] - x, P[i + 1] - y, P[i + 2] - z) + P[i + 3] * Math.max(inf.H, inf.L)); return { p, q, x, y, z, r, d: 0 }; });
  for (const k of ['aP', 'aQ']) g.attributes[k].setUsage(T.DynamicDrawUsage); matos.push({ m, g, cel, alcance, v: [], mato: alcance < 500 });
}
function filtra(cam, t) {
  const c = cam.position, lv = PERFIL.leve; cam.getWorldDirection(_f); if (t - pT < .35 && t >= pT && (!lv || _v.f.dot(_f) > .992 && Math.hypot(c.x - _v.x, c.y - _v.y, c.z - _v.z) < 5)) return; pT = t; _v.x = c.x; _v.y = c.y; _v.z = c.z; _v.f.copy(_f); const meio = Math.atan(Math.tan(cam.fov * .00873) * Math.hypot(1, cam.aspect)) + .2, co = Math.cos(meio), si = Math.sin(meio);
  const ve = (l, r) => { const x = l.x - c.x, y = l.y - c.y, z = l.z - c.z, d = l.d = Math.hypot(x, y, z); if (!lv || d < r + 6) return true; const fr = x * _f.x + y * _f.y + z * _f.z, lado = Math.sqrt(Math.max(0, d * d - fr * fr)); return lado * co - fr * si < r + 4; }; // bola contra o cone da câmera
  for (const { m, L } of perto) { const V = []; for (const l of L) if (ve(l, l.e) && l.d < l.R) V.push(l); if (lv) V.sort((a, b) => a.d - b.d); V.forEach((l, n) => { m.setMatrixAt(n, l.a); if (l.c) m.setColorAt(n, _c.set(l.c)); }); m.count = V.length; m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; }
  for (const w of matos) { const V = w.v, gr = w.mato ? MATO.gr : 1; V.length = 0; for (const q of w.cel) if (ve(q, q.r) && q.d - q.r < w.alcance) V.push(q); V.sort((a, b) => a.d - b.d); const A = w.g.attributes.aP, B2 = w.g.attributes.aQ; let n = 0; for (const q of V) { const k = gr < 1 ? Math.ceil(q.p.length / 4 * gr) * 4 : q.p.length; A.array.set(k < q.p.length ? q.p.subarray(0, k) : q.p, n); B2.array.set(k < q.q.length ? q.q.subarray(0, k) : q.q, n); n += k; } w.g.instanceCount = n / 4; w.m.visible = n > 0; for (const a of [A, B2]) { a.clearUpdateRanges(); a.addUpdateRange(0, n); a.needsUpdate = true; } }
}
const AMBIENTE = { // ajuste fino de luz por pista
  vale1: { sol: 3.0, ceu: 1.0, neb: .00135, env: .75 }, vale2: { sol: 3.0, ceu: .85, neb: .0018, env: .7, solC: '#ffb06a' },
  praia1: { sol: 2.9, ceu: .95, neb: .0011, env: .8 }, praia2: { sol: 2.8, ceu: .9, neb: .0016, env: .75, solC: '#ff9d6b' },
  neve1: { sol: 2.5, ceu: 1.05, neb: .0017, env: .8 }, neve2: { sol: .9, ceu: .75, neb: .0021, env: .55, solC: '#a9c8ff', aurora: 1, noite: 1 },
  canion1: { sol: 3.2, ceu: .95, neb: .0012, env: .7 }, canion2: { sol: 3.0, ceu: .8, neb: .0017, env: .65, solC: '#ff9a55' },
  cidade1: { sol: .85, ceu: .62, neb: .0024, env: .6, solC: '#93a9ff', noite: 1 }, cidade2: { sol: .8, ceu: .6, neb: .0022, env: .6, solC: '#b79bff', noite: 1, fogos: 1 },
  espaco1: { sol: 2.9, ceu: .55, neb: .0007, env: .6, solC: '#fff2dc', noite: 1 }, espaco2: { sol: 2.2, ceu: .6, neb: .0008, env: .7, solC: '#ffd9f5', noite: 1 }
};
let CEUS, FLORA;
export async function criaMundo(def, pi, renderer) {
  const leve = PERFIL.leve;
  CEUS ||= await fetch(B + 'ceus.json').then(r => r.json()); FLORA ||= await fetch(B + 'flora.json').then(r => r.json());
  const g = new T.Group(), M = def.mundo, A = AMBIENTE[def.id], C = CEUS[def.id], r = sorteio(def.semente * 7 + 3), anim = [], lixo = [], ehAgua = pi.zonas.some(z => z.z === 'agua');
  perto.length = matos.length = 0; pT = -9; const ter = criaTerreno(pi, M, def.semente), chaoN = { vale: 'vale', praia: 'praia', neve: 'neve', canion: 'canion', cidade: 'cidade', espaco: 'lua' }[M];
  const nomes = ['chao_' + chaoN, 'rocha', 'pedra']; if (M === 'canion') nomes.push('rocha_canion'); nomes.push(M === 'praia' || M === 'neve' ? 'tabua_b' : 'tabua');
  const tex = {}; await Promise.all(nomes.flatMap(n => [textura(n).then(t => tex[n] = t), (!leve || n.startsWith('chao')) && textura(n + '_n', false).then(t => tex[n + '_n'] = t)]));
  // ---- céu e luz
  const [tc, hdr] = await Promise.all([textura('ceu_' + def.id, true, false, 1), new HDRLoader().loadAsync(B + 'env_' + def.id + '.hdr')]); tc.wrapS = T.RepeatWrapping; tc.generateMipmaps = false; tc.minFilter = T.LinearFilter;
  const sol = new T.Vector3(...C.sol).normalize(), solC = A.solC ? new T.Color(A.solC) : new T.Color().setRGB(...C.cor), nev = new T.Color(...C.nevoa);
  if (M === 'espaco') nev.multiplyScalar(.35); if (M === 'neve' && !A.noite) nev.setRGB(.80, .87, .95); if (M === 'vale' && !def.hora) nev.setRGB(.70, .81, .90); if (M === 'canion' && !def.hora) nev.setRGB(.80, .80, .80);
  const ceu = new T.Mesh(new T.SphereGeometry(50, 48, 24), matCeu(tc)); ceu.frustumCulled = false; ceu.renderOrder = leve ? 2 : -5; ceu.material.uniforms.cN.value.copy(nev); ceu.material.uniforms.uAur.value = A.aurora || 0; if (M === 'espaco') ceu.material.uniforms.uHz.value = 3; g.add(ceu); lixo.push(tc, ceu.material);
  let env = null; if (leve) { luzDoCeu(hdr, A.env); hdr.dispose(); } else { hdr.mapping = T.EquirectangularReflectionMapping; const pm = new T.PMREMGenerator(renderer); env = pm.fromEquirectangular(hdr); pm.dispose(); hdr.dispose(); lixo.push(env.texture, env); }
  LUZ.uSol.value.copy(sol); LUZ.uSolC.value.copy(solC).multiplyScalar(A.sol / 3); const ze = new T.Color().setRGB(...C.zenite, T.SRGBColorSpace), ch = new T.Color().setRGB(...C.nevoa, T.SRGBColorSpace);
  const Lc = ze.clone().lerp(ch, .45), lum = Math.max(.05, Lc.r * .3 + Lc.g * .5 + Lc.b * .2); Lc.multiplyScalar(.95 / lum * (A.noite ? .32 : .62) * A.ceu); LUZ.uCeu.value.copy(Lc);
  const corChao = { vale: '#7d8a3c', praia: '#dcc39a', neve: '#dfe3ea', canion: '#c07a4a', cidade: '#3a3550', espaco: '#8a8a90' }[M]; LUZ.uChao.value.set(corChao).multiplyScalar(A.noite ? .16 : .42); NEVOA.fogSolDir.value.copy(sol); NEVOA.fogSolCor.value.copy(nev).lerp(new T.Color(...solC.clone().convertLinearToSRGB().toArray()), A.noite ? .15 : .62);
  const neblina = new T.FogExp2(0, A.neb); neblina.color.setRGB(nev.r, nev.g, nev.b, T.SRGBColorSpace);
  const luz = new T.DirectionalLight(solC, A.sol); luz.castShadow = true; g.add(luz, luz.target);

  // ---- mapa de tinta (sombra das árvores, caminho de terra, campos)
  const TN = 1024, lx = (ter.NX - 1) * PASSO, lz = (ter.NZ - 1) * PASSO, tin = new Uint8Array(TN * TN * 4);
  const borra = (x, z, raio, can, f) => { const a = (x - ter.x0) / lx * TN, b = (z - ter.z0) / lz * TN, ra = raio / lx * TN, rb = raio / lz * TN; for (let j = Math.max(0, Math.floor(b - rb)); j <= Math.min(TN - 1, b + rb); j++) for (let i = Math.max(0, Math.floor(a - ra)); i <= Math.min(TN - 1, a + ra); i++) { const d = ((i - a) / ra) ** 2 + ((j - b) / rb) ** 2; if (d < 1) { const k = (j * TN + i) * 4 + can; tin[k] = Math.min(255, tin[k] + 255 * f * (1 - d)); } } };
  for (let j = 0; j < TN; j++) for (let i = 0; i < TN; i++) { const x = ter.x0 + i / TN * lx, z = ter.z0 + j / TN * lz, k = (j * TN + i) * 4; if (M === 'vale') { tin[k + 1] = 255 * sm(.42, .66, ruido(x / 34, z / 34, 5)); const d = ter.dist(x, z); if (d < 12) tin[k + 2] = 150 * sm(7.5, 2.5, d + (ruido(x / 3, z / 3, 8) - .5) * 5); } if (M === 'praia') { const h = ter.alt(x, z); tin[k + 1] = 255 * sm(2.6, 6, h + (ruido(x / 9, z / 9, 5) - .5) * 4); } tin[k + 3] = 255; }
  const mR = pi; // sombra suave embaixo do trilho
  for (let i = 0; i < mR.N; i += 3) { const h = mR.pos[i * 3 + 1] - ter.alt(mR.pos[i * 3], mR.pos[i * 3 + 2]); if (h < 9) borra(mR.pos[i * 3], mR.pos[i * 3 + 2], 6, 0, .16 * (1 - h / 9)); }
  const mapaTinta = new T.DataTexture(tin, TN, TN); mapaTinta.magFilter = T.LinearFilter; mapaTinta.minFilter = T.LinearMipmapLinearFilter; mapaTinta.generateMipmaps = true; lixo.push(mapaTinta);

  // ---- chão
  const det = leve ? assaDetalhe(renderer, tex['chao_' + chaoN], tex['chao_' + chaoN + '_n']) : null; if (det) lixo.push(det); const cfg = { mapa: det?.texture || tex['chao_' + chaoN], normal: tex['chao_' + chaoN + '_n'], rocha: M === 'canion' ? tex.rocha_canion : tex.rocha, tinta: mapaTinta, x0: ter.x0, z0: ter.z0, lx, lz, mundo: M, escala: { vale: 5, praia: 6, neve: 7, canion: 9, cidade: 6, espaco: 11 }[M], corte: M === 'canion' ? [.72, .9] : M === 'cidade' ? [-1, -.5] : [.60, .80], tom: { vale: '#e6dcb4', praia: '#f3ead8', neve: '#fffdf8', canion: '#ffe9d6', cidade: '#7c7f92', espaco: def.id === 'espaco2' ? '#b9a5f0' : '#d3dbee' }[M] }, mc = leve ? matChaoLeve(cfg) : matTerreno(cfg), mPedra = leve ? matChaoLeve(cfg, 2) : mc, mLonge = leve ? matChaoLeve(cfg, 1) : mc; if (leve) lixo.push(mPedra, mLonge);
  mc.side = T.FrontSide; const chao = malhaChao(g, ter, mc), serra = horizonte(ter, M, mLonge); g.add(serra); if (leve) { chao.forEach(m => m.renderOrder = .5); serra.renderOrder = 1.5; } const tr = criaTrilho(pi, def, ter, tex), tu = criaTuneis(pi, def, ter, tex, (() => { if (leve) { const m = matChaoLeve(cfg); m.side = T.DoubleSide; lixo.push(m); return m; } const m = mc.clone(); m.onBeforeCompile = mc.onBeforeCompile; m.customProgramCacheKey = mc.customProgramCacheKey; m.side = T.DoubleSide; return m; })()); g.add(tr, tu);
  const tuneis = tu.userData.zonas, noTunel = (x, z, f = 24) => tuneis.some(t => { if (t.z === 'agua' || t.z === 'portal') return false; const s = ter.seg(x, z); return s > t.a - 8 && s < t.b + 8 && ter.dist(x, z) < f; });
  // ---- água
  const fundo = new T.DataTexture(ter.H, ter.NX, ter.NZ, T.RedFormat, T.HalfFloatType); { const h = new Uint16Array(ter.H.length); for (let i = 0; i < h.length; i++) h[i] = T.DataUtils.toHalfFloat(ter.H[i]); fundo.image = { data: h, width: ter.NX, height: ter.NZ }; fundo.magFilter = fundo.minFilter = T.LinearFilter; fundo.needsUpdate = true; } lixo.push(fundo);
  const reg = [ter.x0 - PASSO / 2, ter.z0 - PASSO / 2, 1 / (ter.NX * PASSO), 1 / (ter.NZ * PASSO)], agua = o => { const m = matAgua({ fundo, reg, ...o }); m.uniforms.cNev.value.copy(nev).convertSRGBToLinear(); lixo.push(m); return m; };
  if (M === 'praia') { const m = new T.Mesh(new T.PlaneGeometry(6000, 6000, 1, 1).rotateX(-Math.PI / 2), agua({ raso: '#5fe6d2', cheio: '#0784a8', nivel: 0, alfa: .94 })); m.position.set(ter.x0 + lx / 2, 0, ter.z0 + lz / 2); m.renderOrder = 4; g.add(m); }
  const niveis = [...new Set(ter.lagos.map(l => l.nivel))]; for (const nv of niveis) { const p = [], id = [], mapa = new Map(), v = (a, b) => { const k = b * ter.NX + a; if (!mapa.has(k)) { mapa.set(k, p.length / 3); p.push(ter.x0 + a * PASSO, nv, ter.z0 + b * PASSO); } return mapa.get(k); }; for (let b = 0; b < ter.NZ - 1; b++) for (let a = 0; a < ter.NX - 1; a++) { const k = b * ter.NX + a; if (ter.LG[k] < 62 && ter.LY[k] === nv) { const q = [v(a, b), v(a, b + 1), v(a + 1, b + 1), v(a + 1, b)]; id.push(q[0], q[1], q[2], q[0], q[2], q[3]); } } const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ge.setIndex(id); const m = new T.Mesh(ge, agua({ raso: '#4c8f7a', cheio: '#11465a', nivel: nv, alfa: .9, onda: .7 })); m.renderOrder = 4; g.add(m); }

  // ---- onde dá para pôr coisa
  const P = pi.pos, ponto = (s, lat) => { const k = lim(Math.round(s), 0, pi.N - 1) * 3, hx = pi.lad[k], hz = pi.lad[k + 2], h = Math.hypot(hx, hz) || 1, x = P[k] + hx / h * lat, z = P[k + 2] + hz / h * lat; return { x, z, y: ter.alt(x, z), d: ter.dist(x, z) }; };
  const nivelAgua = (x, z) => M === 'praia' ? 0 : ter.lago(x, z) < 62 ? niveis.find(n => true) && ter.LY[Math.round((z - ter.z0) / PASSO) * ter.NX + Math.round((x - ter.x0) / PASSO)] : -999;
  const sorteiaPerto = (n, lat0, lat1, ok, faz, pot = 1) => { let f = 0; for (let t = 0; t < n * 5 && f < n; t++) { const s = r() * pi.N, l = (r() < .5 ? -1 : 1) * (lat0 + (lat1 - lat0) * r() ** pot), p = ponto(s, l); if (p.d < lat0 * .97 || noTunel(p.x, p.z)) continue; if (!ok || ok(p)) { faz(p); f++; } } };
  const flora = async (nome, lista, op = {}) => { if (!lista.length) return; const [a, b] = await Promise.all([textura('fl_' + nome, true, false, 2), textura('fl_' + nome + '_n', false, false, 1)]); const q = { sombra: FLORA[nome].v === 8, ...op }, m = leve ? matFloraLeve(FLORA[nome], assaFlora(renderer, FLORA[nome], a, b, q), q) : matFlora(nome, FLORA[nome], a, b, q); lixo.push(m); const ma = malhaFlora(lista, m, FLORA[nome].v === 1); if (FLORA[nome].v === 1) ma.userData.grama = true; if (leve) { ma.renderOrder = 1; plantaPerto(ma, FLORA[nome], op.perto ? LUZ.uLonge.value * 1.25 : 2000); } g.add(ma); };
  const planta = (p, e, tom = r(), afunda = .05) => [p.x, p.y - afunda, p.z, e, r() * 6.283, tom, r() < .5 ? 1 : -1, .8 + r() * .4];
  const arvore = (L, nomes, n, lat0, lat1, ok, e0, e1, sombra = .5) => sorteiaPerto(n, lat0, lat1, ok, p => { const k = nomes[Math.floor(r() * nomes.length)], [nm, q] = Array.isArray(k) ? k : [k, 1], e = (e0 + (e1 - e0) * r()) * q, c = FLORA[nm].L * e; if (p.d < 5.5 + c * .42) return; (L[nm] ||= []).push(planta(p, e, r(), .15)); borra(p.x, p.z, c * .46, 0, sombra); });
  const op = [], seco = (p, f = .25) => p.y > nivelAgua(p.x, p.z) + f, dens = 1;
  const obj = (nome, lista, o) => lista.length && op.push(copias(nome, lista, o).then(x => (g.add(x), x)));
  const pedras = (n, l0, l1, e0, e1, cor, nomes = ['pedraB', 'pedraC', 'pedraD'], ok = seco) => { const L = {}; sorteiaPerto(n, l0, l1, ok, p => { const e = e0 + (e1 - e0) * r() ** 2; if (p.d < 5.5 + e * .6) return; (L[nomes[Math.floor(r() * nomes.length)]] ||= []).push({ x: p.x, y: p.y - e * .12, z: p.z, e, r: r() * 6.3, c: cor }); borra(p.x, p.z, e * .7, 0, .4); }, 1.4); for (const k in L) obj(k, L[k]); };

  if (M === 'vale') {
    const L = {}, mata = p => fbm(p.x / 70, p.z / 70, 31) > .47 && seco(p, .5), F = {};
    arvore(L, ['arvA', 'arvB', 'arvC', ['jaca', .22]], 760, 16, 190, mata, 1.9, 3.4); arvore(L, ['arvA', 'arvC', 'arvB'], 130, 11, 34, p => seco(p, .5), 1.3, 2.3); arvore(L, ['arbA', 'arbB'], 320, 7.5, 70, p => seco(p, .4) && fbm(p.x / 30, p.z / 30, 71) > .48, .7, 1.5, .4); arvore(L, [['jaca', .3], 'arvA'], 420, 150, 320, seco, 2.2, 3.6, .2);
    sorteiaPerto(21000 * dens, 4.2, 58, p => seco(p, .1), p => (F[r() < .5 ? 'capim' : 'capimB'] ||= []).push(planta(p, 1.3 + r() * 1.1)), 1.5);
    const tipos = ['gaz', 'heli', 'urs', 'emp', 'dand', 'peri']; sorteiaPerto(11000 * dens, 4.6, 46, p => seco(p, .2), p => { const q = ruido(p.x / 15, p.z / 15, 91); if (q < .40) return; const k = tipos[Math.floor(ruido(p.x / 32, p.z / 32, 55) * 5.99)]; (F[k] ||= []).push(planta(p, (k === 'heli' ? 1.5 : 2.3) * (.8 + r() * .6))); }, 1.3); sorteiaPerto(700, 5, 50, mata, p => (F.fern ||= []).push(planta(p, .7 + r() * .6)));
    for (const k in L) op.push(flora(k, L[k], { vento: .05, tom: def.hora ? '#ffe6c4' : '#fff' })); for (const k in F) op.push(flora(k, F[k], { perto: 1, luz: k.startsWith('cap') ? 1.5 : 1.7, tom: k.startsWith('cap') ? '#e9f7b8' : '#fff' }));
    pedras(90, 6, 80, .8, 3.4); baloes(g, pi, ter, ponto, r, anim, op, def.hora ? 7 : 6); patos(pi, ter, niveis, obj, r, g, anim, op); passaros(g, pi, anim, r, '#3c4048', 26);
    const mc2 = []; sorteiaPerto(9, 7, 12, p => seco(p, .4), p => mc2.push({ ...p, e: .55, r: r() * 6, y: p.y })); obj('cesto', mc2);
  }
  if (M === 'praia') {
    const L = {}, F = {}, areia = p => p.y > .7; const pal = []; sorteiaPerto(260, 9.5, 120, p => areia(p) && p.y < 6, p => { pal.push({ ...p, y: p.y - .2, e: .8 + r() * .6, r: r() * 6.28, rz: (r() - .5) * .25 }); borra(p.x, p.z, 3.4, 0, .4); }, 1.3); palmeiras(g, pal); arvore(L, [['jaca', .2], 'arbB', ['arvA', .8]], 1100, 60, 320, p => p.y > 3, 1.6, 3.2, .3); arvore(L, ['arbA', 'arbB'], 110, 7, 60, areia, .7, 1.3, .3);
    sorteiaPerto(5200 * dens, 4.4, 60, p => p.y > 1.0 && ruido(p.x / 12, p.z / 12, 3) > .45, p => (F[r() < .6 ? 'capimB' : 'capim'] ||= []).push(planta(p, .8 + r() * .8)), 1.2); sorteiaPerto(1500 * dens, 4.6, 50, p => p.y > 1.1 && ruido(p.x / 14, p.z / 14, 8) > .55, p => (F.peri ||= []).push(planta(p, 1.3 + r() * .6)));
    for (const k in L) op.push(flora(k, L[k], { vento: .07, tom: def.hora ? '#ffd9b8' : '#f2fff0', luz: 1.5 })); for (const k in F) op.push(flora(k, F[k], { perto: 1, luz: 1.6, tom: k === 'peri' ? '#fff' : '#f3e6a0' }));
    // fundo do mar
    const cor = [], al = {}; for (const z of tuneis.filter(z => z.z === 'agua')) for (let i = 0; i < 1500 * dens; i++) { const p = ponto(z.a - 26 + r() * (z.b - z.a + 52), (r() < .5 ? -1 : 1) * (7.6 + r() ** 1.5 * 46)); if (p.y > -4 || p.d < 7.2) continue; const k = ['fern', 'suc', 'capimB', 'urs', 'suc'][Math.floor(ruido(p.x / 7, p.z / 7, 4) * 4.99)]; (al[k] ||= []).push(planta(p, (1.3 + r() * 1.9) * (k === 'fern' ? .8 : 1.1))); }
    const ct = { fern: '#ff7ab8', suc: '#ffb13d', capimB: '#58e08a', urs: '#c68bff' }; for (const k in al) op.push(flora(k, al[k], { perto: 1, luz: 2.6, tom: ct[k], vento: .16 }));
    pedras(70, 7, 70, .8, 4, '#e9dcc8', undefined, p => p.y > -2); const pf = []; for (const z of tuneis.filter(z => z.z === 'agua')) for (let i = 0; i < 46; i++) { const p = ponto(z.a + r() * (z.b - z.a), (r() < .5 ? -1 : 1) * (11 + r() * 34)); if (p.d > 10 && p.y < -5) pf.push({ ...p, y: p.y - .4, e: 1.5 + r() * 4, r: r() * 6, c: ['#c8a0c0', '#9fc0c8', '#d8b090'][i % 3] }); } obj('pedraC', pf);
    const co = []; for (const z of tuneis.filter(z => z.z === 'agua')) for (let i = 0; i < 20; i++) { const p = ponto(z.a + r() * (z.b - z.a), (r() < .5 ? -1 : 1) * (8.5 + r() * 9)); if (p.d > 7.8) co.push({ ...p, e: .9 + r() * .8, r: r() * 6 }); } obj('concha', co);
    if (ehAgua) fundoDoMar(g, pi, tuneis.filter(z => z.z === 'agua'), ponto, r, anim, op);
    const bo = []; sorteiaPerto(26, 12, 90, p => p.y < -1.6, p => bo.push({ ...p, y: -.7, e: 3, r: r() * 6, rz: (r() - .5) * .2 })); obj('boiaA', bo); const sv = []; sorteiaPerto(18, 6.5, 14, p => p.y > .4, p => sv.push({ ...p, y: p.y + .1, e: 1.5, r: r() * 6, rx: -1.25 })); obj('boia', sv); guardaSois(g, sorteiaPerto, r); passaros(g, pi, anim, r, '#f4f6f8', 30); veleiros(g, ter, ponto, pi, r, anim);
  }
  if (M === 'neve') {
    const L = {}; arvore(L, ['pinA', ['pinB', .62], ['pinC', .6]], 1150, 11, 210, p => fbm(p.x / 60, p.z / 60, 31) > .43, 1, 1.9, .45); arvore(L, [['pinA', 1], ['pinB', .5]], 150, 9, 26, null, .6, 1.15, .4); arvore(L, [['pinB', .9], ['pinC', .9]], 900, 160, 320, null, .9, 1.5, .2);
    for (const k in L) op.push(flora(k, L[k], { vento: .03, neve: .8, luz: A.noite ? 1.9 : 1.75 })); pedras(110, 7, 120, 1, 6, '#dfe8f5'); bonecosDeNeve(g, sorteiaPerto, r); nevando(g, anim, A.noite ? 1500 : 2200);
    const gn = []; sorteiaPerto(14, 6.5, 11, null, p => gn.push({ ...p, e: 1.2, r: r() * 6 })); obj('gnomo', gn); const la = []; for (let s = 20; s < pi.N - 10; s += 26) for (const l of [-1, 1]) if (!emLoop(pi, s, 4) && !tuneis.some(t => s > t.a - 2 && s < t.b + 2)) la.push([s, l]); lanternas(g, pi, la, op, A.noite ? '#ffb45e' : '#ffc98a', A.noite ? 1 : .35); casinhas(g, sorteiaPerto, r, tex, A.noite);
  }
  if (M === 'canion') {
    const L = {}, F = {}, chao = p => { const e = 3; return Math.abs(ter.alt(p.x + e, p.z) - p.y) + Math.abs(ter.alt(p.x, p.z + e) - p.y) < 1.7; }; cactos(g, (n, a, b) => { const q = []; sorteiaPerto(n, a, b, chao, p => q.push(p)); return q; }, r, borra); arvore(L, ['quiA', ['quiB', 1.5]], 70, 9, 90, chao, 1.2, 2.1, .3);
    sorteiaPerto(4200 * dens, 4.5, 60, chao, p => (F[r() < .7 ? 'capim' : 'suc'] ||= []).push(planta(p, .8 + r() * .9)), 1.3); sorteiaPerto(700 * dens, 5, 45, p => chao(p) && ruido(p.x / 14, p.z / 14, 8) > .5, p => (F.gaz ||= []).push(planta(p, 1.4))); for (const k in L) op.push(flora(k, L[k], { vento: .03, tom: '#fff0d8' })); for (const k in F) op.push(flora(k, F[k], { perto: 1, luz: 1.5, tom: k === 'capim' ? '#ffcf87' : '#fff', vento: .05 }));
    pedras(200, 7, 110, .8, 5.5, '#e8a27c', undefined, chao); arcos(g, pi, ter, ponto, mPedra, r); const pe = []; for (let i = 0; i < 26; i++) { const p = ponto(40 + r() * (pi.N - 80), (r() < .5 ? -1 : 1) * (26 + r() * 50)); if (p.d > 24 && !noTunel(p.x, p.z, 40)) pe.push({ ...p, y: p.y - 3, e: 14 + r() * 16, r: r() * 6, c: '#f0a87e' }); } obj('penhasco', pe.filter((_, i) => i % 2)); obj('penhascoB', pe.filter((_, i) => !(i % 2)));
    const ba = [], cx = [], ca = []; sorteiaPerto(34, 6.3, 13, chao, p => { ba.push({ ...p, e: 1.2, r: r() * 6 }); if (r() < .5) cx.push({ ...p, x: p.x + 1.4, e: 1, r: r() * 6 }); }); sorteiaPerto(7, 14, 30, chao, p => ca.push({ ...p, e: 3.4, r: r() * 6 })); obj('barril', ba); obj('caixa', cx); obj('cavalo', ca); moinhos(g, sorteiaPerto, chao, r, anim); passaros(g, pi, anim, r, '#2a2320', 12, 46);
  }
  if (M === 'cidade') { predios(g, pi, ter, r, noTunel, tuneis, def); rodaGigante(g, ponto, pi, ter, r, anim, noTunel); const po = []; sorteiaPerto(90, 6.6, 12, null, p => po.push({ ...p, e: 6.5, r: r() * 6 })); obj('poste', po); brilhos(g, po.map(p => [p.x, p.y + 6.0, p.z]), '#ffc37a', 3.6); const L = {}; arvore(L, ['arvA', 'arvB'], 130, 9, 40, null, 1, 1.6, .5); for (const k in L) op.push(flora(k, L[k], { luz: 1.5, tom: '#cfd8ff' })); holofotes(g, ponto, pi, r, anim); if (A.fogos) fogos(g, anim, r, pi, 1); else fogos(g, anim, r, pi, .28); const gt = []; sorteiaPerto(12, 6.5, 11, null, p => gt.push({ ...p, e: 2, r: r() * 6 })); obj('gato', gt); }
  if (M === 'espaco') { pedras(240, 7, 130, .8, 7, def.id === 'espaco2' ? '#b79cf0' : '#d8d8de', ['luaA', 'luaB'], null); cristais(g, sorteiaPerto, r, borra); planetas(g, r, sol, def, anim); foguetes(g, sorteiaPerto, r, anim); const el = []; sorteiaPerto(6, 9, 18, null, p => el.push({ ...p, e: 2.6, r: r() * 6 })); obj('elefante', el); poeira(g, anim, def); meteoros(g, anim, r); }
  await Promise.all(op); mapaTinta.needsUpdate = true; let assado = null;
  if (leve) { const fora = []; g.traverse(o => { if (o.isPoints || o.material?.transparent || o === ceu || o === serra) fora.push(o); }); assado = assaMundo(renderer, { g, luz, sol, chao: [...chao, ...tu.userData.montes], mAssa: matTerreno({ ...cfg, mapa: tex['chao_' + chaoN], assa: 1 }), reg: [ter.x0, ter.z0, lx, lz], pisos: tr.userData.pisos, pi, fora }); lixo.push(assado.rt, assado.faixa); for (const n of ['chao_' + chaoN, 'chao_' + chaoN + '_n']) tex[n].dispose(); }
  return { g, ter, luz, sol, neblina, assado, env: env?.texture || null, A, ceu, tuneis, noite: !!A.noite, temMar: M === 'praia',
    anima(t, dt, cam, s) { LUZ.uT.value = t; LUZ.uCam.value.copy(cam.position); filtra(cam, t); for (const a of anim) a(t, dt, cam, s); },
    descarta() { g.traverse(o => { if (o.isMesh || o.isPoints) { if (!o.userData.fica) o.geometry.dispose(); if (o.dispose) o.dispose(); } }); mc.dispose(); lixo.forEach(x => x.dispose && x.dispose()); for (const [k, p] of [...cacheT]) if (k.startsWith('ceu_')) cacheT.delete(k); } };
}

function malhaChao(g, ter, mat) {
  const R = [], { NX, NZ, H, D, x0, z0 } = ter, Q = 16, S = 48; // blocos de 64 m dentro de pedaços de 192 m
  const nor = (a, b) => { const k = (i, j) => H[lim(j, 0, NZ - 1) * NX + lim(i, 0, NX - 1)], x = k(a - 1, b) - k(a + 1, b), z = k(a, b - 1) - k(a, b + 1), l = Math.hypot(x, 2 * PASSO, z); return [x / l, 2 * PASSO / l, z / l]; };
  for (let B0 = 0; B0 < NZ - 1; B0 += S) for (let A0 = 0; A0 < NX - 1; A0 += S) {
    const p = [], n = [], id = []; for (let b0 = B0; b0 < Math.min(B0 + S, NZ - 1); b0 += Q) for (let a0 = A0; a0 < Math.min(A0 + S, NX - 1); a0 += Q) {
      let m = 1e9; for (let j = 0; j <= Q; j += 8) for (let i = 0; i <= Q; i += 8) m = Math.min(m, D[Math.min(NZ - 1, b0 + j) * NX + Math.min(NX - 1, a0 + i)]); const st = m < 75 ? 1 : m < 170 ? 2 : 4, q = Q / st, ini = p.length / 3, W = q + 3;
      for (let j = -1; j <= q + 1; j++) for (let i = -1; i <= q + 1; i++) { const a = a0 + lim(i, 0, q) * st, b = b0 + lim(j, 0, q) * st, sai = i < 0 || j < 0 || i > q || j > q; p.push(x0 + a * PASSO, H[b * NX + a] - (sai ? 5 : 0), z0 + b * PASSO); n.push(...nor(a, b)); }
      for (let j = 0; j < W - 1; j++) for (let i = 0; i < W - 1; i++) { const k = ini + j * W + i; id.push(k, k + W, k + 1, k + 1, k + W, k + W + 1); }
    }
    const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ge.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); ge.setIndex(id); ge.computeBoundingSphere(); const me = new T.Mesh(ge, mat); me.receiveShadow = true; g.add(me); R.push(me);
  }
  return R;
}
// serra no horizonte, para o mundo não acabar de repente
function horizonte(ter, M, mat) {
  const cx = ter.x0 + (ter.NX - 1) * PASSO / 2, cz = ter.z0 + (ter.NZ - 1) * PASSO / 2, wx = (ter.NX - 1) * PASSO / 2, wz = (ter.NZ - 1) * PASSO / 2, N = 160, K = 9, p = [], id = [], al = { vale: 145, praia: 0, neve: 345, canion: 146, cidade: 0, espaco: 125 }[M];
  // Silhuetas por mundo na malha existente. Sem modelos ou passagens extras.
  const tons = [], cor = new T.Color();
  const fundo = new T.Color({vale:0xa7caf5,praia:0x91dcf7,neve:0xc5dcff,canion:0xe1b2a2,cidade:0xb9acff,espaco:0xa4acff}[M]);
  for (let k = 0; k < K; k++) for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.max(Math.abs(c) / wx, Math.abs(s) / wz), e = q - 2 + (k / (K - 1)) ** 1.6 * 1500, x = cx + c * e, z = cz + s * e; let h; if (k === 0) h = ter.alt(x, z) - .6; else { const t = sm(0, 2.2, k); const n = M === 'canion' ? sm(.45, .52, fbm(x / 260, z / 260, 4)) * .8 + sm(.56, .62, fbm(x / 260, z / 260, 4)) * .6 : (1 - Math.abs(fbm(x / 330, z / 330, 4, 5) * 2 - 1) * 1.7) * sm(0, 5, k); h = ter.alt(cx + c * (q - 2), cz + s * (q - 2)) * (1 - t) + (M === 'praia' ? -9 : n * al) * t; }
    if (k >= 2) {
      const serra = .5 + .26*Math.sin(7*a+.4) + .16*Math.cos(13*a) + .08*Math.sin(23*a);
      const camada = sm(1,4,k) * (1 - sm(6,8,k));
      if (M === 'praia') h += camada * 116 * sm(.54,.95,serra);
      if (M === 'neve') h += camada * 102 * Math.pow(serra,3);
      if (M === 'vale') h += camada * (68*serra + 17*Math.sin(a*11+k));
      if (M === 'canion') h += camada * 55 * sm(.51,.61,serra);
      if (M === 'espaco') h += camada * 92 * Math.abs(Math.cos(5*a));
    }
    cor.setRGB(1,1,1).lerp(fundo, sm(0,5,k)*.55);
    if (M === 'neve') cor.lerp(new T.Color(0xffffff),sm(130,245,h));
    if (M === 'praia' && h > 0 && k >= 2) cor.setRGB(.31,.67,.62);
    tons.push(cor.r,cor.g,cor.b);
    p.push(x, h, z);
  }
  for (let k = 0; k < K - 1; k++) for (let i = 0; i < N; i++) { const a = k * (N + 1) + i; id.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(p, 3)); ge.setAttribute('uv', new T.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); ge.setIndex(id); ge.computeVertexNormals();
  if (mat.userData.proprio) {
    ge.setAttribute('color',new T.Float32BufferAttribute(tons,3));
    mat.vertexColors = true;
  }
  const m = new T.Mesh(ge, mat); m.frustumCulled = false; return m;
}
import { palmeiras, baloes, patos, passaros, fundoDoMar, guardaSois, veleiros, bonecosDeNeve, nevando, lanternas, casinhas, cactos, arcos, moinhos, predios, rodaGigante, brilhos, holofotes, fogos, cristais, planetas, foguetes, poeira, meteoros } from './enfeites.js';
