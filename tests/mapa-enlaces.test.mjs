import test from 'node:test';
import assert from 'node:assert/strict';
import {apuntar,conexiones,trazoFlecha} from '../dist/mapa-enlaces.js';

function elemento(id){
 const atributos=new Map(),clases=new Set();
 return {
  dataset:{id},children:[],
  closest(selector){return id&&selector.includes('.node')?this:null},
  classList:{add:c=>clases.add(c),remove:c=>clases.delete(c),contains:c=>clases.has(c)},
  getAttribute:k=>atributos.get(k)??null,
  setAttribute:(k,v)=>atributos.set(k,String(v)),
  removeAttribute:k=>atributos.delete(k),
  append(...items){for(const item of items){this.children.push(item);item.parent=this}},
  remove(){this.parent.children.splice(this.parent.children.indexOf(this),1)}
 };
}

function escenario(t){
 const eventos={},capturas=new Set(),frames=new Map(),elegidos=[];
 const board=Object.assign(elemento(),{
  addEventListener:(tipo,fn)=>{eventos[tipo]=fn},
  setPointerCapture:id=>capturas.add(id),
  hasPointerCapture:id=>capturas.has(id),
  releasePointerCapture:id=>capturas.delete(id)
 });
 const map=new Map(['entrada','boca'].map((id,i)=>{
  const el=elemento(id),x=50+200*i;
  return [id,{el,box:{x,y:50,l:x-25,r:x+25,t:35,b:65}}];
 }));
 const cajas=[...map.values()].map(q=>q.box);
 function elementoEn(x,y){
  return [...map.values()].find(({box:c})=>x>=c.l&&x<=c.r&&y>=c.t&&y<=c.b)?.el||board;
 }
 let secuencia=0,origen=null;
 for(const [k,value] of Object.entries({
  document:{elementFromPoint:elementoEn,createElementNS:()=>elemento()},
  requestAnimationFrame:fn=>{frames.set(++secuencia,fn);return secuencia},
  cancelAnimationFrame:id=>frames.delete(id)
 })){
  const previo=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value,configurable:true});
  t.after(()=>previo?Object.defineProperty(globalThis,k,previo):delete globalThis[k]);
 }
 const paths=elemento(),svg=conexiones(paths,board),guia=svg.guia;
 const gesto=apuntar({
  board,guia,activo:()=>true,origen:()=>origen,grafo:()=>({map,cajas}),
  elegir:id=>{elegidos.push(id);origen??=id},mundo:e=>({x:e.clientX,y:e.clientY})
 });
 function enviar(type,x,pointerId=1){
  // Durante la captura, target sigue siendo el tablero aunque el dedo esté sobre otro tema.
  const target=capturas.has(pointerId)?board:elementoEn(x,50);
  let interceptado=false;
  eventos[type]({type,target,clientX:x,clientY:50,pointerId,button:0,
   preventDefault(){},stopImmediatePropagation(){interceptado=true}});
  if(['pointerup','pointercancel','lostpointercapture'].includes(type))capturas.delete(pointerId);
  return interceptado;
 }
 function pintar(){
  const pendientes=[...frames.values()];frames.clear();
  for(const fn of pendientes)fn();
 }
 const objetivo=map.get('boca').el;
 return {enviar,pintar,elegidos,gesto,guia,objetivo,capturas,frames,svg,paths};
}

test('Dos clics entregan origen y destino una vez y muestran una guía entre ambos',t=>{
 const {enviar,pintar,elegidos,gesto,guia,objetivo}=escenario(t);
 assert.ok(enviar('pointerdown',50));
 assert.ok(enviar('pointerup',50));
 assert.deepEqual(elegidos,['entrada']);
 assert.ok(!gesto.ocupado());
 enviar('pointermove',250);pintar();
 assert.equal(guia.getAttribute('d'),'M75 50 L225 50');
 assert.ok(objetivo.classList.contains('wire-target'));
 enviar('pointerdown',250);enviar('pointerup',250);
 assert.deepEqual(elegidos,['entrada','boca']);
 assert.equal(guia.getAttribute('d'),null);
 assert.ok(!objetivo.classList.contains('wire-target'));
});

