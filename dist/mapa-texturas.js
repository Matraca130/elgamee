import {sistemaSolar,sistemaExterior} from './mapa-galaxia-solar.js?v=solar-2';
import {pintarDisco} from './mapa-galaxias-espirales.js?v=bracos-1';

// El giro se aplica al disco completo. La inclinación queda en la moldura.
const espiral={semente:412,bracos:2,volta:5.41,nevoa:'#536eb6',gas:'#9bbdff',centro:'#ffe0b1'};
const hermana={semente:7,bracos:4,volta:-3.21,nevoa:'#6d47ba',gas:'#aca5ff',centro:'#ffb680'};

function pintarGalaxia(ctx,disco){
 const escala=ctx.canvas.width/300;
 ctx.setTransform(escala,0,0,escala,150*escala,150*escala);
 pintarDisco(ctx,disco);
 // O gás se dissipa antes da borda quadrada da textura, inclusive ao girar.
 ctx.globalCompositeOperation='destination-in';
 ctx.globalAlpha=1;
 const borda=ctx.createRadialGradient(0,0,105,0,0,149);
 borda.addColorStop(0,'#fff');borda.addColorStop(1,'#fff0');
 ctx.fillStyle=borda;ctx.fillRect(-150,-150,300,300);
}

function pintar(ctx,tipo,disco){
 const r=ctx.canvas.width/2;
 switch(tipo){
  case 'sistema':return sistemaSolar(ctx,r,r,r*.87,-.32,32);
  case 'planetas':return sistemaExterior(ctx,r);
  case 'espiral':return pintarGalaxia(ctx,espiral);
  case 'hermana':return pintarGalaxia(ctx,hermana);
  case 'disco':return pintarGalaxia(ctx,disco);
 }
}

// Un único trabajador prepara los seis fondos en serie y libera los mapas
// de bits después de entregarlos. No recibe coordenadas del mouse ni del mapa.
if(typeof self!=='undefined'&&typeof document==='undefined'){
 self.onmessage=({data:{id,lado,tipo,disco}})=>{
  const c=new OffscreenCanvas(lado,lado);
  pintar(c.getContext('2d'),tipo,disco);
  const imagen=c.transferToImageBitmap();
  self.postMessage({id,imagen},[imagen]);
 };
}

const pendientes=new Map();
let tarea,id=0,sinWorker=false;
function liberar(){
 tarea?.terminate();tarea=null;
}
function recibir({data:{id,imagen}}){
 const trabajo=pendientes.get(id);
 pendientes.delete(id);
 try{
  trabajo?.ctx.drawImage(imagen,0,0);
 }finally{
  imagen.close();
  if(!pendientes.size)liberar();
 }
}

// Compatibilidad con navegadores sin lienzos en segundo plano. Sólo una
// textura por turno libre, con menos píxeles en los dispositivos antiguos.
const cola=[];
function siguiente(){
 const {ctx,tipo,disco}=cola.shift();
 const lado=Math.min(512,ctx.canvas.width);
 ctx.canvas.width=ctx.canvas.height=lado;
 if(cola.length)programar();
 pintar(ctx,tipo,disco);
}
function programar(){
 if(typeof requestIdleCallback==='function')requestIdleCallback(siguiente,{timeout:450});
 else setTimeout(siguiente,32);
}
function alternativo(trabajo){
 if(typeof window==='undefined')return pintar(trabajo.ctx,trabajo.tipo,trabajo.disco);
 if(cola.push(trabajo)===1)programar();
}
function recuperar(){
 sinWorker=true;
 liberar();
 for(const trabajo of pendientes.values())alternativo(trabajo);
 pendientes.clear();
}
export function textura(ctx,tipo,disco){
 const trabajo={ctx,tipo,disco};
 if(sinWorker||typeof Worker!=='function'||typeof OffscreenCanvas!=='function'||
    !OffscreenCanvas.prototype.transferToImageBitmap)return alternativo(trabajo);
 pendientes.set(++id,trabajo);
 try{
  if(!tarea){
   tarea=new Worker(new URL('./mapa-texturas.js?v=bracos-1',import.meta.url),{type:'module'});
   tarea.onmessage=recibir;
   tarea.onerror=tarea.onmessageerror=recuperar;
  }
  tarea.postMessage({id,tipo,disco,lado:ctx.canvas.width});
 }catch{recuperar()}
}
