import {familiaMapa,miembrosFamilia,esCabeceraFamilia,ramaFamilia,ramasMencionadas,tituloRama} from './mapa-familias.js?v=orden-4';

// Un calendario, otro microorganismo o una infección oportunista pueden
// citarse entre las respuestas posibles sin ser el tema de la consigna.
const ejes=new Set(['virologia','inmunologia','diagnostico','parasitologia','helmintos','protozoos','geohelmintos','bioseguridad']);

// El índice comparte las preguntas de familia con todos sus integrantes.
// Dar prioridad al agente nombrado. Si el enunciado no lo nombra (p. ej.
// una serología), recuperar su ficha. Una comparación no es de un solo virus.
export function ramaDePregunta(familia,q){
 if(!familia||!q)return '';
 const miembros=miembrosFamilia(familia);
 if(!miembros.length)return '';
 if(q.temas?.some(id=>id!==familia&&!miembros.includes(id)&&!ejes.has(id)))return '';
 const explicitos=ramasMencionadas(familia,q.pregunta||'');
 if(explicitos.length)return explicitos.length===1?explicitos[0]:'';
 const etiquetas=miembros.filter(id=>q.temas?.includes(id));
 if(!etiquetas.length)return q.temas?.includes(familia)?familia:ramaFamilia(familia,q.pregunta||'');
 if(etiquetas.length===miembros.length)return familia;
 return etiquetas.length===1?etiquetas[0]:'';
}

// Primero el panorama compartido, después cada integrante. Las consignas
// mixtas y los fragmentos se conservan para el final del recorrido.
export function ordenFamilia(familia){
 const miembros=miembrosFamilia(familia);
 if(!miembros.length)return ()=>0;
 const posicion=new Map([familia,...miembros].map((id,i)=>[id,i]));
 const orden=new Map();
 return q=>{
  if(!orden.has(q))orden.set(q,q.incompleta?posicion.size+1:posicion.get(ramaDePregunta(familia,q))??posicion.size);
  return orden.get(q);
 };
}

export function focoFamilia(p,camino){
 const familia=familiaMapa(p);
 if(!familia)return {};
 for(const n of camino.slice(1)){
  const rama=esCabeceraFamilia(familia,n.title);
  if(rama)return {familia,rama,nodo:n};
 }
 return {familia};
}

export function cabeceraFamilia(p,familia,rama,indice,no){
 return indice.buscar(p.nodes[0],n=>n.parent===p.nodes[0].id&&esCabeceraFamilia(familia,n.title)===rama,no);
}

export function destinoFamilia(p,tema,indice,no){
 const familia=familiaMapa(p);
 if(!familia||tema!==familia&&!miembrosFamilia(familia).includes(tema))return;
 return {titulo:tituloRama(familia,tema),nodo:cabeceraFamilia(p,familia,tema,indice,no)};
}

// Los nodos ya están en orden padre-hijo. Heredar el primer encabezado
// impide que «Descripción general» dentro de VHS-1 cambie a otra rama.
export function seccionesMapa(p){
 const familia=familiaMapa(p);
 if(!familia)return;
 const posicion=new Map([familia,...miembrosFamilia(familia)].map((id,i)=>[id,i]));
 const porId=new Map();
 for(const n of p.nodes.slice(1)){
  const padre=porId.get(n.parent);
  if(padre){porId.set(n.id,padre);continue}
  const rama=esCabeceraFamilia(familia,n.title);
  if(rama)porId.set(n.id,{rama,orden:posicion.get(rama),id:n.id});
 }
 return {familia,porId,orden:id=>porId.get(id)?.orden??posicion.size};
}
