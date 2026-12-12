import test from 'node:test';
import assert from 'node:assert/strict';
import {arrastreSecuencia} from '../dist/mapa-secuencia-arrastre.js';

const punto=(clientX,clientY)=>({clientX,clientY});
function mapa(modo=true,marcas){
 const eventos={},capturas=new Set(),lotes=[],clics=[];
 const datos=[['D',170,40],['A',20,40],['C',120,40],['B',70,40],['E',120,90],['F',70,90],
  ['oculto',40,40],['tapado',95,40],['borrador',145,40],['fuera',250,40]];
 let nodos,foco=0;
 const doc={
  defaultView:{addEventListener:(tipo,fn)=>eventos[tipo]=fn},
  elementFromPoint(x,y){
   const el=nodos.find(n=>!n.hidden&&Math.abs(n.x-x)<=9&&Math.abs(n.y-y)<=9);
   return !el||el.dataset.id==='tapado'?board:el;
  }
 };
 function render(){
  nodos=datos.map(([id,x,y])=>({
   x,y,ownerDocument:doc,dataset:{id,...(marcas?.has(id)?{trPaso:'1'}:{})},hidden:id==='oculto',
   closest(q){return q.includes('.node')&&id!=='borrador'||q==='.gv-pasta'&&id==='B'?this:null},
   getBoundingClientRect:()=>({left:x-9,right:x+9,top:y-9,bottom:y+9})
  }));
 }
 render();
 const board={
  ownerDocument:doc,closest:()=>null,focus:()=>foco++,
  addEventListener:(tipo,fn,captura)=>{assert.equal(captura,true);eventos[tipo]=fn},
  setPointerCapture:id=>capturas.add(id),hasPointerCapture:id=>capturas.has(id),releasePointerCapture:id=>capturas.delete(id),
  getBoundingClientRect:()=>({left:0,right:200,top:0,bottom:110}),
  querySelectorAll:q=>nodos.filter(el=>el.closest(q))
 };
 const gesto=arrastreSecuencia({board,activo:()=>modo,agregar:ids=>{
  lotes.push(ids);
  for(const id of ids)marcas?.add(id);
  render();
 },click:(id,carpeta)=>{
  clics.push([id,carpeta]);
  if(marcas?.has(id))marcas.delete(id);else marcas?.add(id);
  render();
 }});
 function enviar(type,x,y=40,extra={}){
  let tomado=false;
  const pointerId=extra.pointerId??1,target=capturas.has(pointerId)?board:doc.elementFromPoint(x,y);
  eventos[type]({type,target,pointerId,button:0,...punto(x,y),preventDefault(){},stopImmediatePropagation(){tomado=true},...extra});
  return tomado;
 }
 return {gesto,enviar,lotes,clics,capturas,foco:()=>foco,modo:m=>modo=m};
}

test('el arrastre guarda desde el primer toque y cruza en orden aunque se reconstruya el mapa',()=>{
 const {gesto,enviar,lotes,foco,capturas}=mapa();
 assert.ok(enviar('pointerdown',170));
 assert.equal(foco(),1);
 assert.ok(gesto.ocupado());
 assert.deepEqual(lotes,[['D']]);
 assert.ok(enviar('pointermove',70));
 assert.deepEqual(lotes,[['D'],['C','B']]);
 enviar('pointermove',170);
 assert.ok(enviar('pointerup',20));
 assert.deepEqual(lotes,[['D'],['C','B'],['A']]);
 assert.equal(capturas.size,0);
 assert.equal(gesto.ocupado(),false);
});

test('sigue la curva del lápiz y omite nodos ocultos, tapados, borradores y puntos fuera del tablero',()=>{
 const {enviar,lotes}=mapa();
 enviar('pointerdown',20);
 enviar('pointermove',120,90,{getCoalescedEvents:()=>[punto(70,90)]});
 enviar('pointerup',280);
 assert.deepEqual(lotes,[['A'],['F','E']]);
});

test('el recorrido vertical incluye el punto final aunque no llegue ningún pointermove',()=>{
 const {enviar,lotes}=mapa();
 enviar('pointerdown',120);
 enviar('pointerup',120,90);
 assert.deepEqual(lotes,[['C'],['E']]);
});

test('clic automático tolera un pequeño temblor y reconoce el icono del grupo',()=>{
 const {enviar,lotes,clics,foco}=mapa('auto');
 enviar('pointerdown',70);
 enviar('pointermove',73,41);
 assert.equal(foco(),1);
 assert.deepEqual(clics,[]);
 enviar('pointerup',74);
 enviar('pointerdown',20);
 enviar('pointerup',20);
 assert.deepEqual(clics,[['B',true],['A',false]]);
 assert.deepEqual(lotes,[]);
});

