import { test } from 'node:test';
import assert from 'node:assert/strict';

globalThis.document = {baseURI:'https://example.org/',hidden:false};
const {Som} = await import('../src/som.js');

function audio(comSinal, suporte = true) {
  const som = new Som(), rotas = [], ataques = [], musica = [];
  const base = performance.now();
  const param = { setTargetAtTime(){}, cancelScheduledValues(){}, setValueAtTime(){}, linearRampToValueAtTime(){}, exponentialRampToValueAtTime(){} };
  const ganho = () => ({ gain: param, connect(alvo){rotas.push(alvo); return alvo;} });
  const canal = {
    connect: alvo => { canal.alvo=alvo; },
    getByteTimeDomainData(v){v.fill(128);if (comSinal) v[200]=175;},
    disconnect(){ canal.fim=true; }
  };
  som.gE = ganho(); som.gV = ganho(); som.gM = {gain:{setTargetAtTime:v=>musica.push(v)}};
  som.musica=false;
  som.c={state:'running',get currentTime(){return (performance.now()-base)/1000;},
    createGain:ganho, createOscillator(){return {frequency:param,connect:g=>g,start:t=>ataques.push(t),stop(){}};}};
  if (suporte) som.c.createAnalyser=()=>canal;
  return {som,canal,rotas,ataques,musica};
}
test('menu distingue sinal de silêncio e libera o analisador',async()=>{
  await Promise.all([true,false].map(async sinal=>{
    const {som,canal,rotas,ataques,musica}=audio(sinal);
    const leitura=await new Promise(r=>som.ef('buzina',0,r));
    assert.equal(leitura,sinal);
    assert.equal(canal.alvo,som.gE);
    assert.ok(rotas.length===6 && rotas.every(o=>o===canal));
    assert.equal(canal.fim,true);
    assert.deepEqual(musica,[0]);
    assert.equal(new Set(ataques).size,2);
  }));
});
test('navegador sem analisador mantém os dois toques',async()=>{
  const {som,rotas,ataques}=audio(false,false);
  const leitura=await new Promise(r=>som.ef('buzina',1,r));
  assert.equal(leitura,null); assert.equal(new Set(ataques).size,2);
  assert.ok(rotas.length===6 && rotas.every(o=>o===som.gE));
});
test('na corrida, cada toque segue direto aos efeitos sem usar medidor',()=>{
  const {som,rotas}=audio(true);
  for(let k=0;k<10;k++) som.ef('buzina',k);
  assert.ok(rotas.length===60 && rotas.every(o=>o===som.gE));
});
