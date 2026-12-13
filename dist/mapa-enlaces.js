import {ruta,trazo} from './mapa-recorrido.js';

const NS='http://www.w3.org/2000/svg';
const grupo=()=>document.createElementNS(NS,'g');
const linea=()=>document.createElementNS(NS,'path');
function actualizar(el,d){
 if(el.getAttribute('d')!==d)el.setAttribute('d',d);
}

// Las líneas de rama terminan en el centro del control de plegado.
// La punta de la flecha necesita detenerse antes de llegar al botón.
export function margenFlecha(q,lado){
 if(!q.n.parent||!(q.kids.length||q.n.collapsed)||lado!==(q.n.side>0?'right':'left'))return 0;
 return q.el.classList.contains('branch')?15:q.inline?26:41;
}
export function trazoFlecha({d,puntos},q){
 const fin=puntos.at(-1);
 if(fin.y!==q.y)return d;
 const lado=fin.x>q.x?'right':'left',margen=margenFlecha(q,lado);
 if(!margen)return d;
 const recorte=q.w/2+margen-Math.abs(fin.x-q.x);
 if(recorte<=0)return d;
 const previo=puntos.at(-2),dx=previo.x-fin.x,dy=previo.y-fin.y;
 const t=Math.min(.75,recorte/(Math.abs(dx)||1));
 return trazo([...puntos.slice(0,-1),{x:fin.x+t*dx,y:fin.y+t*dy}]);
}

// El SVG mantiene las mismas líneas mientras se mueve una palabra.
// Los cambios de posición sólo actualizan los trazos afectados.
export function conexiones(paths,board){
 const ramas=grupo(),enlaces=grupo(),zonas=grupo(),guia=linea(),destello=linea();
 paths.append(ramas,enlaces,zonas,guia,destello);
 guia.classList.add('wire-guide');
 destello.classList.add('wire-flash');
 destello.setAttribute('pathLength','1');
 const items=[],manuales=new Map(),porRama=new Map(),vistos=new Set(),areas=[],puntos=[];
 let i=0,n=0,k=0,animacion;
 function inicio(){
  i=n=k=0;
  porRama.clear();vistos.clear();
 }
 function lineaRama(d,color,width,opacity,clase='',id){
  let el=items[i++];
  if(!el){
   el=linea();ramas.append(el);items.push(el);
  }
  actualizar(el,d);
  if(el._color!==color||el._width!==width||el._opacity!==opacity||el._clase!==clase){
   el.setAttribute('stroke',color);el.setAttribute('stroke-width',width);
   el.setAttribute('opacity',opacity);el.setAttribute('class',clase);
   el._color=color;el._width=width;el._opacity=opacity;el._clase=clase;
  }
  if(id)porRama.set(id,el);
 }
 function punto([x,y],color){
  let el=puntos[k++];
  if(!el){
   el=document.createElementNS(NS,'circle');el.setAttribute('r',4);
   ramas.append(el);puntos.push(el);
  }
  el.setAttribute('cx',x);el.setAttribute('cy',y);el.setAttribute('fill',color);
 }
 function objetivo(d,index){
  let el=areas[n++];
  if(!el){
   el=linea();el.classList.add('edge-target');
   el.dataset.edge=String(index);zonas.append(el);areas.push(el);
  }
  actualizar(el,d);
 }
 function manual(a,b,d,arrow=false){
  const key=a+':'+b;
  vistos.add(key);
  let el=manuales.get(key);
  if(!el){
   el=linea();el.classList.add('map-wire');
   enlaces.append(el);manuales.set(key,el);
  }
  if(arrow)el.classList.add('wire-arrow');
  else el.classList.remove('wire-arrow');
  actualizar(el,d);
 }
 function fin(renovar){
  while(items.length>i)items.pop().remove();
  while(puntos.length>k)puntos.pop().remove();
  if(renovar)while(areas.length>n)areas.pop().remove();
  for(const [key,el] of manuales)if(!vistos.has(key)){el.remove();manuales.delete(key)}
 }
 function mostrar(a,b,hijo){
  const el=hijo?porRama.get(hijo):manuales.get(a+':'+b);
  if(!el)return;
  animacion?.cancel();
  if(!board.classList.contains('fx-active')||!destello.animate)return;
  actualizar(destello,el.getAttribute('d'));
  animacion=destello.animate([
   {strokeDashoffset:1,opacity:1},{strokeDashoffset:0,opacity:1,offset:.62},
   {strokeDashoffset:0,opacity:0}
  ],{duration:470,easing:'ease-out'});
 }
 return {inicio,lineaRama,punto,objetivo,manual,fin,mostrar,guia,parar:()=>animacion?.cancel()};
}

