import test from 'node:test';
import assert from 'node:assert/strict';
import {proyectarDisco,encontrar,paralaje} from '../dist/mapa-paralaje.js';

function cielo(t){
 const eventos={},cola=new Map();
 const estado={activo:true,lecturas:0,escala:1,masa:1};
 let reloj=0,id=0;
 const escuchar=(tipo,fn,opciones)=>{
  if(tipo.startsWith('pointer'))assert.ok(opciones.passive);
  eventos[tipo]=fn;
 };
 const contraste={matches:false,addEventListener:escuchar};
 const documento={
  hidden:false,activeElement:null,addEventListener:escuchar,
  createElement(){assert.fail('Mover un disco no requiere otra capa')}
 };
 const mocks={
  window:{addEventListener:escuchar},
  matchMedia:()=>contraste,
  getComputedStyle:()=>({getPropertyValue:k=>String(k==='--masa'?estado.masa:estado.escala)}),
  requestAnimationFrame(fn){cola.set(++id,fn);return id},
  cancelAnimationFrame(i){cola.delete(i)}
 };
 for(const [key,value] of Object.entries(mocks)){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const board={
  ownerDocument:documento,addEventListener:escuchar,matches:()=>estado.activo,
  getBoundingClientRect(){estado.lecturas++;return {left:50,top:60}}
 };
 const control=paralaje(board);
 function disco(x=250,y=180,angulo=0,diametro=.88,sentido=1){
  const marco={
   ownerDocument:documento,closest:()=>board,style:{},offsetLeft:x-50,offsetTop:y-60,
   get offsetWidth(){return this.hidden?0:300},
   append(){assert.fail('No se superponen puntos ni otras imágenes')}
  };
  const tela={style:{},getContext(){assert.fail('La textura ya estaba pintada')}};
  proyectarDisco(marco,tela,angulo,.5,diametro,sentido);
  function giro(){
   if(!tela.style.transform)return 0;
   const rotacion=/^rotate\((-?[\d.]+)rad\)$/.exec(tela.style.transform);
   assert.ok(rotacion,'la textura sólo gira en su plano');
   return Number(rotacion[1]);
  }
  return {marco,tela,giro};
 }
 function mover(x,y,target=board,pointerType='mouse',buttons=0){
  if(typeof target==='string'){
   const nombre=target;
   target={matches:selector=>selector.split(',').includes(nombre)};
  }
  eventos.pointermove({pointerType,clientX:x,clientY:y,buttons,target});
 }
 function paso(){
  assert.equal(cola.size,1,'un único cuadro pendiente');
  const [[clave,fn]]=cola;
  cola.delete(clave);reloj+=16;fn(reloj);
 }
 function terminar(comprobar=()=>{}){
  for(let i=0;cola.size&&i<90;i++){paso();comprobar()}
  assert.equal(cola.size,0,'ningún cuadro pendiente al estabilizarse');
 }
 return {eventos,estado,control,cola,documento,contraste,mover,paso,terminar,disco};
}

test('La proyección inversa recupera el gesto sobre el disco y excluye sus esquinas transparentes',()=>{
 for(const [angulo,inclinacion] of [[-.47,.48],[.54,.76],[-32*Math.PI/180,.51],[16*Math.PI/180,.78]]){
  const cos=Math.cos(angulo),sen=Math.sin(angulo);
  const disco={cx:110,cy:230,radio:120,cos,sen,inclinacion};
  const buscar=(u,v)=>encontrar([disco],110+120*(cos*u-sen*v*inclinacion),230+120*(sen*u+cos*v*inclinacion));
  const dentro=buscar(.63,-.6);
  assert.equal(dentro.disco,disco);
  assert.ok(Math.abs(dentro.x-.63)<1e-9&&Math.abs(dentro.y+.6)<1e-9);
  assert.equal(buscar(.8,.8),undefined);
  assert.equal(buscar(0,1.05),undefined);
 }
});

test('El lienzo original gira, desacelera al salir y conserva su ángulo sin cambiar de tamaño',t=>{
 const c=cielo(t),a=c.disco(250,180,-.47);
 const marco={transform:'rotate(-0.47rad) scaleY(0.5) scale(0.88)'};
 assert.deepEqual(a.marco.style,marco);
 c.mover(250,180);
 c.paso();
 let anterior=a.giro(),delta=Infinity;
 assert.ok(anterior>0);
 const alSalir=anterior;
 c.eventos.pointerleave();
 c.terminar(()=>{
  const actual=a.giro(),avance=actual-anterior;
  assert.ok(avance>=0&&avance<=delta+.00002);
  anterior=actual;delta=avance;
 });
 assert.ok(anterior>alSalir&&anterior-alSalir<=.106);
 assert.equal(a.tela.style.willChange,'');
 assert.deepEqual(a.marco.style,marco);
 c.mover(600,500);c.eventos.pointerleave();c.control.revisar();
 assert.equal(a.giro(),anterior);
 assert.equal(c.cola.size,0);
});

test('La mano cambia el sentido del giro tangencial y dejar el cursor quieto no añade impulso',t=>{
 const c=cielo(t),a=c.disco();
 c.mover(316,180);c.terminar();
 const inicial=a.giro();
 c.mover(316,180);
 assert.equal(c.cola.size,0);
 c.mover(250,213);c.terminar();
 const horario=a.giro();
 assert.ok(horario>inicial);
 c.mover(316,180);c.terminar();
 assert.ok(a.giro()<horario);
});

test('Muchos movimientos se agrupan en un cuadro y sólo gira la última galaxia activa',t=>{
 const c=cielo(t),a=c.disco(),b=c.disco(780,455,Math.PI/2,1,-1);
 for(let i=0;i<180;i++)c.mover(250+i%20,180,'#plane');
 assert.equal(c.cola.size,1);
 assert.equal(a.giro(),0);
 c.mover(780,455,'#paths');c.paso();
 assert.equal(a.giro(),0);
 assert.equal(a.tela.style.willChange,'');
 assert.ok(b.giro()<0);
 const angulo=b.giro();
 c.mover(250,180,'#nodes');c.terminar();
 assert.equal(b.giro(),angulo);
 assert.ok(a.giro()>0);
 assert.equal(c.estado.lecturas,1);
});

test('El cielo vacío y los planetas no activan el disco y los cambios de tamaño ajustan la zona sensible',t=>{
 const c=cielo(t),a=c.disco();
 for(const [x,y] of [[1145,211],[232,771],[670,570],[250,252],[350,211]])c.mover(x,y);
 assert.equal(c.cola.size,0);
 c.estado.escala=1.5;c.control.revisar();
 c.mover(250,252);
 assert.equal(c.cola.size,1);
 c.estado.escala=.8;c.control.apagar();c.control.revisar();
 c.mover(300,220);
 assert.equal(c.cola.size,0);
 c.estado.masa=1.23;c.control.revisar();
 c.mover(300,220);
 assert.equal(c.cola.size,1);
 a.marco.hidden=true;c.control.revisar();
 c.mover(250,180);
 assert.equal(c.cola.size,0);
});

test('Gestos, controles, edición, pausa, ocultación y contraste detienen el movimiento sin rebote',t=>{
 const c=cielo(t),a=c.disco();
 c.mover(250,180,'#plane','touch');
 c.mover(250,180,'#paths','mouse',1);
 for(const destino of ['.node','.edge-target','#atajos-nodo','button'])c.mover(250,180,destino);
 assert.equal(c.cola.size,0);
 assert.equal(c.estado.lecturas,0);
 for(const suspender of [
  v=>{c.documento.activeElement=v?{matches:selector=>selector.includes('textarea')}:null;c.eventos.focusin()},
  v=>{c.estado.activo=!v;c.control.revisar()},
  v=>{c.documento.hidden=v;c.eventos.visibilitychange()},
  v=>{c.contraste.matches=v;c.eventos.change()}
 ]){
  c.mover(250,180);c.paso();
  const angulo=a.giro();
  suspender(true);
  assert.equal(c.cola.size,0);
  c.mover(250,180);
  assert.equal(c.cola.size,0);
  suspender(false);
  assert.equal(a.giro(),angulo);
  assert.equal(a.tela.style.willChange,'');
  assert.equal(c.cola.size,0);
 }
 for(const evento of ['blur','pointerdown','pointercancel']){
  c.mover(250,180);c.paso();
  const angulo=a.giro();
  c.eventos[evento]();
  assert.equal(c.cola.size,0);
  assert.equal(a.giro(),angulo);
 }
});
