// El índice vive en el navegador. El inventario describe el alcance de la
// búsqueda, mientras que sólo los pasajes de este turno sirven de evidencia.
import {consultarPDF} from './mapa-consulta-pdf.js?v=pdf-temas-2';
import {temasPDF} from './mapa-temas-pdf.js?v=pdf-temas-2';
import {identificar,esTos,mencionaTos} from './mapa-fontes-curso.js?v=pdf-temas-2';
import {normalizar} from './mapa-preguntas-indice.js';
import {buscar} from './mapa-revisao.js?v=pdf-curso-1';
import {ampliarPasaje,ordenarPasajes} from './mapa-tutor-documentos.js?v=pdf-temas-2';
import {focoVacunal} from './mapa-tutor-vacunas.js?v=pdf-temas-2';

const titulo=s=>s.replace(/(?:https?:\/\/|www\.)\S+/gi,'').replace(/\s+/g,' ').trim().slice(0,160)||'PDF';
const nombre=d=>titulo(d.title).replace(/^(?:apuntes?|m[oó]dulo|gu[ií]a|study(?:orimed)?)\s*\d*\s*[·:|–—-]\s*/i,'').replace(/\.pdf$/i,'');
const incluye=(s,k)=>k.length>=3&&(' '+s+' ').includes(' '+k+' ');
const relacion=/\b(?:compar\w*|relac\w*|versus|vs|diferenc\w*|contrasta\w*|en comun|em comum)\b|^[ye] co[nm] /;
const regresa=/\b(?:volv\w*|volt\w*|regres\w*|retom\w*) (?:al? |ao )?(?:mapa|inicio|tema original)\b/;
export function pideInventario(s){
 if(!/\b(?:pdfs?|apuntes?|documentos?|archivos?|fuentes?|fontes?)\b/.test(s))return false;
 if(/\b(?:acceso|acesso|acceder|acessar)\b/.test(s))return true;
 if(/\b(?:anexad[oa]s?|adjuntad[oa]s?|adjunt[oa]s?|vinculad[oa]s?|conectad[oa]s?|indexad[oa]s?|asociad[oa]s?)\b/.test(s)&&
    !/\b(?:explica\w*|repas\w*|estudia\w*|pregunta\w*|resumi\w*|compar\w*|que dice\w*|segun|usando|basate)\b/.test(s))return true;
 if(/\b(?:en (?:que|cuales) (?:pdfs?|apuntes?|documentos?)|donde (?:esta|estan|encuentro) (?:el |los )?(?:pdfs?|apuntes?))\b/.test(s))return true;
 if(/\b(?:busca\w*|procura\w*|preguntame|respond\w*|contesta\w*|repas\w*|resum\w*|compara\w*|explica\w*|dice\w*|habla\w*|menciona\w*|aparece\w*|encuentro|trata\w*)\b/.test(s))return false;
 if(/\b(?:que|cuantos|cuantas|quantos|quantas|cuales|quais|lista de|listado de) (?:otros? |otras? |outros? |son los |son las )?(?:pdfs?|apuntes?|documentos?|archivos?|fuentes?|fontes?)\b/.test(s))return true;
 return /\b(?:tenes|tienes|podes ver|puedes ver|podes leer|puedes leer|podes consultar|puedes consultar|mostrame|lista|listar|quais|estan|estao) (?:\w+ ){0,5}(?:pdfs?|apuntes?|documentos?|archivos?|fuentes?|fontes?)\b/.test(s)
  ||/\b(?:pdfs?|apuntes?|documentos?|archivos?|fuentes?|fontes?) (?:estan |estao |tenes |tienes )?(?:disponibles?|disponiveis|vinculados?|conectados?|indexados?)$/.test(s);
}

function describir({docs,manual}){
 let paginas=0,lista='',incluidos=0;
 for(const d of docs){
  const n=d.pages.filter(p=>p?.trim()).length;
  paginas+=n;
  const linea='\n• '+titulo(d.title).slice(0,88)+' ('+n+(n===d.pages.length?'':'/'+d.pages.length)+' pág. con texto)';
  if(lista.length+linea.length<=1300){lista+=linea;incluidos++}
 }
 if(incluidos<docs.length)lista+='\n… y '+(docs.length-incluidos)+' más.';
 const total=docs.reduce((n,d)=>n+d.pages.length,0);
 const resumen=(manual?'Selección manual':'Índice local')+' · '+docs.length+' PDF · '+paginas+(paginas<total?' de '+total:'')+' páginas con texto.';
 return {inventario:resumen+lista,resumen,totalPDF:docs.length,paginas,conectado:paginas>0};
}

