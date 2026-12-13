import test from 'node:test';
import assert from 'node:assert/strict';
import aulas from '../dist/mapa-aula-toxo.js';
import {cursada,parciales} from '../dist/mapa-cursada.js';

test('El mapa permite repasar formas, serología y las consignas de los parciales',()=>{
 const ficha=cursada.find(f=>f.id==='toxoplasma-gondii-taquizoito');
 assert.deepEqual(aulas.filter(a=>a.fichas.includes(ficha.id)).map(a=>a.id),['toxoplasma','toxo-serologia']);
 for(const id of ['apicomplejos','libres','heteroxenos']){
  const aula=aulas.find(a=>a.prova.includes(id));
  const nombres=parciales.find(p=>p.id===id).nombres;
  const respuestas=aula.passos.map(p=>[p.texto,p.opcoes[p.correta],p.porque].join(' ')).join(' ');
  assert.ok(nombres.filter(n=>respuestas.includes(n.nombre)).length>=(id==='heteroxenos'?2:nombres.length));
 }
});

test('El repaso distingue formas de T. gondii y evita fechar la infección con una IgM aislada',()=>{
 const respuestas=id=>aulas.find(a=>a.id===id).passos.map(p=>p.opcoes[p.correta]);
 assert.deepEqual(respuestas('toxoplasma').slice(0,3),['Ooquiste esporulado','Taquizoíto','Bradizoítos']);
 assert.match(respuestas('toxo-serologia')[1],/más evidencia/);
 assert.match(respuestas('toxo-serologia')[2],/no la confirma/);
});

test('Cada animación cambia de pose y mantiene sus zonas interactivas con el tiempo detenido',()=>{
 for(const aula of aulas){
  const indices=aula.passos.map((_,j)=>j);
  for(const i of indices){
   assert.notEqual(aula.desenho(i,0),aula.desenho(i,1));
   for(const t of [0,.33,.67,1]){
    const svg=aula.desenho(i,t);
    assert.deepEqual([...svg.matchAll(/data-passo="(\d+)"/g)].map(m=>Number(m[1])),indices);
    assert.doesNotMatch(svg,/undefined|NaN|Infinity|<script|<animate|\son\w+=/);
   }
  }
 }
});
