import test from 'node:test';
import assert from 'node:assert/strict';
import {camara,esfera} from '../dist/mapa-galaxia-solar.js';
import {textura} from '../dist/mapa-texturas.js';

function muestra(luz,anillos=false){
 const w=219,h=115,datos=new Uint8ClampedArray(w*h*4);
 esfera(datos,w,h,50,[182,148,105],luz,anillos);
 return (x,y)=>Array.from(datos.slice(4*((57+y)*w+x+109),4*((57+y)*w+x+110)));
}

test('Al cambiar la dirección de la estrella se invierten la luz y la sombra del planeta',()=>{
 for(const signo of [-1,1]){
  const pixel=muestra([signo,0,0]);
  assert.ok(pixel(40*signo,0)[0]>120);
  assert.ok(pixel(-40*signo,0)[0]<18);
  assert.equal(pixel(0,0)[3],255);
  assert.equal(pixel(0,56)[3],0);
  assert.equal(pixel(60,0)[3],0);
 }
});
test('El disco proyecta la sombra sobre las partículas y oculta el lado posterior del anillo',()=>{
 const con=muestra([1,0,0],true);
 assert.ok(con(-4,-24)[0]<20);
 assert.ok(con(-4,24)[0]>150);
 assert.ok(con(76,0)[0]>con(-76,0)[0]*4);
 assert.ok(con(76,0)[3]>110);
 assert.equal(con(109,0)[3],0);
});

function sustituir(t,entorno){
 for(const [clave,valor] of Object.entries(entorno)){
  const inicial=Object.getOwnPropertyDescriptor(globalThis,clave);
  Object.defineProperty(globalThis,clave,{configurable:true,value:valor});
  t.after(()=>inicial?Object.defineProperty(globalThis,clave,inicial):delete globalThis[clave]);
 }
}

test('Seis capas comparten un trabajador y liberan cada imagen al recibirla',t=>{
 const encargos=[],pintados=[],libres=[];
 let tarea,inicios=0;
 sustituir(t,{
  OffscreenCanvas:class {transferToImageBitmap(){}},
  Worker:class {
   constructor(url){assert.match(url.pathname,/mapa-texturas\.js$/);tarea=this;inicios++}
   postMessage(p){encargos.push(p)}
   terminate(){this.fin=true}
  }
 });
 for(const tipo of ['sistema','planetas','espiral','hermana','disco','disco']){
  const ctx={canvas:{width:780},drawImage(imagen){pintados.push(imagen.id)}};
  textura(ctx,tipo);
 }
 assert.equal(inicios,1);
 assert.equal(encargos.length,6);
 assert.deepEqual(pintados,[]);
 for(const {id} of encargos.reverse()){
  assert.ok(!tarea.fin);
  tarea.onmessage({data:{id,imagen:{id,close:()=>libres.push(id)}}});
 }
 assert.equal(pintados.length,6);assert.deepEqual(libres,pintados);
 assert.ok(tarea.fin);
});

test('Sin procesamiento en segundo plano se aplaza cada disco y se limita la resolución',t=>{
 const turnos=[],lienzos=[];
 sustituir(t,{window:{},requestIdleCallback:fn=>turnos.push(fn)});
 for(const lado of [984,792]){
  const ctx={canvas:{width:lado},setTransform(){},fillRect(){},createRadialGradient(){return {addColorStop(){}}}};
  textura(ctx,'disco',{semente:2,bracos:2,volta:3,centro:'#f5f3fa',gas:'#ff0000',nevoa:'#ff7f7f'});
  lienzos.push(ctx.canvas);
 }
 assert.equal(turnos.length,1);
 assert.deepEqual(lienzos.map(e=>e.width),[984,792]);
 turnos.shift()();
 assert.deepEqual(lienzos.map(e=>e.width),[512,792]);
 turnos.shift()();
 assert.deepEqual(lienzos.map(e=>e.width),[512,512]);
 assert.equal(turnos.length,0);
});

