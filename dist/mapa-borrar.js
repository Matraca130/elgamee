import {raizesDoGrupo} from './mapa-contorno.js?v=entrar-1';

// El contorno puede contener copias orientadas para la pantalla. La
// confirmación compara los objetos originales y protege la raíz del mapa.
export function raicesParaBorrar(p,indice,g){
 if(!g||indice.destinos.get(g.pai.id)!==g)return [];
 const ids=new Set(raizesDoGrupo(indice,g).map(n=>n.id));
 const ramas=p.nodes.filter(n=>n.parent&&ids.has(n.id));
 return ramas.length===ids.size?ramas:[];
}

export function teclaBorrar(e){
 return (e.key==='Delete'||e.key==='Backspace')&&!e.repeat&&!e.isComposing&&
  !e.altKey&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey;
}

// Una confirmación sólo vale para el mismo botón y la misma selección.
// Nunca se guarda en el libro ni se sincroniza con otra pestaña.
export function borradoDoble({avisar,limpiar,borrar}){
 let pendiente=null;
 function cancelar(){
  if(!pendiente)return;
  clearTimeout(pendiente.timer);
  pendiente=null;
  limpiar();
 }
 function pulsar(p,n,control){
  const multiple=Array.isArray(n),elegidos=new Set(multiple?n:[n]);
  if(!elegidos.size)return cancelar();
  // En el libro, cada padre precede a sus hijos. Un único recorrido
  // incluye los descendientes plegados, sin seguir enlaces ni ciclos.
  const afectados=new Set(),raices=[];
  let presentes=0;
  for(const nodo of p.nodes){
   const incluido=afectados.has(nodo.parent);
   if(elegidos.has(nodo)){
    if(!nodo.parent)return cancelar();
    presentes++;
    if(!incluido)raices.push(nodo);
   }else if(!incluido)continue;
   afectados.add(nodo.id);
  }
  if(presentes!==elegidos.size)return cancelar();
  const lista=[...elegidos],adicionales=afectados.size-elegidos.size;
  const confirmar=pendiente?.p===p&&pendiente.control===control&&pendiente.multiple===multiple&&
   pendiente.adicionales===adicionales&&pendiente.elegidos.size===elegidos.size&&
   lista.every(nodo=>pendiente.elegidos.has(nodo));
  cancelar();
  if(confirmar){borrar(p,multiple?raices:n);return}
  pendiente={p,elegidos,multiple,adicionales,control,timer:setTimeout(cancelar,3000)};
  avisar(multiple?lista:n,adicionales,control);
 }
 return {pulsar,cancelar};
}
