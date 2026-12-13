import {textura,observador,descartarPagina} from './mapa-texturas.js?v=cielos-2';
import {generador,abrirUniverso} from './mapa-cielos.js?v=cielos-2';
import {distribuirDisco,distribuirFondo,situar} from './mapa-galaxias.js?v=cielos-2';
import {paralaje} from './mapa-paralaje.js?v=cielos-2';
import {evolucion} from './mapa-evolucion.js?v=cielos-2';

const suave=t=>t*t*(3-2*t);

export function estrellas(w,h,semilla=1871){
 const random=generador(semilla);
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
 if(!ctx)return ()=>{};
 cielo.append(lienzo);
 const nubes=document.createElement('canvas');
 nubes.width=window.innerWidth<640?256:384;
 nubes.height=Math.round(nubes.width*.625);
 const fondo=nubes.getContext('2d');
 let ancho,alto,timer,semilla;
 function pintar(){
  const w=cielo.clientWidth,h=cielo.clientHeight;
  if(semilla===undefined||!w||!h||w===ancho&&h===alto)return;
  ancho=w;alto=h;
  [lienzo.width,lienzo.height]=dimensiones(w,h,window.devicePixelRatio);
  ctx.setTransform(lienzo.width/w,0,0,lienzo.height/h,0,0);
  // La niebla tiene coordenadas normalizadas y se puede reutilizar al redimensionar.
  if(fondo)ctx.drawImage(nubes,0,0,w,h);
  for(const e of estrellas(w,h,semilla)){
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
 return nube=>{
  clearTimeout(timer);
  if(semilla!==undefined)ctx.clearRect(0,0,ancho,alto);
  semilla=undefined;
  const mostrar=()=>{
   semilla=nube.semilla;
   ancho=undefined;
   pintar();
  };
  if(fondo)textura(fondo,'nebulosa',nube,mostrar);
  else mostrar();
 };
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
 }
 return marco;
}
function colocarSistema(el,tipo,perfil){
 situar(el,perfil);
 const ctx=el.getContext('2d');
 if(ctx)textura(ctx,tipo,perfil);
}
export function cieloDelMapa(board){
 const cielo=board.querySelector('#stars');
 const inerte={actualizar(){},zoom(){}};
 if(!cielo||typeof ResizeObserver==='undefined')return inerte;
 const fondo=instalar(cielo);
 const sol=escena(cielo,'sistema',350);
 const planetas=escena(cielo,'planetas',230);
 const vecino=escena(cielo,'vecino',132);
 const galaxia=escena(cielo,'espiral',370);
 const hermana=escena(cielo,'hermana',280);
 const espirales=board.querySelector('#galaxias');
 const universo=evolucion(board,cielo,espirales,galaxia,hermana);
 const movimiento=paralaje(board,{sol,planetas,vecino,vista:observador()});
 let mapa,estructura=[],escala,plan;
 function abrirCielo(){
  movimiento.apagar();
  if(plan)descartarPagina();
  plan=abrirUniverso(plan);
  colocarSistema(planetas,'planetas',plan.gigante);
  colocarSistema(sol,'sistema',plan.sol);
  colocarSistema(vecino,'planetas',plan.vecino);
  fondo(plan.nube);
  if(galaxia.firstElementChild)distribuirDisco(galaxia,galaxia.firstElementChild,plan.discos[0]);
  if(hermana.firstElementChild)distribuirDisco(hermana,hermana.firstElementChild,plan.discos[3]);
  distribuirFondo(espirales,plan);
 }
 function zoom(z){
  if(z===escala)return;
  escala=z;
  const luz=perspectiva(z);
  sol.style.opacity=luz.solar;
  planetas.style.opacity=luz.planeta;
  vecino.style.opacity=luz.planeta*.82;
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
 function actualizar({id,nodes},restaurar=false){
  if(plan&&id===mapa&&estructura.length===nodes.length&&
    nodes.every((n,i)=>n.id===estructura[i].id&&n.parent===estructura[i].parent))return;
  estructura=nodes.map(({id,parent})=>({id,parent}));
  if(!plan||id!==mapa)abrirCielo();
  mapa=id;
  universo.actualizar(id,estructura,plan,restaurar);
  movimiento.revisar();
 }
 return {actualizar,zoom};
}