// Captura independiente del arrastre de ramas. Sin origen se puede tocar o
// arrastrar desde un tema. Con origen se puede apuntar antes de hacer clic.
export function apuntar({board,guia,activo,origen,grafo,elegir,mundo}){
 let pulsado=null,destino=null,frame=null,previa;
 function limpiar(){
  destino?.classList.remove('wire-target');destino=null;
  previa=null;guia.removeAttribute('d');
  if(frame!=null)cancelAnimationFrame(frame);
  frame=null;
 }
 function cancelar(){
  const id=pulsado?.id;
  pulsado=null;limpiar();
  if(id!=null&&board.hasPointerCapture(id))board.releasePointerCapture(id);
 }
 const objetivo=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('#nodes .node:not(.draft)');
 function ver(e){
  frame=null;
  const g=grafo(),a=g.map.get(origen());
  if(!a?.box)return limpiar();
  const el=objetivo(e),b=g.map.get(el?.dataset.id);
  if(el===a.el)return limpiar();
  if(el!==destino){
   destino?.classList.remove('wire-target');destino=el;
   destino?.classList.add('wire-target');
  }
  if(b?.box&&previa?.desde===a.box&&previa.ate===b.box&&previa.rutas===g.rutas)return;
  previa=b?.box?{desde:a.box,ate:b.box,rutas:g.rutas}:null;
  const {x,y}=b?.box||mundo(e);
  const fin=b?.box||{x,y,l:x,r:x,t:y,b:y};
  const linea=b&&g.rutas?.enlace(a.box,fin);
  actualizar(guia,linea?board.classList.contains('quick-wire')?trazoFlecha(linea,b):linea.d:
   trazo(ruta(a.box,fin,b?g.cajas:[])));
 }
 board.addEventListener('pointerdown',e=>{
  if(!activo()||e.button!==0||e.target.closest('.wire-shortcut'))return;
  if(pulsado){cancelar();return}
  const el=e.target.closest('.node:not(.draft)');
  if(!el)return;
  e.preventDefault();e.stopImmediatePropagation();
  pulsado={id:e.pointerId,inicio:el.dataset.id,nuevo:!origen(),x:e.clientX,y:e.clientY};
  board.setPointerCapture(e.pointerId);
  if(!origen())elegir(el.dataset.id);
 },true);
 board.addEventListener('pointermove',e=>{
  if(!activo()||!origen()||pulsado&&pulsado.id!==e.pointerId)return;
  if(frame!=null)cancelAnimationFrame(frame);
  frame=requestAnimationFrame(()=>ver(e));
 },true);
 function soltar(e){
  if(!pulsado||pulsado.id!==e.pointerId)return;
  e.stopImmediatePropagation();
  const {inicio,nuevo,x,y}=pulsado;
  pulsado=null;limpiar();
  if(e.type!=='pointerup'||!activo())return;
  const id=objetivo(e)?.dataset.id||(Math.hypot(x-e.clientX,y-e.clientY)<9?inicio:null);
  if(id&&(!nuevo||id!==inicio))elegir(id);
 }
 for(const evento of ['pointerup','pointercancel','lostpointercapture'])board.addEventListener(evento,soltar,true);
 board.addEventListener('pointerleave',()=>{if(!pulsado)limpiar()});
 return {cancelar,ocupado:()=>!!pulsado};
}
