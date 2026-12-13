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

// Un grupo puede compartir el padre con palabras que quedaron fuera del contorno.
export function grupoSecuencia(p,indice,ids){
 if(!ids.length)return [];
 const primero=p.nodes.find(n=>n.id===ids[0]);
 if(!primero)return [];
 const cabecera=ids.length===1&&indice.destinos.get(primero.id);
 const grupo=cabecera||indice.membros.get(primero.id);
 const hijos=indice.filhos.get(primero.id);
 const desdeTitulo=cabecera||(!grupo&&ids.length===1&&hijos?.length>=2);
 const tema=desdeTitulo?primero:p.nodes.find(n=>n.id===primero.parent);
 if(!tema)return [];
 const filas=grupo?.ramos||indice.filhos.get(tema.id)||[];
 const miembros=new Set(filas.map(n=>n.id));
 if(!desdeTitulo&&ids.some(id=>!miembros.has(id)))return [];
 const previas=tema.ciclo?.etapas.map(e=>e.id).filter(id=>miembros.has(id))||[];
 const usadas=new Set(previas);
 return [...previas,...[...miembros].filter(id=>!usadas.has(id))];
}

// Los clics eligen palabras concretas. Nunca completar los huecos entre ellas.
export function aplicarSeleccion(p,ids){
 if(!Array.isArray(ids)||ids.length<2)throw Error('Marcá al menos dos palabras.');
 const nodos=new Map(p.nodes.map(n=>[n.id,n])),seleccion=new Set(ids);
 if(seleccion.size!==ids.length||ids.some(id=>!nodos.get(id)?.parent)){
  throw Error('Elegí palabras distintas de esta página, sin incluir el título central.');
 }
 // Pueden ser hermanas o una cadena de pasos anidados. No arrastrar
 // ramas de otros temas ni separar accidentalmente un ciclo ya existente.
 const raices=ids.filter(id=>!seleccion.has(nodos.get(id).parent));
 const ancla=nodos.get(nodos.get(raices[0])?.parent);
 const padres=ids.map(id=>nodos.get(id).parent);
 const cadena=raices.length===1&&new Set(padres).size===ids.length;
 if(!ancla||(!cadena&&padres.some(id=>id!==ancla.id))){
  throw Error('Elegí palabras del mismo grupo o de una misma cadena. Volvé a tocar una palabra para quitarla.');
 }
 for(const id of ids){
  const padre=nodos.get(nodos.get(id).parent);
  if(padre!==ancla&&padre.ciclo?.etapas.some(e=>e.id===id)){
   throw Error('Esa etapa ya pertenece a otro ciclo. Elegí las palabras dentro de él.');
  }
 }
 return aplicar(p,{ancla,ids},true);
}

export function aplicarTramo(p,idA,idB){
 return aplicar(p,detectarTramo(p,idA,idB),false);
}

// Preparar sobre copias para que una validación fallida nunca deje el mapa a medio mover.
function aplicar(p,tramo,manual){
 const {ancla,ids}=tramo;
 const elegidos=new Set(ids);
 const copia={...ancla};
 // Al reordenar el ciclo entero, trasladar las transiciones con sus etapas.
 // Para un tramo parcial conservar las ramas y flechas exteriores.
 const previo=ancla.ciclo;
 const completo=manual&&previo?.etapas.every(e=>elegidos.has(e.id));
 const cerrado=completo&&previo.enlaces.some(e=>e.de===previo.etapas.at(-1).id&&e.a===previo.etapas[0].id);
 if(!completo)delete copia.ciclo;
 const nodos=p.nodes.map(n=>n===ancla?copia:elegidos.has(n.id)?{...n,parent:ancla.id}:n);
 const ciclo=ordenarSecuencia({nodes:nodos},copia,ids,!!cerrado);
 if(previo&&!completo){
  const {etapas,enlaces}=ancla.ciclo;
  const anteriores=new Map(etapas.map(e=>[e.id,e]));
  const comun=etapas.filter(e=>elegidos.has(e.id));
  const inicio=comun.length?etapas.indexOf(comun[0]):etapas.length;
  const enTramo=ids.filter(id=>anteriores.has(id));
  if(enTramo.some((id,i)=>etapas[inicio+i]?.id!==id)){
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