// Una pregunta de disponibilidad se resuelve localmente. Mostrar las páginas
// reales del índice, incluso si la consulta anterior trataba de otro tema.
function inventarioTematico(info,temas,fuentes,manual,s){
 const bloques=[];
 const tos=mencionaTos(s),separada=tos&&/\b(?:y|e|a) (?:los |os |las )?(?:pdfs? )?(?:de |da )?(?:la )?(?:tos|tosse)\b/.test(s);
 if(separada&&!temas.some(t=>esTos(identificar(t))))temas=[...temas,'Tos'];
 for(const tema of temas){
  const curso=identificar(tema),lista=fuentes(tema);
  const porPalabra=esTos(curso)||tos&&!separada;
  const lineas=[];
  for(const d of lista){
   const paginas=d.pages.flatMap((p,i)=>p?.trim()&&(!porPalabra||mencionaTos(p,curso?.id==='Tos convulsa'))?[i+1]:[]);
   if(!paginas.length)continue;
   const rango=!porPalabra&&curso?.faixas.get(d.id);
   const ubicacion=rango&&rango.split(/[,-]/).every(n=>Number(n)<=d.pages.length)?'pág. '+rango.replaceAll('-','–'):
    'pág. '+paginas.slice(0,16).join(', ')+(paginas.length>16?'…':'');
   lineas.push('• '+titulo(d.title).slice(0,85)+' · '+ubicacion);
  }
  const faltan=manual||porPalabra?0:[...(curso?.faixas.keys()||[])].filter(id=>!lista.some(d=>d.id===id)).length;
  const nota=faltan?'\n'+(faltan===1?'Falta 1 fuente del curso.':'Faltan '+faltan+' fuentes del curso.')+' Volvé a conectar los PDF en Memoria.':'';
  bloques.push(tema+' · '+lineas.length+' PDF'+(porPalabra?' con coincidencias':lineas.length===1?' vinculado':' vinculados')+'\n'+
   (lineas.join('\n')||'Sin coincidencias en el índice disponible.')+nota);
 }
 if(!bloques.length)return info;
 const aviso=manual?'\nPara revisar todos los apuntes, elegí Automático en Memoria.':'';
 return {...info,inventario:info.resumen+aviso+'\n\n'+bloques.join('\n\n')};
}
function resultado(info,temas,pasajes=[],faltan=[],soloInventario=false){
 const texto=pasajes.map(h=>(h.tema&&h.tema!==h.titulo?h.tema+' · ':'')+h.titulo+' · pág. '+h.pagina+'\n'+h.snippet).join('\n\n');
 return {...info,temas,pasajes,texto,faltan,soloInventario,vinculado:!!pasajes.length,consultados:new Set(pasajes.map(h=>h.id)).size};
}

// Ni el título indicado por un modelo ni una reconsulta pueden levantar
// la selección manual. Se reutiliza el índice local por página y sus alias.
function buscarPasajes(lista,consulta,tema=''){
 const porId=new Map(lista.map(d=>[d.id,d]));
 const hits=buscar(lista,consulta,24);
 const orden=ordenarPasajes(hits,consulta,'',{docs:lista,tema});
 // No llenar la ventana con tres versiones del mismo apunte.
 const vistos=new Set(),primeros=[],resto=[];
 for(const h of orden){
  (vistos.has(h.id)?resto:primeros).push(h);
  vistos.add(h.id);
 }
 return [...primeros,...resto].slice(0,3).map(h=>{
  const d=porId.get(h.id);
  return {id:d.id,titulo:titulo(d.title),tema:tema||nombre(d),pagina:h.page,
   snippet:ampliarPasaje(d,h).slice(0,1460),trechoOCR:!!d.ocr};
 });
}

// Una duda sobre «su diagnóstico» mantiene el capítulo anterior. Una
// expresión distintiva ausente de él (p. ej. «VCA y EBNA») puede abrir otro.
const generales=new Set(`ahora agora pasemos vamos hablemos falar quiero quero decime contame podes puedes tenes
 dame todos todas segun dice dicen sobre eso esto como que cual donde cuando para sus sua del las los con una hay son
 tiene solo mas mismo otro otra ambos ambas cada uno apunte apuntes pdf pdfs documento documentos tema temas
 ciclo ciclos clinica diagnostico genoma latencia serologia morfologia morfo transmision transmissao prevencion
 tratamiento forma formas infectante infectantes etapas fases`.split(/\s+/));
function palabras(actual){
 const claves=normalizar(actual).split(' ').filter(k=>k.length>=3&&!generales.has(k)&&!/^\d+$/.test(k)&&
  !/^(?:explica|mostra|habla|busca|procura|diferencia|compara|relac|estudi|repas|pregunta|parcial)/.test(k));
 // Una sigla pesa más que palabras comunes como «marcador» o «función».
 const siglas=(actual.match(/\b(?:[A-Z]{3,}|[a-zA-Z]{1,5}\d{1,3})\b/g)||[]).map(normalizar).filter(k=>claves.includes(k));
 return (siglas.length?siglas:claves).join(' ');
}

