import test from 'node:test';
import assert from 'node:assert/strict';
import { atualizarLocomocao, criarLocomocao } from '../dist/locomocao.js';
import { enquadrarBroto, varianteBroto, vistaBroto, desenharBrotoB } from '../dist/broto-piloto.js';

test('piloto é opcional, separa escala de apoio e recolhe o rastro em repouso',()=>{
  assert.equal(varianteBroto('atual'),null);
  const loc=criarLocomocao(), a=enquadrarBroto('b100',loc,{}), b=enquadrarBroto('b115',loc,{});
  assert.equal(b.tamanho/a.tamanho,1.15);
  assert.equal(a.sombra,b.sombra);
  atualizarLocomocao(loc,3,0,1/60);
  assert.ok(loc.impulsoVisual>0);
  for(let i=0;i<60;i++)atualizarLocomocao(loc,3,0,1/60);
  atualizarLocomocao(loc,0,0,1/60);
  assert.ok(loc.impulsoVisual<0);
  for(let i=0;i<90;i++)atualizarLocomocao(loc,0,0,1/60);
  assert.ok(Math.abs(loc.impulsoVisual)<.01);
  assert.equal(enquadrarBroto('b100',{...loc,reduzido:true},{}).aceleracao,0);
});
test('oito setores e diagonais não empilham vistas',()=>{
  const chamadas=[];
  const ctx={save(){},restore(){},translate(){},rotate(){},transform(){},drawImage(...a){chamadas.push(a)}};
  const img={};
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,loc={olharX:Math.sin(a),olharY:Math.cos(a)};
    chamadas.length=0;
    assert.ok(desenharBrotoB(ctx,img,loc,{},'b115'));
    assert.equal(chamadas.length,1);
    assert.ok(vistaBroto(loc).i<=5);
  }
});
