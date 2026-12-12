import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,removeBranch,copyPage,copyBranch,readBook,setOlvido,tieneOlvido} from '../dist/mapa-modelo.js';
import {guardarError,quitarError,vincularCorreccion} from '../dist/mapa-errores.js';
import {importarPaginas} from '../dist/mapa-unificar.js';
import {studyBackup} from '../dist/mapa-tempo-paginas.js';

const libro=p=>({v:1,current:p.id,pages:[p]});
function ejemplo(){
 const p=page('Prueba'),a=makeNode(p,rootOf(p),'Inicial','Nota'),b=makeNode(p,a,'Correcta');
 return {p,a,b};
}

test('vincular mantiene el intento, el destino y las marcas de estudio independientes',()=>{
 const {p,a,b}=ejemplo(),destino=structuredClone(b);
 a.forgot=a.completo=true;
 setOlvido(p,a,true);
 guardarError(a,'title','Segundo intento');
 vincularCorreccion(a,b);
 guardarError(a,'note','Nota corregida');
 assert.deepEqual(b,destino);
 assert.equal(a.title,'Correcta');
 assert.deepEqual(a.errorInicial,{title:'Inicial',note:'Nota'});
 assert.equal(a.correccionId,b.id);
 assert.ok(a.forgot&&a.completo&&tieneOlvido(p,a));
 assert.deepEqual(p.links,[]);
 quitarError(a,'note');
 assert.equal(a.correccionId,b.id);
 b.title='Otro nombre';
 assert.equal(a.title,'Correcta');
 vincularCorreccion(a,rootOf(p));
 assert.equal(a.correccionId,rootOf(p).id);
 assert.equal(a.errorInicial.title,'Inicial');
 guardarError(a,'title','A mano');
 assert.ok(!('correccionId' in a));
 vincularCorreccion(a,b);
 quitarError(a,'title');
 assert.ok(!('correccionId' in a));
 assert.equal(a.title,'Otro nombre');
});

test('no se escriben vínculos consigo mismo ni a palabras inválidas, pendientes o iguales al primer intento',()=>{
 const {a,b}=ejemplo();
 vincularCorreccion(a,b);
 const antes=structuredClone(a);
 for(const destino of [a,null,{}, {...b,id:'<x>'},{...b,title:' '},{...b,title:'x'.repeat(121)},
  {...b,title:'Inicial'},{...b,errorInicial:{title:b.title}}]){
  assert.throws(()=>vincularCorreccion(a,destino));
  assert.deepEqual(a,antes);
 }
});

test('importar o copiar ambos extremos recupera el vínculo local. Copiar solo el origen conserva ambas respuestas',()=>{
 const {p,a,b}=ejemplo();
 vincularCorreccion(a,b);
 const copia=copyPage(p,'Otra','all'),otra=page('Destino');
 copyBranch(p,a.id,otra,rootOf(otra));
 for(const hoja of [copia,otra]){
  assert.equal(hoja.nodes[1].correccionId,hoja.nodes[2].id);
  assert.notEqual(hoja.nodes[2].id,b.id);
 }
 const {novas}=importarPaginas(libro(page('Otra ficha')),studyBackup(libro(p)));
 assert.equal(novas[0].nodes[1].correccionId,b.id);
 vincularCorreccion(a,rootOf(p));
 const aislada=copyBranch(p,a.id,otra,rootOf(otra));
 assert.ok(!('correccionId' in aislada));
 assert.equal(aislada.title,'Prueba');
 assert.equal(aislada.errorInicial.title,'Inicial');
});

test('eliminar una rama o importar una referencia inválida preserva las dos hojas sin enlaces rotos',()=>{
 const {p,a,b}=ejemplo();
 const hijo=makeNode(p,b,'Detalle');
 vincularCorreccion(a,hijo);
 removeBranch(p,b.id);
 assert.ok(!('correccionId' in a));
 assert.equal(a.title,'Detalle');
 assert.equal(a.errorInicial.title,'Inicial');
 for(const id of [a.id,hijo.id,['x'],true,null]){
  a.correccionId=id;
  const recuperado=readBook(libro(p)).pages[0].nodes[1];
  assert.ok(!('correccionId' in recuperado));
  assert.equal(recuperado.title,'Detalle');
  assert.equal(recuperado.errorInicial.title,'Inicial');
 }
 a.correccionId=rootOf(p).id;
 delete a.errorInicial;
 assert.ok(!('correccionId' in readBook(libro(p)).pages[0].nodes[1]));
});

import {inicioCorreccion,revisarOrigen} from '../dist/mapa-correccion.js';
import {hojasError} from '../dist/mapa-errores-panel.js';
test('la selección es temporal y se revalida la palabra al guardar, aunque otra pestaña recargue el mapa',()=>{
 const {p,a,b}=ejemplo(),antes=structuredClone(p),inicio=inicioCorreccion(p,a);
 assert.deepEqual(p,antes);
 assert.equal(revisarOrigen(p,inicio),a);
 assert.equal(revisarOrigen({...p,id:'otra'},inicio),null);
 a.note='Otro dato';
 assert.equal(revisarOrigen(p,inicio),a);
 a.title='Cambio externo';
 assert.equal(revisarOrigen(p,inicio),null);
 a.title='Inicial';
 guardarError(a,'title','Inicial');
 assert.equal(revisarOrigen(p,inicio),null);
 vincularCorreccion(a,b);
 const ligada=inicioCorreccion(p,a);
 const copia=readBook(libro(p)).pages[0];
 assert.equal(revisarOrigen(copia,ligada),copia.nodes[1]);
 delete a.correccionId;
 assert.equal(revisarOrigen(p,ligada),null);
});
test('el acceso a la referencia aparece solo junto a una corrección vinculada y escapa el título',()=>{
 const {a,b}=ejemplo(),esc=s=>s.replaceAll('<','&lt;').replaceAll('"','&quot;');
 vincularCorreccion(a,b);
 b.title='"><img>';
 const html=hojasError(a,'title',esc,b);
 assert.match(html,/Correcta.*cor-vinculo.*&quot;>&lt;img>.*Inicial/);
 assert.doesNotMatch(html,/<img>/);
 assert.doesNotMatch(hojasError(a,'title',esc),/cor-vinculo/);
 guardarError(a,'note','Completa');
 assert.doesNotMatch(hojasError(a,'note',esc,b),/cor-vinculo/);
});
