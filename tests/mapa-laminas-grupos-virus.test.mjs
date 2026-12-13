import test from 'node:test';
import assert from 'node:assert/strict';
import {dibujosVirus} from '../dist/mapa-laminas-grupos-virus.js';
import {laminas} from '../dist/mapa-laminas-grupos.js';

test('cuatro agrupaciones de virus, once zonas con texto y acceso solo al ganar',()=>{
 const ejercicios=Object.entries(dibujosVirus);
 assert.equal(ejercicios.length,4);
 let puntos=0;
 for(const [id,dibujar] of ejercicios){
  const l=laminas.find(l=>l.id===id);
  puntos+=l.partes.length;
  for(let mascara=0;mascara<2**l.partes.length;mascara++){
   const done=l.partes.map((_,i)=>!!(mascara&(1<<i)));
   for(const mostrar of [true,false]){
    const svg=dibujar(done,0,mostrar);
    assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|onload=|<image|<foreignObject/i);
    assert.equal((svg.match(/data-part=/g)||[]).length,l.partes.length);
    for(const [i,p] of l.partes.entries()){
     const nombre=p[0].split('|')[0],ver=mostrar&&done[i];
     assert.ok(svg.includes('aria-label="Zona '+(i+1)+(ver?' · '+nombre:'')+'"'),id);
     assert.ok(svg.includes('>'+(i+1)+'</text>'),id);
     assert.equal(svg.includes('>'+nombre+'</text>'),ver,id+' '+i);
    }
   }
  }
 }
 assert.equal(puntos,11);
});
