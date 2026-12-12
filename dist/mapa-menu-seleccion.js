import {impedimentoFlecha} from './mapa-modelo.js?v=atajos-2';

// Los cuatro iconos conservan su posición aunque cambie la selección.
// Una etapa solo puede recibir un subciclo propio, nunca el de otra rama.
export function accionesRaton(p,grafo,ids){
 const nodos=ids.map(id=>grafo.map.get(id));
 const validos=nodos.length>0&&nodos.every(q=>q?.n.parent&&q.el);
 const etapa=validos&&nodos.length===1&&!!nodos[0].etapa;
 const estrellas=nodos.filter(q=>q?.n.pulse).length;
 return {
  agrupar:validos&&!nodos.some(q=>q.etapa),
  pulse:validos,
  conectar:validos&&(ids.length===1||ids.length===2&&!impedimentoFlecha(p,...ids)),
  subciclo:etapa,
  abrir:etapa&&!!nodos[0].n.ciclo,
  marcado:!estrellas?'false':estrellas===nodos.length?'true':'mixed'
 };
}

// El tablero y la barra comparten el origen de main. Las medidas del puntero
// y de los títulos ya incluyen el zoom, así que se comparan en el viewport.
function posiciones(punto,inicio,fin,tamano){
 const margen=Math.min(8,Math.max(0,(fin-inicio-tamano)/2));
 const min=inicio+margen,max=fin-tamano-margen;
 return [punto+11,punto-11-tamano].map(ideal=>{
  const valor=Math.max(min,Math.min(max,ideal));
  return {valor,ajuste:Math.abs(valor-ideal)};
 });
}

function ubicar(board,barra,{x,y}){
 const area=board.getBoundingClientRect(),pantalla=board.ownerDocument?.documentElement;
 const ancho=barra.offsetWidth,alto=barra.offsetHeight;
 const columnas=posiciones(x,Math.max(0,area.left),Math.min(area.right,pantalla?.clientWidth??Infinity),ancho);
 const filas=posiciones(y,Math.max(0,area.top),Math.min(area.bottom,pantalla?.clientHeight??Infinity),alto);
 const opciones=[];
 for(const {valor:top,ajuste:dy} of filas)for(const {valor:left,ajuste:dx} of columnas){
  const right=left+ancho,bottom=top+alto;
  const cubre=left<=x&&x<=right&&top<=y&&y<=bottom;
  opciones.push({left,top,right,bottom,cubre,ajuste:dx+dy,elegidas:0,total:0});
 }
 // Una sola lectura por título, solo al abrir o cambiar el tamaño.
 for(const titulo of board.querySelectorAll('.node .title-text')){
  const r=titulo.getBoundingClientRect(),seleccionado=titulo.closest('.multi-elegida');
  for(const o of opciones){
   const w=Math.min(o.right,r.right)-Math.max(o.left,r.left);
   const h=Math.min(o.bottom,r.bottom)-Math.max(o.top,r.top);
   if(w<=0||h<=0)continue;
   if(seleccionado)o.elegidas+=w*h;
   o.total+=w*h;
  }
 }
 // No poner una acción debajo del ratón. Primero resguardar las palabras
 // marcadas, después el resto de los títulos y por último preferir el hueco natural.
 opciones.sort((a,b)=>a.cubre-b.cubre||a.elegidas-b.elegidas||a.total-b.total||a.ajuste-b.ajuste);
 barra.style.setProperty('--menu-x',opciones[0].left-area.left+'px');
 barra.style.setProperty('--menu-y',opciones[0].top-area.top+'px');
}

export function menuSeleccion(board,barra){
 let puntero=null;
 function mover(){
  if(puntero&&!barra.hidden)ubicar(board,barra,puntero);
 }
 const observador=typeof ResizeObserver==='function'?new ResizeObserver(mover):null;
 function abrir(x,y){
  puntero={x,y};
  barra.classList.add('junto-raton');
  mover();
  observador?.observe(board);
  observador?.observe(barra);
 }
 function cerrar(){
  if(!puntero)return;
  puntero=null;
  observador?.disconnect();
  barra.classList.remove('junto-raton');
  barra.style.removeProperty('--menu-x');
  barra.style.removeProperty('--menu-y');
 }
 return {abrir,cerrar,mover,activo:()=>!!puntero};
}
