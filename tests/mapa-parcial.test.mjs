import assert from 'node:assert/strict';
import test from 'node:test';
import {bloques,crearSorteo,mezclar,puntos} from '../dist/mapa-parcial-banco.js';
import {aulas} from '../dist/mapa-aulas.js';
import {entradas,cargarTema} from '../dist/mapa-curso-indice.js';
import {sistemas,resolverCaso} from '../dist/mapa-simular-datos.js';

test('El simulacro plantea veinte casos de desarrollo con cuatro criterios independientes',()=>{
 const casos=bloques.flat();
 assert.equal(new Set(casos.map(c=>c.situacion)).size,20);
 for(const c of casos){
  assert.equal(c.criterios.length,4);
  assert.equal(new Set(c.criterios).size,4);
  for(const texto of [c.tema,c.fuente,c.situacion,c.consigna,...c.criterios])assert.ok(texto.trim());
 }
 for(let m=0;m<16;m++){
  const marcas=[1,2,4,8].map(b=>Boolean(m&b));
  assert.equal(puntos(marcas),[...m.toString(2)].filter(x=>x==='1').length*.5);
 }
});

test('Cada turno combina cinco bloques y agota el banco antes de repetir una consigna',()=>{
 for(const azar of [()=>0,()=>.42,()=>.9999,Math.random]){
  const sortear=crearSorteo(azar);
  for(let vuelta=0;vuelta<2;vuelta++){
   const vistos=new Set();
   for(let i=0;i<4;i++){
    const turno=sortear();
    assert.equal(turno.length,5);
    for(const b of bloques)assert.equal(turno.filter(c=>b.includes(c)).length,1);
    for(const c of turno){assert.ok(!vistos.has(c));vistos.add(c)}
   }
   assert.equal(vistos.size,20);
  }
 }
});

test('El orden de las opciones puede cambiar sin alterar las respuestas de las aulas y los simuladores',async()=>{
 let casos=0;
 for(const azar of [()=>0,()=>.5,()=>.99]){
  const original=[0,1,2],orden=mezclar(original,azar);
  assert.deepEqual(original,[0,1,2]);
  assert.deepEqual([...orden].sort(),original);
  for(const p of aulas.flatMap(a=>a.passos)){
   const lista=orden.map(i=>p.opcoes[i]);
   assert.equal(lista[orden.indexOf(p.correta)],p.opcoes[p.correta]);
  }
  for(const tema of entradas.keys()){
   const grupos=sistemas[tema]||(await cargarTema(tema)).grupos;
   for(const g of grupos)for(const [i,c] of g.casos.entries()){
    const validas=orden.filter(j=>resolverCaso(g,i,j).acierto);
    assert.deepEqual(validas,[c.correcta]);casos++;
   }
  }
 }
 assert.equal(casos,414*3);
});
