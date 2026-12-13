import test from 'node:test';
import assert from 'node:assert/strict';
import { atualizarLocomocao, criarLocomocao } from '../dist/locomocao.js';
import { enquadrarBroto, varianteBroto, varianteEstilete, vistaBroto, desenharBrotoB } from '../dist/broto-piloto.js';

test('Auli é padrão só no Broto; os links de comparação preservam suas versões',()=>{
  assert.equal(varianteEstilete('base'), 'vivo');
  assert.equal(varianteEstilete('base', 'invalida'), 'vivo');
  assert.equal(varianteBroto('atual'), 'atual');
  assert.equal(varianteEstilete('base', 'b115'), 'b115');
  assert.equal(varianteEstilete('base', 'b100'), 'b100');
  assert.equal(varianteEstilete('base', null, true), null);
  for(const crista of ['jade','expansao','coral']) assert.equal(varianteEstilete(crista,'vivo'), null);
});

test('escala é visual, conserva o apoio e recolhe o rastro em repouso',()=>{
  const loc=criarLocomocao(), a=enquadrarBroto('b100',loc,{}), b=enquadrarBroto('b115',loc,{});
  assert.equal(b.tamanho/a.tamanho,1.15);
  assert.equal(enquadrarBroto(varianteEstilete('base'),loc,{}).tamanho,1.15);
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
  assert.equal(desenharBrotoB(ctx,img,null,{},'atual'),false);
  assert.equal(desenharBrotoB(ctx,img,null,{},'vivo'),false);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12,loc={olharX:Math.sin(a),olharY:Math.cos(a)};
    chamadas.length=0;
    assert.ok(desenharBrotoB(ctx,img,loc,{},'b115'));
    assert.equal(chamadas.length,1);
    assert.ok(vistaBroto(loc).i<=5);
  }
});

test('virada Auli usa oito poses, nos 24 setores; gestos não duplicam a pintura',async()=>{
 const {vistaBrotoVivo,gestoBrotoVivo,desenhoBrotoVivo}=await import('../dist/broto-piloto.js');
 const vistas=new Set();
 let n=0;
 const ctx={save(){},restore(){},translate(){},rotate(){},transform(...x){assert.ok(x.every(Number.isFinite));},drawImage(){n++;}};
 for(let k=0;k<24;k++){
  const a=k*Math.PI/12;
  const loc={olharX:Math.sin(a),olharY:Math.cos(a)};
  vistas.add(vistaBrotoVivo(loc).i);
  for(const acao of ['idle','move','shoot','dash','hurt']){
   n=0;desenhoBrotoVivo(ctx,{}, {...loc,acao}, {sx:1.35,pulso:1,boca:.7,olhos:.9});assert.equal(n,1);
  }
 }
 assert.equal(vistas.size,8);
 const mover=gestoBrotoVivo({acao:'move',impulsoVisual:.5},{});
 const frear=gestoBrotoVivo({acao:'move',impulsoVisual:-.5},{});
 assert.ok(mover.giro>0 && frear.giro<0);
 assert.ok(gestoBrotoVivo({acao:'dash'},{sx:1.37}).sy<.92);
 assert.ok(gestoBrotoVivo({acao:'shoot'},{pulso:1,boca:0}).sy>1.05);
 assert.equal(gestoBrotoVivo({acao:'dash',reduzido:true},{sx:1.37}).sy,1);
});
