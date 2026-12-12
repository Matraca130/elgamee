import {sistemaSolar} from './mapa-galaxia-solar.js';
import {espiral} from './mapa-galaxias-espirales.js';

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
function nubes(ctx,w,h){
 const fondo=document.createElement('canvas');
 const ancho=fondo.width=Math.min(512,Math.ceil(w/2));
 const alto=fondo.height=Math.min(320,Math.ceil(h/2));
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
 ctx.drawImage(fondo,0,0,w,h);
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

function planeta(ctx,x,y,r,anillos){
 ctx.save();
 ctx.translate(x,y);ctx.rotate(anillos?-.34:.6);ctx.scale(r,r);
 function arco(frente){
  for(const [radio,grosor,color] of [[1.39,.024,'#9886ec85'],[1.52,.115,'#8272d165'],[1.63,.029,'#d2baff99'],[1.79,.013,'#bcb8f7ab']]){
   ctx.strokeStyle=color;ctx.lineWidth=grosor;
   ctx.beginPath();ctx.ellipse(0,0,radio,radio*.235,0,frente?0:Math.PI,frente?Math.PI:Math.PI*2);ctx.stroke();
  }
 }
 const aura=ctx.createRadialGradient(0,0,.84,0,0,1.66);
 aura.addColorStop(0,anillos?'#9484fa52':'#5ac9f244');aura.addColorStop(1,'#5267fb00');
 ctx.fillStyle=aura;ctx.fillRect(-1.7,-1.7,3.4,3.4);
 if(anillos)arco(false);
 ctx.save();
 const esfera=ctx.createRadialGradient(.38,.53,.04,.33,.43,1.56);
 esfera.addColorStop(0,'#080c1c');esfera.addColorStop(.58,'#10132b');
 esfera.addColorStop(.82,anillos?'#47377b':'#125575');
 esfera.addColorStop(.97,anillos?'#a18af4':'#66d2ff');
 esfera.addColorStop(1,'#dedaff');
 ctx.fillStyle=esfera;ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.clip();
 if(anillos){
  const rayo=generador(88);
  for(let i=0;i<50;i++){
   const latitud=rayo()*2-1;
   ctx.strokeStyle=i%2?'#b899fa13':'#080d2419';ctx.lineWidth=.008+rayo()*.06;
   ctx.beginPath();ctx.moveTo(-1,latitud);ctx.quadraticCurveTo(0,latitud+.28,1,latitud);ctx.stroke();
  }
 }
 ctx.restore();
 if(anillos)arco(true);
 ctx.restore();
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
 let ancho,alto,timer;
 function pintar(){
  const w=cielo.clientWidth,h=cielo.clientHeight;
  if(!w||!h||w===ancho&&h===alto)return;
  ancho=w;alto=h;
  [lienzo.width,lienzo.height]=dimensiones(w,h,window.devicePixelRatio);
  ctx.setTransform(lienzo.width/w,0,0,lienzo.height/h,0,0);
  nubes(ctx,w,h);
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

// Las coordenadas sólo dependen de identificadores locales. Ninguna leyenda
// se copia al cielo. Cada tema ocupa un rincón y sus detalles se unen cerca.
function semilla(id){
 let h=2166136261;
 for(const letra of String(id))h=Math.imul(h^letra.charCodeAt(0),16777619);
 return h>>>0;
}
export function constelacion(lista,ancho,alto){
 const puntos=new Map();
 let sector=0;
 const lado=Math.min(ancho,alto);
 for(const {id,padre,color} of lista){
  const origen=puntos.get(padre);
  const random=generador(semilla(id));
  const lugar=origen?.lugar??sector++%4;
  const angulo=random()*Math.PI*2;
  const paso=lado*(.04+random()*.065);
  let x=origen?origen.x+Math.cos(angulo)*paso:ancho*(.064+random()*.127);
  let y=origen?origen.y+Math.sin(angulo)*paso:alto*(.14+random()*.155);
  if(!origen){
   if(lugar%2)x=ancho-x;
   if(lugar>1)y=alto-y;
  }
  x=Math.max(.018*ancho,Math.min(.982*ancho,x));
  y=Math.max(.065*alto,Math.min(.92*alto,y));
  if(y>.25*alto&&y<.75*alto)x=lugar%2?Math.max(.8*ancho,x):Math.min(.2*ancho,x);
  puntos.set(id,{id,x,y,lugar,color,origen,r:origen?1.3:2.25});
 }
 return puntos;
}
function svg(tipo,attrs){
 const elemento=document.createElementNS('http://www.w3.org/2000/svg',tipo);
 for(const [k,v] of Object.entries(attrs))elemento.setAttribute(k,v);
 return elemento;
}
// Tres escalas del mismo espacio. El zoom sólo cambia transformaciones y
// opacidad, sin volver a generar la textura ni medir la pantalla.
export function perspectiva(z){
 const t=suave(Math.min(1,Math.max(0,(1.45-z)/1.04)));
 return {solar:1.12-.48*t,lejos:t,galaxia:.69+.44*t};
}
function escena(cielo,clase,radio,pintar){
 const c=document.createElement('canvas');
 c.className='astro-distante '+clase;
 c.width=c.height=radio*2;
 const ctx=c.getContext('2d');
 if(ctx){pintar(ctx,radio);cielo.append(c)}
 return c;
}
export function muestra(nodos,color){
 const lista=[];
 // En un libro denso se mantienen el inicio y las creaciones más recientes.
 for(let i=1;i<nodos.length;i++){
  if(i===13&&nodos.length>73)i=nodos.length-60;
  const n=nodos[i];
  lista.push({id:n.id,padre:n.parent,color:color(n)});
 }
 return lista;
}
export function cieloDelMapa(board){
 const cielo=board.querySelector('#stars');
 const inerte={actualizar(){},zoom(){}};
 if(!cielo||typeof ResizeObserver==='undefined')return inerte;
 instalar(cielo);
 const sol=escena(cielo,'sistema',350,(ctx,r)=>sistemaSolar(ctx,r,r,r*.87,-.32,32));
 const planetas=escena(cielo,'planetas',230,(ctx,r)=>{
  planeta(ctx,r,r,r*.51,true);
  planeta(ctx,r*.28,r*1.56,r*.088,false);
 });
 const galaxia=escena(cielo,'espiral',370,(ctx,r)=>espiral(ctx,r,r,r*.88,-.47,412));
 const hermana=escena(cielo,'hermana',280,(ctx,r)=>espiral(ctx,r,r,r*.85,.54,7));
 const espirales=board.querySelector('#galaxias');
 const fondo=svg('svg',{class:'constelaciones','aria-hidden':true});
 cielo.append(fondo);
 let ancho=0,alto=0,lista=[],anterior=new Map(),mapa,escala,pulso;
 function zoom(z){
  if(z===escala)return;
  escala=z;
  const {solar,lejos,galaxia:g}=perspectiva(z);
  sol.style.transform='scale('+solar+')';
  sol.style.opacity=.84-.54*lejos;
  planetas.style.transform='scale('+solar+')';
  planetas.style.opacity=.68-.52*lejos;
  galaxia.style.transform='scale('+g+')';
  galaxia.style.opacity=.33+.49*lejos;
  espirales?.style.setProperty('--presencia',.59-.37*lejos);
  hermana.style.transform='scale('+g+')';
  hermana.style.opacity=.16+.59*lejos;
 }
 function pintar(encender){
  if(!ancho||!alto)return;
  const puntos=constelacion(lista,ancho,alto);
  const fragmento=document.createDocumentFragment();
  let cupo=encender?3:0;
  for(const {id,x,y,color,origen,r} of puntos.values()){
   if(origen)fragmento.append(svg('line',{x1:origen.x,y1:origen.y,x2:x,y2:y,stroke:color}));
   const brillo=cupo>0&&!anterior.has(id);
   if(brillo)cupo--;
   const punto=svg('circle',{cx:x,cy:y,r,fill:'#f2f8ff',stroke:color,'stroke-width':r*2.4,'stroke-opacity':.35});
   if(brillo)punto.setAttribute('class','nueva');
   fragmento.append(punto);
  }
  fondo.replaceChildren(fragmento);
  anterior=puntos;
 }
 const observer=new ResizeObserver(([entrada])=>{
  ancho=entrada.contentRect.width;alto=entrada.contentRect.height;pintar(false);
 });
 observer.observe(cielo);
 const activo=()=>board.matches('.fx-universo.fx-active.fx-cosmos:not(.fx-hidden,.fx-dense,.dragging)');
 const pausa=new MutationObserver(()=>{if(!activo())pulso?.cancel()});
 pausa.observe(board,{attributes:true,attributeFilter:['class']});
 function actualizar(pagina,color){
  const centro=board.querySelector('.center .horizonte');
  const {id,nodes}=pagina,nueva=muestra(nodes,color);
  if(id===mapa&&lista.length===nueva.length&&nueva.every((p,i)=>p.id===lista[i].id&&p.padre===lista[i].padre&&p.color===lista[i].color))return;
  const mismo=id===mapa;
  if(!mismo)pulso?.cancel();
  const crear=mismo&&activo()&&nueva.some(p=>!anterior.has(p.id));
  if(crear&&centro?.animate){
   pulso?.cancel();
   pulso=centro.animate([{scale:1},{scale:1.065,offset:.33},{scale:1}],{duration:610,easing:'ease-out'});
  }
  lista=nueva;pintar(crear);mapa=id;
 }
 return {actualizar,zoom};
}
