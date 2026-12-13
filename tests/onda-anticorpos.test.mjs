import test from 'node:test';
import assert from 'node:assert/strict';
import { posesAnticorpos, desenharOndaAnticorpos } from '../dist/onda-anticorpos.js';
import { criarTreinoNpc } from '../dist/treino-npc-modelo.js';

const R=100, x=18, y=-32;
const distancia=({x:px,y:py})=>Math.hypot(px-x,py-y);
test('os seis anticorpos abrem e se deslocam até o alcance do pulso',()=>{
 const inicio=posesAnticorpos(x,y,R,0), meio=posesAnticorpos(x,y,R,.5);
 const fim=posesAnticorpos(x,y,R,1), impacto=posesAnticorpos(x,y,R,0,'soltura');
 assert.equal(meio.length,6);
 for(const [i,p] of inicio.entries()){
  assert.ok(distancia(p)<distancia(meio[i]));
  assert.ok(meio[i].abertura>p.abertura);
  assert.ok(meio[i].angulo>p.angulo);
  assert.ok(Math.abs(distancia(fim[i])-R)<1e-12);
  assert.deepEqual(fim[i],impacto[i]);
 }
});
test('modo reduzido fixa posições e o aviso desenha o alcance real',()=>{
 const inicio=posesAnticorpos(x,y,R,0,'preparo',true), fim=posesAnticorpos(x,y,R,1,'soltura',true);
 for(const [i,p] of inicio.entries()){
  assert.equal(p.x,fim[i].x);assert.equal(p.y,fim[i].y);assert.ok(Math.abs(distancia(p)-R)<1e-12);
 }
 const arcos=[],pontos=[];
 const ctx={globalAlpha:1,save(){},restore(){},beginPath(){},fill(){},stroke(){},
  arc(...a){arcos.push(a);},translate(...a){pontos.push(a);},rotate(){},moveTo(){},lineTo(){}};
 desenharOndaAnticorpos(ctx,x,y,R,.23,'preparo',true);
 assert.deepEqual(arcos.map(a=>a.slice(0,3)),[[x,y,R],[x,y,R]]);
 assert.equal(pontos.length,6);
});
test('o Macrófago libera uma só onda violeta no marco mesmo com indicadores animados',()=>{
 const m=criarTreinoNpc('macrofago',{bosses:{lungs:{speed:50,wave:R,rank:2,
  pressure:{duration:1,speedFactor:.5}}},padrao:'pulso'});
 m.usar({x:1,y:0});
 m.avancar(.84);
 assert.equal(m.s.efeitos.length,0);
 m.avancar(.02);
 const [onda]=m.s.efeitos.filter(e=>e.tipo==='onda');
 assert.equal(onda.r,R);assert.equal(onda.violeta,true);assert.equal(m.s.ondas,1);
 m.avancar(.15);
 assert.equal(m.s.efeitos.filter(e=>e.tipo==='onda').length,1);
 assert.equal(m.s.ondas,1);
});
