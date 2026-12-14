import {leerProceso} from './mapa-procesos.js?v=orbita-1';
import {apartadosRespuesta,gruposRespuesta} from './mapa-respuesta-esquema.js?v=orbita-1';
import {familiaMapa,ramasMencionadas,tituloRama,esCabeceraFamilia} from './mapa-familias.js?v=orden-4';
// Cada respuesta se contrasta con el mapa actual. Una ruta sólo describe
// nombres relativos: el planificador local elige los padres y valida el lote.
import {categoriaTitulo} from './mapa-estructura-temas.js';
import {normalizar} from './mapa-preguntas-indice.js';
import {rutaValida} from './mapa-tutor-resposta.js?v=orbita-1';
import {indiceRamas} from './mapa-estructura-destino.js';
import {planEstructura,accionesDeEstructura} from './mapa-estructura.js?v=orbita-1';

const frases=s=>s.split(/(?:[.;!]\s+|\s+·\s+|\n+)/u).map(v=>v.trim().replace(/[.!]$/u,'')).filter(Boolean);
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

// Una respuesta anterior al formato de rutas puede traer sólo palabras
// clave. Resolver cada una en su propia oración evita mezclar comparaciones.
function distribuir(indice,actual,fragmentos,titulos,familia){
 if(fragmentos.length<2||!Array.isArray(titulos)||titulos.length<2)return [];
 const rutas=[],padres=new Set();
 for(const hoja of titulos){
  const textos=fragmentos.filter(s=>menciona(s,hoja));
  if(textos.length!==1)return [];
  const ids=familia&&ramasMencionadas(familia,textos[0]);
  if(ids?.length===1){
   const ruta=tituloRama(familia,ids[0])+' › '+hoja;
   if(!rutaValida(ruta))return [];
   rutas.push(ruta);padres.add(ids[0]);continue;
  }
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
 if(!dato)return;
 const sugeridas=Array.isArray(t.rutas)?t.rutas.filter(rutaValida).slice(0,10):[];
 const fragmentos=frases(dato),entradas=[];
 const indice=indiceRamas(p),familia=familiaMapa(p);
 const foco=indice.destino(actual,{pregunta:contexto.pregunta,detalle:contexto.detalle});
 const reconocida=s=>!!(familia&&esCabeceraFamilia(familia,s)||indice.exacto(actual,s));
 const proceso=leerProceso(dato,contexto.pregunta,sugeridas);
 if(proceso?.error)return null;
 if(proceso){
  // El orden sale del texto de estudio de este turno. Las rutas sugeridas
  // por separado pueden precisar el padre, nunca el orden.
  const propuestas=proceso.entradas.filter(e=>e.titulo.split(' › ').every(aceptable));
  if(!propuestas.length)return null;
  const ciclo=proceso.acciones.some(a=>a.nombre);
  // Sólo conservar detalles adicionales de NODOS si el dato también se
  // lee en la respuesta. Nunca inferir una etapa por su posición en NODOS.
  for(const titulo of ciclo?[]:sugeridas){
   const partes=titulo.split('›').map(s=>s.trim()),hoja=partes.at(-1);
   if(!partes.every(aceptable)||!respaldada(dato,hoja)||/[→↗★]/u.test(titulo))continue;
   if(!propuestas.some(e=>clave(e.titulo)===clave(titulo)))propuestas.push({titulo,nota:''});
  }
  const prefijo=contexto.prefijo||[];
  const ruta=t=>{
   const partes=t.split(' › ');
   for(const nombre of prefijo)if(partes.length>1&&clave(nombre)===clave(partes[0]))partes.shift();
   return [...prefijo,...partes].join(' › ');
  };
  const herramientas=proceso.acciones.map(a=>({...a,rutas:a.rutas.map(ruta)}));
  const plan=planEstructura(p,actual.id,propuestas.map(e=>({...e,titulo:ruta(e.titulo)})),{
   paginas,tutor:true,lista:true,rutasTutor:true,contexto,herramientas});
  if(!plan?.estructura)return null;
  const acoes=accionesDeEstructura(plan.estructura);
  return acoes.length&&acoes.length<=(ciclo?160:30)?{titulo:plan.summary,motivo:'Revisá los pasos y sus ramas.',acoes}:null;
 }
 const lista=apartadosRespuesta(dato);
 const leidas=lista.length?lista:gruposRespuesta(dato,reconocida);
 // Las viñetas conservan su sección aunque el modelo haya devuelto una
 // lista parcial de palabras. Una ruta más precisa puede completar el padre.
 const porRuta=new Map(leidas.map(e=>[e.titulo,e]));
 const estructuradas=leidas.filter(e=>rutaValida(e.titulo));
 let rutas=sugeridas;
 if(!rutas.length||estructuradas.length>rutas.length&&lista.length)
  rutas=estructuradas.map(e=>e.titulo);
 if(!rutas.length)rutas=distribuir(indice,actual,fragmentos,t.sugestoes,familia);
 if(!rutas.length&&lista.length){
  if(foco.error)return null;
  for(const e of lista)if(aceptable(e.titulo)&&respaldada(dato,e.titulo))entradas.push(e);
 }
 if(!rutas.length&&!entradas.length)return;
 for(const titulo of rutas){
  const partes=titulo.split('›').map(s=>s.trim()),hoja=partes.at(-1);
  if(!partes.every(aceptable)||new Set(partes.map(clave)).size<partes.length||!respaldada(dato,hoja))continue;
  // En un lote, una nota sólo acompaña al dato que le corresponde.
  const propias=fragmentos.filter(s=>respaldada(s,hoja));
  if(familia&&propias.length===1){
   // Un padre propuesto no puede contradecir la frase que avala la hoja.
   const ids=ramasMencionadas(familia,propias[0]);
   const sugeridos=ramasMencionadas(familia,titulo);
   if(ids.length===1&&sugeridos.length===1&&ids[0]!==sugeridos[0])continue;
  }
  const fila=porRuta.get(titulo);
  const nota=fila?fila.nota:rutas.length===1?dato:propias.length===1&&
   !rutas.some(r=>r!==titulo&&!r.startsWith(partes[0]+' ›')&&menciona(propias[0],r.split('›').at(-1)))?propias[0]:'';
  entradas.push({titulo,nota:clave(nota)===clave(hoja)?'':nota});
 }
 if(!entradas.length)return familia?null:undefined;
 if(contexto.prefijo?.length){
  // Si todavía falta la rama pedida, conservar también sus conceptos.
  // Quitar el prefijo repetido cuando el modelo haya dado la ruta entera.
  for(const e of entradas){
   const partes=e.titulo.split('›').map(v=>v.trim());
   if(clave(partes[0])===clave(actual.title))partes.shift();
   for(const nombre of contexto.prefijo){
    if(!partes.length)break;
    const seccion=categoriaTitulo(partes[0]);
    if(clave(nombre)===clave(partes[0])||seccion&&seccion===categoriaTitulo(nombre))partes.shift();
    else if(seccion&&categoriaTitulo(nombre))return null;
   }
   e.titulo=[...contexto.prefijo,...partes].join(' › ');
  }
 }
 const plan=planEstructura(p,actual.id,entradas,{paginas,tutor:true,lista:true,rutasTutor:!!(rutas.length||contexto.prefijo),
  contexto:{...contexto,padre:contexto.prefijo?undefined:foco.padre?.id}});
 if(!plan?.estructura)return null;
 const acoes=accionesDeEstructura(plan.estructura);
 if(!acoes.length||acoes.length>30)return null;
 return {titulo:'Agregar al mapa',motivo:'Revisá cada rama y elegí qué querés guardar.',acoes};
}
