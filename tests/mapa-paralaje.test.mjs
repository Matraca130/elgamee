import test from 'node:test';
import assert from 'node:assert/strict';
import {paralaje} from '../dist/mapa-paralaje.js';

function cielo(t){
 const eventos={},cola=new Map(),estado={activo:true,gesto:false,estrellas:true};
 let reloj=0,id=0,lecturas=0;
 const escuchar=(tipo,fn,opciones)=>{
  if(tipo.startsWith('pointer'))assert.ok(opciones.passive);
  eventos[tipo]=fn;
 };
 const contraste={matches:false,addEventListener:escuchar};
 const documento={activeElement:null,addEventListener:escuchar};
 const mocks={
  document:documento,window:{addEventListener:escuchar},matchMedia:()=>contraste,
  requestAnimationFrame(fn){cola.set(++id,fn);return id},
  cancelAnimationFrame(i){cola.delete(i)}
 };
 for(const [key,value] of Object.entries(mocks)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const astro=(x,y,interior=false)=>({
  style:{transform:'scale(.85)'},firstElementChild:{style:{}},
  getBoundingClientRect(){
   lecturas++;
   const [dx=0,dy=0]=interior&&this.style.translate?this.style.translate.split(' ').map(parseFloat):[];
   return {left:x-120+dx,top:y-120+dy,width:240,height:240};
  }
 });
 const board={
  addEventListener:escuchar,
  matches:selector=>selector.includes('.fx-active')?estado.activo:estado.gesto,
  classList:{contains:()=>estado.estrellas},
  getBoundingClientRect(){lecturas++;return {left:50,top:60,width:1000,height:600}}
 };
 const capas={sol:astro(920,210),planetas:astro(140,480),galaxia:astro(170,204),hermana:astro(920,522),
  espirales:{children:[]}};
 const control=paralaje(board,capas);
 const mover=(x,y,tipo='mouse',buttons=0)=>eventos.pointermove({pointerType:tipo,clientX:x,clientY:y,buttons});
 function paso(){
  assert.equal(cola.size,1);
  const [[clave,fn]]=cola;
  cola.delete(clave);reloj+=16;fn(reloj);
 }
 function terminar(){
  for(let i=0;cola.size&&i<90;i++)paso();
  assert.equal(cola.size,0,'ningún cuadro pendiente al estabilizarse');
 }
 return {eventos,estado,control,cola,documento,contraste,mover,paso,terminar,lecturas:()=>lecturas,
  montar(){capas.espirales.children.push(astro(736,186,true),astro(348,571,true))},...capas};
}

test('La profundidad y la cercanía responden al último punto del cuadro sin medir durante la animación',t=>{
 const c=cielo(t);
 for(let i=0;i<180;i++)c.mover(900,510);
 c.mover(170,204);
 assert.equal(c.lecturas(),0);
 c.paso();
 const comienzo=c.galaxia.style.translate;
 assert.match(comienzo,/calc\(-50%/);
 assert.ok(+c.galaxia.style.scale>1&&+c.galaxia.style.scale<1.1);
 c.terminar();
 assert.notEqual(comienzo,c.galaxia.style.translate);
 assert.notEqual(c.hermana.style.translate,c.galaxia.style.translate);
 assert.equal(c.galaxia.style.scale,'1.105');
 assert.equal(c.hermana.style.scale,'');
 assert.equal(c.galaxia.style.transform,'scale(.85)');
 for(let i=0;i<80;i++){c.mover(180+i,230);c.paso()}
 c.terminar();
 assert.equal(c.lecturas(),5,'una lectura por objeto y una por área');
 c.mover(920,522);c.terminar();
 assert.equal(c.hermana.style.rotate,'-3deg');
 assert.equal(c.galaxia.style.rotate,'');
 c.eventos.pointerleave();c.paso();
 assert.ok(c.hermana.style.translate);
 c.terminar();
 assert.equal(c.hermana.style.translate,'');
 assert.equal(c.hermana.style.rotate,'');
});

test('Ambas espirales de carga diferida conservan su marco y animación de base',t=>{
 const c=cielo(t);
 c.mover(736,186);c.paso();c.montar();c.terminar();
 const [a,b]=c.espirales.children;
 assert.equal(a.firstElementChild.style.scale,'1.15');
 assert.notEqual(a.style.translate,b.style.translate);
 assert.equal(a.style.transform,'scale(.85)');
 c.control.revisar();c.mover(348,571);c.terminar();
 assert.ok(Math.abs(parseFloat(b.firstElementChild.style.rotate)+3)<.001);
 assert.ok(Math.abs(parseFloat(b.style.translate))<6);
 c.estado.estrellas=false;c.control.revisar();c.terminar();
 assert.equal(c.galaxia.style.translate,'');
 assert.ok(b.style.translate);
 c.eventos.blur();c.terminar();
 assert.equal(a.style.translate,'');
 assert.equal(b.firstElementChild.style.scale,'');
});

test('El arrastre congela la decoración, el toque y la escritura no activan el efecto y la pausa lo cancela',t=>{
 const c=cielo(t);
 c.mover(500,300,'touch');c.mover(500,300,'mouse',1);
 assert.equal(c.cola.size,0);
 c.mover(920,210);c.paso();
 const antes=c.sol.style.translate;
 c.estado.gesto=true;c.control.revisar();
 c.mover(150,150);c.control.revisar();
 assert.equal(c.cola.size,0);
 assert.equal(c.sol.style.translate,antes);
 c.estado.gesto=false;c.control.revisar();c.terminar();
 assert.equal(c.sol.style.translate,'');
 c.mover(900,230);c.paso();
 c.documento.activeElement={matches:()=>true};
 c.eventos.focusin();c.terminar();c.mover(920,210);
 assert.equal(c.cola.size,0);
 c.documento.activeElement=null;
 for(const suspender of [v=>{c.estado.activo=!v;c.control.revisar()},v=>{c.contraste.matches=v;c.eventos.change()}]){
  c.mover(170,204);c.paso();
  suspender(true);
  assert.equal(c.galaxia.style.translate,'');
  assert.equal(c.galaxia.style.scale,'');
  const antes=c.lecturas();
  c.mover(920,210);
  assert.equal(c.cola.size,0);
  assert.equal(c.lecturas(),antes);
  suspender(false);
 }
});
