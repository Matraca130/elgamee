import {descendants,find} from './mapa-modelo.js?v=secuencia-1';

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
  if(!n?.parent||find(p,n.id)!==n)return cancelar();
  const confirmar=pendiente?.p===p&&pendiente.n===n&&pendiente.control===control;
  cancelar();
  if(confirmar){borrar(p,n);return}
  pendiente={p,n,control,timer:setTimeout(cancelar,3000)};
  avisar(n,descendants(p,n.id).size-1,control);
 }
 return {pulsar,cancelar};
}
