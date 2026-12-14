import {find} from './mapa-modelo.js?v=lienzo-1';
import {agregarEtapas,conectarEtapas,validarNivel} from './mapa-ciclo-modelo.js?v=dictado-1';

const limpiar=s=>s.trim().replace(/\s+/gu,' ');
const clave=s=>limpiar(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u0303\u0308\u0327]/gu,(marca,i,t)=>marca==='\u0303'&&t[i-1]==='n'?marca:'').normalize('NFC');
const ejemplo='Indicá al menos dos etapas distintas, por ejemplo «Creá un ciclo: A → B → C».';
// Compartir las formas habituales del pedido de edición del Tutor. Sólo
// se normaliza el verbo. Los nombres y las etapas conservan su grafía.
const accion=/^[¿¡]?(?:por favor[, ]+)?(?:me )?(?:(?:quero|quiero|necesito|preciso) (?:que (?:voce )?)?|(?:pode|poderia|podes|puedes|podrias|conseguis|consegue) )?(?:me )?(?:(?:gener|ger|cre|cri|arm|mont|desarroll|desenvolv|dibuj|desenh|organiz|agreg|adicion)[ae](?:r|s)?|haz|hace|hacer|hagas?|faca|faz|fazer)(?:-?me)? (?:(?:el|o|un|um|este|ese|esse) )?ciclo$/u;
const tipo=/^(?: +(biol[oó]gico|de vida|vital|celular|replicativo|de replica(?:ci[oó]n|[cç][aã]o))\b)?/iu;
const modificadores=/^(?: +(cerrado|fechado|abierto|aberto)\b)?(?: +(?:con|com) +(?:(?:las|as|los|os) +)?(?:etapas|fases|pasos|passos)\b)?/iu;
const separador=/→|->|⇒|⟶|\r?\n/u;
const vuelta=/(?:\s*(?:→|->|⇒|⟶))?\s*[↺↻⟲⟳]\s*$/u;

function normalizar(titulos,cerrado){
 if(!Array.isArray(titulos)||typeof cerrado!=='boolean'||titulos.some(t=>typeof t!=='string'||!t.trim()||t.length>120)){
  return {error:'Cada etapa necesita un título de hasta 120 caracteres.'};
 }
 const pasos=titulos.map(limpiar);
 if(pasos.length>2&&clave(pasos.at(-1))===clave(pasos[0])){
  pasos.pop();
  cerrado=true;
 }
 if(pasos.length<2)return {error:ejemplo};
 if(new Set(pasos.map(clave)).size!==pasos.length)return {error:'Una etapa se repite. Solo la primera puede volver al final para cerrar el ciclo.'};
 return {titulos:pasos,cerrado};
}

// Solo una orden con pasos explícitos determina un recorrido. Una pregunta,
// una respuesta de la IA o una lista cualquiera no definen flechas.
export function pedidoCiclo(texto){
 if(typeof texto!=='string')return null;
 const pedido=texto.trim().normalize('NFC').replace(/[.!?]+$/u,'');
 const inicio=pedido.match(/^[^:\r\n→⇒⟶]*?\bciclo\b/iu);
 if(!inicio||!accion.test(clave(inicio[0])))return null;
 const resto=pedido.slice(inicio[0].length);
 const encabezado=resto.match(tipo);
 let lista=resto.slice(encabezado[0].length);
 let titulo=clave(encabezado[1]||'')==='celular'?'Ciclo celular':'';
 // Sólo un encabezado delimitado permite separar «de X» del primer paso.
 // «Creá el ciclo de X» sin etapas sigue hacia la consulta del Mentor.
 const dosPuntos=lista.indexOf(':');
 if(dosPuntos>=0&&!separador.test(lista.slice(0,dosPuntos))){
  let cab=lista.slice(0,dosPuntos).trimEnd()
   .replace(/ +(?:en (?:el |este |mi )?(?:propio )?|no (?:meu |pr[oó]prio )?)mapa(?: mental)?$/iu,'');
  const nombre=cab.match(/^ +((?:de|del|d[ao]s?) +[^|<>:?!]+?)(?= +(?:cerrado|fechado|abierto|aberto|con|com)\b|$)/iu);
  if(nombre){
   if(!/[\p{L}\p{N}]/u.test(nombre[1].slice(nombre[1].indexOf(' '))))return null;
   titulo=limpiar('Ciclo'+encabezado[0]+' '+nombre[1]);
   if(titulo.length>120)return {error:'El nombre del ciclo admite hasta 120 caracteres.'};
   cab=cab.slice(nombre[0].length);
   if(cab.match(modificadores)[0]!==cab)return null;
  }
  lista=cab+lista.slice(dosPuntos);
 }
 const opciones=lista.match(modificadores);
 lista=lista.slice(opciones[0].length).trimStart();
 if(!separador.test(lista)){
  if(!lista.startsWith(':')&&!/(?:etapas|pasos|passos|fases)$/iu.test(opciones[0]))return null;
  if(!/,/u.test(lista)||/[?<>;]|\b(?:explic\w*|detall\w*|agreg\w*|mostr\w*|conect\w*|indic\w*|borr\w*)\b/iu.test(lista))return null;
  const dichos=lista.replace(/^:\s*/u,'').split(/\s*,\s*(?:(?:y|e)\s+)?|\s+(?:y|e)\s+/iu);
  if(dichos.length<3||dichos.some(t=>!t.trim()||t.length>60))return null;
  lista=dichos.join(' → ');
 }
 if(/^(?:de|del|das?|dos?|para|sobre|con|com|que|explica\w*|descr[ie]\w*)\b/iu.test(lista))return null;
 const linea=lista.replace(/^:\s*/u,'').replace(vuelta,'');
 if(linea.includes('|'))return {error:'Para incluir lugar y hospedador, usá el editor de ciclo.'};
 if(/[↺↻⟲⟳]/u.test(linea))return {error:'Poné el retorno al final del recorrido.'};
 const pasos=linea.split(separador).map(s=>s.trim().replace(/^(?:[-*•–]|\d+[.)])\s+/u,'').trim());
 const modo=opciones[1]?.toLowerCase();
 const orden=normalizar(pasos,modo==='cerrado'||modo==='fechado'||vuelta.test(lista));
 if(orden.cerrado&&(modo==='abierto'||modo==='aberto'))return {error:'Para dejar el ciclo abierto, quitá el retorno al primer paso.'};
 return titulo&&!orden.error?{...orden,titulo}:orden;
}

