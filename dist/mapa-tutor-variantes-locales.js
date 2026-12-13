import {nombreTema,normalizar,temaSolicitado} from './mapa-preguntas-indice.js';
import {delEje} from './mapa-tutor-foco.js?v=relaciones-1';

// Sólo para autoevaluación. Las pistas salen del enunciado público, nunca
// de sus opciones o de la clave de corrección de la pregunta original.
const tareas={
 diagnostico:[
  '¿Qué detecta un método diagnóstico que usarías para estudiar #?',
  '¿Cómo influye el momento del estudio en una prueba de #?',
  '¿Qué limitación tiene un método de diagnóstico de #?'
 ],
 morfologia:[
  '¿Qué rasgo de # señalarías en un dibujo para reconocerlo?',
  '¿Qué estructura de # podés relacionar con una función concreta?'
 ],
 patogenia:[
  '¿Qué paso de la patogenia explica un hallazgo típico de #?',
  '¿Qué ocurre justo antes de que se produzca el daño en #?'
 ],
 clinica:[
  '¿Qué hallazgo clínico te haría pensar en #?',
  '¿Con qué otro cuadro podrías confundir # por sus manifestaciones?'
 ],
 ciclo:[
  '¿Qué cambia entre dos etapas del ciclo de #?',
  '¿Cómo ordenarías tres momentos del ciclo de #?'
 ],
 hospedadores:[
  '¿Dónde ubicarías # dentro del hospedador?',
  '¿Qué papel cumple el hospedador en el ciclo de #?'
 ],
 transmision:[
  '¿Qué situación ilustra una vía de transmisión de #?',
  '¿Qué eslabón de la transmisión de # podrías interrumpir?'
 ],
 prevencion:[
  '¿Qué medida de prevención relacionás con #?',
  '¿Qué riesgo reduce una medida de prevención de #?'
 ],
 genoma:[
  '¿Cómo clasificarías # según su material genético?',
  '¿Qué relación hay entre el genoma de # y una de sus proteínas?'
 ]
};
const generales=[
 '¿Qué característica distingue a # de un ejemplo parecido?',
 '¿Qué dos conceptos conectarías en el mapa para explicar #?',
 '¿Qué error frecuente sobre # corregirías con un contraejemplo?',
 '¿Cómo explicarías # en una frase sin usar su nombre?'
];

// El título de una materia no es un agente. Cuando la consigna no nombra
// uno, conviene pedir un ejemplo de la materia en lugar de atribuirle un ciclo.
const materias=new Set(['vacunas','diagnostico','inmunologia','virologia','bioseguridad','otros','parasitologia','bacterias','hongos']);
const ejemplos=[
 '¿Qué dos casos de # te permiten mostrar una diferencia clave?',
 '¿Qué ejemplo te permite explicar una regla que estudiaste en #?',
 '¿Qué error de # podrías corregir con un contraejemplo?',
 '¿Qué dos conceptos conectarías en el mapa para explicar #?'
];
function ejercicios(texto,materia){
 const opciones=[];
 const s=normalizar(texto);
 if(/\b(?:calendario|esquema|dosis|refuerzos?)\b/.test(s)&&/\bvacun\w*/.test(s))opciones.push(
  '¿Qué dato del calendario define la edad de una dosis en #?',
  '¿Cómo ubicarías en el calendario un refuerzo que estudiaste en #?');
 if(/\b(?:vacun\w*|inmunizacion)\b/.test(s))opciones.push(
  '¿Cómo se adquiere la protección en un ejemplo de #?',
  '¿Cómo comparás dos tipos de inmunización al estudiar #?');
 if(materia){
  if(delEje('diagnostico',texto))opciones.push('¿Qué prueba de # podés vincular con el marcador que detecta?');
  if(delEje('ciclo',texto))opciones.push('¿Qué dos etapas de un ciclo visto en # te cuesta distinguir?');
  if(delEje('genoma',texto))opciones.push('¿Qué ejemplos de # compararías por su genoma?');
  if(delEje('transmision',texto))opciones.push('¿Qué ejemplo de # usarías para explicar una vía de transmisión?');
  return opciones;
 }
 // Una misma consigna puede pedir varios productos o incisos. Separarlos
 // permite volver sobre un dato concreto sin repetir la lista completa.
 const proteinas=texto.match(/\bproteínas? ((?:[A-Z]\s*,\s*)+[A-Z] (?:y|e) [A-Z])\b/u);
 if(proteinas){
  const nombres=proteinas[1].match(/[A-Z]/g);
  for(const [i,n] of nombres.entries()){
   opciones.push('¿Qué función tiene la proteína '+n+' en #?',
    '¿En qué se diferencian las proteínas '+n+' y '+nombres[(i+1)%nombres.length]+' de #?');
  }
 }
 if(/\blocalizacion\b/.test(s))opciones.push('¿Qué organismo se diferencia de # por su localización?');
 if(/\b(?:clasific\w+|ejemplos?|genero|especie|familia)\b/.test(s))opciones.push(
  '¿Qué criterio usarías para clasificar #?',
  '¿Qué ejemplo cercano dejarías fuera del grupo al clasificar #?');
 if(/\bgenes?\b/.test(s))opciones.push(
  '¿Cómo relacionás un gen de # con la función de su producto?',
  '¿Qué productos de dos genes de # cumplen funciones distintas?');
 // Considerar todos los ejes presentes, incluso los de los últimos incisos.
 for(const [eje,preguntas] of Object.entries(tareas))if(delEje(eje,texto))opciones.push(...preguntas);
 return opciones;
}

export function varianteLocal(tema,q,recientes=[],numero=0){
 const texto=q?.pregunta||'';
 const id=temaSolicitado(tema);
 const materia=materias.has(id);
 const concreto=materia&&q?.temas?.filter(k=>!materias.has(k)).map(nombreTema)
  .find(nombre=>nombre&&normalizar(texto).includes(normalizar(nombre)));
 const temaVisible=concreto||nombreTema(id)||tema||'este tema';
 const previas=recientes.map(normalizar);
 const propias=ejercicios(texto,materia&&!concreto);
 const rotar=lista=>{
  if(!lista.length)return [];
  const i=numero%lista.length;
  return [...lista.slice(i),...lista.slice(0,i)];
 };
 const variantes=[...rotar(propias),...rotar(materia&&!concreto?ejemplos:generales)].map(p=>p.replace('#','«'+temaVisible+'»'));
 const original=normalizar(texto);
 // Al agotar las alternativas, elegir la que lleva más tiempo sin aparecer.
 let mejor,ultima=Infinity;
 for(const pregunta of variantes){
  const clave=normalizar(pregunta);
  if(clave===original)continue;
  const indice=previas.lastIndexOf(clave);
  if(indice===-1)return pregunta;
  if(indice<ultima){ultima=indice;mejor=pregunta}
 }
 return mejor;
}
