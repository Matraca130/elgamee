import test from 'node:test';
import assert from 'node:assert/strict';
import aulas from '../dist/mapa-aula-hepatites.js';
import {cursada,parciales} from '../dist/mapa-cursada.js';

test('La guía de hepatitis y VIH y los dos lentivirus del parcial tienen escena',()=>{
 const bloque=cursada.filter(f=>['145–164','165–192'].includes(f.paginas));
 assert.deepEqual(new Set(aulas.flatMap(a=>a.fichas)),new Set(bloque.map(f=>f.id)));
 const vih=aulas.find(a=>a.prova.includes('lenti'));
 const pregunta=vih.passos[0];
 for(const f of parciales.find(p=>p.id==='lenti').nombres){
  assert.ok(vih.fichas.includes(f.id));
  assert.ok(pregunta.opcoes[pregunta.correta].includes(f.nombre));
 }
});

test('Los cuatro perfiles conservan sus signos al seleccionar otra columna',()=>{
 const b=aulas.find(a=>a.id==='hepatitis-b');
 for(const i of b.passos.keys()){
  const svg=b.desenho(i,1);
  assert.match(svg,/HBsAg.*anti-HBs.*IgM anti-HBc.*anti-HBc total/);
  const columnas=svg.split(/data-passo="\d+"/).slice(1);
  const perfiles=columnas.map(c=>[...c.matchAll(/d="M-7 0H7(M0-7V7)?"/g)].map(m=>m[1]?'+':'-').join(''));
  assert.deepEqual(perfiles,['-+--','+-++','+--+','-+-+']);
 }
});

test('Cada escena conserva destinos táctiles y movimiento en los pasos',()=>{
 for(const a of aulas)for(const i of a.passos.keys()){
  const final=a.desenho(i,1);
  assert.notEqual(a.desenho(i,.25),final);
  assert.deepEqual([...final.matchAll(/data-passo="(\d+)"/g)].map(m=>Number(m[1])),[...a.passos.keys()]);
  for(const t of [0,.25,.5,.75,1])assert.doesNotMatch(a.desenho(i,t),/NaN|undefined|Infinity|<script|<foreignObject/);
 }
});

test('El corte del VIH-1 distingue proteínas de gag, pol y env',()=>{
 const genes=aulas.find(a=>a.id==='genes-vih');
 assert.deepEqual(genes.fichas,['vih-1','vih-2']);
 assert.deepEqual(genes.passos.map(p=>p.nome),['gag','pol','env']);
 assert.deepEqual(genes.passos.map(p=>p.opcoes[p.correta]),['Cápside','Transcriptasa inversa','gp120 y gp41']);
 assert.match(genes.desenho(0,1),/p17.*Matriz.*p24.*Cápside/);
 assert.match(genes.desenho(1,1),/Transcriptasa.*inversa.*Integrasa.*Proteasa/);
 assert.match(genes.desenho(2,1),/gp120.*Unión a CD4.*gp41.*Fusión/);
 for(const termino of ['p17','p24','gp160','gp120','gp41','integrasa','proteasa','transcriptasa inversa']){
  assert.ok(genes.termos.includes(termino),termino);
 }
});
