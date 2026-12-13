import {aplicarRamas,proponerRamas,proponerNota,proponerTitulos,proponerBase,proponerCiclo} from './mapa-chat-ramas.js?v=dictado-1';

import {categoriaTitulo} from './mapa-estructura-temas.js';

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

export function propuesta(page,id,texto,respuesta,modo,opciones={}) {
 if(modo==='base')return proponerBase(page,opciones);
 if(modo==='ciclo'){
  const entradas=entradasDeLista(respuesta);
  const titulos=entradas.map(e=>e.titulo.replace(/^(.+?)\s+>\s+/, (ruta,nombre)=>categoriaTitulo(nombre)==='ciclo'?'':ruta));
  if(titulos.some(t=>/\s+>\s+/.test(t)))return {error:'Usá solo etapas del ciclo, sin otras ramas.'};
  return proponerCiclo(page,id,{titulos,cerrado:false,notas:entradas.map(e=>e.nota)},opciones);
 }
 if(modo==='nota')return proponerNota(page,id,texto,opciones);
 if(modo==='lista'||/^(?:cre[aá]|creame|creáme|crear|cria|crie|arm[aá])\s+(?:las?\s+|os\s+)?ram[ao]s\s+(?:con eso|com isso|con (?:esa|la|tu) respuesta|(?:de|con) (?:esa|la) lista|de eso|a partir de (?:esta|la) respuesta)[.!]?$/iu.test(texto)){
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
