import test from 'node:test';
import assert from 'node:assert/strict';
import {planDeRutas} from '../dist/mapa-rutas-limpias.js';
import {cruza,ruta,trazo} from '../dist/mapa-recorrido.js';
import {routePath} from '../dist/mapa-trazos.js';

const caja=(x,y,w=100,h=36)=>({x,y,l:x-w/2,r:x+w/2,t:y-h/2,b:y+h/2});
const punto=(x,y)=>({x,y});

test('Loeffler comparte el tronco de Fiebre y Eosinofilia sin cortar las dos salidas con la diagonal de Tos',()=>{
 for(const sx of [1,-1])for(const sy of [1,-1])for(const orden of [[1,2,3,4],[4,1,3,2]]){
  const c=(x,y,w,h)=>caja(x*sx||0,y*sy||0,w,h);
  const cajas=[c(0,0,240,40),c(250,45,160),c(589,116,112),c(598,177,134),c(264,352,192,50),c(527,5,250)];
  const [a,,,,tos]=cajas,antes=structuredClone(cajas);
  const plan=planDeRutas(cajas),lineas={};
  for(const i of orden)lineas[i]=plan.rama(a,cajas[i]);
  assert.deepEqual(ruta(a,tos,cajas),[punto(120*sx,0),punto(168*sx,352*sy)]);
  plan.resolver();
  for(const [i,x,y] of [[2,533,116],[3,531,177],[4,168,352]]){
   const camino=[punto(0,20*sy),punto(0,y*sy),punto(x*sx,y*sy)];
   assert.deepEqual(lineas[i].camino,camino);
   assert.equal(lineas[i].d,trazo(camino));
  }
  assert.equal(lineas[1].camino.length,2);
  assert.deepEqual(cajas,antes);
 }
});

test('Una recta, una Z o una curva reservada manda sobre la línea automática, sin importar el orden',()=>{
 const a=caja(0,0),b=caja(330,0);
 for(const style of ['straight','curve','z'])for(const primero of [true,false]){
  const plan=planDeRutas([a,b]);
  const d=routePath([130,-22],[178,24],'bottom',style);
  const fija=primero&&plan.fija(d);
  const conexion=plan.rama(a,b);
  const manual=fija||plan.fija(d);
  plan.resolver();
  assert.equal(manual.d,d);
  assert.ok(conexion.camino.length>2);
  assert.ok(conexion.camino.some(p=>Math.abs(p.y)>24));
 }
});

test('La guía sigue el camino final y evita la ida y la punta de un ciclo',()=>{
 const a=caja(0,0),b=caja(310,0);
 const plan=planDeRutas([a,b]);
 plan.fija('M150 -27 L150 6');
 plan.fija('M144 -2 L150 6 L156 -2');
 const guia=plan.enlace(a,b).d;
 assert.match(guia,/Q/);
 assert.equal(plan.enlace(a,b,true).d,guia);
 const siguiente=plan.enlace({...a},{...b}).d;
 assert.notEqual(siguiente,guia);
});

test('Conservar las curvas despejadas y cambiar las que tapan una tercera palabra',()=>{
 const a=caja(0,0),b=caja(350,20),medio=caja(175,10);
 const d='M50 0 C180 0,170 20,300 20';
 for(const libre of [true,false]){
  const plan=planDeRutas(libre?[a,b]:[a,b,medio]);
  const linea=plan.rama(a,b,d);
  plan.resolver();
  if(libre)assert.equal(linea.d,d);
  else{
   assert.notEqual(linea.d,d);
   assert.ok(linea.camino.every((p,i,c)=>!i||!cruza(c[i-1],p,medio,0)));
  }
 }
});

test('Después del arrastre se recupera la recta si el pasillo vuelve a quedar libre',()=>{
 const a=caja(0,0),b=caja(360,0);
 for(const y of [0,105,0]){
  const plan=planDeRutas([a,b]);
  plan.fija('M180 '+(y-24)+' V'+(y+24));
  const rama=plan.rama(a,b);
  plan.resolver();
  assert.equal(rama.d==='M50 0 L310 0',y===105);
 }
});

test('El desvío puede rodear el extremo de una flecha larga sin tapar su punta',()=>{
 const a=caja(0,0),b=caja(330,0);
 const plan=planDeRutas([a,b]);
 plan.fija('M162 -76 V90');
 plan.fija('M156 82 L162 90 L168 82');
 const linea=plan.rama(a,b);
 plan.resolver();
 assert.ok(linea.camino.some(p=>p.y<=-86||p.y>=100));
 assert.ok(linea.camino.every((p,i,c)=>!i||!cruza(c[i-1],p,{l:156,r:168,t:-76,b:90},0)));
});
