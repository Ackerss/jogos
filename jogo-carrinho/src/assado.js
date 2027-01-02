// Luz pronta: antes da largada, com a cortina fechada, desenha uma vez a luz e a sombra do mundo e guarda em imagens. Na corrida é só ler.
import * as T from 'three';
import { LUZ, NEVOA, CUBO, liga, vsFlora, sombraFlora } from './mats.js';

// folha com os 8 lados de cada planta, já iluminada pelo sol desta pista
const telaQ = new T.Mesh(new T.PlaneGeometry(2, 2), null), cenaQ = new T.Scene(), camQ = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); telaQ.frustumCulled = false; cenaQ.add(telaQ);
export function assaFlora(r, inf, mapa, normal, { luz = 1.35, tom = '#fff', neve = 0 }) {
  const oito = inf.v === 8, W = mapa.image.width, H = mapa.image.height, rt = new T.WebGLRenderTarget(W, H, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter });
  const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, uniforms: { map: { value: mapa }, tNor: { value: normal }, cor: { value: new T.Color(tom) }, uCeu: LUZ.uCeu, uChao: LUZ.uChao, uSol: LUZ.uSol, uSolC: LUZ.uSolC, uAmb: LUZ.uAmb }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D map,tNor;uniform vec3 cor,uCeu,uChao,uSol,uSolC;${CUBO}
void main(){ vec4 tx=textureLod(map,u,0.); vec3 nn=textureLod(tNor,u,0.).xyz*2.-1.; ${oito ? 'float i=floor(u.x*4.)+(1.-floor(u.y*2.))*4.,a=i*.7853982;vec2 q=fract(u*vec2(4.,2.));' : 'float a=.6;vec2 q=u;nn=mix(nn,vec3(0.,1.,.2),.55);'}
vec3 vC=vec3(sin(a),0.,cos(a)),vR=vec3(vC.z,0.,-vC.x); vec3 n=normalize(vR*nn.x+vec3(0.,1.,0.)*nn.y+vC*nn.z); vec3 c=tx.rgb*cor*${luz.toFixed(2)};
${neve ? `c=mix(c,vec3(.86,.91,.98),smoothstep(.30,.72,n.y+(tx.g-.3)*.9)*${neve.toFixed(2)});` : ''}
float ao=${oito ? '.45+.55*smoothstep(0.,.75,q.y)' : '.35+.65*smoothstep(0.,.6,q.y)'}; float tr=max(0.,dot(-vC,uSol))*.55+.12;
vec3 L=c*(uSolC*.955*max(dot(n,uSol),0.)+mix(uChao,uCeu,n.y*.5+.5)*ao+cubo(n)+uSolC*tr*ao*vec3(1.05,1.1,.6)*.42); gl_FragColor=vec4(sqrt(clamp(L*.5,0.,1.)),tx.a); }` });
  telaQ.material = m; const ant = r.getRenderTarget(), ac = r.autoClear; r.autoClear = true; r.setRenderTarget(rt); r.render(cenaQ, camQ); r.setRenderTarget(ant); r.autoClear = ac; m.dispose(); mapa.dispose(); normal.dispose(); return rt;
}
// foto do chão com o relevo já iluminado por este sol (uma leitura em vez de duas e nenhuma conta)
export function assaDetalhe(r, mapa, normal, forca = 1.5) {
  const W = mapa.image.width, rt = new T.WebGLRenderTarget(W, mapa.image.height, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }); rt.texture.anisotropy = 4;
  const m = new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, blending: T.NoBlending, uniforms: { map: { value: mapa }, tNor: { value: normal }, uCeu: LUZ.uCeu, uChao: LUZ.uChao, uSol: LUZ.uSol, uSolC: LUZ.uSolC, uAmb: LUZ.uAmb }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `varying vec2 u;uniform sampler2D map,tNor;uniform vec3 uCeu,uChao,uSol,uSolC;${CUBO}void main(){vec3 n=textureLod(tNor,u,0.).xyz*2.-1.;n=normalize(vec3(n.x*${forca.toFixed(2)},n.z,n.y*${forca.toFixed(2)}));float S=uSolC.g,A=uCeu.g+uAmb[2].g;float q=(S*max(dot(n,uSol),0.)+mix(uChao.g,uCeu.g,n.y*.5+.5)+cubo(n).g)/(S*max(uSol.y,.15)+A);gl_FragColor=vec4(sqrt(clamp(textureLod(map,u,0.).rgb*q*.5,0.,1.)),1.);}` });
  telaQ.material = m; const ant = r.getRenderTarget(), ac = r.autoClear; r.autoClear = true; r.setRenderTarget(rt); r.render(cenaQ, camQ); r.setRenderTarget(ant); r.autoClear = ac; m.dispose(); return rt;
}
// planta no modo leve: uma leitura de imagem e nenhuma conta de luz
export function matFloraLeve(inf, rt, { vento = .06, perto = 0, sombra = false } = {}) {
  const [VT, VB] = vsFlora(inf, { vento, perto }), oito = inf.v === 8, T2 = rt.texture, m = new T.ShaderMaterial({ side: T.DoubleSide, fog: true, alphaToCoverage: true, defines: { NEV_V: 1 }, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...NEVOA, map: { value: T2 }, uT: LUZ.uT, uLonge: LUZ.uLonge, tAssado: LUZ.tAssado, uRegB: LUZ.uRegB, uTam: { value: new T.Vector2(rt.width / (oito ? 4 : 1), rt.height / (oito ? 2 : 1)) } },
    vertexShader: `#include <common>\n#include <fog_pars_vertex>\n${VT}varying vec3 vTom;uniform sampler2D tAssado;uniform vec4 uRegB;void main(){${VB}\nvec4 mvPosition=viewMatrix*vec4(transformed,1.);gl_Position=projectionMatrix*mvPosition;vTom=mix(vec3(.86,.9,.8),vec3(1.12,1.06,.92),aQ.y);${perto ? 'vTom*=mix(.62,1.,textureLod(tAssado,(aP.xz-uRegB.xy)*uRegB.zw,1.).a);' : ''}\n#include <fog_vertex>\n}`,
    fragmentShader: `#include <common>\n#include <fog_pars_fragment>\nvarying vec2 vQ;varying vec3 vV,vTom;varying vec4 vInf;uniform sampler2D map;uniform vec2 uTam;
void main(){ vec2 q=clamp(vQ,.004,.996),dx=dFdx(vQ)*uTam,dy=dFdy(vQ)*uTam; float mi=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));
mi=max(0.,mi-.4); ${oito ? 'vec4 t=textureLod(map,vec2((mod(vV.x,4.)+q.x)*.25,1.-(floor(vV.x/4.)+1.-q.y)*.5),mi);if(vV.z>0.&&vV.z<1.)t=mix(t,textureLod(map,vec2((mod(vV.y,4.)+q.x)*.25,1.-(floor(vV.y/4.)+1.-q.y)*.5),mi),vV.z);' : 'vec4 t=textureLod(map,q,mi);'} float a=(t.a*(1.+mi*.22)-.42)*4.+.5; if(a<.1)discard; gl_FragColor=vec4(t.rgb*t.rgb*2.*vTom,min(a,1.));
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` }); m.map = T2; m.userData.sombra = sombra ? sombraFlora(inf, T2, { vento, perto }) : null; m.addEventListener('dispose', () => rt.dispose()); return m;
}

