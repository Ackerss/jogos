// Materiais do mundo. Tudo que é "natureza" usa a mesma conta de luz barata: sol com sombra + luz do céu + luz que volta do chão.
import * as T from 'three';
export const LUZ = { uT: { value: 0 }, uCeu: { value: new T.Color(.5, .6, .8) }, uChao: { value: new T.Color(.25, .25, .15) }, uSol: { value: new T.Vector3(0, 1, 0) }, uSolC: { value: new T.Color(1, 1, 1) }, uLonge: { value: 70 }, uMar: { value: -999 }, uMarC: { value: new T.Color(.05, .35, .45) }, uCam: { value: new T.Vector3() },
  uFoco: { value: new T.Vector4(0, 0, 0, 0) }, uEsc: { value: 1 }, uVis: { value: 1 }, uTun: { value: 1 }, uAmb: { value: [0, 1, 2, 3, 4, 5].map(() => new T.Color(0, 0, 0)) }, tFaixa: { value: null }, tAssado: { value: null }, uRegB: { value: new T.Vector4() } };
// leve = TV, celular e computador fraco: a luz do cenário é calculada uma vez, antes da largada, e só lida durante a corrida.
export const PERFIL = { leve: false, movel: '' }, seg = (cheio, leve) => PERFIL.leve ? leve : cheio;
// Luz que vem da foto do céu, resumida em 6 cores (uma por direção). É a mesma luz do modo cheio, sem precisar ler a foto a cada ponto.
export const CUBO = '\nuniform vec3 uAmb[6];vec3 cubo(vec3 n){vec3 q=n*n;return q.x*(n.x>0.?uAmb[0]:uAmb[1])+q.y*(n.y>0.?uAmb[2]:uAmb[3])+q.z*(n.z>0.?uAmb[4]:uAmb[5]);}\n';
export function luzDoCeu(hdr, forca) { const { data, width: W, height: H } = hdr.image, el = data.length / W / H, L = LUZ.uAmb.value.map(() => [0, 0, 0, 0]), le = data instanceof Uint16Array ? T.DataUtils.fromHalfFloat : v => v;
  for (let j = 0; j < H; j++) { const la = (.5 - (j + .5) / H) * Math.PI, y = Math.sin(la), c = Math.cos(la); for (let i = 0; i < W; i++) { const lo = ((i + .5) / W - .5) * 2 * Math.PI, d = [Math.cos(lo) * c, y, Math.sin(lo) * c], k = (j * W + i) * el; for (let a = 0; a < 3; a++) { const q = L[a * 2 + (d[a] < 0 ? 1 : 0)], w = Math.abs(d[a]) * c; for (let n = 0; n < 3; n++) q[n] += le(data[k + n]) * w; q[3] += w; } } }
  L.forEach((q, i) => LUZ.uAmb.value[i].setRGB(q[0] / q[3], q[1] / q[3], q[2] / q[3]).multiplyScalar(forca)); }
