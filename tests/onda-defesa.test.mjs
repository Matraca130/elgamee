import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { desenharSolturaDefesa } from '../dist/onda-defesa.js';
import { criarTreinoNpc } from '../dist/treino-npc-modelo.js';

const bosses=vm.runInNewContext(['fase-influenza','capitulo-vsr'].map(id=>
 readFileSync(new URL('../dist/'+id+'.js',import.meta.url),'utf8')).join('\n')+';({...respiratory.bosses,...vsrChapter.bosses});');

test('o flash da onda marca o alcance inteiro no mesmo quadro da soltura',()=>{
 for(const reduzido of [false,true])for(const t of [0,.25,.75]){
  const arcos=[];
  const ctx={globalAlpha:1,save(){},restore(){},beginPath(){},fill(){},stroke(){},
   arc(...arg){arcos.push(arg);}};
  desenharSolturaDefesa(ctx,2,3,125,t,'#ffc4b2',reduzido);
  assert.deepEqual(arcos[0].slice(0,3),[2,3,125]);
  assert.equal(arcos.length,reduzido?1:2);
  assert.ok(arcos.every(a=>a[2]<=125));
 }
});
test('as quatro defesas emitem o flash no instante de impacto, sem estender o raio',()=>{
 for(const [id,tipo] of [['vigia','watch'],['traqueia','airway'],['correntes','vsrWatch'],['bronquiolar','vsrBronchi']]){
  const m=criarTreinoNpc(id,{bosses,padrao:'pulso'});
  m.usar();m.avancar(.84);
  assert.equal(m.s.total,0,id);
  assert.equal(m.s.efeitos.length,0,id);
  m.avancar(.02);
  const [onda]=m.s.efeitos.filter(e=>e.tipo==='onda');
  assert.equal(onda.r,bosses[tipo].wave,id);
  assert.equal(onda.inicio,m.s.soltura,id);
  assert.equal(onda.ondaDefesa,true,id);
  assert.equal(onda.violeta,false,id);
  assert.ok(m.s.total>0,id);
 }
 const m=criarTreinoNpc('bronquiolar',{bosses,padrao:'campo'});
 m.usar();m.avancar(.86);
 assert.equal(m.s.campos.length,1);
 assert.equal(m.s.efeitos.length,0);
 assert.equal(m.s.total,0);
});
