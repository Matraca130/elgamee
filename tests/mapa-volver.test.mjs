import test from 'node:test';
import assert from 'node:assert/strict';
import {navegacionMapa} from '../dist/mapa-volver.js';

const tablero={clientWidth:1050,clientHeight:800};

test('Volver recorre fichas sin restaurar una copia ni tocar apuntes nuevos',()=>{
 const nav=navegacionMapa();
 const libro={pages:[{id:'trichuris'},{id:'ascaris'},{id:'otra'}],current:'otra'};
 const vista={x:105,y:210,z:1.35};
 nav.guardarFicha('trichuris','huevos',vista,tablero);
 nav.guardarFicha('ascaris','adulto',null,tablero);
 vista.x=0;
 libro.pages[0].nota='Edición de otra pestaña';
 const antes=structuredClone(libro);
 const primera=nav.volver(libro,tablero);
 assert.equal(primera.id,'ascaris');
 assert.equal(primera.vista,null);
 const segunda=nav.volver(libro,tablero);
 assert.equal(segunda.id,'trichuris');
 assert.equal(segunda.elegido,'huevos');
 assert.deepEqual(segunda.vista,{x:105,y:210,z:1.35});
 assert.deepEqual(libro,antes);
 assert.deepEqual(nav.volver(libro,tablero),{tipo:'lista'});
});

test('Volver abre primero el catálogo o los resultados con el filtro y la posición anteriores',()=>{
 const libro={current:'b',pages:[{id:'a'},{id:'b'}]};
 for(const origen of [{tipo:'personajes'},{tipo:'lista',texto:'Ascaris',scroll:72},{tipo:'busqueda',texto:'adulto',scroll:120}]){
  const nav=navegacionMapa();
  nav.guardarFicha('a',null,null,tablero);
  nav.registrar(origen);
  assert.deepEqual(nav.volver(libro,tablero),origen);
  assert.equal(nav.volver(libro,tablero).id,'a');
  assert.equal(nav.volver(libro,tablero).tipo,'lista');
 }
});

test('Volver omite la ficha actual y las eliminadas y vuelve a encuadrar al cambiar de pantalla',()=>{
 const nav=navegacionMapa();
 const libro={current:'a',pages:[{id:'a'},{id:'otra'}]};
 for(const id of ['otra','eliminada','a'])nav.guardarFicha(id,null,{x:490,y:310,z:1},tablero);
 const destino=nav.volver(libro,{clientWidth:370,clientHeight:720});
 assert.equal(destino.id,'otra');
 assert.equal(destino.vista,null);
 assert.equal(nav.volver(libro,tablero).tipo,'lista');
});