// quanto um material liso ou fosco devolve do céu (mesma conta do Three)
const DFG = '\nvec2 dfg(float r,float nv){vec4 q=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;return vec2(-1.04,1.04)*a+q.zw;}\n';
const AMB = `
#include <lights_fragment_end>
{ vec3 nW=inverseTransformDirection(normal,viewMatrix); float h=nW.y*.5+.5; reflectedLight.indirectDiffuse+=mix(uChao,uCeu,h)*diffuseColor.rgb*aoV; }`;
const CAB = 'uniform vec3 uCeu,uChao,uSol,uSolC,uCam;uniform float uT,uMar;uniform vec3 uMarC;\n';
// neblina que fica azul quando a câmera está dentro do mar
T.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor;
#ifdef NEV_V
varying vec4 vNev;
#else
varying float vFogDepth; varying vec3 vFogW;
#endif
uniform float fogDensity; uniform vec3 fogSolDir; uniform vec3 fogSolCor; uniform float fogMar;
#endif`;
T.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
#ifdef NEV_V
varying vec4 vNev; uniform vec3 fogColor; uniform float fogDensity; uniform vec3 fogSolDir; uniform vec3 fogSolCor; uniform float fogMar;
#else
varying float vFogDepth; varying vec3 vFogW;
#endif
#endif`;
T.ShaderChunk.fog_vertex = `#ifdef USE_FOG
#ifdef NEV_V
{ vec3 fW=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz; float fD=length(fW); vec3 fV=fW/max(fD,.001); float fF=1.-exp(-fogDensity*fogDensity*fD*fD);
 vec3 fC=mix(fogColor,fogSolCor,pow(max(dot(fV,fogSolDir),0.),6.)*.6);
 if(fogMar>0.){ fF=1.-exp(-fD*.0165); fC=mix(vec3(.02,.24,.40),vec3(.16,.62,.74),clamp(fV.y*.9+.42,0.,1.)); }
 vNev=vec4(fC,fF); }
#else
vFogDepth=-mvPosition.z; vFogW=(inverse(viewMatrix)*mvPosition).xyz-cameraPosition;
#endif
#endif`;
T.ShaderChunk.fog_fragment = `#ifdef USE_FOG
#ifdef NEV_V
 gl_FragColor.rgb=mix(gl_FragColor.rgb*mix(vec3(1.),vec3(.80,.98,1.06),fogMar),vNev.rgb,vNev.a*fogAl);
#else
{ float fD=length(vFogW); vec3 fV=vFogW/max(fD,.001); float fF=1.-exp(-fogDensity*fogDensity*fD*fD); float fS=pow(max(dot(fV,fogSolDir),0.),6.);
 vec3 fC=mix(fogColor,fogSolCor,fS*.6);
 if(fogMar>0.){ fF=1.-exp(-fD*.0165); fC=mix(vec3(.02,.24,.40),vec3(.16,.62,.74),clamp(fV.y*.9+.42,0.,1.)); gl_FragColor.rgb*=mix(vec3(1.),vec3(.80,.98,1.06),fogMar); }
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fC,fF*fogAl); }
#endif
#endif`;
T.ShaderChunk.fog_pars_fragment = T.ShaderChunk.fog_pars_fragment.replace(/#endif$/, '#ifndef SEM_NEVOA\nconst float fogAl=1.;\n#else\nconst float fogAl=0.;\n#endif\n#endif');
export const NEVOA = { fogSolDir: { value: new T.Vector3(0, 1, 0) }, fogSolCor: { value: new T.Color(1, 1, 1) }, fogMar: { value: 0 } };
T.UniformsLib.fog.fogSolDir = NEVOA.fogSolDir; T.UniformsLib.fog.fogSolCor = NEVOA.fogSolCor; T.UniformsLib.fog.fogMar = NEVOA.fogMar;
// Liga as variáveis comuns num material pronto do Three
let _id = 0; export const chave = m => { const k = 'k' + (++_id); m.customProgramCacheKey = () => k; return m; };
export function liga(m, f) { const lv = PERFIL.leve && barato(m), id = (f ? 'f' + (++_id) : 'l') + (lv ? lv.chave : ''); m.customProgramCacheKey = function () { return id + this.onBeforeCompile.toString(); }; const ant = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { Object.assign(s.uniforms, LUZ, NEVOA); ant && ant.call(m, s, r); f && f(s); lv && lv.troca(s); }; return m; }
// Modo leve: a luz é somada nos cantos de cada triângulo, não em cada ponto da tela. Só o que brilha ganha conta por ponto.
function barato(m) {
  if (m.userData.proprio || !m.isMeshLambertMaterial && !m.isMeshBasicMaterial && !m.isPointsMaterial) return null; m.defines = { ...(m.defines || {}), NEV_V: 1 }; if (!m.isMeshLambertMaterial) return { chave: 'v', troca() {} };
  const rug = m.userData.rug ?? 1, met = m.userData.met ?? 0, R = rug.toFixed(3), ME = met.toFixed(3), br = rug < .45, flat = m.flatShading, mv = m.userData.movel || '', fx = m.userData.faixa || '', dois = m.side === T.DoubleSide;
  return { chave: 'L' + R + ME + (flat ? 'f' : '') + mv + fx, troca(s) {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
uniform vec3 uSol,uSolC;uniform vec4 uFoco;uniform float uEsc,uVis,uTun;varying vec3 vSolL,vAmbL,vEsp;${CUBO}${DFG}${fx ? 'attribute vec2 aS;varying vec2 vS;uniform sampler2D tFaixa;' + FAIXA : ''}`).replace('#include <fog_vertex>', `#include <fog_vertex>
{ vec3 nW=normalize((vec4(transformedNormal,0.)*viewMatrix).xyz), pW=cameraPosition+(vec4(mvPosition.xyz,0.)*viewMatrix).xyz, vW=normalize(cameraPosition-pW); ${dois ? 'if(dot(nW,vW)<0.)nW=-nW;' : ''}
 vSolL=uSolC*max(dot(nW,uSol),0.)*${mv === 'c' ? 'uVis' : mv === 'i' ? 'uTun' : fx === 'v' ? 'textureLod(tFaixa,faixa(vec2(aS.x,clamp(aS.y,-.96,.96))),0.).r' : '1.'};
 vec3 L=uFoco.xyz-pW; float d=max(length(L),1.); float q=max(0.,1.-d*d/900.);
 float nv=max(dot(nW,vW),0.); vec2 f=dfg(${R},nv); vec3 ce=cubo(reflect(-vW,nW));
 vAmbL=(cubo(nW)+ce*(f.x*${(met / Math.max(.05, 1 - met)).toFixed(3)}))*${mv ? 'uEsc' : '1.'}+vec3(1.,.79,.58)*(uFoco.w*.318*q*q*(.25+.75*max(dot(nW,L/d),0.))/d);
 vEsp=ce*(f.x*${(.04 * (1 - met)).toFixed(4)}+f.y)*${mv ? 'uEsc' : '1.'}; ${fx ? 'vS=aS;' : ''} }`);
    const N = flat ? 'vec3 nV=normalize(cross(dFdx(vViewPosition),dFdy(vViewPosition)));vec3 nP=(vec4(nV,0.)*viewMatrix).xyz;' : '', dc = 'diffuseColor.rgb*' + (1 - met).toFixed(3);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vSolL,vAmbL,vEsp;${br || flat ? 'uniform vec3 uSol,uSolC;uniform float uEsc,uVis,uTun;' + CUBO + DFG : ''}${fx === 'p' ? 'varying vec2 vS;uniform sampler2D tFaixa;' + FAIXA : ''}`).replace('#include <normal_fragment_begin>', '').replace('#include <normal_fragment_maps>', '').replace('#include <lights_lambert_fragment>', '').replace('#include <lights_fragment_begin>', '').replace('#include <lights_fragment_maps>', `${N}vec3 dC=${dc};reflectedLight.directDiffuse+=dC*${flat ? 'uSolC*max(dot(nP,uSol),0.)' : 'vSolL'}${fx === 'p' ? '*texture2D(tFaixa,faixa(vS)).r' : ''};reflectedLight.indirectDiffuse+=dC*vAmbL;${br ? `
{ ${flat ? 'vec3 nB=nV;' : `vec3 nB=normalize(vNormal);${dois ? 'if(!gl_FrontFacing)nB=-nB;' : ''}`} vec3 vB=normalize(vViewPosition),nW=(vec4(nB,0.)*viewMatrix).xyz,vW=(vec4(vB,0.)*viewMatrix).xyz; float nv=clamp(dot(nB,vB),0.,1.); vec3 F0=mix(vec3(.04),diffuseColor.rgb,${ME}); vec2 f=dfg(${R},nv);
 vec3 hW=normalize(vW+uSol); float nh=max(dot(nW,hW),0.),vh=max(dot(vW,hW),0.),a2=${Math.max(.0016, rug ** 4).toFixed(5)},dd=nh*nh*(a2-1.)+1.;
 totalEmissiveRadiance+=cubo(reflect(-vW,nW))*(${mv ? 'uEsc' : '1.'}*(F0*f.x+f.y))+uSolC*${mv === 'c' ? 'uVis*' : mv === 'i' ? 'uTun*' : ''}(F0+(1.-F0)*exp2(-8.656*vh))*min(6.,max(dot(nW,uSol),0.)*.955*a2/(dd*dd)*.25/(vh*vh*${(rug + .5).toFixed(3)}+.001)); }` : 'totalEmissiveRadiance+=vEsp;'}`).replace('#include <lights_fragment_end>', '');
  } };
}
// A luz do sol nas tábuas fica guardada numa fita comprida, dobrada em colunas de 256 m.
export const FAIXA = '\nvec2 faixa(vec2 s){float c=floor(s.x/256.);return vec2((c+.5+clamp(s.y,-1.,1.)*.44)*.0625,s.x/256.-c);}\n';
export const padrao = (o, faixa = '') => { if (!PERFIL.leve) return liga(new T.MeshStandardMaterial(o)); const { roughness = 1, metalness = 0, normalMap, ...q } = o, m = new T.MeshLambertMaterial(q); m.userData.rug = roughness; m.userData.met = metalness; m.userData.movel = PERFIL.movel; m.userData.faixa = faixa; return liga(m); };
// material de modelo pronto (foto do Poly Haven) na versão barata
export const simples = m => { if (m.isMeshLambertMaterial) return m; const n = new T.MeshLambertMaterial({ map: m.map, color: m.color, side: m.side, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, depthWrite: m.depthWrite, vertexColors: m.vertexColors, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity }); n.name = m.name; n.userData.movel = ''; n.userData.rug = Math.max(.5, m.roughness ?? .8); return n; };

