// Pessoa desenhada que se mexe na frente da "câmera". window.__pose = nome do movimento.
(()=>{const cv=document.createElement('canvas');cv.width=960;cv.height=720;const c=cv.getContext('2d');
const N={0:[0,-268],11:[44,-205],12:[-44,-205],13:[62,-135],14:[-62,-135],15:[68,-70],16:[-68,-70],23:[28,-85],24:[-28,-85],25:[31,-5],26:[-31,-5],27:[32,78],28:[-32,78]};
const up=[0,11,12,13,14,15,16],sh=(dx,dy,ids,extra={})=>Object.assign({},Object.fromEntries(ids.map(i=>[i,[N[i][0]+dx,N[i][1]+dy]])),extra);
const P={n:{},up:{13:[62,-268],14:[-62,-268],15:[55,-340],16:[-55,-340]},open:{13:[112,-203],14:[-112,-203],15:[180,-203],16:[-180,-203]},
 squat:sh(0,72,up,{23:[30,-18],24:[-30,-18],25:[72,8],26:[-72,8]}),
 left:{0:[92,-250],11:[108,-190],12:[22,-205],13:[128,-125],14:[10,-130],15:[132,-65],16:[4,-65]},right:{0:[-92,-250],12:[-108,-190],11:[-22,-205],14:[-128,-125],13:[-10,-130],16:[-132,-65],15:[-4,-65]},
 reachL:{13:[110,-185],15:[178,-180]},reachR:{14:[-110,-185],16:[-178,-180]},reachLh:{13:[105,-245],15:[160,-300]},reachRh:{14:[-105,-245],16:[-160,-300]}};
const cur=JSON.parse(JSON.stringify(N));window.__pose='n';window.__x=480;window.__k=1.9;window.__y=655;window.__baixa=0;window.__rel=[[.2,1.7],[-.2,1.7]];window.__outro=0;window.__some=false;window.__sx=480;window.__sy=655;window.__salto=false;
function gente(j,x,y,k,cam,cal,pele){c.save();c.translate(x,y);c.scale(k,k);c.translate(0,-85);c.rotate(-(window.__inc||0));c.translate(0,85);c.lineCap='round';c.lineJoin='round';
 const L=(a,b,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...j[a]);c.lineTo(...j[b]);c.stroke()};
 for(const [h,q,f] of [[23,25,27],[24,26,28]]){L(h,q,32,cal);L(q,f,25,cal);c.fillStyle='#eee';c.beginPath();c.ellipse(j[f][0]+(f===27?7:-7),j[f][1]+12,20,10,0,0,7);c.fill()}
 c.fillStyle=cam;c.strokeStyle=cam;c.lineWidth=26;c.beginPath();c.moveTo(...j[11]);c.lineTo(...j[12]);c.lineTo(...j[24]);c.lineTo(...j[23]);c.closePath();c.fill();c.stroke();
 const n=[(j[11][0]+j[12][0])/2,(j[11][1]+j[12][1])/2];c.strokeStyle=pele;c.lineWidth=20;c.beginPath();c.moveTo(...n);c.lineTo(...j[0]);c.stroke();
 for(const [s,e,w] of [[11,13,15],[12,14,16]]){L(s,e,23,cam);L(e,w,17,pele);c.fillStyle=pele;c.beginPath();c.arc(j[w][0],j[w][1],12,0,7);c.fill()}
 const [hx,hy]=j[0];c.fillStyle='#4a2a18';c.beginPath();c.ellipse(hx,hy-10,34,38,0,0,7);c.fill();c.fillStyle=pele;c.beginPath();c.ellipse(hx,hy-2,27,33,0,0,7);c.fill();
 c.fillStyle='#fff';for(const d of [-1,1]){c.beginPath();c.ellipse(hx+d*10,hy-7,6,4,0,0,7);c.fill()}c.fillStyle='#2a1a10';for(const d of [-1,1]){c.beginPath();c.arc(hx+d*10,hy-7,3,0,7);c.fill();c.fillRect(hx+d*10-6,hy-16,12,2.5)}
 c.strokeStyle='#b9775a';c.lineWidth=2.5;c.beginPath();c.moveTo(hx,hy-4);c.lineTo(hx+3,hy+6);c.stroke();c.strokeStyle='#b0484a';c.beginPath();c.arc(hx,hy+9,8,.2,2.9);c.stroke();c.restore()}
let tt=0;setInterval(()=>{tt++;const g=c.createLinearGradient(0,0,0,720);g.addColorStop(0,'#cfc8bb');g.addColorStop(.74,'#b9b1a2');g.addColorStop(.75,'#8a6a4c');g.addColorStop(1,'#73563c');c.fillStyle=g;c.fillRect(0,0,960,720);c.fillStyle='#7d8b94';c.fillRect(40,150,130,250);
 const G=JSON.parse(JSON.stringify(N));[[11,13,15],[12,14,16]].forEach(([o,e,w],i)=>{const [rx,ry]=__rel[i],O=N[o],W=[O[0]+rx*88,O[1]+ry*88];const dx=W[0]-O[0],dy=W[1]-O[1],D=Math.hypot(dx,dy)||1,l=Math.max(78,D/2),h=Math.sqrt(Math.max(0,l*l-D*D/4)),q=i?-1:1;G[w]=W;let nx=-dy/D,ny=dx/D;if(ny<0||(Math.abs(ny)<.15&&nx*q<0)){nx=-nx;ny=-ny}G[e]=[(O[0]+W[0])/2+nx*h,(O[1]+W[1])/2+ny*h]});
 for(const i in N){const v=__salto?1:.42;cur[i][0]+=(G[i][0]-cur[i][0])*v;cur[i][1]+=(G[i][1]-cur[i][1])*v}
 if(window.__outro)gente(window.__outroCima?{...N,...P.up}:N,window.__outro,window.__oy||840,window.__ok||3.0,'#5a5f8a','#2c2c34','#c98f6c');
 if(!window.__some)gente(cur,(__sx+=(__x-__sx)*(__salto?1:.3))+2*Math.sin(tt/9),(__sy+=(__y+__baixa*190-__sy)*.3),window.__k,'#d9483b','#2f4d86','#e3ab86')},33);
const st=cv.captureStream(30);navigator.mediaDevices.getUserMedia=async()=>st.clone();window.__cv=cv})()
