import {identificarFlecha} from './mapa-flecha.js?v=libres-1';
import {opcionesCambio,resolverCambio} from './mapa-reconectar.js';
import {ruta,trazo} from './mapa-recorrido.js';

// El mapa conserva la captura del puntero. La guía comparte el plano y el zoom
// con las líneas reales, pero nunca forma parte de las zonas de destino.
export function reconectarVista({board,barra,guia,pagina,grafo,lista,mundo}){
 const etiqueta=barra.querySelector('output');
 const inicio=barra.querySelector('[data-do="change-origin"]');
 const fin=barra.querySelector('[data-do="change-end"]');
 const corto=s=>s.length>25?s.slice(0,24)+'…':s;
 let cambio,objetivoActual,linea,frame,ultimo;

 function preparar(edge){
  const opciones=opcionesCambio(pagina(),edge);
  inicio.hidden=!opciones.includes('origen');
  inicio.textContent=typeof edge.item==='string'?'Mover rama':'Cambiar origen';
  fin.hidden=!opciones.includes('destino');
 }
 function iniciar(edge,extremo){
  const p=pagina(),opciones=opcionesCambio(p,edge);
  extremo??=opciones[0];
  if(!opciones.includes(extremo))return false;
  const info=identificarFlecha(p,edge);
  const fijo=extremo==='origen'?info.destino:info.origen;
  const q=grafo().map.get(fijo.id);
  if(!q?.box)return false;
  const rama=typeof edge.item==='string';
  const ayuda=rama?'Mové «'+corto(fijo.title)+'» a otra palabra o línea':
   'Elegí otra palabra o línea como '+extremo;
  cambio={p,edge,extremo,fijo:q,ayuda};
  board.classList.add('reconnecting');
  barra.classList.add('changing');
  q.el.classList.add('wire-fixed');
  etiqueta.textContent=ayuda;
  etiqueta.title=ayuda;
  return true;
 }
 function limpiarDestino(){
  objetivoActual?.el.classList.remove('wire-target','wire-invalid');
  linea?.classList.remove('wire-over');
  objetivoActual=linea=null;
 }
 function cancelar(){
  if(!cambio)return;
  if(frame!=null)cancelAnimationFrame(frame);
  frame=ultimo=null;
  limpiarDestino();
  cambio.fijo.el.classList.remove('wire-fixed');
  board.classList.remove('reconnecting');
  barra.classList.remove('changing','invalid');
  guia.removeAttribute('d');
  cambio=null;
 }

 // Al apuntar a una línea usamos la palabra en la que termina, sin partir
 // la línea ni crear nodos intermedios. Se ignora la línea de partida.
 function objetivo(e){
  const el=document.elementFromPoint(e.clientX,e.clientY);
  if(!el||!board.contains(el))return {};
  const nodo=el.closest('#nodes .node:not(.draft)');
  if(nodo)return {id:nodo.dataset.id};
  const path=el.closest('.edge-target');
  const otra=path&&lista()[path.dataset.edge];
  if(!otra||otra===cambio.edge)return {};
  return {id:identificarFlecha(cambio.p,otra)?.destino.id,path};
 }
 function resolver(id){
  const {p,edge,extremo}=cambio;
  if(p!==pagina())return {error:'El mapa cambió. Volvé a elegir la conexión.'};
  return resolverCambio(p,edge,extremo,id);
 }
 function dibujar(){
  frame=null;
  const {id,path}=typeof ultimo==='string'?{id:ultimo}:objetivo(ultimo),g=grafo();
  const q=g.map.get(id);
  if(!q&&typeof ultimo==='string')return;
  if(q&&q===objetivoActual&&linea===path)return;
  if(q!==objetivoActual||path!==linea){
   limpiarDestino();
   const r=q&&resolver(id);
   const texto=!q?cambio.ayuda:r.error||
    corto(g.map.get(r.origen).n.title)+' → '+corto(g.map.get(r.destino).n.title);
   etiqueta.textContent=texto;
   etiqueta.title=texto;
   barra.classList.toggle('invalid',!!r?.error);
   objetivoActual=q;linea=path;
   q?.el.classList.add(r?.error?'wire-invalid':'wire-target');
   path?.classList.add('wire-over');
  }
  const fijo=cambio.fijo.box;
  if(q===cambio.fijo){guia.removeAttribute('d');return}
  const {x,y}=q?.box||mundo(ultimo);
  const punto=q?.box||{x,y,l:x,r:x,t:y,b:y};
  const [a,b]=cambio.extremo==='origen'?[punto,fijo]:[fijo,punto];
  const d=q&&g.rutas?.enlace(a,b)?.d;
  guia.setAttribute('d',d||trazo(ruta(a,b)));
 }
 function mover(e){
  ultimo=e;
  if(frame==null)frame=requestAnimationFrame(dibujar);
 }
 function soltar(e){
  if(!cambio)return;
  const id=typeof e==='string'?e:objetivo(e).id;
  // Volver a validar al soltar aunque no se haya pintado el último cuadro.
  return id?resolver(id):undefined;
 }
 return {preparar,iniciar,activa:()=>!!cambio,mover,enfocar:mover,soltar,cancelar};
}
