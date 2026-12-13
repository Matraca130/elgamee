import test from 'node:test';
import assert from 'node:assert/strict';
import {arrasteRamo} from '../dist/mapa-arraste.js';
import {page,makeNode,rootOf,layout,readBook} from '../dist/mapa-modelo.js';

const pos=(g,n)=>{const q=g.map.get(n.id);return [q.x,q.y]};
const mas=([x,y],dx,dy)=>[x+dx,y+dy];
for(const compact of [false,true]){
 const vista=compact?'celular':'computadora';
 test('Mover una palabra conserva el tema orientado y la posición de la rama al reabrir en '+vista,()=>{
  for(const exit of ['top','bottom','left','right']){
   const p=page('Ascaris'),raiz=rootOf(p);
   const tema=makeNode(p,raiz,'Ciclo biológico','',{route:{exit,style:'z'}});
   const entrada=makeNode(p,tema,'Entrada');
   const sizes=new Map(p.nodes.map(n=>[n.id,{w:120,h:50}]));
   const antes=layout(p,sizes,compact);
   Object.assign(entrada,{dx:48,dy:80});
   const copia=readBook({v:1,pages:[p],current:p.id}).pages[0];
   const despues=layout(copia,sizes,compact);
   assert.deepEqual(pos(despues,tema),pos(antes,tema),exit+' desplazó al padre');
   assert.deepEqual(pos(despues,entrada),mas(pos(antes,entrada),48,80),exit+' cambió la posición al soltar');
  }
 });
 test('Mover una bifurcación orientada desplaza solo su subárbol en '+vista,()=>{
  const p=page('Ascaris'),raiz=rootOf(p);
  const ciclo=makeNode(p,raiz,'Ciclo biológico','',{route:{exit:'right',style:'curve'},dx:11,dy:18});
  const entrada=makeNode(p,ciclo,'Entrada','',{route:{exit:'bottom',style:'straight'}});
  const huevo=makeNode(p,entrada,'Huevo','',{dx:-14,dy:27});
  const otro=makeNode(p,ciclo,'Otra rama','',{route:{exit:'bottom',style:'z'}});
  const sizes=new Map(p.nodes.map(n=>[n.id,{w:133,h:47}]));
  const antes=layout(p,sizes,compact);
  Object.assign(entrada,{dx:66.5,dy:-28});
  const despues=layout(p,sizes,compact);
  for(const n of [raiz,ciclo,otro])assert.deepEqual(pos(despues,n),pos(antes,n),n.title);
  for(const n of [entrada,huevo])assert.deepEqual(pos(despues,n),mas(pos(antes,n),66.5,-28),n.title);
 });
}

test('La vista compacta conserva la ubicación de las demás filas durante y después del arrastre orientado',t=>{
 const p=page('Ascaris'),raiz=rootOf(p);
 const ciclo=makeNode(p,raiz,'Ciclo biológico','',{route:{exit:'top',style:'straight'}});
 const hijo=makeNode(p,ciclo,'Entrada');
 makeNode(p,raiz,'Morfología');
 const otra=makeNode(p,raiz,'Hospedadores');
 const sizes=new Map(p.nodes.map(n=>[n.id,{w:120,h:50,el:{style:{}}}]));
 const g=layout(p,sizes,true),inicio=g.visible.map(q=>[q.x,q.y]);
 const old=Object.getOwnPropertyDescriptor(globalThis,'requestAnimationFrame');
 let dibujar;
 Object.defineProperty(globalThis,'requestAnimationFrame',{configurable:true,value:fn=>{dibujar=fn;return 1}});
 t.after(()=>old?Object.defineProperty(globalThis,'requestAnimationFrame',old):delete globalThis.requestAnimationFrame);
 const arrastre=arrasteRamo(g,ciclo,true,()=>{});
 arrastre.mover(25,300);dibujar();
 const previa=g.visible.map(q=>[q.x,q.y]);
 assert.deepEqual(pos(g,otra),inicio.at(-1));
 assert.deepEqual(pos(g,hijo),mas(inicio[2],25,300));
 arrastre.soltar();
 assert.deepEqual(layout(p,sizes,true).visible.map(q=>[q.x,q.y]),previa);
});
