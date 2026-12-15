import {limites,distribuir,camino} from './mapa-comun-modelo.js';
import {nucleo,simbolo,tonos} from './mapa-comun-arte.js';
import {personajes} from './mapa-estudio.js';
import {icon} from './mapa-icones.js';

export const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const retrato=n=>'<img alt="" draggable="false" src="./'+personajes.get(n.entrada.portada).imagen+'">';
const maximo=(v,min,max)=>Math.max(min,Math.min(max,v));
const puntoMedio=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
const distancia=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const px=v=>v+'px';


export function vistaComun(dialog,elegir){
 const $=s=>dialog.querySelector(s);
 const campo=$('.mc-campo'),plano=$('.mc-plano'),escala=$('.mc-escala'),mini=$('.mc-mini');
 const fibra=nucleo(),ctx=document.createElement('canvas').getContext('2d'),mano=new Map();
 // Al alejarse mucho, los títulos mantienen su tamaño en pantalla.
 const guia=document.createElement('div');
 guia.className='mc-guia';guia.hidden=true;
 campo.after(guia);
 guia.onclick=e=>{
  const b=e.target.closest('[data-zona]');
  if(!b)return;
  const n=base.hijos.flatMap(h=>[h,...h.hijos]).find(p=>p.id===b.dataset.zona);
  if(n)elegir(n,!e.detail,true);
 };
 const bajoMovimiento=matchMedia('(prefers-reduced-motion: reduce)');
 const nodos=new Map();
 let vista={x:0,y:0,z:1},g,miniVista,arrastre,pellizco,rechazar=false,cuadro;
 let base,objetivo,abiertos,modo='inicio',vertical=false,estrecho=false;
 const medida=(label,nivel)=>{
  ctx.font='550 '+(nivel===1?18:16)+'px "Inter","Segoe UI",system-ui,sans-serif';
  return ctx.measureText(label).width;
 };
 function contenido(c,activo){
  const {n}=c,b=document.createElement('button');
  b.type='button';b.className='mc-nodo';b.dataset.nodo=n.id;
  b.style.cssText='left:'+px(c.x-c.w/2)+';top:'+px(c.y-c.h/2)+';width:'+px(c.w)+';height:'+px(c.h)+';--tono:'+tonos[n.eje];
  if(n.nivel===0){
   b.classList.add('mc-centro');
   b.append(fibra);
   const titulo=document.createElement('span');
   titulo.innerHTML='Microbiología<small>'+n.temas.size+' temas</small>';
   b.append(titulo);b.title='Restablecer el mapa';
   b.setAttribute('aria-label','Microbiología · Restablecer el mapa');
  }else if(n.tema){
   b.classList.add('mc-agente');
   b.innerHTML=retrato(n)+'<span>'+esc(n.label)+'</span>';
   b.setAttribute('aria-label',n.label+' · '+n.padre.label);
   b.setAttribute('aria-haspopup','true');
  }else{
   const abierto=!vertical&&abiertos.has(n.id),principal=n.nivel===1;
   const cantidad=n.temas.size+' tema'+(n.temas.size===1?'':'s');
   b.classList.add(principal?'mc-eje':'mc-grupo');
   b.setAttribute('aria-expanded',String(abierto));
   b.setAttribute('aria-label',n.label+' · '+cantidad);
   b.innerHTML=(principal?'<i>'+simbolo(n.eje)+'</i>':'')+'<span>'+esc(n.label)+
    (principal?'<small>'+n.hijos.length+(n.hijos.length===1?' grupo':' grupos')+'</small>':'')+
    '</span>'+(!principal?'<small>'+n.temas.size+'</small>':'')+
    '<b>'+icon(abierto?'minus':'plus')+'</b>';
  }
  b.classList.toggle('mc-activo',activo);
  if(n.nivel)b.title=n.note||n.label;
  b.onclick=e=>{
   if(rechazar&&e.detail){e.preventDefault();return}
   elegir(n,e.detail===0,vista.z<.4);
  };
  b.onfocus=()=>{
   if(!b.matches(':focus-visible')||mano.size)return;
   const x=c.x*vista.z+vista.x,y=c.y*vista.z+vista.y;
   if(vista.z<.62||x<c.w*vista.z/2||x>campo.clientWidth-c.w*vista.z/2||y<40||y>campo.clientHeight-40)centrar(c,1);
  };
  nodos.set(n.id,b);return b;
 }
 function dibujar(){
  vertical=modo==='inicio'&&campo.clientWidth<760;
  estrecho=modo==='inicio'&&!vertical&&campo.clientWidth<1170;
  campo.classList.toggle('mc-estrecho',estrecho);
  campo.classList.toggle('mc-vertical',vertical);
  g=distribuir(base,vertical?new Set():abiertos,medida,vertical,estrecho);
  guia.innerHTML=[-1,1].map(lado=>'<div>'+base.hijos.filter(n=>(n.eje<2?-1:1)===lado).map(n=>{
   const lista=n.hijos.filter(h=>g.cajas.has(h.id));
   return '<section style="--tono:'+tonos[n.eje]+'"><button data-zona="'+n.id+'">'+simbolo(n.eje)+esc(n.label)+'</button>'+
    lista.map(h=>'<button data-zona="'+h.id+'">'+esc(h.label)+'<b>'+h.temas.size+'</b></button>').join('')+'</section>';
  }).join('')+'</div>').join('');
  const ruta=new Set(camino(objetivo));
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML=g.lineas.map(({d,c,esRaiz})=>'<path d="'+d+'" stroke="'+tonos[c.n.eje]+
    '" stroke-width="'+(esRaiz?2.2:1.5)+'" opacity="'+(ruta.has(c.n)?.96:esRaiz?.81:.55)+'"/>').join('');
  nodos.clear();
  plano.replaceChildren(svg,...[...g.cajas.values()].map(c=>contenido(c,c.n===objetivo)));
  const {x,y,w,h}=g.limites,k=Math.min(146/w,84/h);
  miniVista={x:80-x*k,y:48-y*k,k};
  const a=miniVista;
  mini.innerHTML='<svg viewBox="0 0 160 96" aria-hidden="true"><g transform="translate('+a.x+' '+a.y+') scale('+k+')">'+
    g.lineas.map(({d,c})=>'<path fill="none" d="'+d+'" stroke="'+tonos[c.n.eje]+'" stroke-opacity=".65" stroke-width="'+(.65/k)+'"/>').join('')+
    [...g.cajas.values()].map(c=>'<rect x="'+(c.x-c.w/2)+'" y="'+(c.y-c.h/2)+'" width="'+c.w+'" height="'+c.h+'" rx="14" fill="'+(tonos[c.n.eje]||'#dddfff')+'"/>').join('')+
    '</g><rect class="mc-ventana" rx="3"/></svg>';
 }
 function pintar(){
  plano.style.transform='translate('+vista.x+'px,'+vista.y+'px) scale('+vista.z+')';
  escala.textContent=Math.round(100*vista.z)+'%';
  const {x,y,k}=miniVista,{clientWidth:w,clientHeight:h}=campo;
  const rect=mini.querySelector('.mc-ventana');
  for(const [a,v] of Object.entries({x:x-k*vista.x/vista.z,y:y-k*vista.y/vista.z,width:w*k/vista.z,height:h*k/vista.z}))rect.setAttribute(a,v);
  const ajustado=g.limites.w*vista.z<=w&&g.limites.h*vista.z<=h;
  guia.hidden=!(vista.z<.32&&g.cajas.size>22&&ajustado);
  mini.hidden=ajustado;
  campo.classList.toggle('mc-distante',vista.z<.48);
 }
 function mover(fin,animar=true){
  cancelAnimationFrame(cuadro);
  if(!animar||bajoMovimiento.matches){vista=fin;pintar();return}
  const inicio=vista,t0=performance.now();
  function recorrer(t){
   const p=1-Math.pow(1-maximo((t-t0)/310,0,1),3);
   // Interpolar el centro del mundo evita saltos al cambiar de escala.
   const z=inicio.z*Math.pow(fin.z/inicio.z,p);
   const medio=(a,b)=>((1-p)*a/inicio.z+p*b/fin.z)*z;
   vista={x:medio(inicio.x,fin.x),y:medio(inicio.y,fin.y),z};pintar();
   if(p<1)cuadro=requestAnimationFrame(recorrer);
  }
  cuadro=requestAnimationFrame(recorrer);
 }
 function centrar(c,z,animar=true){
  mover({x:campo.clientWidth/2-c.x*z,y:campo.clientHeight/2-c.y*z,z},animar);
 }
 function ajustar(animar=true){
  const w=campo.clientWidth,h=campo.clientHeight;
  if(!w||!h)return;
  const compacto=w<760;
  let zona=g.limites,max=vertical?1.18:1.16,min=.035;
  if(modo==='rama'&&objetivo){
   const padre=objetivo.tema?objetivo.padre:objetivo;
   let grupo=[padre,...padre.hijos].map(n=>g.cajas.get(n.id)).filter(Boolean);
   if(compacto&&grupo.length>1)grupo=grupo.slice(1);
   if(objetivo.tema&&grupo.length*66>h/.77)grupo=[g.cajas.get(objetivo.id)];
   zona=limites(grupo);
   if(zona.h>h/.45){
    const otro=grupo.filter(c=>c.n!==padre);
    zona=otro.length?limites(otro.slice(0,1)):zona;
   }
   min=compacto?.85:.77;max=1.12;
  }
  const relleno=compacto||estrecho?24:76;
  const z=maximo(Math.min((w-relleno)/zona.w,(h-(compacto?24:36))/zona.h),modo==='todo'||modo==='ajuste'?.01:min,max);
  centrar(zona,z,animar);
 }
 function mostrar(centro,expandidos,seleccion,accion,teclado=false){
  base=centro;abiertos=expandidos;objetivo=seleccion;modo=accion;
  const primera=!g;
  dibujar();
  if(teclado)(nodos.get(objetivo?.id)||nodos.get(base.id)).focus({preventScroll:true});
  ajustar(!primera);
 }
 function zoom(factor,x=campo.clientWidth/2,y=campo.clientHeight/2,animar=true){
  const z=maximo(vista.z*factor,.01,3.6);
  mover({x:x+(vista.x-x)*z/vista.z,y:y+(vista.y-y)*z/vista.z,z},animar);
 }
 function local(e){
  const r=campo.getBoundingClientRect();
  return {x:e.clientX-r.left,y:e.clientY-r.top};
 }
 campo.addEventListener('wheel',e=>{
  e.preventDefault();const p=local(e);
  zoom(Math.exp(maximo(-e.deltaY*(e.deltaMode?.065:.0024),-.7,.7)),p.x,p.y,false);
 },{passive:false});
 campo.onpointerdown=e=>{
  if(e.button!==0)return;
  cancelAnimationFrame(cuadro);
  const p=local(e);
  mano.set(e.pointerId,p);
  if(mano.size===1){arrastre={p,vista};rechazar=false}
  if(mano.size===2){
   const [a,b]=mano.values();
   pellizco={origen:puntoMedio(a,b),d:Math.max(1,distancia(a,b)),vista};rechazar=true;
  }
  (e.target.closest('button')||campo).setPointerCapture(e.pointerId);
 };
 campo.onpointermove=e=>{
  if(!mano.has(e.pointerId))return;
  const p=local(e);
  mano.set(e.pointerId,p);
  if(mano.size===2&&pellizco){
   const [a,b]=mano.values(),m=puntoMedio(a,b),{origen,d,vista:v}=pellizco;
   const z=maximo(v.z*distancia(a,b)/d,.01,3.6);
   mover({x:m.x-(origen.x-v.x)*z/v.z,y:m.y-(origen.y-v.y)*z/v.z,z},false);
  }else if(mano.size===1&&(rechazar||distancia(p,arrastre.p)>5)){
   rechazar=true;campo.classList.add('mc-moviendo');
   const {p:q,vista:v}=arrastre;
   mover({x:v.x+p.x-q.x,y:v.y+p.y-q.y,z:v.z},false);
  }
 };
 campo.onpointerup=campo.onlostpointercapture=campo.onpointercancel=e=>{
  if(!mano.delete(e.pointerId))return;
  if(mano.size===1)arrastre={p:mano.values().next().value,vista};
  if(!mano.size)campo.classList.remove('mc-moviendo');
 };
 mini.onclick=e=>{
  if(!e.detail){ajustar();return}
  const r=mini.getBoundingClientRect(),{x,y,k}=miniVista;
  centrar({x:((e.clientX-r.left)*160/r.width-x)/k,y:((e.clientY-r.top)*96/r.height-y)/k},Math.max(.87,vista.z));
 };
 const resize=new ResizeObserver(()=>{
  if(!g||!dialog.open)return;
  if(modo==='inicio'&&(vertical!==(campo.clientWidth<760)||estrecho!==(campo.clientWidth>=760&&campo.clientWidth<1170)))dibujar();
  ajustar(false);
 });
 resize.observe(campo);
 dialog.addEventListener('close',()=>{resize.disconnect();cancelAnimationFrame(cuadro)},{once:true});
 return {mostrar,zoom,restaurar:()=>zoom(1/vista.z),pan:(dx,dy)=>mover({...vista,x:vista.x+dx,y:vista.y+dy},false)};
}