export function planCiclo(p,ancla,titulos,cerrado=false,notas=[]){
 const orden=normalizar(titulos,cerrado);
 if(orden.error)return orden;
 if(!Array.isArray(notas)||notas.length&&notas.length!==titulos.length||notas.some(n=>typeof n!=='string'||n.length>16000)){
  return {error:'Revisá las notas. Cada etapa admite hasta 16.000 caracteres.'};
 }
 if(ancla){
  if(find(p,ancla.id)!==ancla)return {error:'Elegí un tema de esta página.'};
  try{validarNivel(p,ancla)}catch(e){return {error:e.message}}
 }
 // Reutilizar solo hijos directos. Una palabra igual en otra rama tiene su
 // propio contexto y conserva sus notas, posición y vínculos.
 const hijos=new Map();
 if(ancla)for(const n of p.nodes)if(n.parent===ancla.id){
  const k=clave(n.title);
  hijos.set(k,hijos.has(k)?null:n);
 }
 const pasos=[];
 for(const [i,titulo] of orden.titulos.entries()){
  const n=hijos.get(clave(titulo));
  if(n===null)return {error:'Hay varias etapas llamadas «'+titulo+'». Elegí la correcta en el editor de ciclo.'};
  if(n){pasos.push({id:n.id,titulo:n.title});continue}
  let nota=notas[i]??'';
  if(i===0&&notas.length>orden.titulos.length&&notas.at(-1)&&notas.at(-1)!==nota){
   nota=[nota,notas.at(-1)].filter(Boolean).join('\n');
   if(nota.length>16000)return {error:'La nota del primer paso y su retorno supera los 16.000 caracteres.'};
  }
  pasos.push(nota?{titulo,nota}:{titulo});
 }
 const ciclo=ancla?.ciclo;
 const inicio=ciclo?.etapas.length??0;
 if(inicio){
  // El modo insertar del editor puede desviar una flecha de retorno. Solo
  // prolongar un recorrido abierto que coincide con todo el prefijo pedido.
  const flechas=new Set(ciclo.enlaces.map(e=>e.de+'>'+e.a));
  const lineal=ciclo.etapas.every((et,i)=>et.id===pasos[i]?.id&&
    (!i||flechas.has(pasos[i-1].id+'>'+et.id)));
  const vuelta=flechas.has(ciclo.etapas.at(-1).id+'>'+ciclo.etapas[0].id);
  if(lineal&&pasos.length===inicio&&(!orden.cerrado||vuelta))return {error:'Este recorrido ya está en el mapa.'};
  if(!lineal||ciclo.enlaces.length!==inicio-1)return {error:'Ya hay un ciclo distinto. El recorrido se conserva. Usá el editor de ciclo para cambiarlo.'};
 }
 const recorrido=orden.cerrado?[...pasos,pasos[0]]:pasos;
 // Los pasos nuevos todavía no tienen ID. No pueden coincidir con una
 // secuencia anterior, aunque parte del recorrido reutilice palabras.
 const desde=new Map();
 for(let i=1;i<recorrido.length;i++){
  const de=recorrido[i-1].id,a=recorrido[i].id;
  if(de&&a)desde.set(de,a);
 }
 if(p.secuencias?.some(s=>s.ids.some((id,i)=>i>0&&(desde.get(s.ids[i-1])===id||desde.get(id)===s.ids[i-1])))){
  return {error:'Estos pasos ya están unidos en una secuencia. Usá «En columna» para convertirla en ciclo.'};
 }
 const filas=pasos.slice(inicio).map(n=>Object.freeze(n.id?{id:n.id}:n));
 const items=pasos.slice(inicio).map(n=>(n.id?'Usar':'Crear')+' «'+n.titulo+'»'+(n.nota?' — '+n.nota:''));
 items.push('Recorrido: '+recorrido.map(n=>n.titulo).join(' → '));
 return Object.freeze({filas:Object.freeze(filas),cerrado:orden.cerrado,items:Object.freeze(items)});
}

// El controlador ya validó la firma del mapa y trabaja sobre una copia.
export function aplicarCiclo(copia,ancla,plan){
 const nuevos=plan.filas.length?agregarEtapas(copia,ancla,plan.filas):[];
 for(const [i,id] of nuevos.entries()){
  const fila=plan.filas[i];
  if(!fila.id&&fila.nota)find(copia,id).note=fila.nota;
 }
 const etapas=ancla.ciclo.etapas;
 if(plan.cerrado)conectarEtapas(ancla,etapas.at(-1).id,etapas[0].id);
 ancla.collapsed=false;
 return nuevos[0]??etapas[0].id;
}
