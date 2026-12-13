import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,makeNode,page,rootOf} from '../dist/mapa-modelo.js';
import {agruparVarias} from '../dist/mapa-reagrupar-modelo.js';
import {separarMapa,colocarBarra} from '../dist/mapa-espacio.js';
import {ubicarNuevas} from '../dist/mapa-auto-salida.js';
import {arrasteRamo} from '../dist/mapa-arraste.js';

const posiciones=g=>g.visible.map(({n,x,y})=>[n.id,x,y]);
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const solapan=(a,b)=>Math.abs(a.x-b.x)<(a.w+b.w)/2&&Math.abs(a.y-b.y)<(a.h+b.h)/2;
const medir=p=>new Map(p.nodes.map(n=>[n.id,{w:160,h:50}]));

test('la barra evita la fila anterior incluso con zoom y desplazamiento',()=>{
 const g={espacios:[{l:30,r:200,t:15,b:80},{l:40,r:200,t:95,b:145}]};
 const view={x:50,y:20,z:2};
 const y=colocarBarra(g,view,200,300,40,190,100,400);
 assert.ok(y-40>view.y+145*view.z&&y<=400);
 assert.equal(colocarBarra(g,view,790,200,40,190,100,400),190);
});

function revisar(g){
 const {visible,bounds}=g;
 for(const [i,q] of visible.entries()){
  assert.ok(bounds.left<=q.x-q.w/2&&bounds.right>=q.x+q.w/2&&
   bounds.top<=q.y-q.h/2&&bounds.bottom>=q.y+q.h/2,q.n.title+' fuera del mapa');
  for(const vecino of visible.slice(0,i)){
   assert.ok(!solapan(q,vecino),q.n.title+' se superpone con '+vecino.n.title);
  }
 }
 assert.equal(bounds.w,bounds.right-bounds.left);
 assert.equal(bounds.h,bounds.bottom-bounds.top);
}

test('un grupo y sus palabras se alejan del centro real al arrastrar el tema al lado opuesto',()=>{
 for(const compact of [false,true])for(const side of [-1,1]){
  const p=page('Centro'),centro=rootOf(p);
  // El origen de coordenadas queda del otro lado del tema.
  centro.dx=side*1800;centro.dy=320;
  const tema=makeNode(p,centro,'Morfología','',{side,dx:-side*930});
  const a=makeNode(p,tema,'Corticado'),b=makeNode(p,tema,'Descorticado');
  const grupo=agruparVarias(p,[a.id,b.id],{titulo:'Huevo'});
  const antes=structuredClone(p),g=separarMapa(layout(p,medir(p),compact),compact);
  const radio=n=>distancia(g.map.get(n.id),g.map.get(centro.id));
  assert.ok(radio(grupo)>radio(tema),'El grupo vuelve hacia el centro');
  for(const hijo of [a,b])assert.ok(radio(hijo)>radio(grupo),hijo.title+' vuelve hacia el centro');
  revisar(g);
  assert.deepEqual(p,antes);
 }
});

test('las posiciones elegidas a mano se respetan cuando están libres, incluso hacia dentro',()=>{
 for(const compact of [false,true]){
  const p=page('Centro'),tema=makeNode(p,rootOf(p),'Tema','',{side:1,dx:900});
  makeNode(p,tema,'Colocada a mano','',{dx:-560,dy:105});
  const g=layout(p,medir(p),compact),antes=posiciones(g);
  revisar(g);
  assert.deepEqual(posiciones(separarMapa(g,compact)),antes);
 }
});

test('una agrupación grande crece hacia fuera y usa una salida común al cambiar de lado',()=>{
 for(const compact of [false,true])for(const side of [-1,1]){
  const p=page('Centro'),tema=makeNode(p,rootOf(p),'Tema','',{side,dx:-side*950});
  const hijos=Array.from({length:42},(_,i)=>makeNode(p,tema,'Palabra '+i));
  const dibujar=()=>separarMapa(layout(p,medir(p),compact),compact);
  const antes=dibujar(),origen=new Map(p.nodes.map(n=>[n.id,n.parent]));
  const grupo=agruparVarias(p,hijos.map(n=>n.id),{titulo:'Grupo'});
  ubicarNuevas(p,origen,antes,compact);
  const g=dibujar(),centro=g.visible[0];
  for(const n of [grupo,...hijos]){
   assert.ok(distancia(g.map.get(n.id),centro)>distancia(g.map.get(n.parent),centro));
  }
  assert.ok(hijos.every(n=>!n.route));
  revisar(g);
 }
});

test('el arrastre de una palabra reubicada continúa desde donde se ve',()=>{
 const p=page('Centro'),tema=makeNode(p,rootOf(p),'Tema','',{side:1,dx:-900});
 const n=makeNode(p,tema,'Palabra'),medidas=medir(p);
 medidas.get(n.id).el={style:{}};
 const dibujar=()=>separarMapa(layout(p,medidas));
 const g=dibujar(),q=g.map.get(n.id);
 assert.ok(q.ajusteX);
 const gesto=arrasteRamo(g,n,false,()=>{});
 gesto.soltar(-20,80);
 const final=dibujar().map.get(n.id);
 assert.equal(final.x,q.x-20);
 assert.equal(final.y,q.y+80);
});

test('con el centro y sus alrededores ocupados se reservan cajas completas y el redibujo es estable',()=>{
 for(const compact of [false,true]){
  const p=page('Centro'),centro=rootOf(p),tema=makeNode(p,centro,'Tema');
  const palabras=Array.from({length:12},(_,i)=>makeNode(p,tema,'Palabra '+i));
  const grupo=agruparVarias(p,palabras.map(n=>n.id),{titulo:'Grupo'});
  const cerrada=makeNode(p,tema,'Rama cerrada');
  const oculta=makeNode(p,cerrada,'Oculta','',{dx:-430,dy:52});
  cerrada.collapsed=true;
  const manuales=Array.from({length:16},(_,i)=>makeNode(p,centro,'Manual '+i));
  const medidas=new Map(p.nodes.map((n,i)=>[n.id,{w:[242,47,330,109][i%4],h:[205,300,39,62,121][i%5]}]));
  medidas.delete(oculta.id);
  const base=layout(p,medidas,compact);
  // Apilar tarjetas en el centro, el grupo y a ambos lados del grupo.
  for(const [i,n] of manuales.entries()){
   const q=base.map.get(n.id),ancla=base.map.get(i%4===0?centro.id:grupo.id);
   n.dx=ancla.x-q.x+(i%4===0?0:(i%4-2)*216);
   n.dy=ancla.y-q.y;
  }
  const antes=structuredClone(p);
  const generar=()=>layout(p,medidas,compact);
  const g=generar(),inicial=posiciones(g);
  assert.ok(solapan(g.map.get(centro.id),g.map.get(manuales[0].id)));
  const resuelto=separarMapa(g,compact);
  revisar(resuelto);
  assert.equal(resuelto.visible.length,inicial.length);
  assert.ok(!resuelto.visible.some(q=>q.n.id===oculta.id));
  assert.deepEqual(posiciones(resuelto),posiciones(separarMapa(generar(),compact)));
  assert.deepEqual(p,antes);
 }
});
