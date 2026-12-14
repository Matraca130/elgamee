import {entradas} from './mapa-curso-indice.js';
import {personajes} from './mapa-estudio.js';
import {nombreTema,normalizar} from './mapa-preguntas-indice.js';
import {categoriaTitulo,etiquetaCategoria} from './mapa-estructura-temas.js';
import {delEje} from './mapa-tutor-foco.js?v=parciales-2';

const materias={
 parasitologia:{
  nombre:'los parásitos',grupos:['Protozoos','Helmintos','Ectoparásitos'],
  temas:['parasitologia','helmintos','protozoos','ectoparasitos','cestodos','trematodos','geohelmintos','uncinarias','apicomplejos','loeffler']
 },
 virologia:{
  nombre:'los virus',grupos:['Virus'],
  temas:['virologia','herpes','hepatitis','vih','arbovirus','influenza','respiratorios']
 }
};
const ejes=['ciclo','morfologia','diagnostico','clinica','patogenia','transmision','prevencion','epidemiologia','tratamiento','hospedadores','genoma','habitat'];
const objetivos=new Map();
for(const [materia,datos] of Object.entries(materias))for(const eje of ejes){
 const titulo=eje==='ciclo'?(materia==='parasitologia'?'Ciclos':'Replicación'):etiquetaCategoria(eje);
 objetivos.set('objetivo:'+materia+':'+eje,{materia,eje,nombre:titulo+' de '+datos.nombre});
}

export const nombreObjetivo=id=>objetivos.get(id)?.nombre||'';

// Exigir un pedido de estudio completo. Una frase dentro de una respuesta,
// una duda o el nombre de una especie no deben redirigir el recorrido.
const inicio=/^(?:(?:ahora|agora|por favor|tutor|quiero|quero|quisiera|gostaria de|me gustaria|vamos a|vamos|podemos|podes|pode|me|que) )*(?:ver|estudiar|estudar|estudiemos|repasar|repasemos|revisar|revisemos|rever|practicar|practiquemos|praticar|treinar|preguntame|preguntarme|pergunte|tomame|repaso de) /;
export function objetivoColectivo(texto){
 if(typeof texto!=='string'||/[¿?]/.test(texto))return '';
 const s=normalizar(texto).replace(/ (?:por favor|desde cero|do zero)$/,'')
  .replace(/ (?:con|com) (?:las |as )?(?:preguntas|perguntas|questoes) (?:de (?:los )?parciales|de (?:las )?pruebas|de provas)(?: anteriores| pasad[oa]s| passadas)?$/,'')
  .replace(/ (?:lo que (?:ya )?(?:tomaron|preguntaron|cayo)|o que (?:ja )?caiu|(?:las )?preguntas (?:de parciales(?: anteriores)?|que (?:ya )?(?:tomaron|cayeron|hicieron))) (?:sobre|de) /,' ');
 if(!inicio.test(s))return '';
 const pedido=s.replace(inicio,'').replace(/^(?:(?:solo|so|sobre|apenas|todos|todas|el|los|la|las|o|os|a|as) )+/,'');
 const partes=pedido.match(/^(.+?) (?:de|dos|das|en|em|para) (?:(?:todos|todas) )?(?:(?:los|os|as|las) )?(parasitos|parasitas|virus)$/);
 if(!partes)return '';
 const materia=partes[2]==='virus'?'virologia':'parasitologia';
 const titulo=partes[1].replace(/^ciclos\b/,'ciclo').replace(/^(ciclo (?:biologico|evolutivo|replicativo|vital))s$/,'$1')
  .replace(/^(diagnostico|morfologia|genoma|patogenia|tratamiento|tratamento)s$/,'$1');
 const eje=categoriaTitulo(titulo);
 const id='objetivo:'+materia+':'+eje;
 return objetivos.has(id)?id:'';
}

function temaDe(q,materia){
 const {grupos,temas}=materias[materia];
 const directos=q.temas.filter(t=>!q.afines?.includes(t));
 const especie=t=>grupos.includes((entradas.get(t)||personajes.get(t))?.grupo);
 const generales=directos.filter(t=>temas.includes(t));
 const agentes=directos.filter(especie);
 // En una consigna de grupo, las especies añadidas por el índice son
 // ejemplos. No elegir una de ellas como si fuera el tema de la consigna.
 if(agentes.length<=1)return agentes[0]||generales[0];
 // Cuando la pregunta compara agentes, abrir el mencionado primero y no
 // el primero según el orden alfabético de las etiquetas del índice.
 const texto=' '+normalizar(q.pregunta).replace(/\bapicomplexa\b/g,'apicomplejos')+' ';
 let tema=generales.includes(materia)?materia:generales[0]||agentes[0],pos=Infinity;
 for(const t of [...agentes,...generales]){
  const nombre=normalizar(nombreTema(t));
  const termino=/ [a-z0-9]$/.test(nombre)?nombre:nombre.match(/^[a-z]{6,}\b/)?.[0]||nombre;
  const indice=texto.indexOf(' '+termino+' ');
  if(indice>=0&&indice<pos){tema=t;pos=indice}
 }
 return tema;
}

function pertinencia(eje,materia,texto){
 if(eje!=='ciclo')return delEje(eje,texto)?1:0;
 const s=normalizar(texto);
 if(/\bciclos?\b/.test(s)&&!(materia==='virologia'&&/\bciclos? (?:celular|selvatico|urbano|de transmision)\b/.test(s)))return /\b(?:describi|reconstrui|explica|desarrolla|recorre|dibuja) (?:el |los |su |sus |distintos )*ciclos?\b/.test(s)?3:2;
 // Una etapa clínica o serológica no es una etapa de la replicación.
 if(materia==='virologia'){
  if(/\b(?:replicacion|infeccion viral productiva)\b/.test(s))return 2;
  return /\b(?:replica[nr]?|retrotranscripcion|transcripcion|gemacion|ensamblaje|desnudamiento|integracion del (?:adn|genoma))\b/.test(s)?1:0;
 }
 return /\b(?:estadios?|formas? (?:evolutivas?|infectantes?)|hospedador(?:es)? (?:definitiv\w*|intermediari\w*|paratenic\w*)|mudas?|eclosion|esporulacion|se multiplica\w*|autoinfeccion|monoxen\w*|heteroxen\w*)\b/.test(s)?1:0;
}

export function preguntasObjetivo(id,banco=[]){
 const objetivo=objetivos.get(id);
 if(!objetivo)return [];
 const {materia,eje}=objetivo;
 const opciones=[];
 for(const q of banco){
  if(!q?.pregunta||q.incompleta||/\[incompleta\]/i.test(q.pregunta)||!q.temas?.length)continue;
  const temaObjetivo=temaDe(q,materia);
  if(!temaObjetivo)continue;
  const peso=pertinencia(eje,materia,q.pregunta);
  if(peso)opciones.push({q,temaObjetivo,peso});
 }
 // El banco ya reunió las fuentes mixtas. La copia conserva la referencia
 // y el ID original sin modificar los filtros de Preguntas por tema.
 return opciones.sort((a,b)=>Number(!!b.q.parcial)-Number(!!a.q.parcial)||b.peso-a.peso)
  .map(({q,temaObjetivo})=>({...q,temaObjetivo}));
}
