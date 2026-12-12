import test from 'node:test';
import assert from 'node:assert/strict';
import {rootOf,page,makeNode} from '../dist/mapa-modelo.js';
import {sugerirClaves,organizarClaves,entradaSugerida} from '../dist/mapa-claves.js';
import {fichaNueva} from '../dist/mapa-estudio.js';

test('en Ascaris se puede crear la bifurcación de huevo solo con las opciones visibles',()=>{
 const p=fichaNueva('ascaris-lumbricoides-adulto');
 assert.deepEqual(sugerirClaves(p).palabras,['huevo']);
 const [huevo]=organizarClaves(p,'huevo').added;
 const {palabras}=sugerirClaves(p);
 assert.deepEqual(palabras.slice(0,2),['corticado','descorticado']);
 for(const t of palabras.slice(0,2)){
  const r=organizarClaves(p,t);
  assert.equal(r.added[0].parent,huevo.id);
  assert.ok(!sugerirClaves(p).palabras.includes(t));
 }
 assert.deepEqual(p.memory,[]);
});

test('sugerencias de explicación y notas se deduplican sin crear ramas ni exponer otras páginas',()=>{
 const p=page('Estudio'),n=makeNode(p,rootOf(p),'Diagnóstico','PCR, ELISA y serología.');
 makeNode(p,n,'SEROLOGIA');
 p.explanation='Fiebre y PCR. FIEBRE.';
 const before=structuredClone(p);
 const {origen,palabras}=sugerirClaves(p);
 assert.equal(origen,'De tu texto');
 assert.deepEqual(palabras,['Fiebre','PCR','ELISA']);
 assert.deepEqual(p,before);
 assert.deepEqual(sugerirClaves(page('Otro')).palabras,[]);
 const lote=organizarClaves(p,palabras.join(','));
 assert.equal(lote.added.length,3);
 assert.deepEqual(sugerirClaves(p).palabras,[]);
});

test('una ficha diferente no recibe la lista de ejemplos de Ascaris',()=>{
 const p=page('Otro');p.personaje='otro-personaje';
 makeNode(p,rootOf(p),'huevo');
 assert.deepEqual(sugerirClaves(p).palabras,[]);
});

test('el texto actual tiene prioridad sobre las sugerencias de ejemplo',()=>{
 const p=page('Ascaris');
 makeNode(p,rootOf(p),'huevo');
 const r=sugerirClaves(p,'El huevo puede ser corticado o descorticado.');
 assert.deepEqual(r,{origen:'De tu texto',palabras:['corticado','descorticado']});
});

test('un clic en una variante incluye huevo solo si está sugerido en el texto y falta en el mapa',()=>{
 const p=page('Ascaris');
 const {palabras}=sugerirClaves(p,'El huevo puede ser corticado o descorticado');
 const entrada=entradaSugerida(p,'descorticado',palabras);
 assert.equal(entrada,'huevo\ndescorticado');
 const [huevo,variante]=organizarClaves(p,entrada).added;
 assert.equal(variante.parent,huevo.id);
 assert.equal(entradaSugerida(p,'corticado',palabras),'corticado');
 assert.equal(entradaSugerida(page('Tema'),'fértil',['fértil']),'fértil');
});

test('una página de otro tema con huevo no hereda ejemplos de Ascaris',()=>{
 const p=page('Otro tema');
 makeNode(p,rootOf(p),'huevo');
 assert.deepEqual(sugerirClaves(p).palabras,[]);
});
