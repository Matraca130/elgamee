import {aplicarRamas,proponerRamas,proponerNota,proponerTitulos,proponerBase,proponerCiclo} from './mapa-chat-ramas.js?v=lienzo-1';

import {leerProceso,sinOrden} from './mapa-procesos.js?v=lienzo-1';
import {categoriaTitulo} from './mapa-estructura-temas.js';
import {pideNodosRespuesta,listaDeRespuesta} from './mapa-nodos-respuesta.js?v=orden-4';

import {apartadosRespuesta,gruposRespuesta,contenidoEstudio,esDevolucion} from './mapa-respuesta-esquema.js?v=orbita-1';
import {indiceRamas} from './mapa-estructura-destino.js';
import {esCabeceraFamilia,familiaMapa} from './mapa-familias.js?v=orden-4';
import {esCharla} from './mapa-estructura-adaptativa.js?v=orden-4';

// Leer las viñetas como títulos y notas. Ninguna respuesta es una orden.
function entradasDeLista(texto) {
 const lineas=contenidoEstudio(texto).split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const marca=/^(?:[-*•]|\d{1,2}[.)])\s+/;
 const lista=lineas.filter(s=>marca.test(s));
 if(!lista.length||lista.length>20)return [];
 const entradas=lista.map(s=>{
  const [nombre,...nota]=s.replace(marca,'').split(/\s+—\s+/);
  return {titulo:nombre.replace(/^\*\*(.+?)\*\*$/,'$1').trim(),nota:nota.join(' — ').trim()};
 });
 return entradas.every(e=>e.titulo.length&&e.titulo.length<=120)?entradas.filter(e=>!esCharla(e.titulo)):[];
}
export function titulosDeLista(texto){
 return entradasDeLista(texto).map(e=>e.titulo);
}

// El texto de la respuesta sólo puede aportar títulos y notas. En particular,
// nunca se pasa como una orden a proponerRamas.
function desdeRespuesta(page,id,respuesta,opciones){
 const texto=contenidoEstudio(respuesta);
 if(!texto)return {error:'Todavía no hay una respuesta en esta conversación. Hacé una pregunta en esta rama primero.'};
 const invalida={error:'No encontré conceptos para agregar en esa respuesta. Pedí una explicación o una lista breve.'};
 if(/^(?:No (?:puedo|tengo|sé|hay datos|encontré|dispongo)|Falta (?:la fuente|el PDF)|Necesito más información|Pista\b|NODOS\s*[:=])/iu.test(texto))return invalida;
 let entradas=entradasDeLista(texto);
 if(!entradas.length){
  if(!/[\p{L}\p{N}]/u.test(texto)||/[{}]|(?:^|\n)\s*(?:[-*•]|\d{1,2}[.)])\s+|^¿|\?$/iu.test(texto))return invalida;
  entradas=listaDeRespuesta(texto).map(titulo=>({titulo,nota:''}));
  if(!entradas.length){
   // Una frase sin una enumeración clara conserva condiciones y negaciones.
   if(texto.length>120||/[\n<>]/u.test(texto)){
    const plan=proponerNota(page,id,texto,opciones);
    const destino=plan.estructura?.altas.find(n=>n.note===texto)?.parent??plan.parentId;
    if(destino&&page.nodes.some(n=>n.parent===destino&&n.note?.trim()===texto))return {error:'Esta respuesta ya está en la rama.'};
    return plan;
   }
   entradas=[{titulo:texto.replace(/[.!]+$/u,''),nota:''}];
  }
 }
 const padre=id??page.nodes[0].id;
 const clave=t=>t.trim().normalize('NFD').replace(/[\u0300-\u0302\u0308]/gu,'').toLowerCase().replace(/\s+/gu,' ');
 const usados=new Set(page.nodes.filter(n=>n.parent===padre||n.id===padre).map(n=>clave(n.title)));
 const nuevas=entradas.filter(({titulo})=>{
  const k=clave(titulo);
  if(!k||usados.has(k))return false;
  usados.add(k);return true;
 });
 if(!nuevas.length)return {error:'Estos conceptos ya están en la rama.'};
 return proponerTitulos(page,id,nuevas.map(e=>e.titulo),nuevas.map(e=>e.nota),opciones);
}