export function consultaGuiaPDF({docs,acervo,base='',actual='',anterior='',ramo='',reconsulta=false}){
 const lista=acervo.docs,info=describir(acervo),s=normalizar(actual);
 const previo=anterior.split(' y ').filter(t=>t&&(identificar(t)||lista.some(d=>nombre(d)===t))).slice(0,3);
 const explicitos=temasPDF({actual});
 const autorizados=new Set(lista.map(d=>d.id));
 const vinculadas=(t,porTema)=>docs(t,porTema).filter(d=>autorizados.has(d.id));
 if(!reconsulta&&pideInventario(s)){
  const temas=focoVacunal({title:actual})?['Inmunoprofilaxis']:explicitos;
  const alcance=temas.length?temas:/\b(?:este tema|este mapa|este nodo|esta rama)\b/.test(s)?[ramo||base].filter(Boolean):[];
  const detalle=inventarioTematico(info,alcance,t=>vinculadas(t,true),acervo.manual,s);
  return resultado(detalle,previo,[],[],true);
 }
 const consulta=actual.replace(/\bmorfo\b/giu,'morfología');
 const claves=palabras(actual);
 const temas=temasPDF({base,actual,anterior,ramo});
 if(reconsulta||temas.length<2&&/\b(?:en|em) todos (?:los |os |mis )?(?:pdfs?|documentos?|apuntes?)\b/.test(s)){
  const pasajes=buscarPasajes(lista,consulta);
  return resultado(info,explicitos.length?explicitos:pasajes.length?[pasajes[0].tema]:[],pasajes);
 }
 // Los títulos de apuntes añadidos por el estudiante también son temas,
 // incluso cuando no pertenecen al catálogo de la materia.
 const titulos=[...new Set(lista.map(nombre).filter(t=>incluye(s,normalizar(t)))
  .filter(t=>!identificar(t)||!explicitos.length).map(t=>identificar(t)?.titulo||t))];
 const vacunas=focoVacunal({title:actual});
 let foco=temas;
 if(vacunas)foco=['Inmunoprofilaxis'];
 else if(titulos.length||previo.some(t=>!identificar(t))&&!regresa.test(s)){
  const nuevos=[...explicitos,...titulos];
  foco=nuevos.length?(nuevos.length===1&&relacion.test(s)?[...new Set([...previo,...nuevos])]:nuevos):previo;
 }else if(!foco.length&&previo.length&&!regresa.test(s))foco=previo;
 foco=foco.slice(0,3);
 const tematicas=t=>lista.filter(d=>nombre(d)===t);
 const fuentes=t=>identificar(t)?vinculadas(t,true):tematicas(t);
 if(!explicitos.length&&!titulos.length&&!regresa.test(s)&&!vacunas&&claves){
  const actuales=foco.length?foco.flatMap(fuentes):vinculadas(base);
  if(!buscar(actuales,claves,1).length){
   const pasajes=buscarPasajes(lista,claves);
   if(pasajes.length)return resultado(info,[pasajes[0].tema],pasajes);
  }
 }
 if(foco.length&&foco.every(t=>identificar(t))){
  const r=consultarPDF({docs:vinculadas,base,actual:consulta,anterior,ramo,temas:foco});
  const pasajes=r.fonte?[r.fonte,...(r.fonte.complementos||[])].map(({complementos,...h})=>({...h,titulo:titulo(h.titulo)})):[];
  return resultado(info,foco,pasajes,r.faltan);
 }
 if(!foco.length){
  const fuentes=vinculadas(base);
  const pasajes=buscarPasajes(fuentes,[base,ramo,consulta].join(' '),base);
  return {...resultado(info,pasajes.length?[base]:[],pasajes),vinculado:!!fuentes.length};
 }
 const pasajes=[],faltan=[];
 for(const t of foco){
  const listaTema=fuentes(t);
  const opciones=buscarPasajes(listaTema,consulta+' '+t,t);
  if(!opciones.length&&listaTema.length&&tematicas(t).length){
   // En un apunte monográfico el título puede figurar sólo en la portada.
   const d=listaTema[0],i=d.pages.findIndex(p=>p?.trim());
   if(i>=0)opciones.push({id:d.id,titulo:titulo(d.title),tema:t,pagina:i+1,snippet:d.pages[i].trim().slice(0,1460),trechoOCR:!!d.ocr});
  }
  const h=opciones.find(h=>!pasajes.some(p=>p.id===h.id&&p.pagina===h.pagina||p.snippet===h.snippet));
  if(!h)faltan.push(t);
  else pasajes.push(...(foco.length===1?opciones:[h]));
 }
 return resultado(info,foco,faltan.length?[]:pasajes,faltan);
}
