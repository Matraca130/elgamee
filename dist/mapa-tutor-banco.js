import {cargarPreguntas,filtrarPreguntas,indexarPreguntas,temaSolicitado,fuentes} from './mapa-preguntas-indice.js';
import {parciales} from './mapa-cursada.js';

const clave='atlas-tutor-banco-v1';
function almacenamiento(){
 try{return globalThis.localStorage||globalThis.window?.localStorage}catch{return null}
}

// Si falla un paquete de casos, el índice general tampoco puede abrirse.
// Volvemos a armarlo desde las consignas documentadas, incluidas las especies
// que se vinculan a una pregunta a través de sus ejemplos de agrupación.
let documentos;
async function reconstruir(){
 if(documentos)return documentos;
 const {consignas}=await import('./mapa-preguntas-fuentes.js');
 const grupos=new Map(parciales.map(p=>['grupo-'+p.id,p]));
 const filas=consignas.map(([id,t,pregunta,refs])=>{
  const grupo=grupos.get(id);
  if(!grupo)return [id,t,pregunta,refs];
  const miembros=grupo.nombres.flatMap(n=>[n.base||n.id,...n.otras||[]]).map(temaSolicitado).filter(Boolean);
  return [id,[t,...miembros].join(' '),pregunta,{...refs,'Agrupación':grupo.fuente}];
 });
 return documentos=indexarPreguntas(filas,[]);
}

// Una sola copia de cada consigna pública para poder abrir otro tema sin red.
// No guardamos el texto de búsqueda, mapas, intentos ni datos de la sesión.
const copias=new WeakMap();
function guardar(local,banco){
 if(!local)return false;
 try{
  let datos=copias.get(banco);
  if(!datos){
   const cubiertos=new Set(banco.filter(q=>q.parcial).flatMap(q=>q.temas));
   const filas=banco.filter(q=>q.parcial||q.temas.some(t=>!cubiertos.has(t)))
    .map(({id,temas,pregunta,refs,origenes,parcial,practica,afines,respuesta,opciones,correcta})=>
     ({id,temas,pregunta,refs,origenes,parcial,practica,afines,respuesta,opciones,correcta}));
   datos=JSON.stringify(filas);
   copias.set(banco,datos);
  }
  if(local.getItem(clave)!==datos)local.setItem(clave,datos);
  return true;
 }catch{return false}
}

const textos=v=>Array.isArray(v)&&v.every(s=>typeof s==='string');
function recuperar(local){
 try{
  const filas=JSON.parse(local?.getItem(clave));
  if(!Array.isArray(filas)||!filas.length)return;
  const ids=new Set();
  for(const q of filas){
   if(typeof q?.id!=='string'||!q.id||ids.has(q.id)||typeof q.pregunta!=='string'||!q.pregunta.trim()||
    !textos(q.temas)||!textos(q.afines)||typeof q.parcial!=='boolean'||typeof q.respuesta!=='string'||
    q.opciones!=null&&(!textos(q.opciones)||!Number.isInteger(q.correcta)||!q.opciones[q.correcta])||
    !textos(q.origenes)||!q.origenes.length||
    !q.origenes.every(k=>Object.hasOwn(fuentes,k)&&typeof q.refs?.[k]==='string'))return;
   ids.add(q.id);
  }
  return filas;
 }catch{}
}

// El mismo ID abre la consigna en «Preguntas por tema». Una pregunta mixta
// (parcial y simulacro) cuenta una sola vez, siempre entre las históricas.
export async function bancoTutor(id,{cargar=cargarPreguntas,rearmar=reconstruir,almacen=almacenamiento()}={}){
 const tema=temaSolicitado(id);
 const vacio={tema,preguntas:[],historicas:[],practica:[],fuente:'sin-datos',guardado:false};
 if(!tema)return vacio;
 for(const [fuente,leer] of [['indice',cargar],['local',()=>recuperar(almacen)],['reconstruido',rearmar]]){
  let banco;
  try{banco=await leer()}catch{continue}
  if(!Array.isArray(banco)||!banco.length)continue;
  const filas=filtrarPreguntas(banco,{tema});
  if(!filas.length)continue;
  const lista=filas.map(q=>({...q,incompleta:/\[incompleta\]/i.test(q.pregunta),afin:q.afines.includes(tema)}));
  const historicas=lista.filter(q=>q.parcial),practica=lista.filter(q=>!q.parcial);
  const preguntas=historicas.length?historicas:practica;
  return {tema,preguntas,historicas,practica,fuente,guardado:fuente==='local'||guardar(almacen,banco)};
 }
 return vacio;
}
