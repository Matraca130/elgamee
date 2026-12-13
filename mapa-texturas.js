import {nebulosas} from './mapa-nebulosas.js?v=cielos-2';
import {sistemaSolar,sistemaExterior} from './mapa-galaxia-solar.js?v=cielos-2';
import {pintarDisco} from './mapa-galaxias-espirales.js?v=cielos-2';

// El giro se aplica al disco completo. La inclinación queda en la moldura.
const espiral={semente:412,bracos:2,volta:5.41,nevoa:'#536eb6',gas:'#9bbdff',centro:'#ffe0b1'};
const hermana={semente:7,forma:'barrada',bracos:2,volta:-3.21,nevoa:'#a45848',gas:'#ffbb77',centro:'#ffe2ad'};

function pintarGalaxia(ctx,disco){
 const escala=ctx.canvas.width/300;
 ctx.setTransform(escala,0,0,escala,150*escala,150*escala);
 pintarDisco(ctx,disco);
 // O gás se dissipa antes da borda quadrada da textura, inclusive ao girar.
 ctx.globalCompositeOperation='destination-in';
 ctx.globalAlpha=1;
 const borda=ctx.createRadialGradient(0,0,121,0,0,149);
 borda.addColorStop(0,'#fff');borda.addColorStop(1,'#fff0');
 ctx.fillStyle=borda;ctx.fillRect(-150,-150,300,300);
}

function pintar(ctx,tipo,disco,u=0,v=0){
 const r=ctx.canvas.width/2;
 switch(tipo){
  case 'nebulosa':return nebulosas(ctx,ctx.canvas.width,ctx.canvas.height,disco.semilla,disco.variante);
  case 'sistema':return sistemaSolar(ctx,r,r,r*.87,disco?.giro??-.32,disco?.semilla??32,u,v,disco?.variante);
  case 'planetas':return sistemaExterior(ctx,r,u,v,disco?.variante);
  case 'espiral':return pintarGalaxia(ctx,espiral);
  case 'hermana':return pintarGalaxia(ctx,hermana);
  case 'disco':return pintarGalaxia(ctx,disco);
 }
}

// Las texturas iniciales se pintan una vez. Para una vista interactiva se
// reutiliza el lienzo de cada sistema y se recibe sólo la orientación.
if(typeof self!=='undefined'&&typeof document==='undefined'){
 const vistas=new Map();
 self.onmessage=({data:{id,lado,tipo,disco,u,v}})=>{
  const inicio=performance.now();
  const clave=tipo+lado;
  let c=vistas.get(clave);
  if(!c||c.width!==lado){
   c=new OffscreenCanvas(lado,tipo==='nebulosa'?Math.round(lado*.625):lado);
   if(u!==undefined)vistas.set(clave,c);
  }
  pintar(c.getContext('2d'),tipo,disco,u,v);
  const imagen=c.transferToImageBitmap();
  const salida={id,imagen};
  if(u!==undefined)salida.coste=performance.now()-inicio;
  self.postMessage(salida,[imagen]);
 };
}

const listos=new WeakMap(),actuales=new WeakMap();
const disponible=()=>!sinWorker&&typeof Worker==='function'&&typeof OffscreenCanvas==='function'&&
 !!OffscreenCanvas.prototype.transferToImageBitmap;
const nuevoWorker=()=>new Worker(new URL('./mapa-texturas.js?v=cielos-2',import.meta.url),{type:'module'});

const pendientes=new Map();
let tarea,id=0,sinWorker=false;
function liberar(){
 tarea?.terminate();tarea=null;
}
function recibir({data:{id,imagen}}){
 const trabajo=pendientes.get(id);
 pendientes.delete(id);
 try{
  if(!trabajo||actuales.get(trabajo.ctx.canvas)!==trabajo)return;
  trabajo.ctx.drawImage(imagen,0,0);
  trabajo.alListo?.();
  if(trabajo?.tipo==='planetas'||trabajo?.tipo==='sistema'){
   listos.set(trabajo.ctx.canvas,trabajo);
  }
 }finally{
  imagen.close();
  if(!pendientes.size)liberar();
 }
}

