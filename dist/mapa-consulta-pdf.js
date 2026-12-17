import {identificar} from './mapa-fontes-curso.js?v=pdf-temas-2';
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
function candidatos({curso,fuentes},grupos,consulta,eje){
 const porId=new Map(fuentes.map(d=>[d.id,d]));
 const hits=buscar(fuentes,consulta+' '+curso.titulo,24);
 // Una continuación de capítulo puede omitir el nombre del agente.
 if(!hits.length&&!eje){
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
  const texto=normalizar(h.snippet);
  const propio=menciona(texto,curso);
  const compartida=grupos.some(g=>g.curso!==curso&&g.fuentes.some(d=>d.id===h.id&&d.pages[h.page-1]));
  if(compartida&&!propio)return;
  if(!propio&&grupos.some(g=>g.curso!==curso&&menciona(texto,g.curso)))return;
  return (propio?3:0)+(eje&&delEje(eje,h.snippet)?14:0)-(compartida?5:0);
 }});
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
  for(const nombre of [...curso.termos].sort((a,b)=>b.length-a.length))
   consulta=consulta.replaceAll(' '+normalizar(nombre)+' ',' ');
 }
 consulta=(etiquetaCategoria(eje)+' '+consulta).trim();
 const opciones=grupos.map(g=>candidatos(g,grupos,consulta,eje));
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
 const fuenteDe=lista=>{
  const [principal,...complementos]=lista.map(({key,...h})=>h);
  return complementos.length?{...principal,complementos}:principal;
 };
 const fonte=fuenteDe(elegidos),alternativas=[];
 if(grupos.length===1){
  const restantes=opciones[0].filter(nuevo);
  for(let i=0;i<4&&i<restantes.length;i+=2){
   alternativas.push(fuenteDe([elegidos[0],...restantes.slice(i,i+2)]));
  }
 }else{
  // Conservar una página de cada tema, incluso cuando sólo un capítulo
  // tenga más candidatos. Nunca acreditar una comparación incompleta.
  const firmas=new Set([elegidos.map(h=>h.key).join('|')]);
  for(let i=1;i<=2;i++){
   const lote=[];
   for(const [j,tema] of temas.entries()){
    const original=elegidos.find(h=>h.tema===tema);
    const valido=h=>h&&!lote.some(x=>x.key===h.key||x.snippet===h.snippet);
    const otros=opciones[j].filter(h=>h.key!==original.key&&h.snippet!==original.snippet);
    const siguiente=[otros[i-1],original,...otros].find(valido);
    if(siguiente)lote.push(siguiente);
   }
   const firma=lote.map(h=>h.key).join('|');
   if(lote.length===grupos.length&&!firmas.has(firma)){
    firmas.add(firma);alternativas.push(fuenteDe(lote));
   }
  }
 }
 if(alternativas.length)Object.defineProperty(fonte,'alternativasPDF',{value:alternativas});
 return {temas,faltan,texto,fonte};
}
