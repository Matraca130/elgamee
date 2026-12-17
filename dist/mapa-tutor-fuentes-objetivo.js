// El objetivo puede abarcar varios capítulos. En cada turno se consulta el
// del agente que se está repasando, sin cambiar la página ni el selector.
import {entradas} from './mapa-curso-indice.js';
import {identificar} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {normalizar} from './mapa-preguntas-indice.js';
import {etiquetaCategoria} from './mapa-estructura-temas.js';
import {delEje} from './mapa-tutor-foco.js?v=objetivos-1';
import {buscar} from './mapa-revisao.js?v=pdf-curso-1';
import {ampliarPasaje,ordenarPasajes} from './mapa-tutor-documentos.js?v=pdf-temas-2';

// Sólo se indexan los metadatos del curso. Una página que pertenece a dos
// capítulos necesita una mención expresa para atribuirle el pasaje a uno.
const capitulos=new Map(),nombres=new Map();
for(const {titulo} of entradas.values()){
 const curso=identificar(titulo);
 if(!curso)continue;
 for(const nombre of curso.termos)nombres.set(normalizar(nombre),curso.id);
 for(const [id,intervalos] of curso.faixas){
  for(const intervalo of intervalos.split(',')){
   const [a,b=a]=intervalo.split('-').map(Number);
   for(let i=a;i<=b;i++){
    const clave=id+':'+i;
    capitulos.set(clave,capitulos.has(clave)?null:curso.id);
   }
  }
 }
}
const menciones=new RegExp('\\b(?:'+[...nombres.keys()].sort((a,b)=>b.length-a.length)
 .map(k=>k.replaceAll(' ','[^a-z0-9]+')).join('|')+')\\b','g');

function separar(texto,curso){
 if(!curso||!entradas.has(curso.id))return texto;
 // Mantener los caracteres y los espacios del original al recortar la
 // transición entre dos temas. No unir frases de secciones distintas.
 const s=texto.normalize('NFC');
 const plano=s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 let desde=-1,otro=false;
 for(const m of plano.matchAll(menciones)){
  if(nombres.get(normalizar(m[0]))===curso.id){
   if(desde===-1)desde=m.index;
  }else{
   if(desde!==-1)return s.slice(desde,m.index).trim();
   otro=true;
  }
 }
 return !otro?s:desde===-1?'':s.slice(desde);
}

const pistasCiclo='etapa estadio eclosión eclosão migración migração muda maduración maduração replicación multiplicación forma infectante hospedador definitivo intermediario';
const consigna=/\b(?:quiero|quero|ver todos|describa|describir|explique|explicar|enumere|indique|mencione|complete|responda|dibuje|cite|estudiar|repasar)\b/;
const forma=/\b(?:formas? infectantes?|huesped(?:es)? (?:definitiv|intermediari)|hosped(?:ador|eiro)(?:es|s)? (?:definitiv|intermediari))/;

export function fuenteObjetivo({docs,titulo,eje='',pregunta='',intento=''}){
 if(!titulo?.trim()||!docs)return;
 const curso=identificar(titulo),tema=curso?.titulo||titulo;
 const fuentes=docs(tema,true);
 if(!fuentes?.length)return;
 const terminos=(curso?.termos||[tema]).map(normalizar);
 const rotulos=new Set([...terminos,etiquetaCategoria(eje)].flatMap(x=>normalizar(x).split(' ')));
 const propio=s=>terminos.some(k=>(' '+s+' ').includes(' '+k+' '));
 const porId=new Map(fuentes.map(d=>[d.id,d]));
 const ejeConsulta=[etiquetaCategoria(eje),eje==='ciclo'?pistasCiclo:''].join(' ').trim();
 const actual=[pregunta,intento].join(' ').trim();
 // Buscar también el detalle de la respuesta por separado. Así las
 // menciones repetidas del agente no ocultan un paso en otra página.
 const consultas=new Set([ejeConsulta,terminos.join(' '),actual].filter(Boolean));
 const hits=fuentes.flatMap(d=>[...consultas].flatMap(q=>buscar([d],q,20)));
 for(const h of hits)h.snippet=ampliarPasaje(porId.get(h.id),h);
 const orden=ordenarPasajes(hits,pregunta,intento,{docs:fuentes,pertinencia(h){
  const d=porId.get(h.id);
  if(!d?.pages[h.page-1]?.trim()||!d.title?.trim())return;
  h.snippet=separar(h.snippet,curso);
  const s=normalizar(h.snippet);
  const palabras=s.split(' ');
  if(h.snippet.length<16||palabras.length<4||/^(?:indice|objetivos?|cuestionario)\b/.test(s)||h.snippet.endsWith('?'))return;
  if(palabras.length<25&&consigna.test(s))return;
  if(!palabras.some(k=>!rotulos.has(k)&&!/^(?:\d+|figura|tabla|el|la|de|del|los|las)$/.test(k)))return;
  const directo=propio(s),capitulo=capitulos.get(h.id+':'+h.page);
  if(!directo&&!(capitulo&&capitulo===curso?.id)){
   // En una página larga la cabecera puede quedar fuera de la ventana.
   // Aceptarla sólo si no hay una transición a otro agente.
   const pagina=d.pages[h.page-1].normalize('NFC');
   if(!propio(normalizar(d.title))&&!propio(normalizar(pagina)))return;
   if(separar(pagina,curso)!==pagina)return;
  }
  const ejeExplicito=delEje(eje,h.snippet);
  if(!ejeExplicito&&!(eje==='ciclo'&&forma.test(s)))return;
  return (directo?3:0)+(ejeExplicito?5:0);
 }});
 const lista=[];
 for(const h of orden){
  if(lista.some(p=>p.snippet===h.snippet))continue;
  lista.push({id:h.id,titulo:h.title,pagina:h.page,tema,trechoOCR:!!porId.get(h.id).ocr,snippet:h.snippet});
  if(lista.length===7)break;
 }
 const agrupar=pasajes=>{
  const [principal,...complementos]=pasajes;
  return complementos.length?{...principal,complementos}:principal;
 };
 const fuente=agrupar(lista.slice(0,3)),alternativas=[];
 if(!fuente)return;
 for(let i=3;i<lista.length;i+=2)alternativas.push(agrupar([lista[0],...lista.slice(i,i+2)]));
 if(alternativas.length)Object.defineProperty(fuente,'alternativasPDF',{value:alternativas});
 return fuente;
}
