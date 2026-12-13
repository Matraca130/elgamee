import test from 'node:test';
import assert from 'node:assert/strict';
import aulas from '../dist/mapa-aula-pulmao.js';
import {cursada,parciales} from '../dist/mapa-cursada.js';

test('Las cuatro clases cubren las fichas de las pp. 226–246 y las consignas del parcial',()=>{
 const fichas=cursada.filter(f=>['226–239','240–246'].includes(f.paginas));
 assert.deepEqual(new Set(aulas.flatMap(a=>a.fichas)),new Set(fichas.map(f=>f.id)));
 for(const id of ['loffler','geohelmintos','eosinofilia','monoxenos']){
  const parcial=parciales.find(p=>p.id===id);
  const pasos=aulas.filter(a=>a.prova.includes(id)).flatMap(a=>a.passos);
  const respuestas=pasos.map(p=>[p.texto,p.opcoes[p.correta],p.porque].join(' ')).join(' ');
  const especies=parcial.nombres.filter(f=>respuestas.includes(f.nombre));
  assert.ok(especies.length>=parcial.cantidad,id);
 }
});

test('Se puede volver a cualquier etapa desde cada dibujo y rebobinar sin cambiar su estado',()=>{
 for(const {id,passos,desenho} of aulas){
  const indices=passos.map((_,i)=>i);
  for(const i of indices){
   const inicio=desenho(i,0);
   assert.notEqual(inicio,desenho(i,1),id);
   for(const t of [0,.4,1]){
    const cuadro=desenho(i,t);
    assert.doesNotMatch(cuadro,/NaN|undefined|Infinity|<script|<animate|<foreignObject|\son\w+=/i);
    const zonas=[...cuadro.matchAll(/<g data-passo="(\d+)"/g)].map(m=>Number(m[1]));
    assert.deepEqual(new Set(zonas),new Set(indices),id);
   }
   assert.equal(inicio,desenho(i,0),id);
  }
 }
});
