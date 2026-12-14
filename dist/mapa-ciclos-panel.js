import {personajes} from './mapa-estudio.js';
import {gruposCiclos,parasitosCiclos} from './mapa-ciclos-datos.js';

const clave='atlas-repaso-tipos-de-ciclo-v1';
const practicables=parasitosCiclos.filter(x=>x.practicar&&x.tipo!=='libre');
const porId=new Map(practicables.map(p=>[p.id,p]));
const titulos=Object.fromEntries(gruposCiclos.map(g=>[g.id,g.titulo]));
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function ordenDePractica(){
 const grupos=['monoxeno','heteroxeno','autoheteroxeno'].map(tipo=>practicables.filter(p=>p.tipo===tipo).map(p=>p.id));
 const orden=[];
 while(grupos.some(g=>g.length))for(const grupo of grupos)if(grupo.length)orden.push(grupo.shift());
 return orden;
}

export function iniciarCiclos(errores={}){
 const primero=Object.keys(errores).filter(id=>porId.has(id));
 const cola=[...primero,...ordenDePractica().filter(id=>!primero.includes(id))];
 return {version:1,actual:cola.shift(),cola,errores:Object.fromEntries(primero.map(id=>[id,true])),resultado:null,respondidas:0};
}

// Las respuestas equivocadas regresan después de hasta dos preguntas distintas.
// Una respuesta correcta posterior retira esa dificultad de la lista pendiente.
export function responderCiclo(estado,tipo){
 const item=porId.get(estado?.actual);
 if(!item||estado.resultado||!gruposCiclos.some(g=>g.id===tipo&&g.id!=='libre'))return estado;
 const correcto=item.tipo===tipo||item.acepta.includes(tipo),errores={...estado.errores};
 const cola=estado.cola.filter(id=>porId.has(id)&&id!==item.id);
 if(correcto)delete errores[item.id];
 else{errores[item.id]=true;cola.splice(Math.min(2,cola.length),0,item.id)}
 return {...estado,cola,errores,resultado:{tipo,correcto},respondidas:(estado.respondidas||0)+1};
}

export function seguirCiclos(estado){
 if(!estado?.resultado)return estado;
 let cola=estado.cola.filter(id=>porId.has(id));
 if(!cola.length){
  cola=ordenDePractica();
  if(cola.length>1&&cola[0]===estado.actual)cola.push(cola.shift());
 }
 return {...estado,actual:cola.shift(),cola,resultado:null};
}

export function recuperarCiclos(texto){
 try{
  const s=JSON.parse(texto);
  if(s?.version!==1||!porId.has(s.actual)||!Array.isArray(s.cola)||!s.errores||typeof s.errores!=='object')throw Error('estado inválido');
  const resultado=s.resultado&&typeof s.resultado.correcto==='boolean'&&titulos[s.resultado.tipo]?s.resultado:null;
  return {version:1,actual:s.actual,cola:s.cola.filter(id=>porId.has(id)&&(id!==s.actual||resultado?.correcto===false)),
   errores:Object.fromEntries(Object.keys(s.errores).filter(id=>porId.has(id)).map(id=>[id,true])),
   resultado,respondidas:Number.isSafeInteger(s.respondidas)&&s.respondidas>=0?s.respondidas:0};
 }catch{return iniciarCiclos()}
}

function nombre(id){return personajes.get(id)?.nombre||id}
function tarjeta(p){
 const n=esc(nombre(p.id));
 return `<details class="cp-organismo"><summary><span>${n}</span>${p.extra?'<small>Extra</small>':''}</summary>
  <p>${esc(p.descripcion)}</p>${p.nota?'<p class="cp-nota">'+esc(p.nota)+'</p>':''}
  <div class="cp-ficha-acciones"><button type="button" data-cp-ficha="${esc(p.id)}">Abrir ficha</button>
  <span>${esc(p.fuente)}</span><a href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Ver fuente externa</a></div></details>`;
}

