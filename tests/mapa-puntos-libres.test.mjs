import test from 'node:test';
import assert from 'node:assert/strict';
import {puntosLibres,ubicarPunto} from '../dist/mapa-puntos-libres.js';

const choca=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;

test('sólo guardar un punto nuevo y confirmar su eliminación activan el púlsar',t=>{
 const pagina={},controles=new Map(),botones=[],luces=[];
 let activo=true,reducido=false,id=0;
 function elemento(){
  const hijos=new Map(),propiedades=new Map();
  return {
   style:{setProperty:(k,v)=>propiedades.set(k,v),getPropertyValue:k=>propiedades.get(k)},dataset:{},
   querySelector(k){if(!hijos.has(k))hijos.set(k,elemento());return hijos.get(k)},
   querySelectorAll:()=>[],matches:()=>activo,addEventListener(){},setAttribute(){},focus(){},
   getBoundingClientRect:()=>({left:10,top:20,width:18,height:18}),
   close(){this.open=false},showModal(){this.open=true},remove(){this.eliminado=true},
   append(el){if(el.className==='pl-pulsar')luces.push({el,padre:this});else botones.push(el)}
  };
 }
 const buscar=k=>{if(!controles.has(k))controles.set(k,elemento());return controles.get(k)};
 const entorno={
  document:{getElementById:buscar,querySelector:()=>null,createElement:elemento},
  window:elemento(),innerWidth:1200,innerHeight:800,matchMedia:()=>({matches:reducido}),
  ResizeObserver:class{observe(){}},requestAnimationFrame:()=>1,cancelAnimationFrame(){}
 };
 for(const [k,v] of Object.entries(entorno)){
  const previo=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,value:v});
  t.after(()=>previo?Object.defineProperty(globalThis,k,previo):delete globalThis[k]);
 }
 const vista=puntosLibres({page:()=>pagina,uid:()=>String(++id),guardar:cambio=>cambio()});
 const guardar=()=>{
  buscar('pl-palabra').value='Sol';
  buscar('pl-editor').querySelector('form').onsubmit({preventDefault(){}});
 };
 const agregar=()=>{buscar('pl-nuevo').onclick();guardar()};
 vista.actualizar();agregar();vista.actualizar();
 assert.equal(luces.length,1);
 assert.equal(luces[0].padre,botones[0].querySelector('i'));
 luces[0].el.onanimationend();
 assert.ok(luces[0].el.eliminado);
 botones[0].onclick({});guardar();
 botones[0].onclick({});buscar('pl-eliminar').onclick();
 assert.equal(luces.length,1);
 buscar('pl-eliminar').onclick();
 assert.equal(luces.length,2);
 assert.equal(luces[1].padre,buscar('puntos-libres'));
 assert.equal(pagina.puntosLibres,undefined);
 luces[1].el.onanimationend();
 activo=false;agregar();
 activo=true;reducido=true;agregar();
 reducido=false;document.hidden=true;agregar();
 assert.equal(luces.length,2);
});

test('los cinco puntos empiezan separados debajo de Punto libre en el margen derecho',()=>{
 const area={w:1220,h:620},usados=[{x:1080,y:0,w:140,h:36}];
 for(const w of [90,42,235,121,168]){
  const b={w,h:42},pos=ubicarPunto(area,b,{x:area.w-w,y:48},usados,true);
  assert.equal(pos.x,area.w-w);
  assert.ok(pos.y>=45);
  assert.ok(!usados.some(r=>choca({...pos,...b},r)));
  usados.push({...pos,...b});
 }
});

test('el arrastre respeta el lugar elegido y los bordes incluso al reducir la ventana',()=>{
 const area={w:400,h:381},b={w:89,h:42};
 for(const [pedido,esperado] of [
  [{x:87,y:27},{x:87,y:27}],
  [{x:-24,y:410},{x:0,y:339}],
  [{x:345,y:-10},{x:311,y:0}]
 ])assert.deepEqual(ubicarPunto(area,b,pedido,[]),esperado);
 const previo={x:260,y:48,w:140,h:42};
 const pos=ubicarPunto(area,b,{x:300,y:48},[previo]);
 assert.ok(!choca({...pos,...b},previo));
});

test('teléfono y tableta en horizontal dejan sitio al acceso rápido y a los cinco puntos',()=>{
 for(const {w,h,ancho,alto} of [{w:340,h:392,ancho:126,alto:42},{w:702,h:163,ancho:165,alto:37}]){
  const usados=[{x:w-148,y:0,w:148,h:36},{x:w-52,y:Math.round(h*.58),w:52,h:52}];
  for(let i=0;i<5;i++){
   const b={w:ancho,h:alto},pos=ubicarPunto({w,h},b,{x:w-ancho,y:48},usados,true);
   assert.ok(pos.x>=0&&pos.x+ancho<=w&&pos.y>=0&&pos.y+alto<=h);
   assert.ok(!usados.some(r=>choca({...pos,...b},r)));
   usados.push({...pos,...b});
  }
 }
});
