// Lê a câmera e descreve o corpo em poucos números. Basta ver os dois ombros: não precisa de corpo inteiro nem de ficar parado.
// Medidas em "larguras de ombro" (U), já espelhadas: x positivo = direita da tela, y positivo = para baixo.
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),vis=(p,v)=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&(p.visibility??1)>=v;
// Filtro "1 euro": parado não treme, rápido não atrasa.
class Suave{
 constructor(min,beta){this.min=min;this.beta=beta;this.v=null;this.d=0}
 zera(){this.v=null;this.d=0}
 passa(x,dt){
  if(this.v===null||!(dt>0)||dt>.4){this.v=x;this.d=0;return x}
  const a=f=>{const r=2*Math.PI*f*dt;return r/(r+1)};
  this.d+=a(1.2)*((x-this.v)/dt-this.d);this.v+=a(this.min+this.beta*Math.abs(this.d))*(x-this.v);return this.v
 }
}
// Escolhe quem brinca. Preferência: quem está mais perto da câmera e se mexendo; adulto em pé ou sentado no sofá atrás perde a vez.
const meio=(p,aspect,t)=>({p,x:(p[11].x+p[12].x)/2,y:(p[11].y+p[12].y)/2,topo:p[0]?.y??p[11].y,h:Math.max(.02,Math.hypot((p[11].x-p[12].x)*aspect,p[11].y-p[12].y),.85*((p[11].y+p[12].y)/2-(p[0]?.y??1))),t});
// a é adulto perto de b? Cabeça bem mais alta e corpo não menor.
const adulto=(a,b)=>a.h>b.h*1.05&&b.topo-a.topo>.8*b.h;
const nota=(o,ag=0)=>o.h*6-Math.abs(o.x-.5)*.8+Math.min(1,ag);
function quem(poses,antes,t,aspect,toque){
 const lista=(poses||[]).filter(p=>vis(p[11],.45)&&vis(p[12],.45)).map(p=>meio(p,aspect,t));
 if(toque&&lista.length)return lista.sort((a,b)=>Math.hypot(a.x-toque.x,a.y-toque.y)-Math.hypot(b.x-toque.x,b.y-toque.y))[0];
 if(antes&&t-antes.t<1800){
  const dist=o=>Math.hypot((o.x-antes.x)*aspect,o.y-antes.y)/antes.h,max=1.5+(t-antes.t)/350;
  const eu=lista.filter(o=>dist(o)<max&&o.h/antes.h>.55&&o.h/antes.h<1.8).sort((a,b)=>dist(a)-dist(b))[0]||null,outro=eu&&lista.find(o=>o!==eu&&o.h>.045);
  if(eu){
   // agitação = quanto as mãos andaram nos últimos segundos, em larguras de ombro
   const mexe=(o,a)=>{let v=0;if(a?.p&&t>a.t)for(const w of [15,16])v+=Math.min(1,Math.hypot((o.p[w].x-a.p[w].x)*aspect,o.p[w].y-a.p[w].y)/o.h);return (a?.ag||0)*Math.exp(-(t-(a?.t??t))/1500)+v*.12};
   eu.ag=mexe(eu,antes);
   if(outro){const v=antes.outro&&t-antes.outro.t<600&&Math.hypot(antes.outro.x-outro.x,antes.outro.y-outro.y)<outro.h*2?antes.outro:null;outro.ag=mexe(outro,v);
    const troca=!adulto(outro,eu)&&(adulto(eu,outro)||nota(outro,outro.ag)>nota(eu,eu.ag)+.45);outro.desde=troca?v?.desde??t:null;
    if(troca&&t-outro.desde>1200){const {desde,...o}=outro;return o}
    eu.outro=outro}
  }
  return eu
 }
 return lista.filter(o=>o.h>.045).sort((a,b)=>adulto(a,b)?1:adulto(b,a)?-1:nota(b)-nota(a))[0]||null
}
// Perto demais: os ombros ou o rosto ocupam tanto da imagem que as mãos ficam de fora.
const muitoPerto=(poses,aspect)=>(poses||[]).some(p=>{if(!vis(p[0],.5))return false;const olhos=Math.hypot((p[7].x-p[8].x)*aspect,p[7].y-p[8].y),o=Math.hypot((p[11].x-p[12].x)*aspect,p[11].y-p[12].y);return o>.36*aspect||olhos>.24});
class Corpo{
 constructor(){this.zera()}
 zera(){
  this.t=null;this.visto=-1e9;this.U=0;this.y0=null;this.ultY=0;this.vy=0;this.estado='busca';this.desde=null;this.s=null;this.pq=0;this.tro=undefined;
  this.f={cx:new Suave(1,2.2),drop:new Suave(1.5,.8),tilt:new Suave(1.2,1),head:new Suave(1.2,1)};
  this.m=[0,1].map(()=>({x:new Suave(1.7,1.1),y:new Suave(1.7,1.1),ex:new Suave(2,1),ey:new Suave(2,1),visto:-1e9,cru:null,salto:0}))
 }
 // lm = pontos do MediaPipe (ou null). Devolve {estado, s}
 le(lm,t,aspect){
  const dt=this.t===null?0:(t-this.t)/1000;this.t=t;
  if(!lm||!vis(lm[11],.4)||!vis(lm[12],.4))return this.sumiu(t);
  const P=i=>({x:lm[i].x*aspect,y:lm[i].y}),a=P(11),b=P(12),mx=(a.x+b.x)/2,my=(a.y+b.y)/2,n=vis(lm[0],.3)?P(0):null;
  const cand=Math.max(Math.hypot(a.x-b.x,a.y-b.y),n?.85*(my-n.y):0);
  if(cand<.03)return this.sumiu(t);
  const novo=t-this.visto>1200;if(novo){this.U=cand;this.y0=my;this.desde=t;for(const k in this.f)this.f[k].zera()}
  this.visto=t;const U0=this.U;this.U+=(cand-this.U)*(1-Math.exp(-dt/(t-this.desde<900?.18:.9)));const U=this.U;
  this.vy=dt?(my-this.ultY)/dt/U:0;this.ultY=my;
  // Altura dos ombros em pé: sobe rápido, desce bem devagar. Assim agachar é notado sem "calibrar".
  const alto=(this.y0-my)/U;this.y0+=(my-this.y0)*(1-Math.exp(-dt/(my<this.y0?.35:Math.abs(U/U0-1)>.004?1.6:9)));
  const q=vis(lm[23],.55)&&vis(lm[24],.55)?{x:(P(23).x+P(24).x)/2,y:(P(23).y+P(24).y)/2}:null;
  // inclinação = linha dos ombros misturada com a do tronco. O quadril some dentro da caixa: o peso dele muda devagar, sem dar salto.
  const om=Math.atan2(b.y-a.y,Math.max(.01,a.x-b.x)),tem=q&&q.y-my>.5*U;if(novo)this.pq=tem?.55:0;this.pq+=((tem?.55:0)-this.pq)*(1-Math.exp(-dt/1.5));if(tem)this.tro=Math.atan2(q.x-mx,q.y-my);else if(this.tro!==undefined)this.tro+=(om-this.tro)*(1-Math.exp(-dt/.4));const tilt=om*(1-this.pq)+(this.tro??om)*this.pq;
  // lado: -1 = canto esquerdo da tela, 1 = canto direito. Pouco espaço na imagem = cada passo vale mais.
  const vale=lim(520/Math.max(.3,aspect/2/U-.75),210,520)/520;
  const f=this.f,s={cx:f.cx.passa((aspect/2-mx)/U*vale,dt),drop:f.drop.passa(lim((my-this.y0)/U,0,2),dt),tilt:f.tilt.passa(lim(tilt,-.7,.7),dt),head:f.head.passa(n?lim(-(n.x-mx)/U,-.8,.8):0,dt),jump:lim(alto,0,1.2),maos:[]};
  [[11,13,15,19],[12,14,16,20]].forEach(([o,c,w,d],i)=>{
   const m=this.m[i],lado=i?1:-1,O=P(o),W=lm[w],C=lm[c];let h=null,certo=0;
   const fora=W&&(W.y>.985||W.y<.01||W.x<.01||W.x>.99);
   if(vis(W,fora?.12:.33)||(fora&&vis(C,.4))){
    const p=P(w),D=lm[d];h=vis(D,.3)?{x:p.x+.6*(P(d).x-p.x),y:p.y+.6*(P(d).y-p.y)}:vis(C,.3)?{x:p.x+.25*(p.x-P(c).x),y:p.y+.25*(p.y-P(c).y)}:p;certo=1
   }else if(vis(C,.45)){const e=P(c);h={x:e.x+.95*(e.x-O.x),y:e.y+.95*(e.y-O.y)};certo=t-m.visto<500?1:0} // mão escondida: continua a linha do braço
   if(h){
    let r=[-(h.x-O.x)/U,(h.y-O.y)/U];const L=Math.hypot(...r);if(L>2.5)r=r.map(v=>v*2.5/L);
    // Um salto enorme num quadro só costuma ser erro de leitura: espera confirmar.
    if(m.cru&&t-m.visto<200&&Math.hypot(r[0]-m.cru[0],r[1]-m.cru[1])>1.5&&m.salto<2){m.salto++;certo=1;r=m.cru}else m.salto=0;
    m.cru=r;if(certo)m.visto=t;const e=vis(C,.3)?P(c):null;
    s.maos[i]={x:m.x.passa(r[0],dt),y:m.y.passa(r[1],dt),ok:t-m.visto<400?1:0,ex:m.ex.passa(e?-(e.x-O.x)/U:r[0]/2+lado*.2,dt),ey:m.ey.passa(e?(e.y-O.y)/U:r[1]/2,dt)}
   }else{
    const v=this.s?.maos[i],k=t-m.visto<400;m.cru=null;
    s.maos[i]=k&&v?{...v}:{x:m.x.passa(lado*.2,dt),y:m.y.passa(1.7,dt),ok:0,ex:m.ex.passa(lado*.3,dt),ey:m.ey.passa(.9,dt)}
   }
  });
  this.s=s;this.estado=t-this.desde>=450?'vendo':'chegando';return {estado:this.estado,s}
 }
 // Abaixou tanto que saiu por baixo da imagem? Então ela está pegando algo no chão: segura a pose agachada.
 sumiu(t){
  const fora=t-this.visto;
  if(this.s&&fora<260)return {estado:this.estado,s:this.s};
  if(this.s&&this.estado==='vendo'&&fora<1600&&(this.ultY>.66||this.vy>1.2)){
   const s=this.s;this.s={...s,drop:Math.min(1.6,s.drop+.12),maos:s.maos.map((m,i)=>({...m,x:m.x*.9+(i?.03:-.03),y:Math.min(1.95,m.y+.15),ok:1}))};return {estado:'vendo',s:this.s}
  }
  if(fora>=700)this.estado='busca';
  return {estado:this.estado,s:null}
 }
}
const N=v=>Math.round(v*1000);
// Texto curto só com números: é tudo o que sai do celular.
const escreve=s=>[s.cx,s.drop,s.tilt,s.head,s.jump,...s.maos.flatMap(m=>[m.x,m.y,m.ok,m.ex,m.ey])].map(N).join(',');
function abre(txt){
 if(typeof txt!=='string'||txt.length>200)return null;
 const l=txt.split(',').map(v=>v.trim()===''?NaN:Number(v)/1000);if(l.length!==15||!l.every(v=>Number.isFinite(v)&&Math.abs(v)<5))return null;
 const m=i=>({x:l[i],y:l[i+1],ok:l[i+2]>.5,ex:l[i+3],ey:l[i+4]});return {cx:l[0],drop:l[1],tilt:l[2],head:l[3],jump:l[4],maos:[m(5),m(10)]}
}
export {Corpo,Suave,quem,muitoPerto,escreve as escreveCorpo,abre as abreCorpo};
// A leitura às vezes acha a mesma criança duas vezes: fica só uma.
export function semRepetir(poses,aspect){
 const r=[];for(const p of poses||[]){if(!vis(p[11],.45)||!vis(p[12],.45))continue;const o=meio(p,aspect,0);if(o.h>.045&&!r.some(q=>Math.hypot((q.x-o.x)*aspect,q.y-o.y)<.75*Math.max(q.h,o.h)))r.push(o)}return r.map(o=>o.p)
}
// Dois amigos lado a lado: cada um continua com o seu lugar, mesmo que a câmera troque a ordem.
export function dupla(poses,antes,t,aspect){
 const todos=semRepetir(poses,aspect).map(p=>meio(p,aspect,t)),perto=o=>(antes||[]).some(a=>a&&t-a.t<1800&&Math.hypot((a.x-o.x)*aspect,a.y-o.y)<1.5*o.h);
 // três na imagem: ficam as duas crianças que já estavam brincando; adulto atrás perde a vez
 const val=o=>o.h*(todos.length>2&&todos.some(x=>x!==o&&adulto(o,x))?.3:1)*(perto(o)?1.9:1);
 const lista=todos.sort((a,b)=>val(b)-val(a)).slice(0,2).sort((a,b)=>b.x-a.x);
 const vivo=(antes||[null,null]).map(a=>a&&t-a.t<1800?a:null);
 if(lista.length===2&&(!vivo[0]||!vivo[1]))return lista;
 const d=(a,b)=>a&&b?Math.hypot((a.x-b.x)*aspect,a.y-b.y):9;
 if(lista.length===2)return d(lista[0],vivo[0])+d(lista[1],vivo[1])<=d(lista[1],vivo[0])+d(lista[0],vivo[1])?lista:[lista[1],lista[0]];
 if(lista.length===1){const o=lista[0];if(vivo[0]&&vivo[1])return d(o,vivo[0])<=d(o,vivo[1])?[o,vivo[1]]:[vivo[0],o];return vivo[1]&&!vivo[0]?(d(o,vivo[1])<o.h*3?[null,o]:[o,vivo[1]]):[o,null]}
 return vivo
}