test('el primer desplazamiento de cinco píxeles cambia de clic a arrastre una sola vez',()=>{
 const {enviar,lotes,clics}=mapa('auto');
 enviar('pointerdown',20);
 enviar('pointermove',24);
 assert.deepEqual(lotes,[]);
 enviar('pointermove',25);
 assert.deepEqual(lotes,[['A']]);
 enviar('pointerup',170);
 assert.deepEqual(lotes,[['A'],['B','C','D']]);
 enviar('pointerdown',70);
 enviar('pointerup',170);
 assert.deepEqual(lotes.at(-1),['B','C','D']);
 assert.deepEqual(clics,[]);
});

test('no intercepta el fondo, la barra, el botón derecho ni un modo inactivo',()=>{
 const {enviar,modo,lotes,gesto}=mapa();
 assert.equal(enviar('pointerdown',8,8),false);
 assert.equal(enviar('pointerdown',95),false);
 assert.equal(enviar('pointerdown',145),false);
 assert.equal(enviar('pointerdown',20,40,{button:2}),false);
 modo(false);
 assert.equal(enviar('pointerdown',20),false);
 assert.deepEqual(lotes,[]);
 assert.equal(gesto.ocupado(),false);
});

test('una interrupción o cambio de modo libera la captura sin añadir otro paso',()=>{
 for(const fin of ['pointercancel','lostpointercapture','blur','modo','cancelar']){
  const {enviar,modo,lotes,gesto,capturas,clics}=mapa('auto');
  enviar('pointerdown',20);
  assert.equal(enviar('pointermove',70,40,{pointerId:2}),false);
  if(fin==='modo'){modo(true);enviar('pointermove',120)}
  else if(fin==='cancelar')gesto.cancelar();
  else enviar(fin,120);
  assert.equal(gesto.ocupado(),false);
  assert.equal(capturas.size,0);
  assert.equal(enviar('pointerup',120),false);
  assert.deepEqual(lotes,[]);
  assert.deepEqual(clics,[]);
 }
});

test('Arrastrar selecciona al pulsar y sólo desmarca con otro toque, incluso si el mapa se redibuja',()=>{
 const marcas=new Set(),{enviar,lotes,clics,capturas}=mapa(true,marcas);
 enviar('pointerdown',70);
 assert.deepEqual([...marcas],['B']);
 enviar('pointerup',70);
 assert.deepEqual(clics,[]);
 enviar('pointerdown',70,40,{pointerType:'touch'});
 enviar('pointermove',75);
 enviar('pointerup',76);
 assert.deepEqual(clics,[['B',true]]);
 assert.deepEqual([...marcas],[]);
 assert.equal(enviar('pointerup',76),false);
 enviar('pointerdown',70);
 enviar('pointerup',70);
 assert.deepEqual([...marcas],['B']);
 assert.deepEqual(lotes,[['B'],['B']]);
 assert.equal(capturas.size,0);
});

test('arrastrar desde un paso marcado conserva el origen al salir y al regresar',()=>{
 for(const modo of [true,'auto']){
  const marcas=new Set(['A']),{enviar,lotes,clics}=mapa(modo,marcas);
  enviar('pointerdown',20);
  enviar('pointermove',170);
  enviar('pointerup',20);
  assert.deepEqual(lotes,[['B','C','D']]);
  assert.deepEqual(clics,[]);
  assert.deepEqual([...marcas],['A','B','C','D']);
 }
});

test('cancelar un toque sobre un paso marcado lo conserva y permite volver a pulsarlo',()=>{
 for(const fin of ['pointercancel','lostpointercapture','blur','segundo dedo']){
  const marcas=new Set(['A']),{enviar,lotes,clics,gesto,capturas}=mapa(true,marcas);
  enviar('pointerdown',20,40,{pointerType:'touch'});
  if(fin==='segundo dedo'){
   assert.ok(enviar('pointerdown',70,40,{pointerId:2,isPrimary:false,pointerType:'touch'}));
   enviar('pointerup',70,40,{pointerId:2});
  }else enviar(fin,20);
  enviar('pointerup',20);
  assert.equal(gesto.ocupado(),false);
  assert.equal(capturas.size,0);
  assert.deepEqual(lotes,[]);
  assert.deepEqual(clics,[]);
  assert.deepEqual([...marcas],['A']);
  enviar('pointerdown',20);
  enviar('pointerup',20);
  assert.deepEqual(clics,[['A',false]]);
  assert.deepEqual([...marcas],[]);
 }
});
