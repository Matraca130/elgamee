import test from 'node:test';
import assert from 'node:assert/strict';
import {masasPorRama,nuevosEstallidos} from '../dist/mapa-ramas-galacticas.js';

const centro={id:'raiz',parent:null};
const cadena=(rama,n)=>Array.from({length:n},(_,i)=>({
 id:i?rama+i:rama,parent:i>1?rama+(i-1):i?rama:centro.id
}));

test('La masa incluye cada tema y todos sus descendientes, con sectores por orden de temas',()=>{
 const [a,b,c]=cadena('a',3);
 const nodos=[centro,c,...cadena('z',2),a,{id:'otra',parent:a.id},b,
  ...cadena('x',1),...cadena('y',1),...cadena('w',1)];
 assert.deepEqual(masasPorRama(nodos),[
  {id:'z',sector:0,masa:2},{id:'a',sector:1,masa:4},{id:'x',sector:2,masa:1},
  {id:'y',sector:3,masa:1},{id:'w',sector:0,masa:1}
 ]);
});

test('Un Big Bang requiere diez palabras en una sola rama y sólo ocurre al cruzar el umbral',()=>{
 const contar=(a,b)=>masasPorRama([centro,...cadena('a',a),...cadena('b',b)]);
 const antes=contar(9,9),diez=contar(10,9),mas=contar(12,11);
 assert.deepEqual(nuevosEstallidos([],antes),[]);
 assert.deepEqual(nuevosEstallidos(undefined,mas),[]);
 assert.deepEqual(nuevosEstallidos(antes,diez),[diez[0]]);
 assert.deepEqual(nuevosEstallidos(diez,mas),[mas[1]]);
 assert.deepEqual(nuevosEstallidos(antes,mas),mas);
 assert.deepEqual(nuevosEstallidos(mas,[mas[1],mas[0]]),[]);
 assert.deepEqual(nuevosEstallidos(mas,antes),[]);
});

test('Los ciclos, duplicados y huérfanos quedan fuera del conteo',()=>{
 assert.deepEqual(masasPorRama([]),[]);
 assert.deepEqual(masasPorRama([centro]),[]);
 const nodes=[centro,...cadena('tema',2),{id:'tema',parent:'tema1'},
  {id:'solo',parent:'solo'},{id:'c',parent:'d'},{id:'d',parent:'c'},
  {id:'e',parent:'c'},{id:'f',parent:'ausente'},{id:'raiz',parent:'tema'}];
 assert.deepEqual(masasPorRama(nodes),[{id:'tema',sector:0,masa:2}]);
});

test('El conteo alcanza las hojas profundas incluso si no están en la muestra del cielo',()=>{
 const nodos=[centro,...cadena('a',15000).reverse()];
 assert.deepEqual(masasPorRama(nodos),[{id:'a',sector:0,masa:15000}]);
});