test('Repetir el origen permite apuntar al destino sin iniciar un arrastre de rama',t=>{
 const {enviar,pintar,elegidos,guia}=escenario(t);
 for(let i=0;i<2;i++){
  assert.ok(enviar('pointerdown',50));
  assert.ok(enviar('pointerup',50));
 }
 enviar('pointermove',250);pintar();
 assert.ok(guia.getAttribute('d'));
 enviar('pointerdown',250);enviar('pointerup',250);
 assert.equal(elegidos[0],'entrada');
 assert.deepEqual(elegidos.filter(id=>id!=='entrada'),['boca']);
});

test('Soltar sobre otra palabra conecta en un solo gesto aun antes del siguiente cuadro',t=>{
 const {enviar,pintar,elegidos,frames,gesto,guia}=escenario(t);
 enviar('pointerdown',50);
 assert.ok(gesto.ocupado());
 for(let x=85;x<=185;x+=5)enviar('pointermove',x);
 assert.equal(frames.size,1);
 pintar();
 assert.equal(guia.getAttribute('d'),'M75 50 L185 50');
 enviar('pointermove',210);
 assert.ok(enviar('pointerup',250));
 pintar();
 assert.deepEqual(elegidos,['entrada','boca']);
 assert.equal(guia.getAttribute('d'),null);
 assert.ok(!gesto.ocupado());
});

test('Cancelar o perder la captura borra la guía, el resaltado y cualquier cuadro pendiente',t=>{
 const {enviar,pintar,elegidos,frames,gesto,guia,objetivo,capturas}=escenario(t);
 for(const motivo of ['pointercancel','lostpointercapture','cancelar']){
  enviar('pointerdown',50);
  enviar('pointermove',250);pintar();
  assert.ok(objetivo.classList.contains('wire-target'));
  enviar('pointermove',155);
  if(motivo==='cancelar')gesto.cancelar();else enviar(motivo,250);
  assert.equal(capturas.size,0);
  assert.equal(frames.size,0);
  assert.ok(!gesto.ocupado());
  assert.ok(!objetivo.classList.contains('wire-target'));
  assert.equal(guia.getAttribute('d'),null);
  assert.ok(!enviar('pointerup',250));
 }
 assert.deepEqual(elegidos,['entrada']);
});

test('La línea existe desde el primer dibujo y conserva su elemento al cambiar de posición',t=>{
 const {svg,paths}=escenario(t);
 const dibujar=d=>{svg.inicio();if(d)svg.manual('entrada','boca',d);svg.fin(true)};
 dibujar('M75 50 L225 50');
 const cables=()=>paths.children.flatMap(g=>g.children).filter(el=>el.classList.contains('map-wire'));
 const [linea]=cables();
 assert.equal(linea.getAttribute('d'),'M75 50 L225 50');
 dibujar('M75 50 L300 60');
 assert.equal(cables().length,1);
 assert.equal(cables()[0],linea);
 assert.equal(linea.getAttribute('d'),'M75 50 L300 60');
 dibujar(null);
 assert.deepEqual(cables(),[]);
});

test('Una flecha rápida conserva la dirección al mover los extremos y no altera los enlaces comunes',t=>{
 const {svg,paths}=escenario(t);
 const dibujar=(d,arrow)=>{
  svg.inicio();svg.manual('boca','entrada',d,arrow);svg.fin(true);
  return paths.children.flatMap(g=>g.children).find(el=>el.classList.contains('map-wire'));
 };
 const el=dibujar('M225 50 L75 50',true);
 assert.ok(el.classList.contains('wire-arrow'));
 assert.equal(dibujar('M245 35 L75 50',true),el);
 assert.equal(el.getAttribute('d'),'M245 35 L75 50');
 assert.equal(dibujar('M225 50 L75 50',false),el);
 assert.ok(!el.classList.contains('wire-arrow'));
});

test('La punta termina delante del botón de plegado sin cambiar el trayecto compartido',()=>{
 for(const lado of [-1,1]){
  const q={x:0,y:0,w:180,n:{parent:'centro',side:lado},kids:[{}],el:elemento()};
  q.el.classList.add('branch');
  const puntos=[{x:lado*160,y:0},{x:lado*90,y:0}];
  assert.equal(trazoFlecha({puntos},q),'M'+lado*160+' 0 L'+lado*105+' 0');
  assert.equal(puntos[1].x,lado*90);
 }
});
