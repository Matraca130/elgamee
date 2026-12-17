// Página de prueba: el mapa mental del juego sobre datos con forma de Axon.
// Carga el tema desde el adaptador, prepara el libro en una clave propia de
// localStorage (no toca los mapas del juego) y recién entonces arranca el editor.
// Cada vez que el editor guarda en esa clave, el adaptador lo envía a Axon.
import {transporteSimulado,transporteAxon,leerTemaAxon,libroDesdeAxon,origenAxon,guardarEnAxon} from './mapa-axon-adaptador.js';
import {transporteNavegador} from './mapa-axon-navegador.js';

const TEMA_DEMO='a0000000-0000-4000-8000-000000000001';
const params=new URLSearchParams(location.search);
const topicId=params.get('tema')||sessionStorage.getItem('axon-tema')||TEMA_DEMO;
const fuente=params.get('fuente')==='axon'?'axon':'simulado';
// Sin servidor (por ejemplo, publicada como página estática) el backend
// simulado corre dentro del navegador y guarda en localStorage.
const enNavegador=!!document.querySelector('meta[name="axon-sim-navegador"]');
sessionStorage.setItem('axon-tema',topicId);
// El editor trata cualquier ?query como un enlace profundo; se limpia antes de arrancarlo.
if(location.search)history.replaceState(null,'',location.pathname);

const CLAVE='axon-mapa-v1-'+topicId;
const META='axon-mapa-meta-v1-'+topicId;

const aviso=document.createElement('div');
aviso.id='axon-estado';
aviso.setAttribute('role','status');
aviso.style.cssText='position:fixed;left:12px;bottom:12px;z-index:9999;padding:6px 12px;border-radius:999px;'+
 'font:500 12px/1.4 system-ui,sans-serif;background:rgba(8,12,28,.88);color:#cfe;border:1px solid #2b3a5a;pointer-events:none';
const estado=(texto,tono='')=>{aviso.textContent=(fuente==='axon'?'Axon':'Axon simulado')+' · '+texto;aviso.style.color=tono==='error'?'#ff9fb0':'#cfe'};
document.body.append(aviso);
estado('cargando el tema…');

function crearTransporte(){
 if(fuente==='simulado')return enNavegador?transporteNavegador():transporteSimulado();
 // Conexión real: sólo con una configuración guardada a mano en este navegador.
 const cfg=JSON.parse(localStorage.getItem('axon-conexion')||'null');
 return transporteAxon(cfg||{});
}

const leerMeta=()=>{try{return JSON.parse(localStorage.getItem(META))||{}}catch{return {}}};
const escribirMeta=m=>localStorage.setItem(META,JSON.stringify(m));

let t,datos,ctx;
try{
 t=crearTransporte();
 datos=await leerTemaAxon(t,topicId);
 const meta=leerMeta();
 const local=localStorage.getItem(CLAVE);
 const doc=datos.guardado?.doc;
 // Un cambio local que no llegó a Axon gana sobre la copia del servidor.
 const pendienteLocal=local&&meta.pendiente;
 const libroBase=pendienteLocal?JSON.parse(local):doc?.libro??(local?JSON.parse(local):null);
 const espejoBase=pendienteLocal?meta.espejo??doc?.espejo??{}:doc?.espejo??meta.espejo??{};
 const armado=libroDesdeAxon(datos,{libro:libroBase,espejo:structuredClone(espejoBase)});
 ctx={topicId,axonIds:armado.axonIds,enlacesAxon:armado.enlacesAxon,padresAxon:origenAxon(datos).padres,
  espejo:armado.espejo,revision:datos.guardado?.revision??0};
 localStorage.setItem(CLAVE,JSON.stringify(armado.libro));
 escribirMeta({...meta,espejo:ctx.espejo,revision:ctx.revision,pendiente:!!pendienteLocal});
 document.title=datos.topic.name+' · Mapa mental · Axon';
 estado('tema cargado: '+datos.keywords.length+' palabras clave');
}catch(e){
 console.error(e);
 estado('no se pudo cargar el tema ('+e.message+')','error');
 throw e;
}

// ── Guardado a través del adaptador ──
let temporizador,enCurso=null,otraVez=false;
async function enviar(){
 if(enCurso){otraVez=true;return}
 const texto=localStorage.getItem(CLAVE);
 if(!texto)return;
 estado('guardando…');
 enCurso=(async()=>{
  try{
   const r=await guardarEnAxon(t,JSON.parse(texto),ctx);
   ctx.espejo=r.espejo;ctx.revision=r.revision;
   escribirMeta({espejo:r.espejo,revision:r.revision,pendiente:false});
   estado('guardado'+(r.cambios?' · '+r.cambios+(r.cambios===1?' cambio':' cambios')+' en Axon':''));
  }catch(e){
   console.error(e);
   escribirMeta({...leerMeta(),pendiente:true});
   estado(e.status===409?'otra pestaña guardó antes; recargá la página':'sin guardar en Axon ('+e.message+')','error');
  }finally{
   enCurso=null;
   if(otraVez){otraVez=false;programar()}
  }
 })();
}
function programar(){
 escribirMeta({...leerMeta(),pendiente:true});
 clearTimeout(temporizador);temporizador=setTimeout(enviar,1200);
}
const original=Storage.prototype.setItem;
Storage.prototype.setItem=function(clave,valor){
 original.call(this,clave,valor);
 if(this===localStorage&&clave===CLAVE)programar();
};
addEventListener('pagehide',()=>{if(temporizador){clearTimeout(temporizador);void enviar()}});
globalThis.axonMapa={datos,ctx,guardarAhora:enviar};

globalThis.ATLAS_MAPA_CLAVE=CLAVE;
await import('./mapa-mental.js?v=paineis-version-parciales-familias-pdf-orden-4-pdf-temas-2-objetivos-2-procesos-1-orbita-1-preguntas-ia-guia-4-lienzo-1');
await import('./mapa-galaxia-ciclos.js?v=espacio-1');
