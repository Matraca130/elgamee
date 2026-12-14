import {ramaDePregunta} from './mapa-tutor-familias.js?v=orden-4';
import {preguntaEco} from './mapa-tutor-resposta.js?v=orden-4';
import {normalizar} from './mapa-preguntas-indice.js';
import {objetivo} from './mapa-tutor-rotacao.js?v=parciales-2';
import {orientarParcial,comparteConcepto} from './mapa-tutor-orientar.js?v=orden-4';

const comunes=new Set(('que como para cual cuales cuando por del las los son con una uno sus este esta ese esa misma mismo esto entre '+
 'sobre seria otra otro dato hace puede podes podrias explicar explica caso tema respuesta pregunta ejemplo primer '+
 'persona paciente forma relacion relaciona relacionas indica segun sirve funcion cumple tiene papel rol').split(' '));
function conceptos(texto){
 return new Set(normalizar(texto).split(' ').filter(p=>(p.length>2||/\d/.test(p))&&!comunes.has(p)));
}
const coinciden=(a,b)=>[...a].filter(x=>b.has(x)).length;

// Un mismo verbo puede pedir dos datos distintos. Comparar también los
// conceptos, con las siglas y los números del caso, antes de descartar.
function equivalente(a,b){
 if(normalizar(a)===normalizar(b))return true;
 const x=conceptos(a),y=conceptos(b),tarea=objetivo(a);
 if(!x.size||!y.size||tarea!==objetivo(b))return false;
 return coinciden(x,y)>=Math.max(x.size,y.size)*(tarea?0.72:0.85);
}

export function preguntaDeEnlace(propuesta,{tema,q,respuesta,correccion,destino,anteriores=[],banco=[]}){
 if(typeof propuesta!=='string'||!/^¿[^¿?<>\[\]{}\p{Cc}\p{Cf}]{8,238}\?$/u.test(propuesta))return '';
 if(preguntaEco(propuesta,respuesta))return '';
 const hilo=[respuesta,correccion,q.pregunta].join(' ');
 if(!comparteConcepto(propuesta,hilo,tema))return '';
 // Si el intento ya apuntó a otra consigna, el enlace debe ayudar a
 // llegar a ella. No volver por inercia al punto que acaba de cerrar.
 if(destino&&comparteConcepto(respuesta,destino.pregunta,tema)&&
    !comparteConcepto(propuesta,destino.pregunta,tema)&&!comparteConcepto(propuesta,respuesta,tema))return '';
 if([q.pregunta,...anteriores].some(s=>equivalente(propuesta,s))||
    banco.some(item=>equivalente(propuesta,item.pregunta)))return '';
 return propuesta;
}

// Solo la sesión abierta conserva los intercambios. La evaluación usa el
// intento actual. El historial sirve para guiar lo que se pregunta después.
export function hiloRepaso(ronda,{intercambios=[],refuerzos=[],realizadas=new Set()}={}){
 function contexto(){
  return intercambios.slice();
 }
 // Pronosticar sin sacar la consigna actual. La corrección puede fallar
 // y todavía no sabemos si el intento merece crédito.
 function siguiente(t){
  const {actual,continuo,siguiente}=ronda.estado();
  if(t.puente||t.idea)return actual;
  if(!siguiente||!t.ultimaTentativa)return siguiente;
  return elegir(t.ultimaTentativa,ronda.pendientes().slice(1),continuo);
 }
 function elegir(texto,lista,continuo){
  const [primera]=lista,candidatas=[];
  const grupo=!continuo&&ramaDePregunta(ronda.tema,primera);
  for(const item of lista){
   if(ronda.revision(item.id)||ronda.aplazada(item.id))break;
   if(continuo&&(!!item.temaFuente!==!!primera.temaFuente||item.parcial!==primera.parcial))break;
   // Una coincidencia con «diagnóstico» no debe adelantarse al virus
   // siguiente. La elección explícita de otra rama sigue disponible.
   if(grupo&&ramaDePregunta(ronda.tema,item)!==grupo)break;
   candidatas.push(item);
  }
  return candidatas.length>1&&orientarParcial(texto,candidatas,{tema:ronda.tema})||primera;
 }
 function avanzar(t,ev,recientes){
  if(t.idea||!ev?.estado||ev.estado==='duda')return;
  const respuesta=t.ultimaTentativa||'';
  const pregunta=t.perguntaVisivel||t.q.pregunta;
  realizadas.add(normalizar(pregunta));
  intercambios.push({pregunta:pregunta.slice(0,160),respuesta:respuesta.slice(0,220),
   estado:ev.estado,falta:ev.falta?.slice(0,120)||undefined});
  if(intercambios.length>4)intercambios.shift();
  const {revision,continuo,intentos}=ronda.estado();
  if(t.puente&&ev.estado!=='correcta'){
   refuerzos.push({texto:ev.repregunta||pregunta,despues:intentos+3});
  }
  if(revision||t.puente)return;
  // Una repregunta se intercala una sola vez y vuelve a la histórica
  // elegida. Un pedido explícito del alumno sigue pudiendo cambiar el foco.
  if(t.destinoRepaso)ronda.priorizar(t.destinoRepaso);
  else if(continuo&&!t.enPractica&&respuesta&&ronda.estado().actual?.temaFuente){
   // La nueva cola sólo queda disponible al acreditar la última original.
   ronda.priorizar(elegir(respuesta,ronda.pendientes(),true).id);
  }
  const {actual}=ronda.estado();
  if(!actual)return;
  // Intercalar como máximo una repregunta por original. Nunca desplazar
  // la primera histórica afín al cruzar de una etapa a la siguiente.
  if(continuo&&actual.temaFuente&&!t.enPractica)return;
  if(refuerzos[0]?.despues<=intentos){
   return {id:actual.id,texto:refuerzos.shift().texto,practica:true,puente:true,refuerzo:true};
  }
  // Al pasar de un agente al siguiente se cambia de capítulo del PDF.
  // El modelo todavía sólo conoce la evidencia del agente anterior.
  if(!ev.nueva||actual.temaObjetivo)return;
  const texto=preguntaDeEnlace(ev.nueva,{tema:ronda.tema,q:{pregunta},respuesta,correccion:ev.texto?.split('\n')[0],
   destino:actual.parcial?actual:null,anteriores:recientes,banco:[...ronda.datos.preguntas,...(ronda.datos.afines||[])]});
  if(texto&&!realizadas.has(normalizar(texto)))return {id:actual.id,texto,practica:true,puente:true};
 }
 return {contexto,siguiente,avanzar,pausa:()=>({intercambios,refuerzos,realizadas})};
}
