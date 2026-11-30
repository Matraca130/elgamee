import test from 'node:test';
import assert from 'node:assert/strict';
import { desenharEstilete, etapasEstilete, vistaEstilete } from '../dist/arte-estilete.js';

test('renderiza uma pintura e apenas uma no ângulo de cada uma das quatro formas', () => {
 const registros = [];
 const ctx = {save(){},restore(){},translate(){},transform(...m){assert.ok(m.every(Number.isFinite));},
  drawImage(...args){registros.push(args);}};
 const arte={};
 for(const [forma,etapa] of Object.entries(etapasEstilete)){
  for(let n=0;n<24;n++){
   const t=n*Math.PI/12, loc={olharX:Math.sin(t),olharY:Math.cos(t)};
   for(const pose of [{},{nadadeiras:.7},{recolhimento:.95}]){
    registros.length=0;
    assert.ok(desenharEstilete(ctx,arte,forma,loc,pose));
    assert.equal(registros.length,1);
    assert.deepEqual(registros[0].slice(0,5),[arte,etapa*192,vistaEstilete(loc).linha*176,192,176]);
   }
  }
 }
 for(const [olharX,olharY,linha] of [[0,1,0],[.707,.707,1],[1,0,2],[0,-1,3]]){
  assert.equal(vistaEstilete({olharX,olharY}).linha,linha);
 }
});
