import {textura,observador} from './mapa-texturas.js?v=volume-1';
import {paralaje,proyectarDisco} from './mapa-paralaje.js?v=volume-1';
import {evolucion} from './mapa-evolucion.js?v=volume-1';

// El cielo se pinta una vez por tamaño de pantalla, detrás del plano del mapa.
// El zoom, la escritura y el arrastre no cambian sus coordenadas.
function generador(semilla){
 return ()=>((semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)/4294967296);
}
const suave=t=>t*t*(3-2*t);
const mezclar=(a,b,t)=>a+(b-a)*t;
const azar=generador(482);
const campo=Float32Array.from({length:128*128},azar);
function ruido(x,y){
 const a=Math.floor(x),b=Math.floor(y),u=suave(x-a),v=suave(y-b);
 const i=a&127,j=(a+1)&127,k=(b&127)*128,l=((b+1)&127)*128;
 return mezclar(mezclar(campo[k+i],campo[k+j],u),mezclar(campo[l+i],campo[l+j],u),v);
}

// La zona central conserva la tinta de base. Las dos nubes exteriores
// tienen relieve fino y un borde difuso sin una trama regular de puntos.
export function nebulosa(u,v){
 const borde=Math.max(Math.abs(u-.5)*2,Math.abs(v-.5)*2);
 const periferia=suave(Math.max(0,(borde-.32)/.68));
 if(!periferia)return 0;
 const x=u*8,y=v*5;
 const remolino=ruido(x*1.2,y*.83)-.5;
 const a=x+remolino*1.5,b=y+ruido(y+12,x)*1.6;
 const detalle=.46*ruido(a,b)+.28*ruido(a*2,b*2)+.16*ruido(a*5,b*5)+.10*ruido(a*13,b*13);
 const d=u+.72*v-.14+remolino*.29+(detalle-.5)*.32;
 const velo=Math.exp(-16*d*d)+Math.exp(-20*(d-1.45)**2);
 return Math.min(1,periferia*velo*(.07+detalle**2*2.25));
}
function crearNubes(w,h){
 const fondo=document.createElement('canvas');
 const ancho=fondo.width=Math.min(384,Math.ceil(w/2));
 const alto=fondo.height=Math.min(240,Math.ceil(h/2));
 const c=fondo.getContext('2d');
 if(!c)return;
 const imagen=c.createImageData(ancho,alto),pixels=imagen.data;
 for(let i=0;i<pixels.length;i+=4){
  const u=(i/4%ancho)/ancho,v=Math.floor(i/4/ancho)/alto;
  const luz=nebulosa(u,v);
  pixels[i]=u<.5?111:24;
  pixels[i+1]=u<.5?72:127;
  pixels[i+2]=u<.5?214:183;
  pixels[i+3]=luz*104;
 }
 c.putImageData(imagen,0,0);
 return fondo;
}

export function estrellas(w,h){
 const random=generador(1871);
 const total=Math.min(960,Math.floor(w*h/1550));
 return Array.from({length:total},()=>{
  const u=random(),v=random(),cerca=Math.max(Math.abs(u-.5),Math.abs(v-.5))*2;
  const magnitud=random()**5;
  return {x:w*u,y:h*v,r:.35+.89*magnitud,brillo:(.16+.59*magnitud)*(.26+.74*cerca**2),fria:random()<.45};
 });
}

export function dimensiones(w,h,dpr){
 const escala=Math.min(dpr||1,2,Math.sqrt(3500000/(w*h)));
 return [Math.max(1,Math.round(w*escala)),Math.max(1,Math.round(h*escala))];
}

