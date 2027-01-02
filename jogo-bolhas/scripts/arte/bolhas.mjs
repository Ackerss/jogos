// Bolhas de sabão, gotas e respingos de meleca. Uso: node scripts/arte/bolhas.mjs
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright'), aqui = path.dirname(fileURLToPath(import.meta.url)), SA = process.env.SAIDA || '/tmp/figuras'; fs.mkdirSync(SA, { recursive: true });
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage(); await p.goto('file://' + path.join(aqui, 'render.html'));
const R = `uniform int Q;uniform float S;
float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7))+S)*43758.5453);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.5+n2(p*2.1)*.28+n2(p*4.3)*.14+n2(p*8.7)*.08;}
vec3 filme(float d){return .5+.5*cos(6.2831*(d*vec3(1.,1.22,1.48)+vec3(.0,.32,.62)));}
vec3 tinta(){return Q==0?vec3(.75,.95,1.):Q==1?vec3(.55,1.,.35):Q==2?vec3(1.,.8,.25):Q==3?vec3(1.,.6,.8):Q==4?vec3(.7,.9,1.):vec3(1.);}
vec4 bolha(vec2 u){float r=length(u);if(r>1.)return vec4(0);float z=sqrt(1.-r*r);vec3 n=vec3(u,z);float fr=pow(1.-z,2.2);
 vec2 w=u+.5*vec2(fb(u*1.6+3.),fb(u*1.6+9.));float d=1.1+1.5*fb(w*vec2(1.3,2.2))+u.y*.8+fr*1.1;vec3 f=filme(d);vec3 t=tinta();f=mix(f,t,Q==0?.12:.55);
 float a=.05+.16*smoothstep(.25,.9,r)+.62*fr;vec3 c=mix(f,vec3(1.),.22)*(.95+.45*fr);a*=1.12;if(Q>0&&Q<4){a=a*1.05+.07;c=mix(c,t,.25);}if(Q==4){float g=smoothstep(.35,.75,fb(u*4.))*smoothstep(.35,1.,r);a=max(a,.25+.55*g);c=mix(c,vec3(.95,.98,1.),.5+.5*g);}
 vec3 o=c*a;float al=a;
 // janela refletida em cima e, de cabeça para baixo, embaixo
 vec2 k=(u-vec2(-.42,.5));k=mat2(.82,.57,-.57,.82)*k;k.x+=k.y*k.y*.6;float j=smoothstep(.0,.05,.2-abs(k.x)*1.)*smoothstep(.0,.05,.13-abs(k.y))*smoothstep(.006,.022,abs(k.x+.02))*smoothstep(.004,.016,abs(k.y));float e=j*.92;
 vec2 v=u-vec2(.45,-.55);v=mat2(.77,.63,-.63,.77)*v;v.x+=v.y*v.y*1.2;float j2=smoothstep(.0,.06,.1-abs(v.x))*smoothstep(.0,.06,.075-abs(v.y))*.5;
 float arco=smoothstep(.05,.0,abs(r-.9))*smoothstep(.55,.95,dot(normalize(u),normalize(vec2(-.6,.8))))*.8+smoothstep(.04,.0,abs(r-.93))*smoothstep(.6,1.,dot(normalize(u),normalize(vec2(.65,-.75))))*.6;
 float br=clamp(e+j2+arco,0.,1.);o=mix(o,vec3(1.),br);al=max(al,br);float bd=smoothstep(1.,.985,r);return vec4(o,al)*bd;}
float alt(vec2 u){float m=0.;for(int i=0;i<15;i++){float f=float(i);float a=f*2.4+h2(vec2(f,1.))*1.2,d=.12+.62*pow(h2(vec2(f,2.)),.8);float s=i<4?.34:.07+.13*h2(vec2(f,3.))*(1.-d*.5);if(i<4)d*=.35;vec2 c=vec2(cos(a),sin(a))*d;float q=length(u-c)/s;m+=exp(-q*q*1.2)*(i<4?.8:1.);vec2 cc=c*.5;vec2 ba=c-cc;float h=clamp(dot(u-cc,ba)/dot(ba,ba),0.,1.);float l=length(u-cc-ba*h)/(s*.5);m+=.5*exp(-l*l*1.6);}return m;}
vec4 splat(vec2 u){float m=alt(u),e=.004;float a=smoothstep(.44,.5,m);if(a<=0.)return vec4(0);float H=sqrt(1.-exp(-max(0.,m-.44)*1.5));vec2 g;{float mx=alt(u+vec2(e,0)),my=alt(u+vec2(0,e));g=(sqrt(1.-exp(-max(vec2(0.),vec2(mx,my)-.44)*1.5))-H)/e;}g+=.25*vec2(fb(u*5.)-.5,fb(u*5.+7.)-.5);
 vec3 n=normalize(vec3(-g*.2,1.));vec3 l=normalize(vec3(-.5,.8,.7));float d=clamp(dot(n,l),0.,1.);vec3 c=mix(vec3(.1,.5,.02),vec3(.45,.95,.12),.25+.75*d)*(.55+.45*smoothstep(.44,.8,m))*1.25;vec3 r=reflect(vec3(0,0,-1),n);c+=amb(r)*.1;c+=vec3(1.)*pow(clamp(dot(normalize(l+vec3(0,0,1)),n),0.,1.),60.)*.95;c+=vec3(.5,.9,.2)*pow(1.-n.z,2.)*.5;return vec4(pow(clamp(c,0.,1.),vec3(.85)),1.)*a*.97;}
void main(){vec2 u=(gl_FragCoord.xy*2.-res)/min(res.x,res.y)*zoom;sai=Q<10?bolha(u):splat(u);}`;
await p.evaluate(r => monta(r), R); const T = +(process.env.T || 768), L = { bolha0: [0, 0], bolha1: [0, 7.3], bolhaV: [1, 2], bolhaO: [2, 3], bolhaR: [3, 4], bolhaG: [4, 5], splat0: [10, 1.1], splat1: [10, 2.7], splat2: [10, 5.2] };
for (const [n, [q, s]] of Object.entries(L)) { const u = await p.evaluate(([T, q, s]) => pinta(T, T, { Q: q, S: s, zoom: 1.02 }), [T, q, s]); fs.writeFileSync(`${SA}/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); }
console.log('bolhas prontas'); await b.close();
