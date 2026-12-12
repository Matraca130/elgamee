import {esCiclo} from './mapa-ciclo-plantillas.js';
import {ordenarSecuencia} from './mapa-secuencia-modelo.js';

function intervalo(ids,a,b){
 const i=ids.indexOf(a),j=ids.indexOf(b);
 return ids.slice(Math.min(i,j),Math.max(i,j)+1);
}

// La posición en pantalla puede cambiar. Los hermanos se guardan en el orden
// de entrada. En un ciclo ya editado, respetar las inserciones entre etapas.
export function detectarTramo(p,idA,idB){
 const nodos=new Map(p.nodes.map(n=>[n.id,n]));
 const a=nodos.get(idA),b=nodos.get(idB);
 if(!a||!b)throw Error('Elegí dos palabras de esta página.');
 if(a===b)throw Error('Elegí otra palabra para completar la secuencia.');
 let ancla,ids;
 if(a.parent===b.parent){
  ancla=nodos.get(a.parent);
  const previas=ancla.ciclo?.etapas.map(e=>e.id)||[];
  const escritas=p.nodes.filter(n=>n.parent===ancla.id).map(n=>n.id);
  const conocidas=new Set(previas);
  const enA=conocidas.has(idA),enB=conocidas.has(idB);
  if(enA&&enB)ids=intervalo(previas,idA,idB);
  else{
   // Mantener los lugares de las palabras sueltas y rellenar los lugares
   // ocupados por etapas en el orden real del ciclo, incluso al extenderlo.
   let i=0;
   const orden=escritas.map(id=>conocidas.has(id)?previas[i++]:id);
   ids=intervalo(orden,idA,idB);
  }
 }else{
  // Seguir solo el camino al antepasado. Las ramas laterales siguen siendo
  // detalles de su propia palabra aunque se hayan escrito entre dos pasos.
  const [arriba,abajo]=p.nodes.indexOf(a)<p.nodes.indexOf(b)?[a,b]:[b,a];
  ids=[];
  let n=abajo;
  while(n&&n!==arriba){
   ids.push(n.id);
   n=nodos.get(n.parent);
  }
  if(!n)throw Error('Elegí dos palabras del mismo nivel o de una misma cadena.');
  if(!arriba.parent||esCiclo(arriba))ancla=arriba;
  else{ancla=nodos.get(arriba.parent);ids.push(arriba.id)}
  ids.reverse();
  if(ids.length<2)throw Error('Marcá dos etapas, sin incluir el título del ciclo.');
  for(const id of ids){
   const padre=nodos.get(nodos.get(id).parent);
   if(padre!==ancla&&padre.ciclo?.etapas.some(e=>e.id===id)){
    throw Error('Esa etapa ya pertenece a otro ciclo. Elegí dos extremos dentro de él.');
   }
  }
 }
 return {ancla,ids};
}

// Las etapas de un ciclo son hijos directos del mismo tema. Preparar sobre
// copias para que una validación fallida nunca deje la cadena a medio mover.
export function aplicarTramo(p,idA,idB){
 const tramo=detectarTramo(p,idA,idB);
 const {ancla,ids}=tramo;
 const elegidos=new Set(ids);
 const copia={...ancla};
 delete copia.ciclo;
 const nodos=p.nodes.map(n=>n===ancla?copia:elegidos.has(n.id)?{...n,parent:ancla.id}:n);
 const ciclo=ordenarSecuencia({nodes:nodos},copia,ids);
 if(ancla.ciclo){
  const {etapas,enlaces}=ancla.ciclo;
  const anteriores=new Map(etapas.map(e=>[e.id,e]));
  const comun=etapas.filter(e=>elegidos.has(e.id));
  const inicio=comun.length?etapas.indexOf(comun[0]):etapas.length;
  const enTramo=ids.filter(id=>anteriores.has(id));
  if(enTramo.some((id,i)=>etapas[inicio+i].id!==id)){
   throw Error('El ciclo tiene un orden distinto. Usá «Editar lista» para revisarlo.');
  }
  const nuevas=ciclo.etapas.map(e=>anteriores.get(e.id)||e);
  ciclo.etapas=etapas.slice();
  ciclo.etapas.splice(inicio,comun.length,...nuevas);
  // Los textos, las bifurcaciones, la vuelta y los enlaces exteriores siguen
  // intactos. No reconstruir todas las flechas al completar solo un tramo.
  const pares=new Set(enlaces.map(e=>e.de+'>'+e.a));
  ciclo.enlaces=enlaces.concat(ciclo.enlaces.filter(e=>!pares.has(e.de+'>'+e.a)));
 }
 for(const n of p.nodes)if(elegidos.has(n.id)){
  if(n.parent!==ancla.id)delete n.agrupado;
  n.parent=ancla.id;n.dx=n.dy=0;
  const entradaOculta=n.route?.hidden&&ancla.ciclo?.etapas[0]?.id===n.id&&ciclo.etapas[0].id===n.id;
  if(!entradaOculta)delete n.route;
 }
 ancla.collapsed=false;
 ancla.ciclo=ciclo;
 return tramo;
}