// Chão visto de cima (cor + luz + sombra de tudo) e a luz do sol nas tábuas da pista.
export function assaMundo(r, { g, luz, sol, chao, mAssa, reg, pisos, pi, fora = [] }) {
  const LC = LUZ.uCam.value.clone(), cena = new T.Scene(); cena.add(g); const S = luz.shadow, lim = r.capabilities.maxTextureSize, sm = r.shadowMap, [x0, z0, lx, lz] = reg, N = Math.min(2048, lim);
  const rt = new T.WebGLRenderTarget(N, N, { depthBuffer: true, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }); rt.texture.anisotropy = Math.min(4, r.capabilities.getMaxAnisotropy());
  const faixa = new T.WebGLRenderTarget(1024, 2048, { depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, magFilter: T.LinearFilter }), lixo = new T.WebGLRenderTarget(4, 4);
  const ant = r.getRenderTarget(), ac = r.autoClear, cc = new T.Color(); r.getClearColor(cc); const ca = r.getClearAlpha(); sm.enabled = true; sm.autoUpdate = false; luz.castShadow = luz.visible = true; fora.forEach(o => { o.userData.v0 = o.visible; o.visible = false; });
  const vis = []; g.traverse(o => { if ((o.isMesh || o.isPoints) && o.visible) vis.push(o); }); const so = L => { const q = new Set(L); vis.forEach(o => o.visible = q.has(o)); }, todos = () => vis.forEach(o => o.visible = true);
  const cima = new T.OrthographicCamera(-1, 1, 1, -1, 1, 4000); cima.updateMatrixWorld = function () { this.matrixWorld.makeBasis(new T.Vector3(1, 0, 0), new T.Vector3(0, 0, -1), new T.Vector3(0, 1, 0)).setPosition(this.position); this.matrixWorldInverse.copy(this.matrixWorld).invert(); };
  const sombra = (c, meio, tam, fundo, forca = 1) => { if (S.mapSize.x !== tam) { S.mapSize.set(tam, tam); S.map?.dispose(); S.map = null; } luz.target.position.copy(c); luz.position.copy(c).addScaledVector(sol, fundo); Object.assign(S.camera, { left: -meio, right: meio, top: meio, bottom: -meio, near: 1, far: fundo * 2 }); S.camera.updateProjectionMatrix(); S.normalBias = meio / tam * 2.4; S.bias = -.0006; S.radius = 1.5; S.intensity = forca; cena.updateMatrixWorld(true); todos(); sm.needsUpdate = true; cena.overrideMaterial = barata; r.setRenderTarget(lixo); r.render(cena, camS); cena.overrideMaterial = null; }, barata = new T.MeshBasicMaterial();
  const camS = new T.OrthographicCamera(-.01, .01, .01, -.01, .1, 1); camS.position.set(0, -5000, 0); camS.updateMatrixWorld();
  // 1. o chão, em 4 pedaços (assim a sombra fica fina sem gastar memória)
  let ym = 0; for (let i = 0; i < pi.N; i += 20) ym += pi.pos[i * 3 + 1]; ym /= Math.ceil(pi.N / 20);
  const trocas = chao.map(o => [o, o.material, o.frustumCulled]); r.setRenderTarget(rt); r.setClearColor(0, 1); r.clear(); rt.scissorTest = true;
  for (let b = 0; b < 2; b++) for (let a = 0; a < 2; a++) { const cx = x0 + lx * (a + .5) / 2, cz = z0 + lz * (b + .5) / 2; sombra(new T.Vector3(cx, ym, cz), Math.hypot(lx, lz) / 4 + 30, Math.min(2048, lim), 1500, .85); so(chao); chao.forEach(o => { o.material = mAssa; o.frustumCulled = false; });
    Object.assign(cima, { left: -lx / 4, right: lx / 4, top: lz / 4, bottom: -lz / 4 }); cima.position.set(cx, 2000, cz); cima.updateProjectionMatrix(); cima.updateMatrixWorld(); LUZ.uCam.value.set(0, 1e5, 0); rt.viewport.set(a * N / 2, (1 - b) * N / 2, N / 2, N / 2); rt.scissor.copy(rt.viewport); r.setRenderTarget(rt); r.render(cena, cima); trocas.forEach(([o, m, f]) => { o.material = m; o.frustumCulled = f; }); }
  rt.scissorTest = false; rt.viewport.set(0, 0, N, N);
  // 2. as tábuas, em trechos, com sombra bem mais fina
  const uf = { uCol: { value: 0 } }, mF = new T.MeshLambertMaterial({ color: '#fff', side: T.DoubleSide }); mF.userData.proprio = 1; mF.fog = false; mF.toneMapped = false; liga(mF, s => { Object.assign(s.uniforms, uf); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aS;uniform float uCol;').replace('#include <fog_vertex>', 'gl_Position=vec4((uCol+.5+aS.y*.5)*.125-1.,(aS.x/256.-uCol)*2.-1.,aS.y<-5.?2.:0.,1.);'); s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nfloat visA=clamp(directLight.color.g/max(directionalLights[0].color.g,1e-4),0.,1.);').replace('#include <opaque_fragment>', 'gl_FragColor=vec4(visA,visA,visA,1.);').replace('#include <fog_fragment>', ''); });
  r.setRenderTarget(faixa); r.setClearColor('#ffffff', 1); r.clear(); r.autoClear = false; faixa.scissorTest = true;
  for (const p of pisos) { const k = Math.round(Math.min(pi.N - 1, (p.userData.a + p.userData.b) / 2)) * 3; sombra(new T.Vector3(pi.pos[k], pi.pos[k + 1], pi.pos[k + 2]), 62, Math.min(2048, lim), 200); so([p]); const m0 = p.material, f0 = p.frustumCulled; p.material = mF; p.frustumCulled = false; r.setRenderTarget(faixa);
    for (let c = Math.floor(p.userData.a / 256); c <= Math.floor((p.userData.b - .01) / 256); c++) { uf.uCol.value = c; faixa.scissor.set(c * 64, 0, 64, 2048); r.setRenderTarget(faixa); r.render(cena, cima); } p.material = m0; p.frustumCulled = f0; }
  faixa.scissorTest = false; const px = new Uint8Array(1024 * 2048 * 4); r.readRenderTargetPixels(faixa, 0, 0, 1024, 2048, px); const cpu = new Uint8Array(1024 * 2048); for (let i = 0; i < cpu.length; i++) cpu[i] = px[i * 4];
  // arruma tudo de volta
  todos(); fora.forEach(o => o.visible = o.userData.v0); S.map?.dispose(); S.map = null; luz.castShadow = luz.visible = false; sm.enabled = false; sm.autoUpdate = true; r.setRenderTarget(ant); r.autoClear = ac; r.setClearColor(cc, ca); lixo.dispose(); barata.dispose(); mF.dispose(); mAssa.dispose(); LUZ.uCam.value.copy(LC); LUZ.tAssado.value = rt.texture; LUZ.uRegB.value.set(x0, z0 + lz, 1 / lx, -1 / lz); LUZ.tFaixa.value = faixa.texture; cena.remove(g);
  return { rt, faixa, vis(s, x) { const c = Math.floor(s / 256), u = Math.floor((c + .5 + Math.max(-1, Math.min(1, x / 4)) * .44) * 64), v = Math.min(2047, Math.floor((s / 256 - c) * 2048)); return cpu[v * 1024 + u] / 255; } };
}
