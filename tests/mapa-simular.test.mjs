import test from 'node:test';
import assert from 'node:assert/strict';
import {sistemas,resolverCaso} from '../dist/mapa-simular-datos.js';
import {dibujoCaso} from '../dist/mapa-simular-arte.js';
import {dibujoHuesped} from '../dist/mapa-simular-huesped.js';
import {repasos} from '../dist/mapa-repaso-datos.js';
import {readFileSync} from 'node:fs';

test('Las 54 decisiones producen rutas causales y siempre hay una respuesta completa',()=>{
 const claves=new Set();
 const copia=structuredClone(sistemas);
 for(const [tema,grupos] of Object.entries(sistemas)){
  assert.equal(grupos.length,3);
  for(const grupo of grupos){
   assert.equal(grupo.casos.length,3);
   grupo.casos.forEach((caso,i)=>{
    assert.ok(!claves.has(caso.clave));claves.add(caso.clave);
    assert.equal(resolverCaso(grupo,i,null),null);
    const opciones=grupo.opciones.map((_,j)=>resolverCaso(grupo,i,j));
    assert.equal(opciones.length,3);
    assert.equal(opciones.filter(o=>o.acierto).length,1);
    assert.equal(new Set(opciones.map(o=>o.detalle)).size,3);
    for(const o of opciones){
     assert.ok(repasos[tema].escenas[o.escena]);
     assert.ok(o.detalle.includes(caso.razon));
     assert.deepEqual(o.ruta,[caso.entrada,caso.medio,caso.salida]);
     assert.ok(o.ruta.every(Boolean));
    }
   });
  }
 }
 assert.equal(claves.size,18);
 assert.deepEqual(sistemas,copia);
});
test('La misma elección cambia de valor con la parasitemia, la edad o el acceso del perro',()=>{
 const [dx]=sistemas.chagas;
 assert.ok(resolverCaso(dx,0,0).acierto);
 assert.ok(!resolverCaso(dx,1,0).acierto);
 assert.ok(resolverCaso(dx,2,0).parcial);
 assert.match(resolverCaso(dx,2,2).detalle,/10 meses/);
 const [h,c]=sistemas.hidatidosis;
 assert.ok(resolverCaso(h,0,1).acierto);
 assert.ok(!resolverCaso(h,2,1).acierto);
 assert.ok(resolverCaso(c,0,0).acierto);
 assert.ok(!resolverCaso(c,1,0).acierto);
 assert.match(resolverCaso(c,1,1).detalle,/ya presentes/);
});
test('Cada condición tiene una viñeta sin bucles y un dibujo estático al pausar',()=>{
 for(const [tema,dibujar] of [['chagas',dibujoCaso],['hidatidosis',dibujoHuesped]]){
  const distintas=new Set();
  for(const caso of sistemas[tema].flatMap(g=>g.casos)){
   const animado=dibujar(caso.clave,true),fijo=dibujar(caso.clave,false);
   assert.match(animado,/<svg/);
   assert.match(fijo,/<svg/);
   assert.doesNotMatch(animado,/indefinite|infinite|NaN|undefined|<script/i);
   assert.doesNotMatch(fijo,/<animate|@keyframes/i);
   distintas.add(fijo.replace(/(vc|huesped-)\d+-/g,'id-'));
  }
  assert.equal(distintas.size,9);
 }
});
test('El satélite y el gesto de la larva no se repiten por el reloj del mapa',()=>{
 const orbita=readFileSync(new URL('../dist/mapa-efeitos.css',import.meta.url),'utf8');
 assert.match(orbita,/arco-activo .pulse-orbit:after/);
 assert.doesNotMatch(orbita,/map-satellite [^}]*infinite/);
 const canto=readFileSync(new URL('../dist/mapa-termos-canto.js',import.meta.url),'utf8');
 assert.ok(canto.includes('mapa-termos-arte.js?v=sistema-1'));
});
