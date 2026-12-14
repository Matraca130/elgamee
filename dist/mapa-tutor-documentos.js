// El índice de cada dispositivo ya delimita los capítulos autorizados.
// Sólo se devuelven pasajes breves, con numeración física y sin adjuntos.
import {capituloDaPagina} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {miembrosFamilia} from './mapa-familias.js?v=orden-4';

const limpio=s=>s.replace(/\u00ad/g,'').replace(/(\p{L})-\s*\n\s*(?=\p{Ll})/gu,'$1').replace(/\s+/g,' ').trim();
const simple=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const practica=/^(?:actividad(?:es)?\b|marco conceptual\b|indice\b|objetivos?\b)|\bactividad\s+n[^a-z]{0,4}\d/;
const cuestionario=/\b(?:mencione|cite|nombre|enumere|indique|explique|describa|defina|complete|responda)\b/;
const tituloSiguiente=/\s+[IVXLIl]{1,6}\.{1,3}\s+[A-ZÁÉÍÓÚÑ]{4,}\b/u;

function pasaje(texto,centro,maximo=1450,encabezado=false){
 let a=Math.max(0,Math.min(centro-(encabezado?0:400),Math.max(0,texto.length-maximo)));
 if(encabezado)a=centro;
 if(a>0&&texto[a-1]!==' '){
  const limite=texto.indexOf(' ',a);
  if(limite>=0&&limite<centro)a=limite+1;
 }
 let b=Math.min(texto.length,a+maximo);
 if(encabezado){
  const siguiente=texto.slice(centro+20,b).search(tituloSiguiente);
  if(siguiente>=0)b=centro+20+siguiente;
 }
 if(b<texto.length&&texto[b]!==' '){
  const espacio=texto.lastIndexOf(' ',b);
  if(espacio>centro+50)b=espacio;
 }
 return (a?'… ':'')+texto.slice(a,b).trim()+(b<texto.length?' …':'');
}

// El texto corto de la lista de búsqueda sirve para ubicar el pasaje,
// pero puede terminar justo antes de la definición o a mitad de una lista.
export function ampliarPasaje(doc,hit){
 if(hit.ampliado)return hit.snippet;
 const pagina=limpio(doc.pages[hit.page-1]||'');
 const muestra=hit.snippet.replace(/^… | …$/g,'');
 const posicion=pagina.indexOf(muestra);
 return posicion<0?hit.snippet:pasaje(pagina,posicion+Math.floor(muestra.length/2));
}

const composicion=[
 /\b(?:antigeno|inmunogeno|imunogeno)s?\b/,
 /\b(?:liquido|medio|vehiculo|diluyente|solvente)(?: de suspens\w+)?\b/,
 /\b(?:preservantes?|estabiliza\w+|conservantes?|antibioticos?|excipientes?)\b/,
 /\b(?:co)?ad[yj]uvantes?\b/
];
// Vocabulario de búsqueda, no un solucionario. No se presupone un número
// de página ni se sustituye el contenido del PDF por una respuesta fija.
const secciones={
 'componentes':[/\b(?:composi\w+|componentes?|elementos?|constitucion) (?:de |da |das )?(?:(?:la|una|las|uma) )?vac[ui]nas?\b|\bvac[ui]nas? (?:estan |se )?(?:constituid\w*|compuest\w*|contienen)/,composicion],
 'tipos de vacunas':[/\b(?:tipos|clasificacion|classificacao) (?:de |das? )?(?:las )?vac[ui]nas?\b/,[/\b(?:atenuad|viva)\w*/,/\binac?tivad\w*/,/\b(?:recombinante|conjugada|toxoide)\w*/]],
 'contraindicaciones':[/\b(?:falsas |verdaderas |reales )?contra\s?indic\w+ (?:de|para|generales|reales|verdaderas|falsas|absolutas|permanentes)|\bcontraindicaciones\s*:/,[/\bcontra\s?indic\w*/,/\bfalsas?\b/,/\b(?:verdaderas?|reales?|absolutas?|permanentes?)\b/]],
 'vías de administración':[/\bvias? de (?:administra\w+|aplicaci\w+)\b/,[/\bintramuscular/,/\bsubcutanea/,/\bintradermica/,/\boral\b/]],
 'inmunización activa y pasiva':[/\b(?:inmunizaci\w*|inmunidad|imunizacao) (?:activa|ativa|pa[s]+iva)\b/,[/\bac?tiva\b/,/\bpass?iva\b/]],
 'ESAVI':[/\bevento[s]? supuestamente atribuible\w*\b/,[/\besavi\b/,/\bvacuna\w*/]],
 'eficacia y efectividad':[/\b(?:eficacia|efectividad)\s*(?:y|de|:|es)\b/,[/\beficacia\b/,/\befectividad\b/]]
};
const palabras=s=>new Set(simple(s).match(/[a-z0-9]{4,}/g)?.filter(w=>!/^(?:vacuna[sr]?|vacina[sr]?|como|para|esta|este|cual|apunte|segun|sobre|tiene|tienen|describe|funcion|componentes?|composicion)$/.test(w)));
function puntuar(texto,pedido){
 const s=simple(texto);
 const peso=[...pedido].filter(w=>s.includes(w)).length;
 const ejercicio=practica.test(s)||cuestionario.test(s)&&s.includes('?');
 return peso*3-(ejercicio?30:0);
}

