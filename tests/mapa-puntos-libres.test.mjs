import test from 'node:test';
import assert from 'node:assert/strict';
import {ubicarPunto} from '../dist/mapa-puntos-libres.js';

const choca=(a,b)=>a.x<b.x+b.w&&b.x<a.x+a.w&&a.y<b.y+b.h&&b.y<a.y+a.h;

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