// Si se mencionan varios encabezados hermanos, la selección inicial
// no convierte al primero en padre de todos los demás.
export const destinoLocal=/\b(?:esta rama|este (?:nodo|ramo)|rama seleccionada|neste (?:ramo|nó))\b/iu;
function destinoRespuesta(page,actual,entradas,pregunta){
 if(!actual.parent||destinoLocal.test(pregunta))return actual.id;
 const cabeceras=[...new Set(entradas.filter(e=>e.titulo.includes('›')).map(e=>e.titulo.split(' › ')[0]))];
 if(!cabeceras.length)return actual.id;
 const familia=familiaMapa(page),raiz=page.nodes[0];
 if(familia&&cabeceras.some(t=>esCabeceraFamilia(familia,t)))return raiz.id;
 const indice=indiceRamas(page),camino=indice.camino(actual);
 const categorias=cabeceras.map(categoriaTitulo).filter(Boolean);
 for(const n of camino.slice(1)){
  const padre=camino[camino.indexOf(n)-1],eje=n.categoria||categoriaTitulo(n.title);
  if(eje&&categorias.some(c=>c!==eje)&&categorias.length===cabeceras.length)return padre.id;
  const mencion=cabeceras.some(t=>indice.exacto(padre,t,n)===n);
  if(mencion&&cabeceras.length>1)return padre.id;
 }
 return actual.id;
}

// Compartir el mismo árbol de la conversación con el Tutor. Las
// acciones de borrar, mover y renombrar nunca salen de este lector.
function previaRespuesta(page,id,texto,opciones){
 if(typeof texto!=='string'||!texto.trim()||texto.length>16000)return;
 const dato=contenidoEstudio(texto);
 if(!dato||esCharla(dato)||/[{}]|(?:NODOS|CITA|EVALUACI[ÓO]N)\s*[:=]/iu.test(dato)||
    /^(?:¿|¡?(?:bien|correcto|exacto|muy bien|gracias|perfecto|sí)[.!]*$|pista\b|(?:borr|agreg|elimin|cre|mov|ignor)[áaée]\b|(?:no (?:tengo|puedo|hay|encontré|pude|dispongo)|falta (?:el|la)|necesito más|sin (?:datos|evidencia))\b)/iu.test(dato)||
    /\b(?:no (?:se )?(?:pued[eo]|permite|alcanza) (?:verificar|confirmar|comprobar)|conocimientos? generales?|sin respaldo)\b/iu.test(dato))return;
 const actual=id==null?page.nodes[0]:page.nodes.find(n=>n.id===id);
 if(!actual)return;
 const opcionesTutor={...opciones,tutor:true,contexto:{pregunta:opciones.pregunta}};
 const proceso=leerProceso(dato,opciones.pregunta);
 if(proceso?.error)return proceso;
 const entradas=proceso?.entradas||apartadosRespuesta(dato);
 if(!entradas.length&&!/[\n¿?<>]/u.test(dato)){
  const indice=indiceRamas(page),familia=familiaMapa(page);
  entradas.push(...gruposRespuesta(dato,s=>!!(familia&&esCabeceraFamilia(familia,s)||indice.exacto(actual,s))));
 }
 if(entradas.length){
  const hayRutas=entradas.some(e=>e.titulo.includes('›'));
  const destino=destinoRespuesta(page,actual,entradas,opciones.pregunta);
  return proponerTitulos(page,destino,entradas.map(e=>e.titulo),entradas.map(e=>e.nota),
   {...opcionesTutor,rutasTutor:hayRutas,herramientas:proceso?.acciones});
 }
 if(/[¿?<>]|(?:^|\n)\s*(?:[-*•]|\d+[.)])\s+/u.test(dato))return;
 const lista=listaDeRespuesta(dato);
 if(lista.length)return proponerTitulos(page,id,lista,[],opcionesTutor);
 if(dato.length<3)return;
 return proponerNota(page,id,dato,opciones);
}

export function propuesta(page,id,texto,respuesta,modo,opciones={}) {
 if(modo==='automatica')return previaRespuesta(page,id,respuesta,opciones);
 if(modo==='base')return proponerBase(page,opciones);
 if(modo==='ciclo'){
  const entradas=entradasDeLista(respuesta);
  const titulos=entradas.map(e=>e.titulo.replace(/^(.+?)\s+>\s+/, (ruta,nombre)=>categoriaTitulo(nombre)==='ciclo'?'':ruta));
  if(titulos.some(t=>/\s+>\s+/.test(t)))return {error:'Usá solo etapas del ciclo, sin otras ramas.'};
  return proponerCiclo(page,id,{titulos,cerrado:false,notas:entradas.map(e=>e.nota)},opciones);
 }
 if(modo==='nota'){
  if(esDevolucion(texto)&&apartadosRespuesta(contenidoEstudio(texto)).length)
   return previaRespuesta(page,id,texto,opciones)||{error:'No encontré conceptos nuevos para agregar.'};
  return proponerNota(page,id,texto,opciones);
 }
 if((modo==='lista'||!modo&&pideNodosRespuesta(texto))&&leerProceso(contenidoEstudio(respuesta),opciones.pregunta)){
  return previaRespuesta(page,id,respuesta,opciones)||{error:'No encontré un recorrido para proponer.'};
 }
 if(!modo&&pideNodosRespuesta(texto)){
  if(apartadosRespuesta(respuesta).some(e=>e.titulo.includes('›')))
   return previaRespuesta(page,id,respuesta,opciones)||{error:'No hay una propuesta nueva en esa respuesta.'};
  return desdeRespuesta(page,id,respuesta,opciones);
 }
 if(modo==='lista'){
  const entradas=entradasDeLista(respuesta);
  return entradas.length?proponerTitulos(page,id,entradas.map(e=>e.titulo),entradas.map(e=>e.nota),opciones):{error:'Necesito una lista de títulos. Podés decir «Creá las ramas A y B».'};
 }
 return proponerRamas(page,id,texto,opciones);
}