// Una pregunta del taller y un índice suelen repetir las mismas palabras
// que la consigna. Preferir un desarrollo que reúna señales independientes.
export function seccionVacunas(docs,v,pregunta,coincideFicha){
 const perfil=secciones[v.extra];
 if(!perfil)return;
 const [titulo,rasgos]=perfil,solicitado=palabras(pregunta||'');
 const hallazgos=[];
 for(const doc of docs){
  const modulo=doc.id==='modulo-8-inmunoprofilaxis';
  const tematico=modulo||/\b(?:inmunoprofilaxis|imunoprofilaxia|vacuna\w*|vacina\w*)\b/.test(simple(doc.title));
  doc.pages.forEach((raw,i)=>{
   if(!raw)return;
   const texto=limpio(raw.replace(/(\p{Lu})-\s*\n\s*(?=\p{Lu})/gu,'$1')),s=simple(texto);
   if(!tematico&&!/\bvac[ui]na\w*\b/.test(s))return;
   if(v.calendario.length&&!coincideFicha(s))return;
   const at=s.search(titulo);
   const marcas=rasgos.map(r=>s.search(r)).filter(x=>x>=0);
   if(at<0&&!marcas.length)return;
   const directo=at>=0||marcas.length>=2;
   const afinidad=[...solicitado].some(w=>s.includes(w));
   if(!directo&&!afinidad&&!s.includes(simple(v.extra)))return;
   const centro=at>=0?at:Math.min(...marcas);
   const snippet=pasaje(texto,centro,1450,at>=0);
   const citas=simple(snippet);
   const cobertura=rasgos.filter(r=>r.test(citas)).length;
   const lista=(snippet.match(/(?:^|\s)\d{1,2}[.)-]\s*/g)||[]).length;
   const actividad=practica.test(s)||cuestionario.test(citas)&&citas.includes('?');
   const score=(at>=0?13:0)+cobertura*6+Math.min(4,lista)+(modulo?3:0)+puntuar(snippet,solicitado)
    -(actividad?32:0)-(snippet.length<65?5:0);
   hallazgos.push({id:doc.id,title:doc.title,page:i+1,snippet,ampliado:true,score,actividad});
  });
 }
 hallazgos.sort((a,b)=>b.score-a.score);
 const [principal,...otros]=hallazgos;
 if(!principal||principal.actividad&&principal.score<0)return;
 const completa=v.extra==='componentes'&&composicion.every(r=>r.test(simple(principal.snippet)));
 const apoyos=completa?[]:otros.filter(h=>!h.actividad&&h.score>=Math.max(8,principal.score*.55)&&h.snippet!==principal.snippet);
 // Incluir la continuación de una enumeración que quedó dividida por el
 // escaneo. Nunca saltar una página excluida por el recorte de capítulo.
 const doc=docs.find(d=>d.id===principal.id);
 const siguiente=!completa&&doc.pages[principal.page];
 const numeros=[...principal.snippet.matchAll(/(?:^|\s)(\d{1,2})[.)-]\s+/g)];
 if(siguiente&&numeros.length){
  const continua=limpio(siguiente);
  const marca=continua.match(/^\s*(\d{1,2})[.)-]\s+/);
  if(marca&&Number(marca[1])===Number(numeros.at(-1)[1])+1){
   apoyos.unshift({id:doc.id,page:principal.page+1,snippet:pasaje(continua,0,1100,true),ampliado:true});
  }
 }
 return {...principal,apoyos};
}

