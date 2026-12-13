// Cada respuesta se contrasta con el mapa actual. Una ruta sólo describe
// nombres relativos: el planificador local elige los padres y valida el lote.
import {normalizar} from './mapa-preguntas-indice.js';
import {rutaValida} from './mapa-tutor-resposta.js?v=centro-1';
import {indiceRamas} from './mapa-estructura-destino.js';
import {planEstructura,accionesDeEstructura} from './mapa-estructura.js?v=rutas-2';

const frases=s=>s.split(/(?:[.;!]\s+|\s+·\s+)/u).map(v=>v.trim().replace(/[.!]$/u,'')).filter(Boolean);
const clave=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[−–]/gu,'-').replace(/[^\p{L}\p{N}+-]+/gu,' ').trim();
const menciona=(s,t)=>(' '+clave(s)+' ').includes(' '+clave(t)+' ');
// Una ruta no aporta hechos por sí sola. La hoja debe poder leerse en la
// explicación o en la respuesta que acaba de validar el tutor.
function respaldada(dato,hoja){
 if(menciona(dato,hoja))return true;
 const palabras=clave(hoja).split(' ').filter(s=>!/^(?:el|la|los|las|de|en|del|al|y|e|a|o|da|do|dos|das|un|una|um|uma)$/.test(s));
 return palabras.length>0&&palabras.every(p=>menciona(dato,p));
}
const continuacion=/^(?:y |e )?(?:que mas|algo mas|otro|otra|dame otro ejemplo|que otra cosa|por que|como|cuales|cual|y luego|ahi|tambien|ademas|despues|eso|este|esa|mais|outro|outra|o que mais|depois|tambem|explicame|no se|no recuerdo|no me acuerdo|nao sei)$/;

// En un diálogo breve, la pregunta del alumno puede ser posterior a la que
// abrió el globo. Recuperar el último tema claro sólo si está continuando.
export function focoReciente(t){
 const preguntas=(t.falas||[]).filter(f=>f.de==='Vos').map(f=>f.texto);
 const actual=preguntas.at(-1);
 if(t.acao!=='explicar'||!actual)return t.perguntaVisivel||t.pergunta||'';
 if(!continuacion.test(normalizar(actual)))return actual;
 return preguntas.slice(0,-1).reverse().find(s=>/[?¿]/u.test(s)&&!continuacion.test(normalizar(s)))||
  t.perguntaVisivel||t.pergunta||'';
}

// Si falta el formato opcional de la IA, una enumeración explícita aporta
// su propia estructura. No usar la pregunta ni el texto de un intento fallido.
function enumeraciones(dato){
 const grupos=frases(dato).map(s=>s.match(/^([^:;]{1,60}?)\s*(?::| (?:incluyen?|contienen?|se dividen? en|inclui|contém|se divide em) )\s*(.+)$/iu));
 if(!grupos.length||grupos.some(g=>!g))return [];
 const rutas=[];
 for(const [,grupo,contenido] of grupos){
  if(/^(?:respuesta|resposta|clave|ejemplo|exemplo|solucion|recorda|correcto|nota|dato|importante|no)\b/.test(normalizar(grupo)))return [];
  const partes=contenido.split(/,\s+(?!\d)|\s+(?:y|e)\s+/iu);
  if(partes.some(t=>t.split(/\s+/).length>7||/\b(?:pero|porque|aunque|sin embargo|no|excepto|ni|nao)\b/u.test(normalizar(t))))return [];
  for(const titulo of partes)rutas.push(grupo+' › '+titulo);
 }
 return rutas.length<=5&&rutas.every(rutaValida)?rutas:[];
}

// Una respuesta anterior al formato de rutas puede traer sólo palabras
// clave. Resolver cada una en su propia oración evita mezclar comparaciones.
function distribuir(indice,actual,fragmentos,titulos){
 if(fragmentos.length<2||!Array.isArray(titulos)||titulos.length<2)return [];
 const rutas=[],padres=new Set();
 for(const hoja of titulos){
  const textos=fragmentos.filter(s=>menciona(s,hoja));
  if(textos.length!==1)return [];
  const {padre}=indice.destino(actual,{titulo:hoja,pregunta:textos[0]});
  if(!padre||padre===actual)return [];
  const camino=indice.camino(padre);
  const ruta=[...camino.slice(camino.indexOf(actual)+1).slice(-4).map(n=>n.title),hoja].join(' › ');
  if(!rutaValida(ruta))return [];
  rutas.push(ruta);padres.add(padre.id);
 }
 return padres.size>1?rutas:[];
}

export function propuestaRutas(p,actual,t,dato,contexto,paginas,aceptable){
 const sugeridas=Array.isArray(t.rutas)?t.rutas.filter(rutaValida).slice(0,5):[];
 if(!dato)return;
 const fragmentos=frases(dato),entradas=[];
 let rutas=sugeridas.length?sugeridas:enumeraciones(dato);
 if(!rutas.length&&(fragmentos.length<2||!t.sugestoes?.length))return;
 const indice=indiceRamas(p);
 if(!rutas.length)rutas=distribuir(indice,actual,fragmentos,t.sugestoes);
 if(!rutas.length)return;
 const foco=indice.destino(actual,{pregunta:contexto.pregunta,detalle:contexto.detalle});
 for(const titulo of rutas){
  const partes=titulo.split('›').map(s=>s.trim()),hoja=partes.at(-1);
  if(!partes.every(aceptable)||new Set(partes.map(clave)).size<partes.length||!respaldada(dato,hoja))continue;
  // En un lote, una nota sólo acompaña al dato que le corresponde.
  const propias=fragmentos.filter(s=>respaldada(s,hoja));
  const nota=rutas.length===1?dato:propias.length===1&&
   !rutas.some(r=>r!==titulo&&!r.startsWith(partes[0]+' ›')&&menciona(propias[0],r.split('›').at(-1)))?propias[0]:'';
  entradas.push({titulo,nota:normalizar(nota)===normalizar(hoja)?'':nota});
 }
 if(!entradas.length)return;
 const plan=planEstructura(p,actual.id,entradas,{paginas,tutor:true,lista:true,rutasTutor:true,
  contexto:{padre:foco.padre?.id}});
 if(!plan?.estructura)return null;
 const acoes=accionesDeEstructura(plan.estructura);
 if(!acoes.length||acoes.length>30)return null;
 return {titulo:'Agregar al mapa',motivo:'Revisá cada rama y elegí qué querés guardar.',acoes};
}