const perfiles={
 espiral:{semente:412,bracos:2,volta:5.41,nevoa:'#536eb6',gas:'#9bbdff',centro:'#ffe0b1'},
 hermana:{semente:7,forma:'barrada',bracos:2,volta:-3.21,nevoa:'#a45848',gas:'#ffbb77',centro:'#ffe2ad'},
 disco:{semente:137,forma:'anular',bracos:2,volta:3.46,nevoa:'#5169c1',gas:'#8bd2ff',centro:'#ffcc9e'}
};

function registrar(){
 const estrellas=[],nubes=[];
 const ctx={
  canvas:{width:740},globalAlpha:1,
  setTransform(...matriz){this.matriz=matriz},
  createRadialGradient(...radios){
   const colores=[];
   nubes.push({radios,colores});
   return {addColorStop(t,color){colores.push([t,color])}};
  },
  fillRect(x,y,r){
   // El gas y el polvo usan gradientes. Sólo las estrellas usan color plano.
   if(typeof this.fillStyle==='string')estrellas.push([x,y,r,this.globalAlpha,this.fillStyle]);
  }
 };
 return {ctx,estrellas,nubes};
}

test('La ruta local pinta los tres perfiles de frente, con 3120 estrellas y polvo en la misma textura',t=>{
 const cola=[];
 sustituir(t,{window:{},Worker:undefined,requestIdleCallback:fn=>cola.push(fn)});
 for(const [tipo,perfil] of Object.entries(perfiles)){
  const disco=registrar(),referencia=registrar();
  textura(disco.ctx,tipo,tipo==='disco'?perfil:undefined);
  textura(referencia.ctx,'disco',perfil);
  assert.equal(disco.estrellas.length,0);
  cola.shift()();
  assert.equal(disco.estrellas.length,3120);
  assert.ok(disco.nubes.length>500);
  assert.deepEqual(disco.ctx.matriz,[512/300,0,0,512/300,256,256]);
  assert.equal(disco.ctx.globalCompositeOperation,'destination-in');
  assert.deepEqual(disco.nubes.at(-1),{radios:[0,0,121,0,0,149],colores:[[0,'#fff'],[1,'#fff0']]});
  cola.shift()();
  assert.deepEqual(disco.estrellas,referencia.estrellas);
  assert.deepEqual(disco.nubes,referencia.nubes);
 }
});

test('El trabajador entrega una sola imagen por disco con las mismas estrellas y nubes que la ruta local',async t=>{
 const locales=new Map();
 for(const tipo of Object.keys(perfiles)){
  const local=registrar();
  textura(local.ctx,tipo,tipo==='disco'?perfiles.disco:undefined);
  locales.set(tipo,local);
 }
 const worker={},eventos=[];
 let tarea,lienzo;
 sustituir(t,{
  self:worker,
  OffscreenCanvas:class {
   getContext(){return lienzo.ctx}
   transferToImageBitmap(){return {close(){eventos.push('liberar')}}}
  },
  Worker:class {
   constructor(url){assert.equal(url.search,'?v=cielos-2');tarea=this}
   postMessage(mensaje){
    assert.deepEqual(Object.keys(mensaje).sort(),['disco','id','lado','tipo']);
    worker.onmessage({data:structuredClone(mensaje)});
   }
   terminate(){eventos.push('terminar')}
  }
 });
 await import('../dist/mapa-texturas.js?prueba-trabajador');
 worker.postMessage=(data,transferencias)=>{
  assert.deepEqual(Object.keys(data).sort(),['id','imagen']);
  assert.deepEqual(transferencias,[data.imagen]);
  tarea.onmessage({data});
 };
 for(const tipo of Object.keys(perfiles)){
  const local=locales.get(tipo),perfil=tipo==='disco'?perfiles.disco:undefined;
  lienzo=registrar();
  const destino={canvas:{width:740},drawImage(){eventos.push('imagen')}};
  textura(destino,tipo,perfil);
  assert.equal(lienzo.estrellas.length,3120);
  assert.deepEqual(lienzo.estrellas,local.estrellas);
  assert.deepEqual(lienzo.nubes,local.nubes);
  assert.deepEqual(eventos.splice(0),['imagen','liberar','terminar']);
 }
});

