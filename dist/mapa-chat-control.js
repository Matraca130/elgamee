import {aplicarRamas,proponerRamas,proponerNota,proponerTitulos,proponerBase,proponerCiclo} from './mapa-chat-ramas.js?v=rutas-1';

import {categoriaTitulo} from './mapa-estructura-temas.js';
import {pideNodosRespuesta,listaDeRespuesta} from './mapa-nodos-respuesta.js?v=rutas-1';

// La respuesta se trata como texto. Solo un pedido explícito puede convertir su lista en títulos.
function entradasDeLista(texto) {
 const lineas=texto.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
 const marca=/^(?:[-*•]|\d{1,2}[.)])\s+/;
 const lista=lineas.filter(s=>marca.test(s));
 if(!lista.length||lista.length>20)return [];
 const entradas=lista.map(s=>{
  const [nombre,...nota]=s.replace(marca,'').split(/\s+—\s+/);
  return {titulo:nombre.replace(/^\*\*(.+?)\*\*$/,'$1').trim(),nota:nota.join(' — ').trim()};
 });
 return entradas.every(e=>e.titulo.length&&e.titulo.length<=120)?entradas:[];
}
export function titulosDeLista(texto){
 return entradasDeLista(texto).map(e=>e.titulo);
}

// El texto de la respuesta sólo puede aportar títulos y notas. En particular,
// nunca se pasa como una orden a proponerRamas.
function desdeRespuesta(page,id,respuesta,opciones){
 const texto=typeof respuesta==='string'?respuesta.trim():'';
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

export function propuesta(page,id,texto,respuesta,modo,opciones={}) {
 if(modo==='base')return proponerBase(page,opciones);
 if(modo==='ciclo'){
  const entradas=entradasDeLista(respuesta);
  const titulos=entradas.map(e=>e.titulo.replace(/^(.+?)\s+>\s+/, (ruta,nombre)=>categoriaTitulo(nombre)==='ciclo'?'':ruta));
  if(titulos.some(t=>/\s+>\s+/.test(t)))return {error:'Usá solo etapas del ciclo, sin otras ramas.'};
  return proponerCiclo(page,id,{titulos,cerrado:false,notas:entradas.map(e=>e.nota)},opciones);
 }
 if(modo==='nota')return proponerNota(page,id,texto,opciones);
 if(!modo&&pideNodosRespuesta(texto))return desdeRespuesta(page,id,respuesta,opciones);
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
