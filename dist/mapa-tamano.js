import {icon} from './mapa-icones.js';

const minimo=70,maximo=200,paso=10,esencial=160;
const valido=v=>Number.isInteger(v)&&v>=minimo&&v<=maximo&&v%paso===0;
export const leerTamano=valor=>valido(valor)?valor:100;

// La estrella no sobrescribe la escala anterior, ni encoge un título grande.
// El mismo cálculo sirve para los mapas anteriores, sin migrar sus datos.
const ampliado=n=>Math.max(esencial,leerTamano(n.textSize));
export function tamanoVisible(n){
 if(!n.pulse)return leerTamano(n.textSize);
 return valido(n.pulseSize)?n.pulseSize:ampliado(n);
}

export function alternarEsencial(nodos){
 const quitar=nodos.every(n=>n.pulse);
 for(const n of nodos){
  if(quitar){delete n.pulse;delete n.pulseSize}
  else n.pulse=true;
 }
}

// Cada palabra conserva su escala al ajustar una selección mixta.
export function cambiarTamano(nodos,accion){
 if(!['menos','mas','normal'].includes(accion))return;
 for(const n of nodos){
  const valor=tamanoVisible(n);
  const nuevo=accion==='normal'?100:accion==='mas'?Math.min(maximo,valor+paso):Math.max(minimo,valor-paso);
  const campo=n.pulse?'pulseSize':'textSize';
  if(nuevo===(n.pulse?ampliado(n):100))delete n[campo];else n[campo]=nuevo;
 }
}

export function accionEsencial(marcado){
 return marcado?'Retirar estrela e restaurar o tamanho anterior':'Marcar como essencial e ampliar para pelo menos '+esencial+'%';
}
export function botonEsencial(nodos){
 if(!nodos.length)return '';
 const estado=nodos.every(n=>n.pulse)?'true':nodos.some(n=>n.pulse)?'mixed':'false';
 const titulo=accionEsencial(estado==='true');
 return '<button type="button" data-do="pulse" aria-pressed="'+estado+'" title="'+titulo+'" aria-label="Essencial · '+titulo+'">'+icon('star')+'<span>Essencial</span></button>';
}

export function escalaTexto(nodos){
 const valores=nodos.map(tamanoVisible);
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

export function controlesTamano(nodos){
 return botonEsencial(nodos)+escalaTexto(nodos);
}
