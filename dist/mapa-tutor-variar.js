import {textoParcial} from './mapa-tutor-parciales.js?v=continuo-1';
import {normalizar,nombreTema} from './mapa-preguntas-indice.js';
import {alternativasTutor} from './mapa-tutor-alternativas.js';
import {objetivo} from './mapa-tutor-rotacao.js?v=rutas-2';
import {categoriaConcepto} from './mapa-estructura-temas.js';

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
export function variaciones(ronda){
 const recientes=[],repreguntas=new Map();
 let vuelta=ronda.estado().extra;
 function recordar(texto){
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
  if(datos(s)!==datos(q.pregunta))return false;
  const palabrasClave=x=>[...palabras(x)].filter(w=>w.length>3).map(w=>w.slice(0,5));
  const requeridas=palabrasClave(q.pregunta),mencionadas=new Set(palabrasClave(s));
  const mismos=requeridas.filter(w=>mencionadas.has(w));
  return mismos.length>=Math.max(1,Math.ceil(requeridas.length*.4));
 }
 function alternativa(q){
  const tema=nombreTema(ronda.tema)||ronda.tema;
  const no={id:'raiz',title:tema};
  const lista=alternativasTutor({nodes:[no]},no,{foco:{eje:categoriaConcepto(q.pregunta)}}).map(x=>x.pergunta);
  const opciones=[...lista.slice(vuelta%lista.length),...lista.slice(0,vuelta%lista.length)];
  vuelta++;
  return opciones.find(x=>!repeticionReciente(x,recientes))||opciones.find(x=>x!==recientes.at(-1))||opciones[0];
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
   return {id:q.id,texto:(pregunta?pregunta+' Completá también la consigna.':guia)+'\n'+original};
  }
  if(!continuo&&conservaObjetivo(nueva,q))return {id:q.id,texto:nueva};
  if(continuo){
   if(distinta(nueva,q))return {id:q.id,texto:nueva,practica:true};
   if(q.parcial||ronda.estado().extra>=ronda.datos.practica.length||repeticionReciente(original,recientes))
    return {id:q.id,texto:alternativa(q),practica:true};
  }
  return {id:q.id,texto:original};
 }
 function preparar(t,modo){
  const {actual,siguiente,continuo}=ronda.estado();
  // Solo la práctica adicional admite cambiar el objetivo. La histórica
  // se evalúa siempre con la totalidad de su enunciado.
  const conservar=!continuo&&(modo==='idea'||!!siguiente);
  let base=modo==='idea'?actual:siguiente||(continuo?actual:
   ronda.datos.practica[0]||ronda.datos.historicas.find(q=>q.id!==actual.id)||actual);
  if(t.puente||modo==='ayuda'||conservar&&(base.opciones?.length||base.pregunta.length>360||ronda.revision(base.id)))base=null;
  t.baseNueva=base?.id;
  return {modo,conservar,punto:t.puente?'':ronda.revision(t.q.id)?.falta||'',siguiente:base?.pregunta.slice(0,470),
   recientes:recientes.slice(-6).map(x=>x.slice(0,170)),practica:!!t.practica};
 }
 function despues(t,ev){
  if(!t.puente&&ev?.repregunta&&ronda.revision(t.q.id))repreguntas.set(t.q.id,ev.repregunta);
  const {actual,revision}=ronda.estado();
  const puente=!!revision&&actual.id===t.q.id&&!t.puente&&!t.idea;
  const nueva=puente||t.baseNueva===actual.id?ev?.nueva:null;
  return propuesta({nueva,puente});
 }
 return {propuesta,recordar,preparar,despues};
}
