import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,find,layout,makeNode} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';

const filas=['Uno','Dos','Tres','Cuatro'].map(titulo=>({titulo}));
const medidas=p=>new Map(p.nodes.map((n,i)=>[n.id,{w:72+i*53%142,h:n.note?136:44+i*13%42}]));
const posicion=(g,n)=>{const q=g.map.get(n.id);return [q.x,q.y]};
function comprobar(g,ancla){
 const etapas=ancla.ciclo.etapas.map(({id})=>g.map.get(id));
 assert.deepEqual(g.map.get(ancla.id).kids.slice(0,etapas.length).map(q=>q.n.id),etapas.map(q=>q.n.id));
 for(const [i,q] of etapas.entries()){
  assert.equal(q.etapa,i+1);
  assert.equal(q.x,etapas[0].x);
  assert.equal(q.n.side,etapas[0].n.side);
  assert.ok(g.bounds.left<=q.x-q.w/2-30&&g.bounds.right>=q.x+q.w/2+30);
  const prev=etapas[i-1];
  if(prev)assert.ok(q.y-prev.y-(q.h+prev.h)/2>=30);
 }
 for(const [i,q] of g.visible.entries())for(const r of g.visible.slice(i+1)){
  assert.ok(Math.abs(q.x-r.x)>=(q.w+r.w)/2||Math.abs(q.y-r.y)>=(q.h+r.h)/2,q.n.title+' / '+r.n.title);
 }
}
for(const compact of [false,true]){
 const pantalla=compact?'celular':'escritorio';
 test('Una columna continua entre temas normales, con notas, inserciones y subramas en '+pantalla,()=>{
  const p=page('Inicio'),raiz=rootOf(p);
  makeNode(p,raiz,'Otro tema');
  const ancla=makeNode(p,raiz,'Ciclo');
  makeNode(p,raiz,'Tema inferior');
  makeNode(p,ancla,'Información');
  const [uno,dos,tres]=agregarEtapas(p,ancla,filas);
  find(p,dos).note='Nota larga';
  agregarEtapas(p,ancla,[{titulo:'Entre dos y tres'}],dos);
  const rama=makeNode(p,find(p,tres),'Rama');
  for(let i=0;i<3;i++)makeNode(p,rama,'Detalle '+i);
  const antes=structuredClone(p),sizes=medidas(p);
  const g=layout(p,sizes,compact);
  comprobar(g,ancla);
  if(compact){
   const a=g.map.get(ancla.id),b=g.map.get(uno);
   assert.equal(a.x,b.x);
   assert.ok(b.y-a.y-(a.h+b.h)/2>=30);
  }
  assert.deepEqual(p,antes);
  ancla.collapsed=true;
  const cerrado=layout(p,sizes,compact);
  assert.ok(!cerrado.visible.some(q=>q.etapa||q.n===rama));
  assert.equal(cerrado.map.get(ancla.id).kids.length,0);
 });
 test('Las etapas de la raíz se mantienen en el mismo lado, sin cambiar sus datos en '+pantalla,()=>{
  const p=page('Recorrido'),raiz=rootOf(p);
  const [uno,dos,tres]=agregarEtapas(p,raiz,filas,'','cerrado');
  find(p,dos).route={exit:'top',style:'z'};
  makeNode(p,find(p,tres),'Detalle');
  makeNode(p,raiz,'Otro tema');makeNode(p,raiz,'Otro más');
  const antes=structuredClone(p),g=layout(p,medidas(p),compact);
  comprobar(g,raiz);
  assert.equal(g.map.get(uno).x===g.map.get(raiz.id).x,compact);
  assert.deepEqual(p,antes);
 });
 test('Ciclo anidado con rutas manuales y arrastre independiente en '+pantalla,()=>{
  const p=page('Inicio'),tema=makeNode(p,rootOf(p),'Tema'),ancla=makeNode(p,tema,'Ciclo');
  const [uno,dos,tres]=agregarEtapas(p,ancla,filas);
  const etapa=find(p,dos);
  const nota=makeNode(p,etapa,'Detalle','',{route:{exit:'top',style:'straight'}});
  const otro=makeNode(p,tema,'Otro','',{route:{exit:'bottom',style:'z'}});
  const sizes=medidas(p),g=layout(p,sizes,compact);
  comprobar(g,ancla);
  assert.ok(g.map.get(nota.id).y<g.map.get(dos).y);
  assert.ok(g.map.get(otro.id).y>g.map.get(tema.id).y);
  Object.assign(etapa,{dx:42,dy:23});
  const movido=layout(p,sizes,compact);
  for(const n of [tema,ancla,find(p,uno),find(p,tres),otro])assert.deepEqual(posicion(movido,n),posicion(g,n));
  for(const n of [etapa,nota]){
   const [x,y]=posicion(g,n);
   assert.deepEqual(posicion(movido,n),[x+42,y+23]);
  }
 });
}
