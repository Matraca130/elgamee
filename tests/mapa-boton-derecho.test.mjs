import test from 'node:test';
import assert from 'node:assert/strict';
import {botonDerecho} from '../dist/mapa-boton-derecho.js';

function escenario(t,disponible=()=>true){
 const acciones=[],capturas=new Set(),eventos={};
 const escuchar=(tipo,fn)=>{eventos[tipo]=fn};
 const anterior=Object.getOwnPropertyDescriptor(globalThis,'window');
 globalThis.window={addEventListener:escuchar};
 t.after(()=>anterior?Object.defineProperty(globalThis,'window',anterior):delete globalThis.window);
 const board={
  addEventListener:escuchar,closest:()=>null,
  getBoundingClientRect:()=>({left:90,top:55}),
  setPointerCapture:id=>capturas.add(id),
  hasPointerCapture:id=>capturas.has(id),
  releasePointerCapture:id=>capturas.delete(id)
 };
 const guardar=tipo=>(...args)=>acciones.push([tipo,...args]);
 const boton=botonDerecho({board,disponible,empezar:guardar('inicio'),mover:guardar('mover'),
  soltar:guardar('soltar'),clic:guardar('clic')});
 function enviar(type,clientX=290,clientY=205,{id,control,pointerId=1,...resto}={}){
  const target=capturas.has(pointerId)?board:{
   closest:selector=>selector==='.node'?(id?{dataset:{id}}:null):control&&selector.split(',').includes(control)
  };
  const e={type,clientX,clientY,pointerId,target,pointerType:'mouse',button:2,
   defaultPrevented:false,preventDefault(){this.defaultPrevented=true},...resto};
  if(type==='lostpointercapture')capturas.delete(pointerId);
  eventos[type](e);
  if(type==='pointerup'||type==='pointercancel')capturas.delete(pointerId);
  return e;
 }
 return {acciones,boton,capturas,enviar};
}

for(const antes of [true,false]){
 test('El menú nativo '+(antes?'antes':'después')+' de soltar no duplica el clic ni cambia su origen',t=>{
  const {acciones,boton,capturas,enviar}=escenario(t);
  assert.ok(enviar('pointerdown',290,205,{id:'tema'}).defaultPrevented);
  assert.ok(boton.ocupado()&&capturas.has(1));
  if(antes)assert.ok(enviar('contextmenu').defaultPrevented);
  enviar('pointermove',293,208);
  assert.deepEqual(acciones,[]);
  const e=enviar('pointerup',293,208);
  if(!antes)assert.ok(enviar('contextmenu',293,208).defaultPrevented);
  assert.deepEqual(acciones,[['clic','tema',e]]);
  assert.ok(!boton.ocupado());
  enviar('pointerdown');const fondo=enviar('pointerup');
  assert.deepEqual(acciones[1],['clic',undefined,fondo]);
 });
}

test('El rectángulo admite las cuatro direcciones aunque no llegue un movimiento antes de soltar',t=>{
 const {acciones,boton,enviar}=escenario(t);
 for(const dx of [-120,120])for(const dy of [-80,80]){
  acciones.length=0;
  enviar('pointerdown',290,205,{id:'inicio'});
  const e=enviar('pointerup',290+dx,205+dy);
  const inicio={x:200,y:150},fin={x:200+dx,y:150+dy};
  // El marco usa coordenadas del tablero. El menú recibe el evento del viewport.
  assert.deepEqual(acciones,[['inicio'],['mover',inicio,fin],['soltar',inicio,fin,e]]);
  assert.equal(boton.ocupado(),false);
 }
});

test('Cinco píxeles inician un único arrastre incluso al volver al punto inicial',t=>{
 const {acciones,enviar}=escenario(t);
 enviar('pointerdown');
 enviar('pointermove',293,209);
 assert.ok(enviar('contextmenu').defaultPrevented);
 enviar('pointermove',240,160);
 const e=enviar('pointerup');
 const inicio={x:200,y:150};
 assert.deepEqual(acciones,[['inicio'],['mover',inicio,{x:203,y:154}],
  ['mover',inicio,{x:150,y:105}],['mover',inicio,inicio],['soltar',inicio,inicio,e]]);
});

test('No inicia una selección al tocar controles, usar otro botón o estar en otro modo',t=>{
 let activo=false;
 const {acciones,enviar,boton,capturas}=escenario(t,()=>activo);
 for(const opciones of [{},{button:0},{button:1},{pointerType:'touch'},
  ...['button','input','textarea','select','[contenteditable=true]','a'].map(control=>({control}))]){
  assert.equal(enviar('pointerdown',290,205,opciones).defaultPrevented,false);
  assert.ok(!boton.ocupado()&&!capturas.size);
  if(opciones.control)assert.equal(enviar('contextmenu',290,205,opciones).defaultPrevented,false);
  enviar('pointermove',350,285);enviar('pointerup',350,285);
  activo=true;
 }
 assert.deepEqual(acciones,[]);
});

test('Otro puntero no puede mover, cancelar ni finalizar la selección',t=>{
 const {acciones,enviar,boton}=escenario(t);
 enviar('pointerdown',290,205,{id:'primero'});
 for(const tipo of ['pointerdown','pointermove','pointercancel','lostpointercapture','pointerup']){
  enviar(tipo,462,289,{pointerId:2,id:'otro'});
 }
 assert.ok(boton.ocupado());
 const e=enviar('pointerup');
 assert.deepEqual(acciones,[['clic','primero',e]]);
});

test('Cancelar antes o durante el arrastre libera la captura sin abrir el menú',t=>{
 const {acciones,boton,capturas,enviar}=escenario(t);
 for(const tipo of ['blur','pointercancel','lostpointercapture','cancelar'])for(const arrastre of [false,true]){
  acciones.length=0;
  enviar('pointerdown');
  if(arrastre)enviar('pointermove',311,230);
  if(tipo==='cancelar')boton.cancelar();else enviar(tipo);
  assert.ok(!boton.ocupado()&&!capturas.size,tipo);
  enviar('lostpointercapture');enviar('pointerup',311,230);
  const inicio={x:200,y:150};
  assert.deepEqual(acciones,arrastre?[['inicio'],['mover',inicio,{x:221,y:175}],['soltar',inicio,null]]:[],tipo);
 }
});