// La normalización se usa para buscar, nunca para mostrar ni citar el PDF.
const siglas=/\b(?:l[\s.‐‑–-]*[1-5]|(?:ns|gp|cd|p)[\s.‐‑–-]*\d{1,3}|ig[\s.‐‑–-]*[agm]|p[.\s]*c[.\s]*r|hb[\s.‐‑–-]*[sce][\s.‐‑–-]*ag|i[nm]?munoglobulina [agm]|reacci[oó]n en cadena de la polimerasa|rea[cç][aã]o em cadeia da polimerase|polymerase chain reaction)\b/gi;
function compactar(s){
 const k=s.toLowerCase().replace(/[^a-z0-9]/g,'');
 if(k.includes('polimeras')||k.startsWith('polymerase'))return 'pcr';
 return k.includes('globulina')?'ig'+k.at(-1):k;
}
function canon(s){
 return simple(s).replace(siglas,compactar)
  .replace(/\b(infectante|infectiv[oa]|larva|filariforme|huevo|quiste)s\b/g,'$1')
  .replace(/\bhiv\b/g,'vih').replace(/\bdenv\b/g,'dengue').replace(/\brna\b/g,'arn')
  .replace(/\bdna\b/g,'adn').replace(/\bsorologia\b/g,'serologia')
  .replace(/\banticorpos?\b/g,'anticuerpo').replace(/\banticuerpos\b/g,'anticuerpo')
  .replace(/\btransmissao\b/g,'transmision').replace(/\bvetor\b/g,'vector');
}
// El índice general omite las palabras de una o dos letras. Recuperar
// también «NS 1», «p-24» o «Ig M» en páginas con OCR o lejos de la primera
// mención del tema. Las páginas excluidas del capítulo siguen vacías.
function buscarSiglas(docs,consulta){
 const pedidas=new Set((consulta.match(siglas)||[]).map(compactar));
 const hits=[];
 if(!pedidas.size)return hits;
 for(const doc of docs)doc.pages.forEach((raw,i)=>{
  if(!raw)return;
  for(const m of raw.matchAll(siglas)){
   if(!pedidas.has(compactar(m[0])))continue;
   const centro=limpio(raw.slice(0,m.index)).length;
   hits.push({id:doc.id,title:doc.title,page:i+1,snippet:pasaje(limpio(raw),centro),ampliado:true});
   break;
  }
 });
 return hits;
}

// El nombre del agente suele quedar en la página anterior. Buscar la
// relación entre una forma y su calificativo dentro del mismo pasaje,
// incluso si la página quedó fuera de la primera búsqueda por palabras.
const rasgo=/\b(?:infectantes?|infectiv[oa]s?|(?:filar|rh?abdit)iformes?|l[\s.‐‑–-]*[1-5])\b/gi;
const forma=/\b(?:huevos?|ovos?|larvas?|(?:oo)?quistes?|(?:oo)?cistos?|trofozoitos?|taquizoitos?|bradizoitos?|esporozoitos?|tripomastigotes?|estadios?|estagios?)\b/;
export function pideForma(texto){
 return texto.search(rasgo)>=0;
}
// Una etiqueta general puede estar expresada como «infectivo» en el
// texto. No aflojar la coincidencia de un detalle específico del nodo.
export const rotuloDeForma=s=>/^(?:(?:formas?|estadios?|estagios?) )?infect(?:antes?|iv[oa]s?)$/.test(s);
function buscarFormas(docs,consulta){
 const hits=[];
 if(!pideForma(consulta))return hits;
 for(const doc of docs)doc.pages.forEach((raw,i)=>{
  if(!raw||!pideForma(raw))return;
  const pagina=limpio(raw),s=simple(pagina);
  if(soloPreguntas(s))return;
  let mejor;
  for(const m of s.matchAll(rasgo)){
   const antes=s.slice(Math.max(0,m.index-105),m.index);
   const despues=s.slice(m.index+m[0].length,m.index+m[0].length+75);
   const cerca=antes+m[0]+despues;
   if(!forma.test(cerca)||/\b(?:no|nao) $/.test(antes))continue;
   const directo=forma.test(antes.slice(-80))||forma.test(despues.slice(0,20));
   const codigo=/\bl[\s.‐‑–-]*[1-5]\b/.test(cerca);
   // Una mención general a «capacidad infectante» o a la morfología
   // aislada aporta menos que la descripción explícita de la forma.
   const peso=(m[0].startsWith('infect')?15:codigo?14:6)+(directo?16:0)+(codigo?8:0)
    +(/\b(?:forma|estadio|estagio)s? $/.test(antes)?4:0)
    +(forma.test(antes.slice(-36))?6:0)
    +(/\b(?:segun la fuente|bibliografia|puede variar|segundo a fonte)\b/.test(cerca)?10:0)
    -(/\b(?:capacidad|capacidade|potencial) $/.test(antes)?24:0)
    -(/^\[.*?lectura parcial\]/.test(s)?15:0);
   if(!mejor||peso>mejor.peso)mejor={peso,centro:m.index};
  }
  if(mejor?.peso>0)hits.push({id:doc.id,title:doc.title,page:i+1,ampliado:true,
   snippet:pasaje(pagina,mejor.centro),pesoForma:mejor.peso});
 });
 return hits;
}