// Compatibilidad con navegadores sin lienzos en segundo plano. Sólo una
// textura por turno libre, con menos píxeles en los dispositivos antiguos.
const cola=[];
function siguiente(){
 const {ctx,tipo,disco,alListo}=cola.shift();
 const lado=Math.min(tipo==='nebulosa'?256:512,ctx.canvas.width);
 ctx.canvas.width=lado;
 ctx.canvas.height=tipo==='nebulosa'?Math.round(lado*.625):lado;
 if(cola.length)programar();
 pintar(ctx,tipo,disco);
 alListo?.();
}
function programar(){
 if(typeof requestIdleCallback==='function')requestIdleCallback(siguiente,{timeout:450});
 else setTimeout(siguiente,32);
}
function alternativo(trabajo){
 if(actuales.get(trabajo.ctx.canvas)!==trabajo)return;
 if(typeof window==='undefined'){
  pintar(trabajo.ctx,trabajo.tipo,trabajo.disco);
  return trabajo.alListo?.();
 }
 const i=cola.findIndex(t=>t.ctx===trabajo.ctx);
 if(i!==-1){cola[i]=trabajo;return}
 if(cola.push(trabajo)===1)programar();
}
function recuperar(){
 sinWorker=true;
 liberar();
 for(const trabajo of pendientes.values())alternativo(trabajo);
 pendientes.clear();
}
// Sólo hay un cielo en el editor. Al navegar deprisa, dejar de calcular
// texturas que ya no se mostrarán. El trabajador de perspectiva es aparte.
export function descartarPagina(){
 if(tarea){
  liberar();
  pendientes.clear();
 }
}
export function textura(ctx,tipo,disco,alListo){
 const trabajo={ctx,tipo,disco,alListo};
 // Al pasar de página se reutilizan los lienzos. No dejar la imagen
 // anterior debajo de una textura transparente ni aceptar respuestas viejas.
 if(actuales.has(ctx.canvas)){
  listos.delete(ctx.canvas);
  ctx.canvas.width=ctx.canvas.width;
 }
 actuales.set(ctx.canvas,trabajo);
 if(!disponible())return alternativo(trabajo);
 pendientes.set(++id,trabajo);
 try{
  if(!tarea){
   tarea=nuevoWorker();
   tarea.onmessage=recibir;
   tarea.onerror=tarea.onmessageerror=recuperar;
  }
  tarea.postMessage({id,tipo,disco,lado:ctx.canvas.width});
 }catch{recuperar()}
}

// Una vista en vuelo, sólo el último ángulo pendiente por sistema. Se guarda
// el encuadre inicial al entrar y se recupera sin cálculo al salir o pausar.
export function observador(){
 if(!disponible())return;
 const activas=new Map(),cola=new Map();
 let worker,ocupado,reposo,fallo=false,lentas=0;
 function cerrar(){
  clearTimeout(reposo);
  worker?.terminate();worker=ocupado=undefined;
 }
 function copiar(ctx,imagen){
  ctx.clearRect(0,0,ctx.canvas.width,ctx.canvas.height);
  ctx.drawImage(imagen,0,0);
 }
 function restaurar(el){
  const vista=activas.get(el);
  if(!vista)return;
  cola.delete(el);
  activas.delete(el);
  copiar(vista.ctx,vista.base);
 }
 function estatico(){
  fallo=true;
  cerrar();
  for(const el of activas.keys())restaurar(el);
 }
 function cuadro({data:{id,imagen,coste}}){
  try{
   if(!ocupado||ocupado.id!==id)return;
   const {el,vista}=ocupado;
   ocupado=undefined;
   lentas=coste>45?lentas+1:0;
   if(lentas>=3)return estatico();
   if(activas.get(el)===vista&&listos.get(el)===vista.origen)copiar(vista.ctx,imagen);
   enviar();
  }catch{estatico()}
  finally{imagen.close()}
 }
 function enviar(){
  if(ocupado||fallo)return;
  clearTimeout(reposo);
  if(!cola.size){
   if(worker)reposo=setTimeout(cerrar,1800);
   return;
  }
  const [el,{u,v}]=cola.entries().next().value;
  cola.delete(el);
  const vista=activas.get(el);
  if(!worker){
   worker=nuevoWorker();
   worker.onmessage=cuadro;
   worker.onerror=worker.onmessageerror=estatico;
  }
  ocupado={el,vista,id:++id};
  worker.postMessage({id,tipo:vista.tipo,disco:vista.disco,lado:el.width,u,v});
 }
 return (el,u,v)=>{
  if(fallo)return;
  if(!u&&!v)return restaurar(el);
  const listo=listos.get(el);
  if(!listo)return;
  try{
   if(!activas.has(el)){
    const base=new OffscreenCanvas(el.width,el.height);
    base.getContext('2d').drawImage(el,0,0);
    activas.set(el,{...listo,origen:listo,base});
   }
   cola.set(el,{u,v});
   enviar();
  }catch{estatico()}
 };
}
