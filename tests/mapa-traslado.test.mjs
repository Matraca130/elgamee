import test from 'node:test';
import assert from 'node:assert/strict';
import {connect,descendants,find,layout,makeNode,page,readBook,rootOf,setOlvido,uid} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {separarMapa} from '../dist/mapa-espacio.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {agruparVarias} from '../dist/mapa-reagrupar-modelo.js';
import {moverRama,trasladoConRaton} from '../dist/mapa-traslado.js';

function dibujar(p,compact=false){
 const medidas=new Map(p.nodes.map(n=>[n.id,{w:n.parent?160:180,h:n.parent?(compact?42:50):160}]));
 return separarMapa(layout(p,medidas,compact),compact);
}
const recargar=p=>readBook(JSON.parse(JSON.stringify({v:1,current:p.id,pages:[p]}))).pages[0];

test('Cambiar de rama conserva los detalles ocultos y las referencias al recargar',()=>{
 const p=page('Mapa'),r=rootOf(p),a=makeNode(p,r,'A');
 const palabra=makeNode(p,a,'Palabra','Mi nota',{forgot:true,pulse:true});
 const detalle=makeNode(p,palabra,'Detalle','',{dx:19,dy:-8});
 const b=makeNode(p,r,'B'),destino=makeNode(p,b,'Destino');
 makeNode(p,destino,'Previo');
 destino.collapsed=palabra.collapsed=true;
 p.memory.push({id:uid(),text:'Recordar',topic:palabra.id});
 setOlvido(p,detalle,true);
 connect(p,palabra.id,destino.id);
 connect(p,detalle.id,a.id);
 const ids=p.nodes.map(n=>n.id).sort();
 assert.equal(moverRama(p,palabra,destino,dibujar(p),false),destino);
 assert.equal(find(p,palabra.id),palabra);
 const copia=recargar(p),movida=find(copia,palabra.id),hijo=find(copia,detalle.id);
 assert.deepEqual(copia.nodes.map(n=>n.id).sort(),ids);
 assert.deepEqual([...descendants(copia,palabra.id)],[palabra.id,detalle.id]);
 assert.equal(movida.parent,destino.id);
 assert.equal(find(copia,destino.id).collapsed,false);
 assert.equal(movida.collapsed,true);
 assert.equal(movida.side,b.side);
 assert.equal(hijo.side,b.side);
 assert.deepEqual([hijo.dx,hijo.dy],[19,-8]);
 assert.deepEqual([movida.note,movida.forgot,movida.pulse],['Mi nota',true,true]);
 assert.deepEqual(copia.links,[{a:detalle.id,b:a.id}]);
 assert.equal(copia.memory[0].topic,palabra.id);
 assert.deepEqual(copia.olvidos,[{topic:detalle.id,text:''}]);
 assert.equal(gruposVisuais(copia.nodes).destinos.size,0);
});

test('Al soltar se reemplaza la posición anterior y se busca una salida libre',()=>{
 for(const compact of [false,true]){
  const p=page('Centro'),tema=makeNode(p,rootOf(p),'Tema'),destino=makeNode(p,tema,'Huevo');
  const previo=makeNode(p,destino,'Corticado','',{dy:compact?54:71});
  const n=makeNode(p,tema,'Descorticado','',{dx:-50,dy:45,route:{exit:'left',style:'z',hidden:true}});
  moverRama(p,n,destino,dibujar(p,compact),compact);
  assert.deepEqual([n.dx,n.dy],[0,0]);
  assert.ok(n.route&&!n.route.hidden);
  assert.equal(find(recargar(p),n.id).parent,destino.id);
  const {map}=dibujar(p,compact),a=map.get(n.id),b=map.get(previo.id);
  assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.y-b.y)>=(a.h+b.h)/2);
 }
});

test('Entrar y salir de una carpeta conserva los miembros originales y los grupos internos',()=>{
 const p=page('Mapa'),r=rootOf(p),carpeta=makeNode(p,r,'Destino');
 const extra=makeNode(p,carpeta,'Sin agrupar'),a=makeNode(p,r,'Uno'),b=makeNode(p,r,'Dos');
 agruparVarias(p,[a.id],{destino:carpeta.id});
 const interno=agruparVarias(p,[b.id],{titulo:'Interno'});
 moverRama(p,interno,carpeta,dibujar(p),false);
 const miembros=()=>gruposVisuais(recargar(p).nodes).membros;
 let lista=miembros();
 assert.equal(lista.get(interno.id).pai.id,carpeta.id);
 assert.equal(lista.get(b.id).pai.id,interno.id);
 assert.equal(lista.get(a.id).pai.id,carpeta.id);
 assert.ok(!lista.has(extra.id));
 moverRama(p,interno,r,dibujar(p),false);
 lista=miembros();
 assert.equal(interno.parent,r.id);
 assert.ok(!lista.has(interno.id));
 assert.equal(lista.get(b.id).pai.id,interno.id);
 assert.equal(lista.get(a.id).pai.id,carpeta.id);
});