function instalar(cielo){
 const lienzo=document.createElement('canvas');
 lienzo.className='galaxia';lienzo.setAttribute('aria-hidden','true');
 const ctx=lienzo.getContext('2d');
 if(!ctx)return;
 cielo.append(lienzo);
 let ancho,alto,timer,nubes;
 function pintar(){
  const w=cielo.clientWidth,h=cielo.clientHeight;
  if(!w||!h||w===ancho&&h===alto)return;
  ancho=w;alto=h;
  [lienzo.width,lienzo.height]=dimensiones(w,h,window.devicePixelRatio);
  ctx.setTransform(lienzo.width/w,0,0,lienzo.height/h,0,0);
  // La niebla tiene coordenadas normalizadas y se puede reutilizar al redimensionar.
  nubes??=crearNubes(w,h);
  if(nubes)ctx.drawImage(nubes,0,0,w,h);
  for(const e of estrellas(w,h)){
   ctx.fillStyle=e.fria?'#a3e5fa':'#e3ddff';ctx.globalAlpha=e.brillo;
   ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,Math.PI*2);ctx.fill();
   if(e.brillo>.52){
    ctx.globalAlpha=e.brillo*.23;
    ctx.fillRect(e.x-3.6,e.y-.47,7.2,.94);
    ctx.fillRect(e.x-.47,e.y-3.6,.94,7.2);
   }
  }
 }
 // Coalescer los cambios de tamaño, incluso al abrir el panel de Memoria.
 const observer=new ResizeObserver(()=>{
  clearTimeout(timer);timer=setTimeout(pintar,140);
 });
 observer.observe(cielo);
}

// El zoom sólo modifica la luz de los cuerpos fijos del fondo.
export function perspectiva(z){
 const t=suave(Math.min(1,Math.max(0,(1.45-z)/1.04)));
 return {solar:.82-.5*t,planeta:.67-.43*t,cercana:.49+.24*t,media:.34+.26*t,lejana:.5+.28*t};
}
function escena(cielo,clase,radio){
 const tela=document.createElement('canvas');
 const cercana=clase==='espiral',disco=cercana||clase==='hermana';
 const marco=disco?document.createElement('div'):tela;
 marco.className='astro-distante '+clase;
 tela.width=tela.height=Math.round(radio*(window.innerWidth<640?1.25:2));
 const ctx=tela.getContext('2d');
 if(ctx){
  if(disco)marco.append(tela);
  cielo.append(marco);
  if(cercana)proyectarDisco(marco,tela,-.47,.48,.88,1);
  else if(disco)proyectarDisco(marco,tela,.54,.76,.85,-1);
  textura(ctx,clase);
 }
 return marco;
}
export function cieloDelMapa(board){
 const cielo=board.querySelector('#stars');
 const inerte={actualizar(){},zoom(){}};
 if(!cielo||typeof ResizeObserver==='undefined')return inerte;
 instalar(cielo);
 const sol=escena(cielo,'sistema',350);
 const planetas=escena(cielo,'planetas',230);
 const galaxia=escena(cielo,'espiral',370);
 const hermana=escena(cielo,'hermana',280);
 const espirales=board.querySelector('#galaxias');
 const universo=evolucion(board,cielo,espirales,galaxia,hermana);
 const movimiento=paralaje(board,{sol,planetas,vista:observador()});
 let mapa,estructura=[],escala;
 function zoom(z){
  if(z===escala)return;
  escala=z;
  const luz=perspectiva(z);
  sol.style.opacity=luz.solar;
  planetas.style.opacity=luz.planeta;
  galaxia.style.opacity=luz.cercana;
  hermana.style.opacity=luz.media;
  espirales?.style.setProperty('--presencia',luz.lejana);
 }
 function revisar(){
  universo.revisar();movimiento.revisar();
 }
 const observer=new ResizeObserver(revisar);
 observer.observe(cielo);
 const pausa=new MutationObserver(revisar);
 pausa.observe(board,{attributes:true,attributeFilter:['class','style']});
 // Ignorar cambios de título, color, foco y zoom. Sólo cambia el cielo al
 // confirmar un nodo, moverlo de rama, deshacer o cargar otro mapa.
 function actualizar({id,nodes}){
  if(id===mapa&&estructura.length===nodes.length&&
    nodes.every((n,i)=>n.id===estructura[i].id&&n.parent===estructura[i].parent))return;
  estructura=nodes.map(({id,parent})=>({id,parent}));
  if(id!==mapa)movimiento.apagar();
  mapa=id;
  universo.actualizar(id,estructura);
  movimiento.revisar();
 }
 return {actualizar,zoom};
}
