import {descendants,find} from './mapa-modelo.js?v=tamano-1';
import {reagrupar} from './mapa-reagrupar-modelo.js?v=grupos-1';
import {ubicarNuevas} from './mapa-auto-salida.js?v=tamano-1';

export function moverRama(p,origen,destino,graph,compact){
 if(!origen||!destino||find(p,origen.id)!==origen||find(p,destino.id)!==destino)
  throw Error('El mapa cambió. Volvé a arrastrar la palabra.');
 const anteriores=new Map(p.nodes.map(n=>[n.id,n.parent]));
 // Una conexión común no crea una carpeta. Si la carpeta ya existe,
 // su contorno y su contador sí deben incluir el nuevo miembro.
 const grupo=p.nodes.some(n=>n.parent===destino.id&&n.agrupado);
 reagrupar(p,[origen.id],{destino:destino.id});
 if(grupo)origen.agrupado=true;
 ubicarNuevas(p,anteriores,graph,compact);
 return destino;
}

// Las hojas reservan una columna incluso cuando el texto es corto.
// El espacio en blanco de la columna sigue sirviendo para cambiar la posición.
function sobrePalabra(el,x,y){
 if(!el.matches('.leaf:not(.etapa-mapa)'))return true;
 for(const parte of el.querySelectorAll('.title-text,.gv-pasta,.custom')){
  const r=parte.getBoundingClientRect();
  if(x>=r.left-10&&x<=r.right+10&&y>=r.top-9&&y<=r.bottom+9)return true;
 }
 return false;
}

export function trasladoConRaton(p,n,graph,nodes,hint){
 const rama=descendants(p,n.id),moviles=[];
 for(const id of rama){
  const el=graph.map.get(id)?.el;
  if(el){el.classList.add('rama-en-movimiento');moviles.push(el)}
 }
 const etapa=graph.map.get(n.id).etapa;
 const breve=t=>t.length>38?t.slice(0,37)+'…':t;
 let actual=null;
 function detectar(e){
  const {clientX:x,clientY:y}=e;
  const hit=document.elementFromPoint(x,y),el=hit?.closest('#nodes .node:not(.draft)');
  if(!el||hit.closest('button,.fold,.memory-point'))return null;
  const id=el.dataset.id;
  if(id===n.parent||rama.has(id)||!sobrePalabra(el,x,y))return null;
  return graph.map.get(id)?.el===el?el:null;
 }
 function indicar(el){
  actual?.classList.remove('group-target');
  actual=el;
  nodes.classList.toggle('con-destino',!!el&&!etapa);
  hint.classList.toggle('traslado-listo',!!el&&!etapa);
  if(etapa){
   hint.textContent='Para cambiar una etapa de rama, retirala primero de la secuencia.';
  }else if(el){
   el.classList.add('group-target');
   hint.textContent='Soltá para mover «'+breve(n.title)+'» a «'+breve(graph.map.get(el.dataset.id).n.title)+'»';
  }else{
   hint.textContent='Soltá sobre otra palabra para cambiar de rama';
  }
 }
 hint.hidden=false;
 indicar(null);
 return {
  apuntar(e){
   const el=detectar(e);
   if(el!==actual)indicar(el);
  },
  terminar(e){
   // La captura dirige pointerup al tablero. Volver a medir antes de
   // quitar la transparencia también cubre una última pasada muy rápida.
   const el=e?.type==='pointerup'?detectar(e):null;
   actual?.classList.remove('group-target');
   for(const item of moviles)item.classList.remove('rama-en-movimiento');
   nodes.classList.remove('con-destino');
   hint.classList.remove('traslado-listo');
   hint.hidden=true;
   return el&&find(p,el.dataset.id);
  }
 };
}
