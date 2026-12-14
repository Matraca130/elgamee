import {textoParcial} from './mapa-tutor-parciales.js?v=parciales-2';
import {objetivo} from './mapa-tutor-rotacao.js?v=parciales-2';
import {normalizar} from './mapa-preguntas-indice.js';
import {varianteLocal} from './mapa-tutor-variantes-locales.js?v=orden-4';
import {hiloRepaso} from './mapa-tutor-hilo.js?v=parciales-2';

const palabras=s=>new Set(normalizar(s).split(' ').filter(w=>w.length>2&&!/^(que|como|para|del|una|las|los|cual|cuales|son|por|con|sobre|podrias|podes|explica|describi)$/.test(w)));
export function repeticionReciente(s,anteriores){
 const a=palabras(s);
 return anteriores.some(texto=>{
  if(normalizar(texto)===normalizar(s))return true;
  const b=palabras(texto);
  let iguales=0;
  for(const k of a)if(b.has(k))iguales++;
  const tarea=objetivo(s);
  const solapamiento=iguales/Math.max(1,a.size,b.size);
  return solapamiento>=0.8||!!tarea&&tarea===objetivo(texto)&&solapamiento>=0.5;
 });
}

// Las variantes del modelo solo viven en esta sesión. La identidad del
// parcial y los puntos que cuesta recordar se guardan en el registro.
export function variaciones(ronda,memoria={}){
 const {recientes=[],repreguntas=new Map()}=memoria;
 const hilo=hiloRepaso(ronda,memoria.hilo);
 let vuelta=memoria.vuelta??ronda.estado().extra;
 const pausa=()=>({recientes,repreguntas,vuelta,hilo:hilo.pausa()});
 function recordar(texto){
  if(recientes.at(-1)===texto)return;
  recientes.push(texto);
  if(recientes.length>16)recientes.shift();
 }
 function distinta(texto,q){
  return typeof texto==='string'&&texto.length<=360&&texto.length>=12&&/\?$/.test(texto)&&
   !/[\r\n]|NODOS=|EVALUACION=|https?:|respuesta correcta/i.test(texto)&&
   !repeticionReciente(texto,[...recientes,q.pregunta]);
 }
 function conservaObjetivo(s,q){
  if(!distinta(s,q)||q.opciones?.length||q.pregunta.length>360)return false;
  const datos=x=>(x.match(/\d+(?:[.,]\d+)?/g)||[]).sort().join('|');
  if(datos(s)!==datos(q.pregunta)||q.incompleta)return false;
  // Conservar la población y las condiciones aun cuando coincidan los números.
  const condiciones=x=>(normalizar(x).match(/\b(?:mayor(?:es)?|menor(?:es)?|adultos?|(?:positiv|negativ|reactiv|agud|cronic)[oa]s?|antes|despues|sin|no)\b/g)||[]).sort().join('|');
  if(condiciones(s)!==condiciones(q.pregunta))return false;
  const siglas=x=>(x.match(/\b(?:[A-Z]{2,}|[a-zA-Z]+\d+[a-zA-Z]*)\b|\b(?:[Gg]ag|[Pp]ol|[Ee]nv|[Ii][Gg][GgMmAaEe])\b/g)||[]).map(normalizar).sort().join('|');
  if(siglas(s)!==siglas(q.pregunta))return false;
  const palabrasClave=x=>[...palabras(x)].filter(w=>w.length>3&&!/^(?:describi|compara|explica|nombra|indica|defini|menciona|desarrolla|cada)$/.test(w)).map(w=>w.slice(0,5));
  const requeridas=palabrasClave(q.pregunta),mencionadas=new Set(palabrasClave(s));
  const mismos=requeridas.filter(w=>mencionadas.has(w));
  return mismos.length>0&&mismos.length===requeridas.length;
 }
 function alternativa(q){
  return varianteLocal(q.temaObjetivo||ronda.tema,q,recientes,vuelta++);
 }
 function propuesta({nueva,puente=false}={}){
  const {actual:q,revision,continuo}=ronda.estado();
  if(!q)return;
  const original=textoParcial(q);
  // Una pregunta intermedia nunca puede acreditar la consigna que quedó pendiente.
  if(puente)return {id:q.id,texto:distinta(nueva,q)?nueva:alternativa(q),practica:true,puente:true};
  if(revision){
   const otra=repreguntas.get(q.id);
   const guias=['Empezá por lo que te costó y completá todos los puntos.','Justificá tu respuesta paso a paso.','Reconstruí la respuesta con un ejemplo.','Señalá una posible confusión y resolvé la consigna.'];
   const guia=guias[(revision?.intentos||0)%guias.length];
   const pregunta=distinta(otra,q)?otra:'';
   if(continuo&&pregunta)return {id:q.id,texto:pregunta,practica:true};
   if(conservaObjetivo(pregunta,q))return {id:q.id,texto:pregunta};
   return {id:q.id,texto:guia+'\n'+original};
  }
  if(!continuo&&conservaObjetivo(nueva,q))return {id:q.id,texto:nueva};
  if(continuo&&!q.temaFuente){
   if(q.parcial||ronda.estado().extra>=(ronda.datos.practica?.length||0)+(ronda.datos.afines?.length||0)||repeticionReciente(original,recientes))
    return {id:q.id,texto:alternativa(q),practica:true};
  }
  return {id:q.id,texto:original};
 }
 function preparar(t,modo){
  const {continuo}=ronda.estado();
  const base=modo==='ayuda'?null:hilo.siguiente(t);
  t.destinoRepaso=base?.id;
  // La próxima referencia orienta la charla. Nunca se usa para evaluar
  // la respuesta actual, ni se adelanta una solución del banco.
  const orientar=base&&!base.incompleta&&!t.puente&&(!continuo||base.temaFuente);
  const conservar=!!(orientar&&!continuo&&!base.opciones?.length&&base.pregunta.length<=360&&!ronda.revision(base.id));
  t.baseNueva=conservar?base.id:null;
  t.enPractica=continuo;
  return {modo,conservar,siguiente:orientar?base.pregunta.slice(0,550):undefined,
   punto:t.puente?'':ronda.revision(t.q.id)?.falta||'',hilo:hilo.contexto(),
   enlazar:modo==='evaluar'&&!t.puente&&!t.q?.temaObjetivo,recientes:recientes.slice(-6).map(x=>x.slice(0,170)),practica:!!t.practica};
 }
 function despues(t,ev){
  if(!t.puente&&ev?.repregunta&&ronda.revision(t.q.id))repreguntas.set(t.q.id,ev.repregunta);
  const enlace=hilo.avanzar(t,ev,recientes);
  if(enlace)return enlace;
  const {actual,revision}=ronda.estado();
  const puente=!!revision&&actual.id===t.q.id&&!t.puente&&!t.idea;
  // Una pregunta propia descartada como enlace no puede convertirse
  // en una variante con crédito de parcial por compartir vocabulario.
  const variante=!puente&&t.baseNueva===actual.id&&!ev?.nueva?.startsWith('¿');
  return propuesta({puente,nueva:variante?ev?.nueva:null});
 }
 return {propuesta,recordar,preparar,despues,pausa};
}
