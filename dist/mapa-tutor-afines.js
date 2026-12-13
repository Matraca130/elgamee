import {cargarPreguntas,generales,nombreTema,normalizar,temaSolicitado} from './mapa-preguntas-indice.js';
import {entradas} from './mapa-curso-indice.js';
import {personajes} from './mapa-estudio.js';

// Para ampliar el repaso sólo sirven preguntas transversales que tengan un
// puente concreto con las consignas, los casos o las soluciones del tema.
// Compartir «Diagnóstico» o pertenecer a la misma familia no alcanza.
const virus=new Set(['hepatitis','vih','herpes','arbovirus','influenza','respiratorios']);
const parasitos=new Set(['cestodos','trematodos','helmintos','geohelmintos','loeffler','uncinarias','protozoos','apicomplejos','ectoparasitos']);
const transversales=new Set(['diagnostico','virologia','parasitologia','vacunas','inmunologia']);
const conceptos=[
 ['PCR',/\bpcr\b/],['ELISA',/\belisa\b/],['Western blot',/\b(?:western blot|inmunoblot)\b/],
 ['Inmunofluorescencia',/\binmunofluorescencia\b/],['Aglutinación',/\baglutinacion\b/],
 ['Telemann',/\btelemann\b/],['FilmArray',/\bfilmarray\b/],['Pruebas rápidas',/\b(?:pruebas?|test) rapid[oa]s?\b/],
 ['Inmunización',/\binmunizacion (?:activa|pasiva)\b/],
 ['Vacunas vivas atenuadas',/\bviv[oa]s? atenuad[oa]s?\b/],['Adyuvantes',/\badyuvantes?\b/]
];
function puentes(tema,material){
 const grupo=entradas.get(tema)?.grupo||personajes.get(tema)?.grupo;
 const lista=conceptos.filter(([,re])=>re.test(material));
 if(virus.has(tema)||grupo==='Virus'){
  if(/\b(?:vias? de entrada|puertas? de entrada|transmision|transmite|contagio)\b/.test(material))
   lista.push(['Entrada de los virus',/\bvias de entrada de los virus\b/]);
  if(/\b(?:replicacion|infeccion productiva|replica)\b/.test(material))
   lista.push(['Replicación viral',/\binfeccion viral productiva\b/]);
  if(/\b(?:directos?|directas?|diagnostico virologico)\b/.test(material))
   lista.push(['Diagnóstico virológico',/\bmetodos directos del diagnostico virologico\b/]);
 }
 if(parasitos.has(tema)||['Helmintos','Protozoos','Ectoparásitos'].includes(grupo)){
  if(/\b(?:inmun\w+|eosinofil\w+|anticuerpos?|igg|igm)\b/.test(material))
   lista.push(['Inmunidad en parasitosis',/\bmecanismos inmunologicos\b.*\bparasitosis\b/]);
  if(/\bantigenos?\b/.test(material))lista.push(['Antígenos parasitarios',/\bantigenos parasitarios\b/]);
 }
 return lista;
}

export async function afinesParciales(id,originales=[],{cargar=cargarPreguntas}={}){
 const tema=temaSolicitado(id);
 if(!tema)return [];
 let banco;
 try{banco=await cargar()}catch{return []}
 if(!Array.isArray(banco))return [];
 const propias=banco.filter(q=>q.temas.includes(tema)&&!q.afines?.includes(tema));
 if(!propias.length)return [];
 // Una comparación de varias especies no demuestra que la técnica, la
 // vacuna o el mecanismo de una de ellas correspondan a todas las demás.
 const directas=propias.filter(q=>q.temas[0]===tema||Object.hasOwn(generales,tema)||
  q.temas.every(t=>t===tema||Object.hasOwn(generales,t)));
 const material=normalizar(directas.map(q=>q.pregunta+' '+(q.respuesta||'')).join(' '));
 const enlaces=puentes(tema,material);
 const nombre=' '+normalizar(nombreTema(tema))+' ';
 const vector=!Object.hasOwn(generales,tema)&&propias.some(q=>personajes.get(q.temas[0])?.grupo==='Vectores'&&
  q.temas.includes('vectores')&&(' '+normalizar(q.pregunta+' '+(q.respuesta||''))+' ').includes(nombre));
 const ids=new Set(originales.map(q=>q.id)),textos=new Set(originales.map(q=>normalizar(q.pregunta)));
 const encontradas=[],variantes=[],vistos=new Set();
 for(const q of banco){
  if(!q.parcial||ids.has(q.id)||q.temas.includes(tema)||/\[incompleta\]/i.test(q.pregunta))continue;
  const texto=normalizar(q.pregunta);
  if(textos.has(texto))continue;
  let vinculo,temaFuente;
  // Las consignas generales de vectores pueden estar indexadas también
  // bajo los nombres de los ejemplos. Conservamos la pregunta sin editarlos.
  if(vector&&q.temas.includes('vectores')&&/\bdefini vector biologico\b/.test(texto)){
   vinculo='Vector biológico';temaFuente='vectores';
  }else if(q.temas.every(t=>transversales.has(t))){
   vinculo=enlaces.find(([,re])=>re.test(texto))?.[0];
   temaFuente=q.temas[0];
  }
  if(!vinculo||!nombreTema(temaFuente))continue;
  ids.add(q.id);textos.add(texto);
  // En ausencia de una preferencia en la respuesta, intercalar conceptos
  // antes de volver a pedir una variante histórica del mismo punto.
  const lista=vistos.has(vinculo)?variantes:encontradas;
  lista.push({...q,afin:true,incompleta:false,temaFuente,vinculo});
  vistos.add(vinculo);
 }
 // Como desempate, empezar por los temas más presentes en los parciales
 // originales. El Tutor puede cambiar el orden al leer la última respuesta.
 const peso=new Map();
 for(const q of propias)if(q.parcial)for(const t of q.temas)peso.set(t,(peso.get(t)||0)+1);
 const prioridad=q=>peso.get(q.temaFuente)||0;
 return encontradas.sort((a,b)=>prioridad(b)-prioridad(a)).concat(variantes);
}
