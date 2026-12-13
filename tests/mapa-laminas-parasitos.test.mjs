import test from 'node:test';
import assert from 'node:assert/strict';
import {laminas} from '../dist/mapa-laminas-parasitos.js';
import {sugerir,validar,rotulo,fichaLamina} from '../dist/mapa-laminas-datos.js';
import {figura} from '../dist/mapa-laminas-figura.js';

test('los 16 ejercicios de parásitos mantienen su inventario y sus 60 zonas',()=>{
 assert.equal(laminas.length,16);
 assert.equal(laminas.flatMap(l=>l.partes).length,60);
 for(const l of laminas){
  assert.deepEqual(fichaLamina(l.id).partes,l.partes);
  assert.ok(sugerir(l.claves[0]).some(t=>t.id===l.id),l.id);
  assert.match(l.fuente,/GP Cursada/);
 }
});

test('los dibujos muestran solo las zonas ganadas y al ocultar quedan números sin soluciones',()=>{
 const especiales=laminas.filter(l=>l.dibujar);
 assert.equal(especiales.length,16);
 for(const l of especiales){
  for(let n=0;n<=l.partes.length;n++){
   const avance=l.partes.map((_,i)=>i<n);
   for(const mostrar of [true,false]){
    const svg=figura(l,avance,n,mostrar);
    const zonas=[...svg.matchAll(/data-part="(\d+)"/g)].map(m=>Number(m[1]));
    assert.deepEqual(zonas.sort((a,b)=>a-b),l.partes.map((_,i)=>i),l.id);
    for(const [i,p] of l.partes.entries()){
     const visible=mostrar&&avance[i],nombre=rotulo(p[0]);
     assert.equal(svg.includes('>'+nombre+'</text>'),visible,l.id+' '+i);
     assert.equal(svg.includes('aria-label="Zona '+(i+1)+(visible?' · '+nombre:'')+'"'),true,l.id+' '+i);
     if(!visible)assert.ok(svg.includes('>'+(i+1)+'</text>'),l.id);
    }
    assert.doesNotMatch(svg,/NaN|Infinity|undefined|<image|<script|<foreignObject|onload=/i,l.id);
   }
  }
 }
});

test('el rasgo se interpreta en el contexto de cada estructura, incluso si pregunta qué falta',()=>{
 const pares=[
  ['trichuris-rasgos',0,'uno en cada polo','dos en cada polo'],
  ['ancylostoma-boca',0,'dos pares','cuatro pares'],
  ['necator-ciclo',3,'placas cortantes','dientes'],
  ['strongyloides-autoinfeccion',3,'larva filariforme','larva rabditiforme'],
  ['triquina-ciclo',1,'cuatro mudas','dos mudas'],
  ['loffler-helmintos',1,'dientes','placas cortantes'],
  ['taenia-anatomia',1,'dos hileras de ganchos','sin ganchos'],
  ['taenia-anatomia',2,'sin ganchos','tiene ganchos'],
  ['taenia-vias',0,'cisticerco','huevo'],
  ['taenia-vias',1,'huevo','cisticerco'],
  ['hidatide-corte',1,'sin células','celular'],
  ['hidatide-corte',3,'germinativa','cuticular'],
  ['toxo-estadios',1,'bradizoítos','esporozoítos'],
  ['toxo-estadios',2,'esporozoítos','bradizoítos'],
  ['cruzi-formas',1,'posterior al núcleo','anterior al núcleo'],
  ['cruzi-formas',2,'anterior','posterior'],
  ['giardia-formas',2,'4 pares','4 flagelos'],
  ['giardia-formas',3,'4 núcleos','dos núcleos'],
  ['ascaris-migracion',1,'vena porta','vena cava'],
  ['ascaris-migracion',2,'ventrículo derecho','ventrículo izquierdo'],
  ['enterobius-graham',3,'cinta adhesiva','materia fecal']
 ];
 for(const [id,i,si,no] of pares){
  const pool=fichaLamina(id).partes[i][1];
  assert.ok(validar(si,pool),id+' '+si);
  assert.ok(!validar(no,pool),id+' '+no);
  assert.ok(!validar(si+' o '+no,pool),id);
 }
 assert.match(fichaLamina('taenia-anatomia').partes[2][6],/carece de rostelo y de ganchos/);
});

test('segunda vuelta sobre huéspedes, fases, diagnóstico e infectividad sin reemplazar las zonas',()=>{
 const ejercicios={
  'equinococo-estadios':[['intermediario accidental','definitivo']],
  'taenia-vias':[['definitivo','intermediario accidental']],
  'toxo-estadios':[['felinos','humanos']],
  'cruzi-formas':[['mamíferos','vinchuca'],['vinchuca','humano']],
  'cruzi-evidencia':[['métodos directos','indirectos'],['de la madre','del bebé']],
  'giardia-formas':[['quiste maduro','trofozoíto']],
  'ascaris-migracion':[['fase larvaria','fase adulta']],
  'enterobius-graham':[['en los pliegues perianales','en las heces']]
 };
 for(const [id,casos] of Object.entries(ejercicios)){
  const l=fichaLamina(id);
  assert.equal(l.extra.length,casos.length,id);
  for(const [i,[respuesta,error]] of casos.entries()){
   const e=l.extra[i];
   assert.ok(l.partes[e.zona]&&e.pregunta&&e.pista,id);
   for(const v of [respuesta,...e.respuesta.split('|')])assert.ok(validar(v,e.respuesta),id+' '+v);
   assert.ok(!validar(error,e.respuesta),id);
   assert.ok(!validar(respuesta+' o '+error,e.respuesta),id);
  }
 }
});
