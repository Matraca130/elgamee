import test from 'node:test';
import assert from 'node:assert/strict';
import {fichaLamina,rotulo,validar,sugerir,tituloReto} from '../dist/mapa-laminas-datos.js';
import {figura} from '../dist/mapa-laminas-figura.js';
import {nuevaPractica,corregir,segunda} from '../dist/mapa-laminas-practica.js';

const ids=[
 'resp-gripe-corte','resp-gripe-variacion','resp-b-linajes','resp-c-espicula',
 'resp-vsr-sincitio','resp-parainfluenza-crup','resp-hmpv-rasgos','resp-rino-resfrio',
 'resp-adeno-capside','resp-cov-estructura','sarcoptes-surco','pediculus-ciclo',
 'pthirus-agarre','pulex-metamorfosis','ixodidae-dorso','argasidae-dorso',
 'triatoma-formas','aedes-estadios'
];
const laminas=ids.map(fichaLamina);
const nombresAccesibles=svg=>Array.from(svg.matchAll(/<g\b[^>]*data-part="(\d+)"[^>]*>/g),m=>{
 assert.match(m[0],/tabindex="0"/);
 assert.match(m[0],/role="button"/);
 return m[0].match(/aria-label="([^"]+)"/)[1];
});

test('Respiratorios y vectores conservan las 62 zonas seleccionables y los rótulos ocultos',()=>{
 assert.equal(laminas.reduce((total,l)=>total+l.partes.length,0),62);
 const dibujos=new Set();
 for(const l of laminas){
  assert.equal(typeof l.dibujar,'function',l.id);
  const completo=l.partes.map(()=>true),sinNombres=figura(l,completo,-1,false);
  dibujos.add(sinNombres);
  assert.deepEqual(nombresAccesibles(sinNombres),l.partes.map((_,i)=>'Zona '+(i+1)),l.id);
  const visibles=[...sinNombres.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]);
  assert.deepEqual(visibles,l.partes.map((_,i)=>String(i+1)),l.id);
  assert.doesNotMatch(sinNombres,/<image|<title|<desc|<script|<foreignObject|<animate|<style|onload=|NaN|undefined/i,l.id);
  for(const [i,p] of l.partes.entries()){
   const hechos=l.partes.map((_,j)=>i===j);
   const svg=figura(l,hechos,i,true);
   assert.deepEqual(nombresAccesibles(svg),l.partes.map((q,j)=>'Zona '+(j+1)+(i===j?', '+rotulo(q[0]):'')),l.id+' '+i);
   assert.ok(validar(rotulo(p[0]),p[0])&&validar(rotulo(p[1]),p[1]),l.id);
   assert.ok(!validar('no es '+rotulo(p[1]),p[1]),l.id);
  }
 }
 assert.equal(dibujos.size,18);
});

test('Los títulos de práctica no adelantan las claves de estas láminas',()=>{
 for(const [id,clave] of [
  ['resp-b-linajes',/linaje/i],['resp-rino-resfrio',/resfrío/i],
  ['resp-hmpv-rasgos',/VSR|Pneumoviridae/i],['pediculus-ciclo',/cabello/i],
  ['pulex-metamorfosis',/metamorfosis|completa/i],['sarcoptes-surco',/surco|túnel/i],
  ['aedes-estadios',/cuatro|4/i]
 ])assert.doesNotMatch(tituloReto(fichaLamina(id)),clave,id);
});

