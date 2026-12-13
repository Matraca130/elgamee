import test from 'node:test';
import assert from 'node:assert/strict';
import aulas from '../dist/mapa-aula-cestodos.js';
import {cursada,parciales} from '../dist/mapa-cursada.js';

test('Las escenas cubren el bloque de helmintos de la guía y todos los géneros de los dos parciales',()=>{
 const fichas=cursada.filter(f=>f.paginas==='247–266').map(f=>f.id);
 assert.deepEqual(new Set(aulas.flatMap(a=>a.fichas)),new Set(fichas));
 const comparacion=aulas.find(a=>a.id==='platelmintos');
 const texto=comparacion.passos.map(p=>p.texto).join(' ');
 for(const id of ['cestodos','trematodos']){
  assert.ok(comparacion.prova.includes(id));
  for(const genero of parciales.find(p=>p.id===id).nombres)assert.ok(texto.includes(genero.nombre),genero.nombre);
 }
});

test('Taenia distingue el ingreso del cisticerco del ingreso de huevos',()=>{
 const [carne,fecal,roles]=aulas.find(a=>a.id==='taenia').passos;
 assert.equal(carne.opcoes[carne.correta],'Cisticerco');
 assert.match(fecal.opcoes[fecal.correta],/Huevos de T\. solium/);
 assert.equal(roles.opcoes[roles.correta],'Definitivo e intermediario accidental');
});

test('Cada paso mueve su propio dibujo y conserva todas las zonas táctiles al finalizar',()=>{
 for(const aula of aulas){
  const indices=aula.passos.map((_,k)=>k);
  for(const i of indices){
   const final=aula.desenho(i,1);
   assert.notEqual(aula.desenho(i,.25),final);
   assert.deepEqual([...final.matchAll(/data-passo="(\d+)"/g)].map(m=>Number(m[1])),indices);
   for(const t of [0,.5,1])assert.doesNotMatch(aula.desenho(i,t),/NaN|undefined|Infinity|<script/);
  }
 }
});