export function panelCiclos({panel,abrirFicha}){
 let almacenamiento;
 try{almacenamiento=globalThis.localStorage}catch{}
 let estado;
 try{estado=recuperarCiclos(almacenamiento?.getItem(clave))}catch{estado=iniciarCiclos();almacenamiento=undefined}
 let modo='leer',guardado=!!almacenamiento;
 function guardar(){
  if(!almacenamiento){guardado=false;return}
  try{almacenamiento.setItem(clave,JSON.stringify(estado));guardado=true}catch{guardado=false}
 }
 function cabecera(){
  const n=Object.keys(estado.errores).length;
  return `<header class="cp-header"><div><p class="cp-kicker">CURSADA · PARASITOLOGÍA</p><h3>Ciclos de parásitos</h3>
   <p>Compará los hospedadores y repasá las formas principales de cada ciclo.</p></div>
   <div class="cp-tabs" role="group" aria-label="Vista de ciclos">
    <button type="button" data-cp="leer" aria-pressed="${modo==='leer'}">Clasificación</button>
    <button type="button" data-cp="practicar" aria-pressed="${modo==='practicar'}">Practicar${n?' · '+n+' por repasar':''}</button>
   </div></header>`;
 }
 function lectura(){
  return `<p class="cp-intro">Las fichas de la cursada aparecen primero; los nombres marcados como Extra amplían el catálogo. Los vectores no se clasifican aquí como si fueran el parásito que transmiten.</p>
   ${gruposCiclos.map(g=>{
    const items=parasitosCiclos.filter(p=>p.tipo===g.id);
    return `<section class="cp-grupo" aria-labelledby="cp-${g.id}"><div class="cp-titulo"><h4 id="cp-${g.id}">${esc(g.titulo)}</h4><span>${items.length}</span></div>
     <p>${esc(g.definicion)}</p>${g.nota?`<p>${esc(g.nota)} <a href="${esc(g.url)}" target="_blank" rel="noopener noreferrer">Otras clasificaciones · UNS</a></p>`:''}<div class="cp-lista">${items.map(tarjeta).join('')}</div></section>`;
   }).join('')}`;
 }
 function practica(){
  const p=porId.get(estado.actual);
  if(!p)return '<p role="status">No hay preguntas disponibles.</p>';
  const resultado=estado.resultado,seleccion=resultado?.tipo;
  return `<section class="cp-practica"><p class="cp-kicker">PRÁCTICA CONTINUA · ${estado.respondidas} RESPUESTAS</p>
   <h4 tabindex="-1">¿Cómo puede clasificarse el ciclo de <i>${esc(nombre(p.id))}</i>?</h4>
   <p>Elegí una opción. Las respuestas incorrectas vuelven después de otras preguntas.</p>
   <div class="cp-opciones" role="group" aria-label="Tipo de ciclo">
   ${gruposCiclos.filter(g=>g.id!=='libre').map(g=>`<button type="button" data-cp-respuesta="${g.id}" ${resultado?'disabled':''} ${seleccion===g.id?'aria-pressed="true"':''}>${esc(g.titulo)}</button>`).join('')}</div>
   ${resultado?`<div class="cp-feedback ${resultado.correcto?'correcto':'incorrecto'}" role="status" tabindex="-1"><strong>${resultado.correcto?'Correcto':'Para repasar: '+esc(titulos[p.tipo])}</strong><p>${esc(p.descripcion)}</p>${p.nota?'<p>'+esc(p.nota)+'</p>':''}<small>${esc(p.fuente)}</small></div>
    <button type="button" class="cp-siguiente" data-cp="siguiente">Siguiente pregunta</button>`:''}
   <p class="cp-guardado">${guardado?'Las respuestas pendientes se guardan en este navegador.':'No se pudo confirmar el guardado en este navegador.'}</p></section>`;
 }
 function render(){panel.innerHTML=cabecera()+(modo==='leer'?lectura():practica())}
 panel.addEventListener('click',e=>{
  const ficha=e.target.closest('[data-cp-ficha]');
  if(ficha){abrirFicha(ficha.dataset.cpFicha);return}
  const respuesta=e.target.closest('[data-cp-respuesta]');
  if(respuesta){estado=responderCiclo(estado,respuesta.dataset.cpRespuesta);guardar();render();panel.querySelector('.cp-feedback')?.focus?.();return}
  const boton=e.target.closest('[data-cp]');if(!boton)return;
  if(boton.dataset.cp==='siguiente'){
   estado=seguirCiclos(estado);guardar();render();panel.querySelector('.cp-practica h4')?.focus?.();return;
  }
  if(['leer','practicar'].includes(boton.dataset.cp)){modo=boton.dataset.cp;render();panel.scrollTop=0;panel.querySelector(`[data-cp="${modo}"]`)?.focus()}
 });
 return {abrir(){render();panel.scrollTop=0}};
}
