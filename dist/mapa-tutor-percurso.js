import {esCharla} from './mapa-estructura-adaptativa.js?v=orden-4';
import {seccionesMapa} from './mapa-tutor-familias.js?v=orden-4';
import {flechasDelMapa} from './mapa-predecir.js?v=subciclos-1';

// No pedirle al alumno que explique el rótulo de una pregunta fijada.
// Sus hijos pueden contener conceptos y sí forman parte del recorrido.
function contenido(n){
 const titulo=n.title?.trim();
 if(!titulo||esCharla(titulo)||!/[\p{L}\p{N}]/u.test(titulo)||/^¿.*\?$/u.test(titulo))return false;
 return !!(n.note?.trim()||n.image)||
  !/^(?:grupo\s+\d+|palavra[- ]chave|palabra clave|sin título|sem título|nuevo nodo|novo nó)$/iu.test(titulo);
}

// Seguir las flechas reales del alumno, incluso entre ramas. Atravesar
// pasos ya contestados sin repetirlos ni dar vueltas en un ciclo cerrado.
function continuacion(p,actual,pendientes){
 if(!actual)return null;
 const salidas=new Map();
 flechasDelMapa(p,(de,a,tipo)=>{
  if(!salidas.has(de))salidas.set(de,[]);
  salidas.get(de).push({a,tipo});
 });
 const vistos=new Set([actual.id]),cola=[actual.id];
 for(let i=0;i<cola.length;i++){
  for(const {a,tipo} of salidas.get(cola[i])||[]){
   if(vistos.has(a))continue;
   if(pendientes.has(a))return {id:a,motivo:tipo==='Ciclo'?'Sigue el ciclo':'Sigue la secuencia'};
   vistos.add(a);cola.push(a);
  }
 }
 // Desde el encabezado se puede entrar al primer paso de su propio ciclo.
 const etapa=actual.ciclo?.etapas.find(e=>pendientes.has(e.id));
 return etapa?{id:etapa.id,motivo:'Etapa del ciclo'}:null;
}

function anclaVisible(n,porId,visivel){
 let id=null;
 for(;n;n=porId.get(n.parent)){
  if(visivel){
   if(visivel(n.id))return n.id;
  }else if(!id||n.collapsed)id=n.id;
 }
 return id;
}

// El progreso mide puntos trabajados, no aciertos. Se recalcula desde la
// página actual. El centro solo es una parada si aún no hay otros puntos.
export function percursoTutor(p,no,respondidos=new Set(),{roteiro=[],visivel,aplazados}={}){
 const nodos=p?.nodes||[],raiz=nodos[0],porId=new Map(nodos.map(n=>[n.id,n]));
 const actual=porId.get(no?.id);
 const puntos=nodos.filter(n=>n!==raiz&&contenido(n));
 if(!puntos.length&&raiz?.title?.trim())puntos.push(raiz);
 const total=puntos.length,pendientes=new Set();
 let hechos=0;
 for(const n of puntos){
  if(respondidos.has(n.id))hechos++;
  else if(n!==actual)pendientes.add(n.id);
 }
 const avance={total,hechos,completo:total>0&&hechos===total};
 if(!pendientes.size)return {...avance,proximo:null,ancla:null,motivo:''};

 // Un salto no cuenta como respuesta. Volver a los aplazados después
 // de pasar por los demás, sin oscilar entre el padre y el primer hijo.
 if(aplazados?.size){
  if([...pendientes].some(id=>!aplazados.has(id))){
   for(const id of aplazados)pendientes.delete(id);
  }else{
   const id=[...aplazados].find(id=>pendientes.has(id));
   const proximo=porId.get(id);
   return {...avance,proximo,ancla:anclaVisible(proximo,porId,visivel),motivo:'Retomar punto pendiente'};
  }
 }
 let siguiente=continuacion(p,actual,pendientes);
 if(!siguiente){
  // Los padres preceden a sus hijos. Cada punto hereda la cantidad de
  // pasos hacia arriba hasta la rama compartida más cercana al foco.
  const distancia=new Map();
  for(let n=actual;n;n=porId.get(n.parent))distancia.set(n.id,distancia.size);
  const olvidos=new Set(p.olvidos?.map(o=>o.topic));
  const orden=new Map(roteiro.map((item,i)=>[item.id,{i,motivo:item.motivo}]));
  const secciones=!roteiro.length&&seccionesMapa(p);
  let mejor=Infinity,prioridad=Infinity;
  for(const n of nodos){
   const pasos=distancia.get(n.id)??distancia.get(n.parent)??0;
   distancia.set(n.id,pasos);
   if(!pendientes.has(n.id)||pasos>mejor)continue;
   const item=orden.get(n.id),olvido=olvidos.has(n.id);
   // El recorrido normal agota primero la rama cercana. Al pasar a
   // otra, entrar por su título antes de sus detalles. Una prioridad
   // explícita o una flecha del mapa conserva la precedencia.
   const ordenRama=secciones?secciones.orden(n.id)*8+(secciones.porId.get(n.id)?.id===n.id?0:4):0;
   const lugar=item?.i??roteiro.length+ordenRama+(olvido?0:n.pulse?1:n.completo?3:2);
   if(pasos===mejor&&lugar>=prioridad)continue;
   mejor=pasos;prioridad=lugar;
   const motivo=item?.motivo||(olvido?'Marcado en Olvidos':n.pulse?'Marcado como esencial':
    pasos<distancia.get(raiz.id)?'Misma rama':'Punto pendiente');
   siguiente={id:n.id,motivo};
  }
  // La secuencia se pudo dibujar después de crear sus puntos. Al entrar
  // por un paso intermedio, comenzar en el primero pendiente de esa rama.
  for(const {ids} of p.secuencias||[]){
   if(!ids.includes(siguiente.id))continue;
   const inicio=ids.find(id=>pendientes.has(id)&&distancia.get(id)===mejor);
   if(inicio!==siguiente.id)siguiente={id:inicio,motivo:'Secuencia pendiente'};
   break;
  }
 }
 const proximo=porId.get(siguiente.id);
 return {...avance,proximo,ancla:anclaVisible(proximo,porId,visivel),motivo:siguiente.motivo};
}
