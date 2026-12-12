import test from 'node:test';
import assert from 'node:assert/strict';
import {borradoDoble,teclaBorrar} from '../dist/mapa-borrar.js';
import {page,rootOf,makeNode,removeBranch} from '../dist/mapa-modelo.js';

function mapa(t){
 t.mock.timers.enable({apis:['setTimeout']});
 const p=page('Ascaris'),raiz=rootOf(p),rama=makeNode(p,raiz,'Morfología');
 const huevo=makeNode(p,rama,'huevo'),hoja=makeNode(p,huevo,'corticado');
 const otra=makeNode(p,raiz,'Hospedadores');
 rama.collapsed=true;
 p.links.push({a:hoja.id,b:otra.id});
 const avisos=[],borrados=[];
 const limpiar=t.mock.fn();
 const acciones=borradoDoble({
  avisar:(n,cantidad,control)=>avisos.push([n,cantidad,control]),
  limpiar,
  borrar:(actual,n)=>{borrados.push([actual,n]);removeBranch(actual,n.id)}
 });
 return {p,raiz,rama,huevo,hoja,otra,avisos,borrados,limpiar,...acciones};
}

test('Delete avisa cuántos descendientes tiene la rama plegada y la segunda pulsación la elimina',t=>{
 const {p,raiz,rama,otra,avisos,borrados,pulsar}=mapa(t);
 const antes=structuredClone(p);
 pulsar(p,rama,'Delete');
 assert.deepEqual(p,antes);
 assert.deepEqual(avisos,[[rama,2,'Delete']]);
 assert.equal(borrados.length,0);
 pulsar(p,rama,'Delete');
 assert.deepEqual(borrados,[[p,rama]]);
 assert.deepEqual(p.nodes,[raiz,otra]);
 assert.deepEqual(p.links,[]);
});

for(const control of ['Backspace','papelera']){
 test(control+' dos veces borra solo la palabra elegida y conserva su padre',t=>{
  const {p,huevo,hoja,avisos,borrados,pulsar}=mapa(t);
  pulsar(p,hoja,control);
  assert.deepEqual(avisos,[[hoja,0,control]]);
  assert.equal(borrados.length,0);
  pulsar(p,hoja,control);
  assert.deepEqual(borrados,[[p,hoja]]);
  assert.ok(p.nodes.includes(huevo));
  assert.ok(!p.nodes.includes(hoja));
 });
}

test('Cambiar de palabra o de control inicia una confirmación nueva',t=>{
 const {p,rama,hoja,avisos,borrados,pulsar}=mapa(t);
 pulsar(p,rama,'Delete');
 pulsar(p,hoja,'Delete');
 pulsar(p,hoja,'Backspace');
 pulsar(p,hoja,'papelera');
 assert.deepEqual(avisos,[[rama,2,'Delete'],[hoja,0,'Delete'],[hoja,0,'Backspace'],[hoja,0,'papelera']]);
 assert.equal(borrados.length,0);
 pulsar(p,hoja,'papelera');
 assert.deepEqual(borrados,[[p,hoja]]);
});

test('Una página o un nodo reemplazados no heredan la confirmación aunque conserven sus IDs',t=>{
 const {p,hoja,pulsar,borrados,avisos}=mapa(t);
 pulsar(p,hoja,'Delete');
 const otra={...p,nodes:[...p.nodes]};
 pulsar(otra,hoja,'Delete');
 const nueva={...hoja};
 otra.nodes[otra.nodes.indexOf(hoja)]=nueva;
 pulsar(otra,nueva,'Delete');
 assert.equal(borrados.length,0);
 assert.equal(avisos.length,3);
 pulsar(otra,nueva,'Delete');
 assert.equal(borrados.length,1);
 assert.equal(borrados[0][0],otra);
 assert.equal(borrados[0][1],nueva);
});

test('Ni la raíz ni una palabra que ya no existe se pueden confirmar',t=>{
 const {p,raiz,hoja,pulsar,avisos,borrados}=mapa(t);
 for(let i=0;i<2;i++)pulsar(p,raiz,'Delete');
 assert.equal(avisos.length,0);
 pulsar(p,hoja,'Delete');
 removeBranch(p,hoja.id);
 pulsar(p,hoja,'Delete');
 assert.equal(avisos.length,1);
 assert.equal(borrados.length,0);
});

test('Cancelar limpia la marca y la siguiente pulsación vuelve a avisar',t=>{
 const {p,rama,cancelar,pulsar,limpiar,avisos,borrados}=mapa(t);
 pulsar(p,rama,'Delete');
 const antes=limpiar.mock.callCount();
 cancelar();
 assert.equal(limpiar.mock.callCount(),antes+1);
 pulsar(p,rama,'Delete');
 assert.equal(avisos.length,2);
 assert.equal(borrados.length,0);
});

test('El aviso vence a los tres segundos y un temporizador anterior no cancela la selección nueva',t=>{
 const {p,rama,hoja,pulsar,limpiar,borrados,avisos}=mapa(t);
 pulsar(p,rama,'Delete');
 t.mock.timers.tick(1000);
 pulsar(p,hoja,'Delete');
 const antes=limpiar.mock.callCount();
 t.mock.timers.tick(2999);
 assert.equal(limpiar.mock.callCount(),antes);
 t.mock.timers.tick(1);
 assert.equal(limpiar.mock.callCount(),antes+1);
 pulsar(p,hoja,'Delete');
 assert.equal(avisos.length,3);
 assert.equal(borrados.length,0);
});

test('Una tecla sostenida, una combinación o la composición de texto no confirman el borrado',()=>{
 for(const key of ['Delete','Backspace']){
  assert.equal(teclaBorrar({key}),true);
  for(const flag of ['repeat','isComposing','altKey','ctrlKey','metaKey','shiftKey']){
   assert.equal(teclaBorrar({key,[flag]:true}),false,key+' con '+flag);
  }
 }
 for(const key of ['Enter','Escape','d',' '])assert.equal(teclaBorrar({key}),false);
});
