import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {sistemaExterior,sistemaSolar} from '../dist/mapa-galaxia-solar.js';

// Las esferas se calculan con el trazador real. Registramos su posición
// proyectada y los píxeles de cada recorte sin depender de un navegador.
function escenario(t){
 const anterior=globalThis.OffscreenCanvas;
 const cuerpos=[],soles=[];
 let creados=0,x,y,giro;
 globalThis.OffscreenCanvas=class {
  constructor(w,h){this.width=w;this.height=h;this.tonos=[];creados++}
  getContext(){return this}
  save(){} restore(){} scale(){} translate(){} fillRect(){} beginPath(){} moveTo(){} lineTo(){} stroke(){}
  createRadialGradient(){return {addColorStop:(t,c)=>this.tonos.push(c)}}
  createImageData(w,h){return {data:new Uint8ClampedArray(w*h*4)}}
  putImageData(imagen){this.datos=imagen.data}
 };
 t.after(()=>{if(anterior)globalThis.OffscreenCanvas=anterior;else delete globalThis.OffscreenCanvas});
 const ctx={
  save(){},restore(){},transform(){},scale(){},
  translate(a,b){x=a;y=b},
  rotate(a){giro=a},
  drawImage(tela){
   if(tela.datos){
    const rgba=tela.datos.slice();
    // Un píxel transparente no contribuye a la imagen compuesta.
    for(let i=0;i<rgba.length;i+=4)if(!rgba[i+3])rgba[i]=rgba[i+1]=rgba[i+2]=0;
    const pixels=createHash('sha256').update(rgba).digest('hex');
    cuerpos.push({x,y,giro,w:tela.width,h:tela.height,pixels});
   }else soles.push({x,y,tonos:tela.tonos.slice()});
  }
 };
 return (variante,u=0,v=0,solar=false)=>{
  cuerpos.length=soles.length=0;
  if(solar)sistemaSolar(ctx,96,96,83.52,-.32,32,u,v,variante);
  else sistemaExterior(ctx,96,u,v,variante);
  return {cuerpos:cuerpos.slice(),soles:soles.slice(),creados};
 };
}

test('Cada gigante conserva el centro, modifica su luz con la cámara y mantiene su propia familia de lunas',t=>{
 const dibujar=escenario(t);
 const principal=escena=>escena.cuerpos.find(c=>c.x===96&&c.y===96);
 for(let i=0;i<8;i++){
  const inicial=dibujar(i),lado=dibujar(i,.7,-.65),vuelta=dibujar(i);
  assert.equal(inicial.cuerpos.length,[2,3,2,4,3,2,4,3][i]);
  const a=principal(inicial),b=principal(lado);
  assert.equal(a.w>a.h,[0,1,3,7].includes(i),'sólo los gigantes gaseosos tienen anillos');
  assert.equal(a.w,b.w);
  assert.equal(a.h,b.h);
  assert.notDeepEqual(a.pixels,b.pixels);
  assert.notEqual(a.giro,b.giro);
  assert.deepEqual(inicial,vuelta);
  assert.equal(lado.creados,inicial.creados,'se reutilizan los recortes al cambiar de ángulo');
  const lunas=lista=>lista.cuerpos.filter(c=>c.x!==96).map(c=>c.x);
  assert.notDeepEqual(lunas(inicial),lunas(lado));
 }
});

test('Cada sistema tiene una corona y órbitas propias, conservadas al cambiar de cámara y de variante',t=>{
 const dibujar=escenario(t),coronas=new Set();
 const referencia=dibujar(undefined,0,0,true);
 for(let i=0;i<8;i++){
  const inicial=dibujar(i,0,0,true),lado=dibujar(i,-.8,.63,true);
  assert.equal(inicial.cuerpos.length,[6,5,4,5,4,5,6,5][i]);
  assert.equal(lado.creados,inicial.creados);
  assert.deepEqual(lado.soles.slice(0,2),inicial.soles.slice(0,2));
  assert.equal(inicial.soles.length,i===4?3:2);
  if(i===4){
   const secundaria=inicial.soles[2];
   assert.notDeepEqual(secundaria.tonos,inicial.soles[1].tonos);
   assert.notEqual(secundaria.x,lado.soles[2].x);
   assert.notEqual(secundaria.y,lado.soles[2].y);
  }
  assert.equal(inicial.soles[1].x,96);
  assert.equal(inicial.soles[1].y,96);
  coronas.add(inicial.soles[1].tonos.join());
  assert.notDeepEqual(lado.cuerpos.map(c=>c.x),inicial.cuerpos.map(c=>c.x));
 }
 assert.equal(coronas.size,8);
 const vuelta=dibujar(0,0,0,true);
 assert.deepEqual(vuelta.cuerpos,referencia.cuerpos);
 assert.deepEqual(vuelta.soles,referencia.soles);
});
