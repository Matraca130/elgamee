const minimo=70,maximo=200,paso=10;

export function leerTamano(valor){
 return Number.isInteger(valor)&&valor>=minimo&&valor<=maximo&&valor%paso===0?valor:100;
}

// Cada palabra conserva su escala al ajustar una selección mixta.
// El tamaño normal no agrega ningún dato a las páginas existentes.
export function cambiarTamano(nodos,accion){
 if(!['menos','mas','normal'].includes(accion))return;
 for(const n of nodos){
  const valor=leerTamano(n.textSize);
  const nuevo=accion==='normal'?100:accion==='mas'?Math.min(maximo,valor+paso):Math.max(minimo,valor-paso);
  if(nuevo===100)delete n.textSize;else n.textSize=nuevo;
 }
}

export function controlesTamano(nodos){
 const valores=nodos.map(n=>leerTamano(n.textSize));
 const mixto=valores.some(v=>v!==valores[0]);
 const estado=mixto?'Mixto':valores.length?valores[0]+'%':'—';
 const boton=(accion,texto,etiqueta,inactivo)=>
  '<button type="button" data-do="texto-'+accion+'" title="'+etiqueta+'" aria-label="'+etiqueta+'"'+(inactivo?' disabled':'')+'>'+texto+'</button>';
 return '<span class="tamano-texto" role="group" lang="es" aria-label="Tamaño del texto">'+
  boton('menos','A−','Reducir tamaño del texto',valores.every(v=>v===minimo))+
  boton('normal',estado,'Restablecer tamaño al 100%',valores.every(v=>v===100))+
  boton('mas','A+','Aumentar tamaño del texto',valores.every(v=>v===maximo))+
  '<span class="tamano-estado" role="status">'+(mixto?'Tamaños distintos':'Tamaño del texto '+estado)+'</span></span>';
}