// La vista previa pertenece a una sola revisión. El reloj de estudio puede seguir corriendo.
export function autorizacion(p,plan) {
 let activo=true;
 return {
  cancelar(){activo=false},
  confirmar(actual,guardar){
   if(!activo)return false;
   activo=false;
   if(actual!==p)throw Error('El mapa cambió. Volvé a hacer el pedido para revisar la lista actualizada.');
   const copia=structuredClone(actual);
   const seleccion=aplicarRamas(copia,plan);
   guardar(copia,seleccion);
   return true;
  }
 };
}

export function voz({Speech,idioma,estado,recibido,fallo}) {
 let activo=null;
 function cancelar(){
  const mic=activo;
  activo=null;
  if(mic){
   estado(false);
   try{mic.abort()}catch{}
  }
 }
 function iniciar(){
  if(activo){cancelar();return}
  try{
   const mic=new Speech();
   activo=mic;
   mic.lang=idioma();
   mic.continuous=false;
   mic.interimResults=true;
   mic.onresult=e=>{
    if(activo!==mic)return;
    let texto='',final=true;
    for(const r of Array.from(e.results)){
     texto+=' '+r[0].transcript;
     if(r.isFinal===false)final=false;
    }
    texto=texto.trim();
    if(!final){estado(true,texto);return}
    cancelar();
    if(texto)recibido(texto);
    else fallo('No escuché la pregunta. Probá otra vez o escribila.');
   };
   mic.onerror=e=>{
    if(activo!==mic)return;
    cancelar();
    fallo(['not-allowed','service-not-allowed'].includes(e.error)?
     'El micrófono está bloqueado. Podés escribir o habilitarlo en tu navegador.':
     'No se pudo reconocer tu voz. Probá otra vez o escribí tu pregunta.');
   };
   mic.onend=()=>{
    if(activo!==mic)return;
    activo=null;
    estado(false);
    fallo('No escuché la pregunta. Probá otra vez o escribila.');
   };
   estado(true);
   mic.start();
  }catch{
   cancelar();
   fallo('El dictado no está disponible. Escribí tu pregunta.');
  }
 }
 return {iniciar,cancelar};
}

