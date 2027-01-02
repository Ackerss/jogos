// Ligação direta celular → TV pela rede de casa, para a mão não atrasar. A sala da internet só apresenta os dois aparelhos.
// Se a rede não deixar, o jogo continua pela sala. Não usa servidor extra e não manda endereço de internet (IPv6).
const limpa=s=>s.split('\r\n').filter(l=>{if(!l.startsWith('a=candidate'))return true;const ip=l.split(' ')[4]||'';return /^(\d+\.){3}\d+$/.test(ip)||ip.endsWith('.local')}).join('\r\n');
const pronto=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const f=()=>pc.iceGatheringState==='complete'&&r();pc.addEventListener('icegatheringstatechange',f);setTimeout(r,1200)});
const cria=()=>new RTCPeerConnection({iceServers:[]});
export const Direto={
 // Celular: oferece. manda(texto) leva pela sala.
 celular(manda){
  let pc=null,dc=null,n=0,parado=false,timer;
  async function tenta(){
   clearTimeout(timer);if(parado||typeof RTCPeerConnection==='undefined')return;try{pc?.close()}catch{}
   dc=null;n++;const meu=pc=cria(),canal=pc.createDataChannel('corpo',{ordered:false,maxRetransmits:0});
   canal.onopen=()=>{if(meu===pc){dc=canal;n=0}};canal.onclose=()=>{if(meu===pc){dc=null;timer=setTimeout(tenta,1500)}};
   try{await pc.setLocalDescription(await pc.createOffer());await pronto(meu);if(meu!==pc)return;manda(limpa(meu.localDescription.sdp))}catch{}
   timer=setTimeout(()=>{if(!dc)tenta()},Math.min(30000,5000*n))
  }
  return {tenta,resposta(sdp){if(pc?.signalingState==='have-local-offer')pc.setRemoteDescription({type:'answer',sdp}).catch(()=>{})},
   manda(t){if(dc?.readyState!=='open')return false;if(dc.bufferedAmount<4000)try{dc.send(t)}catch{return false}return true},
   get aberto(){return dc?.readyState==='open'},para(){parado=true;clearTimeout(timer);try{pc?.close()}catch{}dc=null}}
 },
 // TV: responde.
 tv(chegou){
  let pc=null;
  return {async oferta(sdp,manda){
   if(typeof RTCPeerConnection==='undefined'||typeof sdp!=='string'||sdp.length>9000)return;try{pc?.close()}catch{}
   const meu=pc=cria();meu.ondatachannel=e=>{e.channel.onmessage=m=>{if(meu===pc&&typeof m.data==='string')chegou(m.data)}};
   try{await meu.setRemoteDescription({type:'offer',sdp});await meu.setLocalDescription(await meu.createAnswer());await pronto(meu);if(meu===pc)manda(limpa(meu.localDescription.sdp))}catch(e){console.warn('direto',e.message)}
  }}
 }
};
