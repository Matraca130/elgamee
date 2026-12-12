import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,makeNode,page,rootOf,readRoute} from '../dist/mapa-modelo.js';
import {elegirSalida} from '../dist/mapa-auto-salida.js';
import {separarMapa,radio} from '../dist/mapa-espacio.js';

function ejemplo(compact=false,side=-1){
 const p=page('Ascaris'),root=rootOf(p);
 const topic=makeNode(p,root,'Morfología','',{side});
 const parent=makeNode(p,topic,'huevo');
 function medir(){
  const sizes=new Map(p.nodes.map(n=>[n.id,{
   w:n===root||n===topic?180:n===parent&&p.nodes.some(s=>s.parent===n.id)?45:compact?178:214,
   h:n===root?192:compact?42:50
  }]));
  return layout(p,sizes,compact);
 }
 return {p,root,topic,parent,compact,medir};
}
function superpuestos(a,b){
 return Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2;
}

test('Sin mediciones o al crear un tema central se respeta el reparto de la página',()=>{
 const {p,root,parent,medir}=ejemplo();
 const graph=medir();
 assert.equal(elegirSalida(),undefined);
 const node=makeNode(p,root,'Ciclo');
 assert.equal(elegirSalida({p,parent:root,node,graph}),undefined);
 assert.equal(elegirSalida({p,parent,node:makeNode(p,parent,'corticado')}),undefined);
 assert.equal(elegirSalida({p,parent,node:p.nodes.at(-1),graph:{map:new Map()}}),undefined);
});

test('Corticado y descorticado comparten la salida de huevo al pegarse juntos',()=>{
 for(const compact of [false,true])for(const side of [-1,1]){
  const {p,parent,medir}=ejemplo(compact,side);
  const graph=medir();
  for(const title of ['corticado','descorticado']){
   const node=makeNode(p,parent,title);
   assert.equal(elegirSalida({p,parent,node,graph,compact}),undefined);
  }
  const [a,b]=medir().map.get(parent.id).kids;
  assert.equal(a.x,b.x);
  assert.ok(!superpuestos(a,b));
 }
});

test('Una etiqueta movida a mano bloquea el lateral, y en el teléfono se evita volver al tema superior',()=>{
 for(const compact of [false,true])for(const side of [-1,1]){
  const {p,parent,medir}=ejemplo(compact,side);
  makeNode(p,parent,'corticado','',{dy:compact?54:71});
  const graph=medir();
  const node=makeNode(p,parent,'descorticado');
  const before=structuredClone({p,graph});
  assert.ok(superpuestos(...medir().map.get(parent.id).kids));
  const route=elegirSalida({p,parent,node,graph,compact});
  assert.deepEqual(route,{exit:compact?'bottom':'top',style:'straight'});
  assert.deepEqual({p,graph},before);
  node.route=route;
  const {map,visible}=medir();
  const b=map.get(node.id);
  assert.ok(!visible.some(q=>q!==b&&superpuestos(q,b)));
 }
});

test('Un lote largo usa el espacio libre y solo guarda trazos válidos',()=>{
 for(const compact of [false,true]){
  const {p,parent,medir}=ejemplo(compact);
  const graph=medir();
  for(let i=0;i<9;i++){
   const node=makeNode(p,parent,'Palabra '+i);
   const route=elegirSalida({p,parent,node,graph,compact});
   if(route){
    assert.deepEqual(readRoute(route),route);
    node.route=route;
   }
  }
  assert.ok(p.nodes.some(n=>n.route));
  const {visible}=medir();
  for(const a of visible)assert.ok(!visible.some(b=>b!==a&&superpuestos(a,b)));
 }
});

test('Una etiqueta de varias líneas busca otra salida cuando el espacio lateral es estrecho en el móvil',()=>{
 for(const side of [-1,1]){
  const {p,parent,medir}=ejemplo(true,side);
  makeNode(p,parent,'Anterior','',{dy:95,dx:-122*side});
  const graph=medir(),node=makeNode(p,parent,'corticado');
  const config={p,parent,node,graph,compact:true};
  assert.deepEqual(elegirSalida(config),{exit:side<0?'right':'left',style:'straight'});
  node.title='Una palabra '.repeat(10);
  const before=structuredClone(p);
  assert.deepEqual(elegirSalida(config),{exit:'bottom',style:'straight'});
  assert.deepEqual(p,before);
 }
});

test('Se puede continuar una familia de curvas sin modificar el trazo anterior',()=>{
 for(const side of [-1,1]){
  const {p,parent,medir}=ejemplo(false,side),exit=side<0?'left':'right';
  makeNode(p,parent,'Anterior','',{dx:-122*side,route:{exit,style:'curve'}});
  const graph=medir(),node=makeNode(p,parent,'corticado');
  const before=structuredClone(p);
  assert.deepEqual(elegirSalida({p,parent,node,graph}),{exit,style:'curve'});
  assert.deepEqual(p,before);
 }
});

test('Se elige una Z para alcanzar la salida libre junto a una hermana ya desplazada',()=>{
 const {p,parent,medir}=ejemplo(false,1);
 makeNode(p,parent,'Anterior','',{dy:205,route:{exit:'top',style:'straight'}});
 const graph=medir(),node=makeNode(p,parent,'Una palabra '.repeat(10));
 const config={p,parent,node,graph};
 assert.deepEqual(elegirSalida(config),{exit:'top',style:'z'});
 // Tras un arrastre manda el cálculo automático de mapa-recorrido.
 node.dx=15;
 assert.equal(elegirSalida(config),undefined);
});

test('La misma Z a la izquierda volvería al centro y se prefiere la salida inferior libre',()=>{
 const {p,parent,medir}=ejemplo();
 makeNode(p,parent,'Anterior','',{dy:205,route:{exit:'top',style:'straight'}});
 const graph=medir(),node=makeNode(p,parent,'Una palabra '.repeat(10));
 assert.deepEqual(elegirSalida({p,parent,node,graph}),{exit:'bottom',style:'straight'});
});

test('Al añadir palabras sucesivas el final de la fila no vuelve al centro',()=>{
 for(const compact of [false,true])for(const side of [-1,1]){
  const {p,parent,medir}=ejemplo(compact,side);
  let graph=separarMapa(medir(),compact);
  for(let i=1;i<=12;i++){
   const node=makeNode(p,parent,'Palabra '+i);
   const salida=elegirSalida({p,parent,node,graph,compact});
   if(salida)node.route=salida;
   graph=separarMapa(medir(),compact);
   const centro=graph.visible[0],a=graph.map.get(parent.id);
   for(const b of a.kids){
    assert.ok(radio(b,centro)>radio(a,centro),b.n.title+' vuelve al centro en el paso '+i);
    assert.ok(!graph.visible.some(q=>q!==b&&superpuestos(q,b)));
   }
  }
 }
});