test('Los tres perfiles tienen gas y surcos de polvo en los anillos que revela cada tramo de crecimiento',()=>{
 for(const [tipo,perfil] of Object.entries(perfiles)){
  const disco=registrar();
  textura(disco.ctx,tipo,perfil);
  const bandas=Array.from({length:5},()=>new Set());
  for(const {radios:[x,y],colores} of disco.nubes){
   const banda=bandas[Math.floor((Math.hypot(x,y)-72)/12)];
   if(banda)banda.add(colores[0][1]);
  }
  for(const [i,colores] of bandas.entries()){
   assert.ok(colores.has(perfil.gas),tipo+' gas '+i);
   assert.ok(colores.has('#080c1c'),tipo+' polvo '+i);
  }
 }
});

test('La cámara conserva el centro y las distancias 3D mientras cambia la posición aparente de la luna',()=>{
 const luna=[-.58,.62,.58],luz=[.83,-.57,.24];
 const producto=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
 for(const lado of [-1,1]){
  const ver=camara(lado,.7),p=ver(...luna),l=ver(...luz);
  assert.ok(Math.hypot(...ver(0,0,0))===0);
  assert.ok(Math.abs(Math.hypot(...p)-Math.hypot(...luna))<1e-12);
  assert.ok(Math.abs(producto(p,l)-producto(luna,luz))<1e-12);
  assert.ok(lado*(p[0]-luna[0])>.15);
  assert.ok(Math.abs(l[2]-luz[2])>.1);
 }
});

test('El planeta oculta la mitad lejana del anillo incluso cuando se abre la perspectiva',()=>{
 function ver(apertura){
  const w=221,h=119,datos=new Uint8ClampedArray(w*h*4);
  esfera(datos,w,h,50,[182,148,105],[1,0,0],true,apertura);
  return y=>datos[((59+y)*w+110)*4];
 }
 const estrecho=ver(.15),abierto=ver(.5);
 assert.ok(estrecho(40)<20);
 assert.ok(abierto(40)>120);
 assert.ok(abierto(-40)<20);
});

test('La cámara agrupa movimientos, descarta respuestas tras salir y queda estática si es lenta',async t=>{
 const cola=[],pintados=[],trabajadores=[];
 const el={width:460,height:460};
 const ctx={canvas:el,clearRect(){},drawImage(i){pintados.push(i.nombre)}};
 sustituir(t,{
  OffscreenCanvas:class {
   nombre='base';
   getContext(){return {drawImage(){}}}
   transferToImageBitmap(){}
  },
  Worker:class {
   constructor(){trabajadores.push(this)}
   postMessage(p){cola.push([this,p])}
   terminate(){this.fin=true}
  }
 });
 function entregar(nombre,coste=6){
  const [w,p]=cola.shift();
  let cerrado=false;
  w.onmessage({data:{id:p.id,imagen:{nombre,close(){cerrado=true}},coste}});
  assert.ok(cerrado);
 }
 const motor=await import('../dist/mapa-texturas.js?prueba-camara');
 motor.textura(ctx,'planetas');
 entregar('inicial');
 const mover=motor.observador();
 mover(el,.1,.2);
 for(let i=1;i<=40;i++)mover(el,i/50,.2);
 assert.equal(cola.length,1);
 entregar('uno');
 assert.equal(cola.length,1);
 assert.equal(cola[0][1].u,.8);
 mover(el,0,0);
 entregar('tarde');
 assert.deepEqual(pintados,['inicial','uno','base']);
 for(let i=1;i<=3;i++){
  mover(el,i/4,.25);
  entregar('lento'+i,65);
 }
 assert.equal(pintados.at(-1),'base');
 assert.equal(trabajadores.length,2);
 assert.ok(trabajadores.every(tarea=>tarea.fin));
 mover(el,.3,.4);
 assert.equal(cola.length,0);
 sustituir(t,{Worker:undefined});
 assert.equal(motor.observador(),undefined);
});
