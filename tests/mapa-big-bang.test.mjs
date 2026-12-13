import test from 'node:test';
import assert from 'node:assert/strict';
import {bigBang} from '../dist/mapa-big-bang.js';

function simular(t){
 const cola=new Map(),capas=new Set(),telas=[];
 let numero=0;
 const mocks={
  requestAnimationFrame(f){cola.set(++numero,f);return numero},
  cancelAnimationFrame(id){cola.delete(id)}
 };
 for(const [k,v] of Object.entries(mocks)){
  const descriptor=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>descriptor?Object.defineProperty(globalThis,k,descriptor):delete globalThis[k]);
 }
 const doc={createElement(tipo){
  assert.equal(tipo,'canvas');
  const ctx={
   save(){},restore(){},rotate(){},scale(){},translate(){},fillRect(){},
   createRadialGradient(){return {addColorStop:(t,color)=>this.colores.push(color)}},
   cantidad:0,colores:[],trazos:[],
   clearRect(){this.cantidad=0;this.trazos.length=0},
   drawImage(tela,...args){
    assert.ok(args.every(Number.isFinite));
    assert.ok(this.globalAlpha>=0&&this.globalAlpha<=1);
    this.trazos.push(args.slice(-4));
    this.cantidad++;
   }
  };
  const tela={style:{},ctx,getContext:()=>doc.sinCanvas?null:ctx,
   setAttribute(k,v){this[k]=v},remove(){capas.delete(this)}};
  telas.push(tela);
  return tela;
 }};
 const cielo={ownerDocument:doc,clientWidth:4096,clientHeight:2160,append(el){capas.add(el)}};
 function avanzar(ms){
  assert.equal(cola.size,1);
  const [[id,f]]=cola;
  cola.delete(id);
  f(ms);
 }
 return {cielo,cola,telas,capas,doc,avanzar};
}
const origen={x:330,y:480},destino={x:3630,y:480};

test('Los ocho Big Bang cambian la geometría de la onda y de la estela con el mismo presupuesto',t=>{
 const {cielo,cola,capas,telas,avanzar}=simular(t);
 const paletas=new Set(),formas=new Set(),estelas=new Set();
 let finales=0;
 for(let variante=0;variante<8;variante++){
  const cancelar=bigBang(cielo,origen,destino,()=>finales++,variante);
  assert.equal(capas.size,2);
  const [onda,chorro]=capas;
  paletas.add(telas.at(-2).ctx.colores.join());
  avanzar(0);avanzar(160);
  assert.ok(onda.ctx.cantidad>50);
  assert.equal(chorro.ctx.cantidad,0);
  avanzar(635);
  // Comparar las proporciones y posiciones de los dos frentes sin contar el polvo aleatorio.
  formas.add(JSON.stringify(onda.ctx.trazos.filter(([x,y,w,h])=>w>110||h>110)));
  estelas.add(JSON.stringify(chorro.ctx.trazos));
  assert.ok(onda.ctx.cantidad+chorro.ctx.cantidad<250);
  assert.equal(telas.length,4*(variante+1));
  avanzar(1100);
  assert.ok(onda.hidden);
  assert.equal(chorro.style.transform,'translate(3504px,354px)');
  assert.ok(chorro.ctx.cantidad>0);
  avanzar(1500);cancelar();
  assert.equal(cola.size,0);
  assert.equal(capas.size,0);
  assert.equal(finales,variante+1);
 }
 assert.equal(paletas.size,8);
 assert.equal(formas.size,8);
 assert.equal(estelas.size,8);
});

test('El frente nace en la galaxia y la materia sigue una curva hasta el otro núcleo en dos capas locales',t=>{
 const {cielo,cola,capas,telas,avanzar}=simular(t);
 const cancelar=bigBang(cielo,origen,destino);
 assert.equal(capas.size,2);
 const [onda,chorro]=capas;
 assert.equal(onda.style.transform,'translate(120px,270px)');
 for(const c of capas){
  assert.equal(c['aria-hidden'],'true');
  assert.equal(c.style.pointerEvents,'none');
 }
 avanzar(0);avanzar(140);
 assert.ok(onda.ctx.cantidad>50);
 assert.equal(chorro.ctx.cantidad,0);
 avanzar(635);
 const [x,y]=chorro.style.transform.match(/-?[\d.]+/g).map(Number);
 assert.ok(Math.abs(x+chorro.width/2-(origen.x+destino.x)/2)<.1);
 assert.ok(y+chorro.height/2>origen.y);
 assert.ok(chorro.ctx.cantidad>20);
 assert.ok(onda.ctx.cantidad+chorro.ctx.cantidad<250);
 avanzar(1100);
 assert.ok(onda.hidden);
 assert.equal(chorro.style.transform,'translate(3504px,354px)');
 assert.ok(chorro.ctx.cantidad>0);
 avanzar(1490);avanzar(1500);
 cancelar();
 assert.equal(capas.size,0);
 assert.equal(cola.size,0);
 assert.equal(telas.length,4);
 assert.ok(telas.every(c=>c.width<=420&&c.height<=420));
});

test('Un nuevo estallido sustituye al anterior y tanto la cancelación como el final retiran todos los cuadros',t=>{
 const {cielo,capas,cola,avanzar,doc}=simular(t);
 const anterior=bigBang(cielo,origen,destino);
 avanzar(100);avanzar(700);
 const segundo=bigBang(cielo,destino,origen);
 anterior();
 assert.equal(capas.size,2);
 avanzar(750);
 segundo();segundo();
 assert.equal(capas.size,0);
 assert.equal(cola.size,0);
 bigBang(cielo,origen,origen);
 avanzar(900);avanzar(1200);
 doc.hidden=true;avanzar(1240);
 assert.equal(capas.size,0);
 assert.equal(cola.size,0);
});

test('Sin lienzo, coordenadas válidas o documento visible no se programa ni se inserta nada',t=>{
 const {cielo,doc,capas,cola}=simular(t);
 bigBang(cielo,origen,{x:NaN,y:0})();
 doc.hidden=true;bigBang(cielo,origen,destino)();
 doc.hidden=false;doc.sinCanvas=true;bigBang(cielo,origen,destino)();
 assert.equal(capas.size,0);
 assert.equal(cola.size,0);
});

test('Las nuevas estelas completan la trayectoria a 1100 ms con menos de 200 trazos por cuadro',t=>{
 const {cielo,capas,avanzar}=simular(t);
 const curvas=new Set();
 for(let variante=4;variante<8;variante++){
  bigBang(cielo,origen,destino,null,variante);
  const [onda,chorro]=capas;
  const curva=[];
  for(let ms=0;ms<=1100;ms+=20){
   avanzar(ms);
   const trazos=(onda.hidden?0:onda.ctx.cantidad)+chorro.ctx.cantidad;
   assert.ok(trazos<200,'variante '+variante+' a '+ms+' ms');
   if(ms>170)curva.push(chorro.style.transform);
  }
  assert.equal(curva.at(-1),'translate(3504px,354px)');
  curvas.add(curva.join());
  avanzar(1500);
 }
 assert.equal(curvas.size,4);
});