test('Una referencia desactualizada, un ciclo de padres o una etapa suelta no modifican el mapa',()=>{
 const p=page('Mapa'),r=rootOf(p),a=makeNode(p,r,'A'),b=makeNode(p,r,'B');
 const ciclo=makeNode(p,a,'Secuencia'),[id]=agregarEtapas(p,ciclo,[{titulo:'Uno'},{titulo:'Dos'}],'','cerrado');
 const etapa=find(p,id),g=dibujar(p),antes=structuredClone(p);
 for(const [origen,destino] of [[r,b],[a,a],[a,etapa],[ciclo,a],[etapa,b],[{...ciclo},b],[ciclo,{...b}]]){
  assert.throws(()=>moverRama(p,origen,destino,g,false));
  assert.deepEqual(p,antes);
 }
 moverRama(p,ciclo,b,g,false);
 assert.deepEqual(find(recargar(p),ciclo.id).ciclo,find(antes,ciclo.id).ciclo);
});


function pruebaDeRaton(t){
 const p=page('Centro'),r=rootOf(p),tema=makeNode(p,r,'Original');
 const n=makeNode(p,tema,'Huevo'),detalle=makeNode(p,n,'Fértil');
 const otra=makeNode(p,r,'Otra'),corta=makeNode(p,otra,'B');
 const clases=()=>{
  const activas=new Set();
  return {add:c=>activas.add(c),remove:c=>activas.delete(c),contains:c=>activas.has(c),
   toggle:(c,valor)=>valor?activas.add(c):activas.delete(c)};
 };
 const el=n=>({dataset:{id:n.id},classList:clases(),
  closest(selector){return selector.startsWith('#nodes')?this:null},
  matches:()=>n===corta,
  querySelectorAll:()=>[{getBoundingClientRect:()=>({left:100,right:116,top:10,bottom:30})}]
 });
 const graph={map:new Map(p.nodes.map(n=>[n.id,{n,el:el(n)}]))};
 const elemento=n=>graph.map.get(n.id).el;
 const nodes={classList:clases()},hint={classList:clases(),hidden:true};
 let hit;
 const old=Object.getOwnPropertyDescriptor(globalThis,'document');
 Object.defineProperty(globalThis,'document',{configurable:true,value:{elementFromPoint:()=>hit}});
 t.after(()=>old?Object.defineProperty(globalThis,'document',old):delete globalThis.document);
 function evento(n,x=110,type='pointermove'){
  hit=n&&elemento(n);
  return {clientX:x,clientY:23,type};
 }
 const iniciar=()=>trasladoConRaton(p,n,graph,nodes,hint);
 return {p,r,tema,n,detalle,otra,corta,evento,elemento,hint,nodes,iniciar};
}

test('Un destino válido se anuncia solo sobre la palabra y se vuelve a comprobar al soltar',t=>{
 const {p,r,tema,n,detalle,otra,corta,evento,elemento,hint,nodes,iniciar}=pruebaDeRaton(t);
 const antes=structuredClone(p),g=iniciar();
 assert.ok(elemento(detalle).classList.contains('rama-en-movimiento'));
 for(const descartado of [n,detalle,tema,null]){
  g.apuntar(evento(descartado));
  assert.ok(!nodes.classList.contains('con-destino'));
 }
 g.apuntar(evento(corta,180));
 assert.ok(!nodes.classList.contains('con-destino'));
 g.apuntar(evento(corta));
 assert.ok(elemento(corta).classList.contains('group-target'));
 assert.match(hint.textContent,/Huevo.*«B»/);
 g.apuntar(evento(otra));
 assert.ok(!elemento(corta).classList.contains('group-target'));
 assert.equal(g.terminar(evento(r,110,'pointerup')),r);
 assert.ok(hint.hidden);
 assert.ok(!elemento(otra).classList.contains('group-target'));
 assert.ok(!elemento(detalle).classList.contains('rama-en-movimiento'));
 assert.deepEqual(p,antes);
});

test('Salir del destino o interrumpir el gesto elimina la vista previa sin cambiar el libro',t=>{
 const {p,otra,evento,elemento,hint,nodes,iniciar}=pruebaDeRaton(t);
 const antes=structuredClone(p);
 for(const final of ['pointercancel','lostpointercapture','Escape','pointerup']){
  const g=iniciar();
  g.apuntar(evento(otra));
  assert.equal(g.terminar(final==='Escape'?undefined:evento(final==='pointerup'?null:otra,110,final)),null);
  assert.ok(!elemento(otra).classList.contains('group-target'));
  assert.ok(!nodes.classList.contains('con-destino'));
  assert.ok(hint.hidden);
  assert.deepEqual(p,antes);
 }
});