function clavesDeLectura(s){
 return new Set((canon(s).match(/[a-z0-9]+/g)||[])
  .filter(w=>(w.length>=3||/^l?\d+$/.test(w))&&!/^(?:como|que|con|por|los|del|las|una|para|esta|este|caso|donde|esto|eso|creo|segun|cuando|primero|puede|tiene|quiero|explicame|seria|son|sobre|tema|datos|sirve|hace|hay|mas|respuesta|pregunta|podria|tambien|cual|otra|otro|recuerdo|ejemplo|apunte|pdf|tenemos|entiendo|buscaria|pediria)$/.test(w)));
}
function soloPreguntas(s){
 if(/^(?:indice|objetivos?)\b/.test(s))return true;
 if(!/^(?:¿|actividad|cuestionario|taller)/.test(s)||!/\?\s*$/.test(s))return false;
 return !/\?\s+[^\s¿\d][^?]*[.!]/.test(s);
}
export function ordenarPasajes(hits,pregunta='',intento='',{docs=[],detalle='',tema='',pertinencia=()=>0}={}){
 const pedido=clavesDeLectura(pregunta||''),ultima=clavesDeLectura(intento);
 const clave=canon(detalle);
 const siglasPedidas=((pregunta||'').match(siglas)||[]).map(compactar);
 function valor(claves,fragmento){
  let peso=0;
  for(const k of claves)if(fragmento.has(k))peso+=/\d/.test(k)||k.length===3?2:1;
  return peso;
 }
 const opciones=[];
 const consulta=[detalle,pregunta,intento].join(' ');
 for(const h of [...hits,...buscarSiglas(docs,consulta),...buscarFormas(docs,consulta)]){
  const texto=canon(h.snippet);
  // Un enunciado sin desarrollo sirve para practicar, no para corregir.
  if(soloPreguntas(texto))continue;
  const afinidad=pertinencia(h,texto,clave);
  if(afinidad===undefined)continue;
  const palabras=clavesDeLectura(h.snippet);
  if(siglasPedidas.length&&!detalle&&!valor(pedido,palabras))continue;
  const peso=afinidad+(h.pesoForma||0)+puntuar(h.snippet,[])+valor(pedido,palabras)*4+valor(ultima,palabras)*5;
  opciones.push({h,peso});
 }
 const vistos=new Set();
 const lista=opciones.sort((a,b)=>b.peso-a.peso).flatMap(({h})=>{
  const pagina=h.id+':'+h.page;
  if(vistos.has(pagina))return [];
  vistos.add(pagina);
  return [h];
 });
 // En un pedido sobre todo el grupo, evitar que varias copias del mismo
 // capítulo ocupen los tres lugares disponibles.
 const miembros=pideForma(consulta)?miembrosFamilia(simple(tema)):[];
 if(!miembros.length)return lista;
 const capitulos=new Set(),primeros=[],otros=[];
 for(const h of lista){
  const id=h.pesoForma&&capituloDaPagina(miembros,h.id,h.page);
  if(id&&!capitulos.has(id)){primeros.push(h);capitulos.add(id)}
  else otros.push(h);
 }
 return [...primeros,...otros];
}
