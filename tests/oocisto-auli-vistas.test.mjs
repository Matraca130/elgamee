import test from 'node:test';
import assert from 'node:assert/strict';
import { vistaOocisto, desenharOocistoAuli, permiteOocistoAuli } from '../dist/oocisto-auli-vistas.js';

const loc = rumo => ({olharX:Math.sin(rumo*Math.PI/180),olharY:Math.cos(rumo*Math.PI/180)});

test('vista frontal, diagonal, perfil original e costas permanecem distintas dos dois lados',()=>{
  for(const lado of [-1,1]){
    for(const [angulo,vista] of [[0,0],[45,1],[90,-1],[135,2],[180,2]]){
      assert.equal(vistaOocisto(loc(lado*angulo)).indice,vista);
    }
  }
  assert.equal(permiteOocistoAuli({oocistoAuli:true}),true);
  for(const traco of ['laser','crescente','dash'])assert.equal(permiteOocistoAuli({oocistoAuli:true,[traco]:true}),false);
  assert.ok(!permiteOocistoAuli({}));
});

test('cada casca desenha só uma pintura, com o apoio registrado na mesma altura',()=>{
  const calls=[];
  const ctx={save(){},restore(){},transform(){},drawImage(...a){calls.push(a)}};
  for(let nivel=0;nivel<3;nivel++) for(let deg=-180;deg<=180;deg++){
    calls.length=0;
    const indice=vistaOocisto(loc(deg)).indice;
    assert.equal(desenharOocistoAuli(ctx,nivel,loc(deg),{complete:true,naturalWidth:576}),indice>=0);
    assert.equal(calls.length,+(indice>=0));
    if(calls.length){
      assert.deepEqual(calls[0].slice(1,5),[indice*192,nivel*192,192,192]);
      assert.equal(calls[0][6],-32);
    }
  }
  assert.equal(desenharOocistoAuli(ctx,0,loc(0),{complete:false}),false);
});
