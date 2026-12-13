import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogo,fichaLamina,rotulo} from '../dist/mapa-laminas-datos.js';
import {miniatura} from '../dist/mapa-laminas.js';
import {figura} from '../dist/mapa-laminas-figura.js';
import {nuevaPractica,claveIntento,repasarDificiles,trazosPractica,corregir} from '../dist/mapa-laminas-practica.js';
import {pausas,detalleAvance} from '../dist/mapa-laminas-catalogo.js';

test('las miniaturas no se leen como respuestas y cada referencia apunta al mismo dibujo',()=>{
 const usados=new Set();
 for(const l of catalogo){
  const svg=miniatura(l);
  assert.match(svg,/aria-hidden="true"/,l.id);
  assert.doesNotMatch(svg,/<text|tabindex=|data-part=/,l.id);
  const ids=new Set();
  for(const [,id] of svg.matchAll(/\bid="([^"]+)"/g)){
   assert.ok(!usados.has(id),id);usados.add(id);ids.add(id);
  }
  for(const [,ref] of svg.matchAll(/(?:href="#|url\(#)([\w.-]+)/g))assert.ok(ids.has(ref),l.id+' · '+ref);
 }
});

test('Continuar ordena las pausas del mismo nodo y distingue ambos modos y la segunda vuelta',()=>{
 const a=fichaLamina('vhb-matriz'),b={...a,...a.construir},c=fichaLamina('vih-virion');
 const clave=l=>claveIntento('nodo 1',l);
 const e=nuevaPractica(c);e.hecho.fill(true);
 const cache=new Map([[clave(a),{...nuevaPractica(a),ultima:3}],[clave(b),{...nuevaPractica(b),ultima:8}],
  [clave(c),{...e,ultima:4}],[claveIntento('nodo 2',c),{...e,ultima:10}]]);
 const lista=pausas(clave,cache);
 assert.deepEqual(lista.map(x=>clave(x.l)),[clave(b),clave(c),clave(a)]);
 assert.equal(detalleAvance(c,e),'Segunda vuelta · 0/'+c.extra.length);
 assert.equal(detalleAvance(a,cache.get(clave(a))),'Zona 1');
 assert.equal(detalleAvance(a,repasarDificiles(a,{intentos:{2:2},ayudas:{}})),'Difíciles · 0/1');
});
test('las difíciles de VHB conservan la pregunta y ocultan todas las soluciones ajenas al repaso',()=>{
 const a=fichaLamina('vhb-matriz');
 for(const l of [a,{...a,...a.construir}]){
  const e=repasarDificiles(l,{intentos:{0:2,2:2},ayudas:{}});
  const dibujo=()=>figura(l,trazosPractica(l,e),e.zona,true);
  assert.deepEqual(trazosPractica(l,e),[false,false,false,false]);
  const svg=dibujo();
  assert.match(svg,/HBsAg/);
  if(l.validarSignos){
   assert.match(svg,/Aguda/);
   assert.doesNotMatch(svg,/HBsAg positivo/);
  }else{
   assert.match(svg,/HBsAg positivo/);
   assert.doesNotMatch(svg,/Aguda|Crónica|Resuelta|Vacunación/);
  }
  const [n,t]=l.partes[0];
  assert.ok(corregir(l,e,rotulo(n),rotulo(t)).correcto);
  assert.deepEqual(trazosPractica(l,e),[true,false,false,false]);
  assert.match(dibujo(),/Aguda\. HBsAg positivo/);
  assert.doesNotMatch(dibujo(),/Crónica\. HBsAg positivo/);
 }
});