// O chão no modo leve: cor e luz já gravadas vistas de cima + uma foto de perto para o detalhe.
// modo 0 = lê a luz gravada; 1 = serra do horizonte; 2 = pedra solta com luz na hora
export function matChaoLeve({ mapa, rocha, escala = 7, tom = '#fff', corte = [.62, .82], mundo }, longe = 0) {
  const m = new T.MeshBasicMaterial({ map: mapa, color: tom }); m.userData.proprio = 1; m.defines = { NEV_V: 1 }; const u = { tRoc: { value: rocha || mapa } };
  return liga(m, s => { Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vNo,vMed,vSolL,vAmbL;varying float vPerto,vFo;uniform vec3 uCeu,uChao,uSol,uSolC;uniform vec4 uFoco;uniform sampler2D map;' + CUBO).replace('#include <uv_vertex>', `vW=(modelMatrix*vec4(position,1.)).xyz;vNo=normal;vMapUv=vW.xz*${(1 / escala).toFixed(5)};vec3 me=textureLod(map,vec2(.5),12.).rgb;vMed=1./max(me*me*2.,vec3(.02));`).replace('#include <fog_vertex>', `#include <fog_vertex>
vPerto=exp(-length(mvPosition.xyz)*.017);{vec3 n=normalize(normal);vSolL=uSolC*max(dot(n,uSol),0.);vAmbL=mix(uChao,uCeu,n.y*.5+.5)+cubo(n);vec3 L=uFoco.xyz-vW;float d=max(length(L),1.),q=max(0.,1.-d*d/900.);vFo=uFoco.w*.318*q*q*max(dot(n,L/d),0.)/d;}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW,vNo,vMed,vSolL,vAmbL;varying float vPerto,vFo;uniform sampler2D tRoc,tAssado;uniform vec4 uRegB;').replace('#include <map_fragment>', `
vec3 nG=normalize(vNo); vec3 cA=texture2D(map,vMapUv${longe === 1 ? '*.16' : ''}).rgb;cA*=cA*2.; float ing=1.-nG.y; float pe=smoothstep(${(1 - corte[1]).toFixed(3)},${(1 - corte[0]).toFixed(3)},ing+(cA.g-.35)*.22);
${longe ? `vec3 c=diffuseColor.rgb*cA*(vSolL+vAmbL);float vis=1.;${mundo === 'vale' ? 'c*=vec3(.95,.98,.78);' : ''}` : 'vec4 as=texture2D(tAssado,(vW.xz-uRegB.xy)*uRegB.zw); vec3 c=as.rgb*as.rgb*2.*mix(vec3(1.),clamp(cA*vMed,0.,2.2),vPerto*.85); float vis=as.a;'}
if(pe>.02){ vec3 b=abs(nG); vec2 q=b.x>b.z?vW.zy:vW.xy; vec3 r=texture2D(tRoc,q*vec2(.075,-.075)).rgb; c=mix(c,diffuseColor.rgb*r*(vSolL*vis+vAmbL*.9),pe); }
diffuseColor.rgb=c+diffuseColor.rgb*cA*vFo*vec3(1.,.79,.58);`); });
}
export function matTerreno({ assa, mapa, normal, rocha, rochaN, tinta, x0, z0, lx, lz, escala = 7, tom = '#fff', corte = [.62, .82], mundo }) {
  const m = new T.MeshLambertMaterial({ map: mapa, normalMap: normal, color: tom }); m.normalScale.set(1.1, 1.1);
  const u = { tRoc: { value: rocha || mapa }, tTinta: { value: tinta }, uReg: { value: new T.Vector4(x0, z0, 1 / lx, 1 / lz) }, uEsc: { value: 1 / escala }, uCorte: { value: new T.Vector2(...corte) } };
  if (assa) { m.userData.proprio = 1; m.fog = false; m.side = T.DoubleSide; }
  return liga(m, s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vNo;').replace('#include <uv_vertex>', 'vW=(modelMatrix*vec4(position,1.)).xyz;vNo=normal;vec2 uvT=vW.xz*' + (1 / escala).toFixed(5) + ';\n#ifdef USE_MAP\nvMapUv=uvT;\n#endif\n#ifdef USE_NORMALMAP\nvNormalMapUv=uvT;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + CAB + 'varying vec3 vW;varying vec3 vNo;uniform sampler2D tRoc,tTinta;uniform vec4 uReg;uniform vec2 uCorte;float aoV=1.;' + (assa ? CUBO : ''))
      .replace('#include <map_fragment>', `
vec3 nG=normalize(vNo); vec4 ti=texture2D(tTinta,(vW.xz-uReg.xy)*uReg.zw);
vec3 cA=texture2D(map,vMapUv).rgb, cB=texture2D(map,vMapUv.yx*.137+.3).rgb; float perto=exp(-length(vW-uCam)*.022);
vec3 cc=mix(cA,cA*.35+cB*.65,.35+.35*(1.-perto)); float mac=texture2D(map,vW.zx*.0061).g; cc*=.72+mac*.9;
float ing=1.-nG.y; float pe=smoothstep(1.-uCorte.y,1.-uCorte.x,ing+ (cA.g-.35)*.22);
if(pe>.01){ vec3 b=abs(nG); b.xz/= (b.x+b.z); vec3 r=texture2D(tRoc,vW.zy*vec2(.075,-.075)).rgb*b.x+texture2D(tRoc,vW.xy*vec2(.075,-.075)).rgb*b.z; cc=mix(cc,r,pe); }
${mundo === 'vale' ? 'cc=mix(vec3(dot(cc,vec3(.35,.5,.15))),cc,.80); cc=mix(cc,cc*vec3(1.30,1.06,.62),ti.g*.7); cc*=1.05; cc=mix(cc,vec3(.30,.23,.15)*(.6+cA.g*1.3),ti.b);' : ''}
${mundo === 'praia' ? 'float mo=smoothstep(1.1,-.1,vW.y); cc*=mix(vec3(1.),vec3(.62,.6,.56),mo); cc=mix(cc,cc*vec3(.55,.85,.9),smoothstep(-.5,-9.,vW.y)*.5); cc=mix(cc,vec3(.17,.215,.075)*(.35+cA.g*1.25),ti.g);' : ''}
${mundo === 'neve' ? 'cc=mix(cc,vec3(dot(cc,vec3(.33)))*vec3(.96,1.,1.07),.6);' : ''}
aoV=1.-ti.r*.72; diffuseColor.rgb*=cc*(1.-ti.r*.38);`)
      
      .replace('#include <lights_fragment_end>', (assa ? AMB.replace('*aoV;', '*aoV+cubo(nW)*diffuseColor.rgb;') : AMB) + (mundo === 'neve' ? 'totalEmissiveRadiance+=pow(max(0.,texture2D(normalMap,vMapUv*3.1).r-.62),2.)*perto*2.*uSolC;' : '') + (mundo === 'praia' ? 'if(vW.y<-1.){vec2 q=vW.xz*.55;float c=0.;vec2 p=q;for(int i=0;i<3;i++){p+=vec2(sin(p.y*1.7+uT*.9),cos(p.x*1.6-uT*.8))*.6;c+=abs(sin(p.x)*cos(p.y));}c=pow(clamp(1.-c*.52,0.,1.),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*c*2.2*uSolC;}' : ''));
    if (assa) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nfloat visA=clamp(directLight.color.g/max(directionalLights[0].color.g,1e-4),0.,1.);').replace('#include <opaque_fragment>', 'gl_FragColor=vec4(sqrt(clamp(outgoingLight*.5,0.,1.)),visA);').replace('#include <fog_fragment>', '').replace('#include <premultiplied_alpha_fragment>', '');
  });
}

// Plantas e árvores: cada uma é um cartão que vira para a câmera, com fotos do modelo verdadeiro por 8 lados e luz de verdade.
export function vsFlora(inf, { vento = .06, perto = 0 } = {}) {
  const oito = inf.v === 8;
  const VT = `
attribute vec4 aP; attribute vec4 aQ; uniform float uT; uniform float uLonge; varying vec2 vQ; varying vec3 vV; varying vec3 vR; varying vec3 vC; varying vec4 vInf;`;
  const VB = `
vec3 base=aP.xyz; float esc=aP.w; vec3 rc=cameraPosition-base; vec2 dd=normalize(rc.xz+vec2(1e-4)); float dC=length(rc);
${perto ? 'esc*=1.-smoothstep(uLonge*.62,uLonge*aQ.w,dC);' : ''}
vec3 vRR=vec3(dd.y,0.,-dd.x); vec3 transformed=base+vRR*position.x*${inf.L.toFixed(3)}*esc*aQ.z+vec3(0.,position.y*${inf.H.toFixed(3)}+${inf.y0.toFixed(3)},0.)*esc;
float ve=position.y*position.y*${vento.toFixed(3)}*esc*${oito ? '.6' : '2.2'}; transformed.xz+=vec2(sin(uT*1.9+base.x*.23+base.z*.11),cos(uT*1.5+base.z*.27))*ve;
vQ=vec2(position.x+.5,position.y); vR=vRR; vC=vec3(dd.x,0.,dd.y); vInf=vec4(aQ.y,base.y,aQ.z,dC);
${oito ? 'float an=(atan(dd.x,dd.y)-aQ.x)/.7853982; an=mod(an,8.); float i0=floor(an); float f=smoothstep(.34,.66,an-i0); vV=vec3(i0,mod(i0+1.,8.),f);' : 'vV=vec3(0.);'}`;
  return [VT, VB];
}
export function matFlora(nome, inf, mapa, normal, { vento = .06, luz = 1.35, tom = '#fff', neve = 0, perto = 0, sombra = false } = {}) {
  const oito = inf.v === 8, [VT, VB] = vsFlora(inf, { vento, perto }); const m = new T.MeshLambertMaterial({ map: mapa, color: tom, alphaTest: .42, side: T.DoubleSide }); m.alphaToCoverage = true;
  const AT = oito ? 'vec2 cel(float i,vec2 q){return vec2((mod(i,4.)+q.x)*.25,1.-(floor(i/4.)+1.-q.y)*.5);}' : '';
  const pega = oito ? 'vec2 q=vec2(vInf.z>0.?vQ.x:vQ.x,vQ.y); q=clamp(q,.004,.996); vec4 a=texture2D(map,cel(vV.x,q)), b=texture2D(map,cel(vV.y,q)); vec4 tx=mix(a,b,vV.z);' : 'vec2 q=vQ; vec4 tx=texture2D(map,q);';
  const mip = oito ? 'vec2(2048.,1024.)*vec2(.25,.5)' : 'vec2(512.,256.)';
  const cob = `{vec2 dx=dFdx(vQ)*${mip},dy=dFdy(vQ)*${mip};float mi=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));tx.a*=1.+mi*.22;}`;
  liga(m, s => {
    s.uniforms.tNor = { value: normal }; s.uniforms.uSolV = LUZ.uSol;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VT).replace('#include <beginnormal_vertex>', 'vec3 objectNormal=vec3(0.,1.,0.);').replace('#include <begin_vertex>', VB).replace('#include <uv_vertex>', '#ifdef USE_MAP\nvMapUv=uv;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + CAB + AT + 'varying vec2 vQ;varying vec3 vV;varying vec3 vR;varying vec3 vC;varying vec4 vInf;uniform sampler2D tNor;float aoV=1.;')
      .replace('#include <map_fragment>', `${pega} ${cob} diffuseColor*=vec4(tx.rgb*${luz.toFixed(2)},tx.a); diffuseColor.rgb*=mix(vec3(.86,.9,.8),vec3(1.12,1.06,.92),vInf.x);`)
      .replace('#include <normal_fragment_begin>', `vec3 nn=${oito ? 'mix(texture2D(tNor,cel(vV.x,q)).xyz,texture2D(tNor,cel(vV.y,q)).xyz,vV.z)' : 'texture2D(tNor,q).xyz'}*2.-1.; ${oito ? '' : 'nn=mix(nn,vec3(0.,1.,.2),.55);'}
vec3 nW0=normalize(vR*nn.x+vec3(0.,1.,0.)*nn.y+vC*nn.z); ${neve ? `float nv=smoothstep(.30,.72,nW0.y+(tx.g-.3)*.9); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.91,.98),nv*${neve.toFixed(2)});` : ''}
vec3 normal=normalize((viewMatrix*vec4(nW0,0.)).xyz); vec3 nonPerturbedNormal=normal;`).replace('#include <normal_fragment_maps>', '')
      .replace('#include <lights_fragment_end>', `aoV=${oito ? '.45+.55*smoothstep(0.,.75,vQ.y)' : '.35+.65*smoothstep(0.,.6,vQ.y)'};` + AMB + `
{ float tr=max(0.,dot(normalize(vC*-1.),uSol))*.55+.12; reflectedLight.directDiffuse+=diffuseColor.rgb*uSolC*tr*aoV*vec3(1.05,1.1,.6)*.42; }`);
  });
  m.userData.sombra = sombra ? sombraFlora(inf, mapa, { vento, perto }) : null; return m;
}
export function sombraFlora(inf, mapa, o) {
  const oito = inf.v === 8, [VT, VB] = vsFlora(inf, o), AT = oito ? 'vec2 cel(float i,vec2 q){return vec2((mod(i,4.)+q.x)*.25,1.-(floor(i/4.)+1.-q.y)*.5);}' : '', pega = oito ? 'vec2 q=clamp(vQ,.004,.996); vec4 tx=mix(texture2D(map,cel(vV.x,q)),texture2D(map,cel(vV.y,q)),vV.z);' : 'vec4 tx=texture2D(map,vQ);', d = chave(new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, map: mapa, alphaTest: .5, side: T.DoubleSide })); d.onBeforeCompile = s => { s.uniforms.uT = LUZ.uT; s.uniforms.uLonge = LUZ.uLonge;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>' + VT).replace('#include <begin_vertex>', VB).replace('#include <uv_vertex>', '#ifdef USE_MAP\nvMapUv=uv;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + AT + 'varying vec2 vQ;varying vec3 vV;varying vec4 vInf;').replace('#include <map_fragment>', pega + 'diffuseColor=tx;'); }; return d;
}
const quad = new T.BufferGeometry(); quad.setAttribute('position', new T.Float32BufferAttribute([-.5, 0, 0, .5, 0, 0, .5, 1, 0, -.5, 1, 0], 3)); quad.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); quad.setAttribute('normal', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], 3)); quad.setIndex([0, 1, 2, 0, 2, 3]);
// lista: [x,y,z,escala,giro,tom,lado(±1),sumir]
export function malhaFlora(lista, mat, recebe) {
  const g = new T.InstancedBufferGeometry(); g.index = quad.index; for (const k of ['position', 'uv', 'normal']) g.setAttribute(k, quad.attributes[k]);
  const n = lista.length, P = new Float32Array(n * 4), Q = new Float32Array(n * 4); lista.forEach((l, i) => { P.set([l[0], l[1], l[2], l[3]], i * 4); Q.set([l[4], l[5], l[6], l[7] ?? 1], i * 4); });
  g.setAttribute('aP', new T.InstancedBufferAttribute(P, 4)); g.setAttribute('aQ', new T.InstancedBufferAttribute(Q, 4)); g.instanceCount = n;
  const m = new T.Mesh(g, mat); m.frustumCulled = false; m.receiveShadow = !!recebe; if (mat.userData.sombra) { m.castShadow = true; m.customDepthMaterial = mat.userData.sombra; } m.userData.total = n; return m;
}

export function matCeu(tex, { base = -11.25, topo = 90 } = {}) {
  return new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: true, fog: false, uniforms: { t: { value: tex }, cN: { value: new T.Color() }, fogMar: NEVOA.fogMar, fogSolCor: NEVOA.fogSolCor, uHz: { value: 9 }, uT: LUZ.uT, uSol: LUZ.uSol, uSolC: LUZ.uSolC, uAur: { value: 0 }, uEx: { value: 1 } },
    vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `uniform sampler2D t;uniform vec3 cN,uSol,uSolC,fogSolCor;uniform float uHz;uniform float fogMar,uT,uAur,uEx;varying vec3 d;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 v=normalize(d);float el=asin(clamp(v.y,-1.,1.))*57.29578;vec2 uv=vec2(atan(v.z,v.x)*.15915494+.5,(el-(${base.toFixed(2)}))/(${(topo - base).toFixed(2)}));
vec3 c=textureLod(t,vec2(uv.x,max(uv.y,.002)),0.).rgb*uEx;
if(uAur>0.){float y=clamp(el/48.,0.,1.);float a=atan(v.z,v.x);for(int k=0;k<3;k++){float q=float(k);float w=n(vec2(a*2.4+q*3.+uT*.03,uT*.05+q))*2.2+a*1.5;float l=exp(-pow((y-.34-.16*q+.13*sin(w*2.+uT*.1))*6.,2.)*(y>.34+.16*q?.35:2.4));float r=.55+.45*n(vec2(a*36.+w*3.,uT*.35+q));c+=mix(vec3(.05,.9,.45),vec3(.5,.2,.95),clamp(y*1.5-.25+q*.14,0.,1.))*l*r*.42*uAur*smoothstep(.02,.16,y);}}
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
vec3 fc=mix(cN,fogSolCor,pow(max(dot(v,uSol),0.),6.)*.6);gl_FragColor.rgb=mix(fc,gl_FragColor.rgb,smoothstep(-2.,uHz,el));
if(fogMar>0.)gl_FragColor.rgb=mix(vec3(.02,.24,.40),vec3(.16,.62,.74),clamp(v.y*.9+.42,0.,1.));
}` });
}

// Água com ondinhas, reflexo do céu, brilho do sol e espuma na beira
export function matAgua({ fundo, reg, raso, cheio, nivel, alfa = .93, noite = 0, onda = 1 }) {
  return new T.ShaderMaterial({ transparent: true, side: T.DoubleSide, fog: true, uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.fog), ...NEVOA, ...LUZ, tF: { value: fundo }, uReg: { value: new T.Vector4(...reg) }, cR: { value: new T.Color(raso) }, cF: { value: new T.Color(cheio) }, uNv: { value: nivel }, tN: { value: texOnda() }, cNev: { value: new T.Color() } },
    vertexShader: '#include <common>\n#include <fog_pars_vertex>\nvarying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;vec4 mvPosition=viewMatrix*p;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <common>
#include <fog_pars_fragment>
uniform sampler2D tF,tN;uniform vec4 uReg;uniform vec3 cR,cF,uCeu,uSol,uSolC,cNev;uniform float uT,uNv;varying vec3 w;
void main(){vec3 V=normalize(cameraPosition-w);float di=length(cameraPosition-w);
vec2 p=w.xz;vec3 n=texture2D(tN,p*.061+vec2(uT*.011,uT*.007)).xyz+texture2D(tN,p.yx*.149-vec2(uT*.018,-uT*.012)).xyz+texture2D(tN,p*.019+uT*.004).xyz-1.5;
float am=${(.62 * onda).toFixed(2)}*exp(-di*.0035)+.10;vec3 N=normalize(vec3(n.x*am,1.,n.y*am));if(V.y<0.)N=-N;
float prof=uNv-texture2D(tF,(p-uReg.xy)*uReg.zw).r;
if(V.y<0.){float j=pow(clamp(dot(refract(-V,N,1.2),uSol),0.,1.),22.);gl_FragColor=vec4(vec3(.16,.62,.70)+uSolC*j*1.6+(n.x+n.y)*.10,.88);}
else{float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 R=reflect(-V,N);R.y=abs(R.y);vec3 ce=mix(cNev,uCeu*1.35,pow(clamp(R.y,0.,1.),.45));
vec3 c=mix(cR,cF,1.-exp(-max(prof,0.)*.42));c*=(uSolC*max(uSol.y,.25)*.75+uCeu*.55);c+=uSolC*vec3(.05,.3,.25)*max(0.,n.x+n.y)*.10;
c=mix(c,ce,clamp(fr*.8,0.,.7));float es=pow(max(dot(R,uSol),0.),240.);c+=uSolC*es*${noite ? '1.2' : '5.'};
float esp=smoothstep(.75,.0,prof+n.x*.55+.18*sin(uT*.9+p.x*.05+p.y*.07));esp*=.55+.45*step(.0,n.y+.12);c=mix(c,(uSolC*.75+uCeu*.5),clamp(esp,0.,1.)*.75);
gl_FragColor=vec4(c,clamp(.35+prof*.55,0.,${alfa.toFixed(2)})*smoothstep(-.35,.12,prof+.2)+fr*.3);}
#include <tonemapping_fragment>
#include <colorspace_fragment>
#include <fog_fragment>
}` });
}
let _on; export function texOnda() {
  if (_on) return _on; const n = 256, H = new Float32Array(n * n); let sd = 3; const r = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 46; k++) { const fx = Math.round((r() * 2 - 1) * 9), fy = Math.round((r() * 2 - 1) * 9), f = Math.hypot(fx, fy) || 1, a = 1 / (f ** 1.15), o = r() * 6.28; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] += Math.sin((fx * x + fy * y) / n * 6.28318 + o) * a; }
  const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = y * n + x, gx = H[y * n + (x + 1) % n] - H[y * n + (x + n - 1) % n], gy = H[((y + 1) % n) * n + x] - H[((y + n - 1) % n) * n + x]; d.set([128 + gx * 190, 128 + gy * 190, 255, 255].map(v => Math.max(0, Math.min(255, v))), k * 4); }
  _on = new T.DataTexture(d, n, n); _on.wrapS = _on.wrapT = T.RepeatWrapping; _on.minFilter = T.LinearMipmapLinearFilter; _on.magFilter = T.LinearFilter; _on.generateMipmaps = true; _on.needsUpdate = true; return _on;
}
