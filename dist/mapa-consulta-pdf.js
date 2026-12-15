import {identificar,esTos,mencionaTos,unidadesPDF} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {temasPDF} from './mapa-temas-pdf.js?v=pdf-temas-2';
import {buscar} from './mapa-revisao.js?v=pdf-curso-1';
import {ampliarPasaje,ordenarPasajes,pideForma} from './mapa-tutor-documentos.js?v=pdf-temas-2';
import {delEje,primerEje} from './mapa-tutor-foco.js?v=pdf-temas-2';
import {normalizar} from './mapa-preguntas-indice.js';
import {etiquetaCategoria} from './mapa-estructura-temas.js';

const clave=h=>h.id+':'+h.page;
const contiene=(s,t)=>(' '+s+' ').includes(' '+t+' ');
const menciona=(s,curso)=>curso.termos.some(t=>contiene(s,normalizar(t)));

// Buscar en cada capítulo por separado. Un mismo ID puede corresponder a
// capítulos disjuntos o compartir una página de transición entre dos temas.
function candidatos({curso,fuentes},grupos,consulta,eje,actual){
 const porId=new Map(fuentes.map(d=>[d.id,d]));
 const tos=esTos(curso)||mencionaTos(actual);
 const especifica=curso.id==='Tos convulsa'||mencionaTos(actual,true);
 const expresionTos=actual.match(/\btos (?:convulsa|ferina)\b/)?.[0];
 const unidad=unidadesPDF.includes(curso.id);
 // Cuando se pidió un síntoma, recuperar el pasaje donde figura, aunque
 // no repita el nombre de la unidad o del agente en esa página.
 const hits=tos?buscar(fuentes,especifica?'tos convulsa ferina pertussis':'tos',48):
  buscar(fuentes,consulta+' '+curso.titulo,24);
 // Una continuación de capítulo puede omitir el nombre del agente.
 if(!hits.length&&!eje&&!tos){
  for(const d of fuentes){
   const i=d.pages.findIndex(x=>x?.trim());
   if(i>=0)hits.push({id:d.id,title:d.title,page:i+1,snippet:d.pages[i].slice(0,1450),ampliado:true});
  }
 }
 for(const h of hits){
  h.snippet=ampliarPasaje(porId.get(h.id),h);
  h.ampliado=true;
 }
 const lista=ordenarPasajes(hits,consulta,'',{docs:fuentes,tema:curso.titulo,pertinencia(h){
  if(h.snippet.length<16||(h.snippet.match(/[\p{L}\d]+/gu)||[]).length<4)return;
  if(tos&&!mencionaTos(h.snippet,especifica))return;
  const texto=normalizar(h.snippet);
  const propio=menciona(texto,curso);
  const compartida=grupos.some(g=>g.curso!==curso&&g.fuentes.some(d=>d.id===h.id&&d.pages[h.page-1]));
  if(compartida&&!propio)return;
  if(!propio&&grupos.some(g=>g.curso!==curso&&menciona(texto,g.curso)))return;
  let peso=(propio?3:0)+(eje&&delEje(eje,h.snippet)?14:0)-(compartida?5:0);
  if(unidad&&curso.faixas.has(h.id)&&h.id!=='gp-cursada'&&!h.id.startsWith('modulo-'))peso+=4;
  if(tos){
   if(h.id==='apunte-respiratorio'||h.id==='gp-cursada'&&h.page>=125&&h.page<=144)peso+=9;
   if(/\btos(?:se)? seca\b/.test(actual)&&/\b(?:tos(?:se)? seca|toseca)\b/.test(texto))peso+=14;
   if(expresionTos&&texto.includes(expresionTos))peso+=12;
  }
  return peso;
 }});
 if(unidad||esTos(curso)){
  // En una consulta amplia dejar espacio para otros apuntes pertinentes.
  const vistos=new Set(),resto=[];
  const primeros=lista.filter(h=>{
   if(vistos.has(h.id)){resto.push(h);return false}
   vistos.add(h.id);return true;
  });
  lista.splice(0,lista.length,...primeros,...resto);
 }
 return lista.map(h=>({
  id:h.id,titulo:h.title,pagina:h.page,tema:curso.titulo,trechoOCR:!!porId.get(h.id).ocr,
  snippet:h.snippet.slice(0,1460),key:clave(h)
 }));
}

// Esta función no cambia el selector ni añade texto a la conversación.
// null conserva la búsqueda normal (incluidos mapas libres y vacunación).
export function consultarPDF({docs,base,actual,anterior='',ramo='',temas=temasPDF({base,actual,anterior,ramo})}){
 if(!temas.length)return null;
 const grupos=temas.slice(0,3).map(titulo=>({curso:identificar(titulo),fuentes:docs(titulo,true)}));
 if(grupos.some(g=>!g.curso))return null;
 // «Confirmar si ...» no implica buscar un método de diagnóstico. La
 // pregunta concreta también prevalece sobre el eje de la rama abierta.
 const eje=pideForma(actual)?primerEje(actual.replace(/\bconfirm\p{L}*/giu,'')):primerEje(actual)||primerEje(ramo);
 // Los nombres de los otros temas no deben dar más peso a una tabla
 // compartida que al desarrollo del punto pedido en el capítulo correcto.
 let consulta=' '+normalizar(actual)+' ';
 for(const {curso} of grupos){
  // Si ya se identificó un agente concreto, el nombre general del apunte
  // no debe desplazar su capítulo por una tabla que enumera toda la unidad.
  for(const id of unidadesPDF){
   const unidad=identificar(id);
   if(curso.id===id||![...curso.faixas.keys()].some(k=>k!=='gp-cursada'&&unidad.faixas.has(k)))continue;
   for(const nombre of [...unidad.termos].sort((a,b)=>b.length-a.length))
    consulta=consulta.replaceAll(' '+normalizar(nombre)+' ',' ');
  }
  for(const nombre of [...curso.termos].sort((a,b)=>b.length-a.length))
   consulta=consulta.replaceAll(' '+normalizar(nombre)+' ',' ');
 }
 consulta=(etiquetaCategoria(eje)+' '+consulta).trim();
 const opciones=grupos.map(g=>candidatos(g,grupos,consulta,eje,normalizar(actual)));
 const elegidos=[],faltan=[];
 const nuevo=h=>!elegidos.some(x=>x.key===h.key||x.snippet===h.snippet);
 // Dar prioridad al tema con menos páginas útiles. Nunca contar dos veces
 // una misma cita. Al faltar un tema no se responde con evidencia parcial.
 const orden=opciones.map((_,i)=>i).sort((a,b)=>opciones[a].length-opciones[b].length);
 for(const i of orden){
  const h=opciones[i].find(nuevo);
  if(h)elegidos.push(h);else faltan.push(temas[i]);
 }
 if(faltan.length)return {temas,faltan,texto:''};
 elegidos.sort((a,b)=>temas.indexOf(a.tema)-temas.indexOf(b.tema));
 if(grupos.length===1)for(const h of opciones[0]){
  if(elegidos.length>=3)break;
  if(nuevo(h)&&(!eje||delEje(eje,h.snippet)))elegidos.push(h);
 }
 const pasajes=elegidos.map(({key,...h})=>h);
 const texto=pasajes.map(h=>h.tema+' · '+h.titulo.slice(0,160)+' · pág. '+h.pagina+'\n'+h.snippet).join('\n\n');
 const [principal,...complementos]=pasajes;
 const fonte=complementos.length?{...principal,complementos}:principal;
 return {temas,faltan,texto,fonte};
}
