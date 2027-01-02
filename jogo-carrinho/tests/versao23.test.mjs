import test from 'node:test';
import assert from 'node:assert/strict';
import { Controle } from '../src/controle.js';
import { Ritmo } from '../src/ritmo.js';
import { desafio } from '../src/desafios.js';
import { PISTAS } from '../src/pistas.js';
import { Jogo } from '../src/jogo.js';
import { criaPista } from '../src/pista.js';

test('buzina dos dois lados a 10, 15, 30 e 60 Hz, sem voo involuntário', () => {
  for (const fps of [10,15,30,60]) for (const lado of [0,1]) for (const ok of [0,1]) {
    const c = new Controle(); let t=0;
    function le(y) {
      const maos = [{x:-.4,y,ok:1},{x:.4,y:ok ? .08 : 1.7,ok}];
      if (lado) maos.reverse();
      c.le({cx:0,tilt:0,head:0,drop:0,maos},t+=1000/fps);
      assert.equal(c.asas,0);
    }
    for(let i=0;i<fps*3;i++) le(-.8);
    assert.equal(c.pulsos,1);
    for(let i=0;i<fps;i++) le(.7);
    for(let i=0;i<fps;i++) le(-.35);
    assert.equal(c.pulsos,2);
  }
});
test('comentários espaçados, avisos prioritários e contagem preservados',()=>{
  const r=new Ritmo();
  assert.ok(r.permite('seq',0));
  assert.ok(!r.permite('turbo',2000));
  assert.ok(r.permite('esquerda',5000));
  assert.ok(!r.permite('direita',11000));
  assert.ok(!r.permite('seq',21500));
  for (const k of ['perdi','voltou','tres','dois','um','vai','medalha2']) assert.ok(r.permite(k,23000));
  r.limpa(); assert.ok(r.permite('seq',24000));
});
test('12 pistas com metas rotativas compatíveis, sem mudar o placar',()=>{
  PISTAS.forEach((d,i)=>{
    const j=new Jogo(criaPista(d.pedacos),d);
    let antes=null;
    for(let v=0;v<20;v++){
      const m=desafio(j,i,v);
      assert.notEqual(antes,m.tipo); antes=m.tipo;
      assert.ok(!m.conta({t:'batida'}));
      const e=m.tipo==='alta'?{t:'estrela',i:{tipo:'alta'}}:{t:m.tipo};
      for(let a=0;a<m.meta;a++) assert.ok(m.conta(e));
      assert.ok(!m.conta(e)); assert.equal(m.total,m.meta);
    }
    assert.equal(j.pontos,0);
  });
});
test('a buzina usa dois ataques, mesmo com a música desligada',async()=>{
  globalThis.document={baseURI:'https://example.org/',hidden:false};
  const {Som}=await import('../src/som.js');
  const inicios=[];
  const param={setTargetAtTime(){},cancelScheduledValues(){},setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
  const gain=()=>({gain:param,connect(){return this;}});
  const s=new Som();s.musica=false;s.gV=gain();s.gE=gain();s.gM=gain();
  s.c={currentTime:1,state:'running',createGain:gain,createOscillator:()=>({frequency:param,connect:n=>n,start:t=>inicios.push(t),stop(){}})};
  s.ef('buzina'); assert.equal(inicios.length,6);assert.equal(new Set(inicios).size,2);
  delete globalThis.document;
});