test('Influenza distingue las dos funciones, el cambio menor y el salto, también en segunda vuelta',()=>{
 for(const [id,preguntas,acierto,error] of [
  ['resp-gripe-corte',['HA y NA','neuraminidasa'],'adhesión','liberación'],
  ['resp-gripe-variacion',['cambio menor','shift','deriva antigénica'],'hemaglutinina','NA']
 ]){
  const l=fichaLamina(id),e=nuevaPractica(l);
  for(const valor of preguntas)assert.ok(sugerir(valor).includes(l));
  assert.equal(corregir(l,e,rotulo(l.partes[1][0]),rotulo(l.partes[0][1])).correcto,false);
  assert.equal(corregir(l,e,rotulo(l.partes[0][0]),rotulo(l.partes[1][1])).correcto,false);
  for(const p of l.partes){
   const paso=corregir(l,e,rotulo(p[0]),rotulo(p[1]));
   assert.ok(paso.correcto&&!paso.fin);
  }
  assert.equal(segunda(l,e),l.extra[0]);
  assert.equal(corregir(l,e,error).correcto,false);
  assert.equal(corregir(l,e,acierto+' o '+error).correcto,false);
  assert.equal(corregir(l,e,acierto).fin,true);
 }
 assert.ok(!validar('Influenza B',fichaLamina('resp-gripe-variacion').partes[1][1]));
});

test('La ubicación cuenta para cada proteína, estadio y forma de los vectores',()=>{
 for(const [id,i,j] of [
  ['resp-gripe-corte',2,3],['resp-vsr-sincitio',0,1],['resp-cov-estructura',1,2],
  ['resp-adeno-capside',1,2],['triatoma-formas',0,2],['aedes-estadios',1,2],
  ['pulex-metamorfosis',2,3],['pediculus-ciclo',1,2]
 ]){
  const l=fichaLamina(id),[a,b]=[l.partes[i],l.partes[j]];
  assert.equal(validar(rotulo(a[0]),b[0]),false,id);
  assert.equal(validar(rotulo(b[0]),a[0]),false,id);
  assert.equal(validar(rotulo(a[1]),b[1]),false,id);
  assert.equal(validar(rotulo(b[1]),a[1]),false,id);
 }
 assert.ok(!validar('cuatro pares',fichaLamina('aedes-estadios').partes[1][1]));
 assert.ok(!validar('ventral',fichaLamina('ixodidae-dorso').partes[0][1]));
 assert.ok(!validar('escudo presente',fichaLamina('argasidae-dorso').partes[1][1]));
 assert.ok(!validar('saliva',fichaLamina('triatoma-formas').partes[2][1]));
 assert.ok(!validar('Paramyxoviridae',fichaLamina('resp-hmpv-rasgos').partes[0][0]));
});


test('Arbovirus y Andes tienen doce puntos con ilustraciones y claves independientes',()=>{
 const dibujos=new Set();
 for(const id of ['dengue-inmunidad','amarilla-fases','zika-vias','andes-pulmon']){
  const l=fichaLamina(id);
  assert.equal(typeof l.dibujar,'function',id);
  const completado=[true,true,true];
  const oculto=figura(l,completado,-1,false);
  dibujos.add(oculto);
  assert.deepEqual(nombresAccesibles(oculto),['Zona 1','Zona 2','Zona 3'],id);
  assert.deepEqual([...oculto.matchAll(/<text\b[^>]*>([^<]*)<\/text>/g)].map(m=>m[1]),['1','2','3'],id);
  l.partes.forEach((p,i)=>{
   const svg=figura(l,completado.map((_,j)=>j===i),i,true);
   assert.equal(nombresAccesibles(svg)[i],'Zona '+(i+1)+', '+rotulo(p[0]),id);
   assert.match(svg,/stroke-width=/);
  });
 }
 assert.equal(dibujos.size,4);
 const amarilla=fichaLamina('amarilla-fases');
 assert.match(figura(amarilla,[true,true,true],-1,true),/stroke-dasharray="11 9"/);
 assert.match(amarilla.partes[2][6],/posibilidad/);
 assert.ok(!validar('mismo serotipo',fichaLamina('dengue-inmunidad').partes[1][1]));
 assert.ok(!validar('mosquito',fichaLamina('zika-vias').partes[0][1]));
 assert.ok(!validar('disminuye',fichaLamina('andes-pulmon').partes[2][1]));
});