// El pedido de desarrollar la charla abarca varios turnos. «Agregá tu
// respuesta» sigue refiriéndose únicamente al último intercambio completo.
export function pideDesarrollo(texto){
 if(pideNodosRespuesta(String(texto||'')))return false;
 const s=String(texto||'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
  .replace(/[^\p{L}\d]+/gu,' ').trim();
 if(/\b(?:no|sin|nao|sem|evita) (?:me |lo |quiero |quero )?(?:desarroll|organiz|arm|crear|cri|agreg|hag|hac|mont|desenvolv)\w*/u.test(s)||
    /\b(?:borr|elimin|apag|renombr|renome|quit|mov)\w*\b/u.test(s)||/\bconect\w*\b/u.test(s)&&!/\b(?:secuencia|sequencia)s?\b/u.test(s))return false;
 return /^(?:(?:por favor|ahora|agora|porfa|yo|me|te|que|lo|vos|quiero|quisiera|necesito|quero|preciso|pido|voce|puedes|podrias|podes|pode|poderia|para|de|vamos a|ayudame a) )*(?:desarroll\w*|desenvolv\w*|arm\w*|haz\w*|hac\w*|hag\w*|faz\w*|faca|mont\w*|complet\w*|(?:re)?organi[zc]\w*|orden\w*|estructur\w*|estrutur\w*|cre\w*|cri\w*|agreg\w*|anad\w*|adicion\w*|volc\w*|pas\w*|plasm\w*|convert\w*|transform\w*|inclu\w*|pon\w*)\b/u.test(s)&&
  /\b(?:mapa(?: mental)?|(?:lo que|que|o que) (?:ya |ya hemos |hemos |nos )?(?:hablamos|vimos|hablado|estudiamos|repasamos|conversamos|falamos|discutimos|charlamos)|conversacion|conversa|charla|dialogo|(?:todo )?lo (?:hablado|conversado|tratado)|(?:tod[oa]s |cada un[oa] de )(?:l[oa]s |[oa]s )?(?:temas|ramas|ramos|ideas|nodos|puntos|pontos|topicos|assuntos))\b/u.test(s)&&
  !/^(?:crea|agrega|hace|arma|cria|crear|hacer|adiciona) (?:un |una |el |la |las |los )?(?:ramas?|nodos?)\b(?!.*\b(?:hablamos|vimos|conversamos|charla|conversacion|falamos|todos los temas)\b)/u.test(s);
}

// Ediciones anteriores guardaban a veces la respuesta entera bajo el
// elogio inicial. Leer sólo notas estructuradas dentro del alcance elegido.
// El título antiguo y la nota siguen intactos, incluso al aceptar.
export function notasGuardadas(page,alcance){
 const porId=new Map(page.nodes.map(n=>[n.id,n])),turnos=[];
 for(const n of page.nodes){
  if(!n.parent||!n.note||!esDevolucion(n.title))continue;
  let padre=n;
  while(padre&&padre.id!==alcance)padre=porId.get(padre.parent);
  if(!padre||!apartadosRespuesta(contenidoEstudio(n.note)).length)continue;
  turnos.push({prompt:'',text:n.note});
 }
 return turnos;
}

const claveRuta=t=>t.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[−–]/gu,'-').replace(/\s+/gu,' ').trim();
function hojasDePlan(page,id,plan){
 if(!plan||plan.error||plan.type!=='create')return [];
 const altas=plan.estructura?.altas;
 if(!altas)return plan.titles.map((titulo,i)=>({titulo,nota:plan.notas?.[i]||plan.note||''}));
 const padres=new Set(altas.map(n=>n.parent)),pasos=new Set(plan.estructura.relaciones?.flatMap(r=>r.ids)),porId=new Map([...page.nodes,...altas].map(n=>[n.id,n]));
 const hojas=[];
 for(const nodo of altas){
  if(padres.has(nodo.id)&&!nodo.note&&!pasos.has(nodo.id))continue;
  const ruta=[];
  for(let n=nodo;n?.parent&&n.id!==id;n=porId.get(n.parent))ruta.unshift(n.title);
  if(!ruta.length||ruta.length>6||ruta.join(' › ').length>260||ruta.some(esCharla))continue;
  hojas.push({titulo:ruta.join(' › '),nota:nodo.note});
 }
 return hojas;
}

// Cada pregunta conserva su contexto al determinar el destino. Después
// se resuelven todos los caminos en una sola copia y una sola confirmación.
export function planConversacion(page,id,turnos,opciones={}){
 const entradas=new Map(),herramientas=[];
 const excluir=sinOrden(turnos.at(-1)?.prompt||'');
 for(const {prompt,text} of turnos){
  const plan=previaRespuesta(page,id,text,{...opciones,pregunta:prompt});
  // Las referencias de cada turno son temporales. Reconstruir los
  // caminos completos antes de reunir los temas en una nueva propuesta.
  if(!excluir&&plan?.estructura?.relaciones){
   const {altas,relaciones}=plan.estructura;
   const nodos=new Map([...page.nodes,...altas].map(n=>[n.id,n]));
   for(const {op,ids,...datos} of relaciones){
    const rutas=ids.map(key=>{
     const partes=[];
     for(let n=nodos.get(key);n&&n.id!==id;n=nodos.get(n.parent))partes.unshift(n.title);
     return partes.join(' › ')||nodos.get(key).title;
    });
    herramientas.push({op,rutas,...datos});
   }
  }
  for(const e of hojasDePlan(page,id,plan)){
   const k=claveRuta(e.titulo);
   if(!entradas.has(k)||e.nota)entradas.set(k,e);
  }
 }
 if(!entradas.size&&!herramientas.length)return;
 if(!entradas.size){
  // Un recorrido entre nodos ya escritos tampoco requiere ramas nuevas.
  for(const a of herramientas)for(const titulo of a.rutas)entradas.set(titulo,{titulo,nota:''});
 }
 const datos=[...entradas.values()];
 return proponerTitulos(page,id,datos.map(e=>e.titulo),datos.map(e=>e.nota),
  {...opciones,pregunta:'',tutor:true,rutasTutor:true,herramientas});
}
