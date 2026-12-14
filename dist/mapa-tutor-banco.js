import {afinesParciales} from './mapa-tutor-afines.js';
import {nombreObjetivo,preguntasObjetivo} from './mapa-tutor-objetivo.js';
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

// La práctica que sigue al parcial también debe estar disponible sin red.
// Solo copiamos las consignas públicas, nunca búsquedas, mapas o intentos.
// Comprimir una vez por edición deja más espacio al progreso del estudiante.
const copias=new WeakMap(),lecturas=new WeakMap();
async function empaquetar(banco){
 const filas=banco.map(({id,temas,pregunta,refs,origenes,parcial,practica,afines,respuesta,opciones,correcta,tipo,oral,fuente})=>
  ({id,temas,pregunta,refs,origenes,parcial,practica,afines,respuesta,opciones,correcta,tipo,oral,fuente}));
 const texto=JSON.stringify(filas);
 if(typeof CompressionStream==='function'&&typeof DecompressionStream==='function')try{
  const flujo=new Blob([texto]).stream().pipeThrough(new CompressionStream('gzip'));
  const bytes=new Uint8Array(await new Response(flujo).arrayBuffer());
  let cadena='';
  for(let i=0;i<bytes.length;i+=8192)cadena+=String.fromCharCode(...bytes.subarray(i,i+8192));
  return 'gz:'+btoa(cadena);
 }catch{}
 return texto;
}
async function guardar(local,banco){
 if(!local)return false;
 try{
  if(!copias.has(banco))copias.set(banco,empaquetar(banco));
  const datos=await copias.get(banco);
  if(local.getItem(clave)!==datos)local.setItem(clave,datos);
  return true;
 }catch{return false}
}

const textos=v=>Array.isArray(v)&&v.every(s=>typeof s==='string');
async function recuperar(local){
 try{
  const datos=local?.getItem(clave);
  if(!datos)return;
  const anterior=lecturas.get(local);
  if(anterior?.datos===datos)return anterior.filas;
  let texto=datos;
  // La primera edición del repaso guardaba los parciales en JSON sin comprimir.
  if(datos.startsWith('gz:')){
   const bytes=Uint8Array.from(atob(datos.slice(3)),c=>c.charCodeAt(0));
   const flujo=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
   texto=await new Response(flujo).text();
  }
  const filas=JSON.parse(texto);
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
  lecturas.set(local,{datos,filas});
  return filas;
 }catch{}
}

// El mismo ID abre la consigna en «Preguntas por tema». Una pregunta mixta
// (parcial y simulacro) cuenta una sola vez, siempre entre las históricas.
export async function bancoTutor(id,{cargar=cargarPreguntas,rearmar=reconstruir,almacen=almacenamiento()}={}){
 const objetivo=nombreObjetivo(id);
 const tema=objetivo?id:temaSolicitado(id);
 const vacio={tema,preguntas:[],historicas:[],practica:[],fuente:'sin-datos',guardado:false};
 if(!tema)return vacio;
 for(const [fuente,leer] of [['indice',cargar],['local',()=>recuperar(almacen)],['reconstruido',rearmar]]){
  let banco;
  try{banco=await leer()}catch{continue}
  if(!Array.isArray(banco)||!banco.length)continue;
  const filas=objetivo?preguntasObjetivo(tema,banco):filtrarPreguntas(banco,{tema});
  if(!filas.length)continue;
  const lista=filas.map(q=>({...q,incompleta:/\[incompleta\]/i.test(q.pregunta),afin:q.afines.includes(tema)}));
  const historicas=lista.filter(q=>q.parcial),practica=lista.filter(q=>!q.parcial);
  const preguntas=historicas.length?historicas:practica;
  // El recorrido transversal ya abarca el banco entero para el eje pedido.
  const afines=objetivo?[]:await afinesParciales(tema,preguntas,{cargar:()=>banco});
  return {tema,preguntas,historicas,practica,afines,fuente,guardado:fuente==='local'||await guardar(almacen,banco)};
 }
 return vacio;
}
