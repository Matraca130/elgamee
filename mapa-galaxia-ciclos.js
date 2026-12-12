// El editor reconstruye el plano al confirmar. Leemos los cambios antes y
// después del mismo evento, sin tocar el modelo ni medir la geometría.
const quieto=matchMedia('(prefers-reduced-motion: reduce), (forced-colors: active), (prefers-contrast: more)');
const tablero=document.getElementById('board');
const activo=()=>!document.hidden&&!quieto.matches&&tablero?.matches('.fx-active.fx-cosmos:not(.fx-hidden)');
const flechas='.bc-trazos > path[marker-end]';
const pendientes=new WeakMap();
const limite=12;
let limpiar=()=>{};

function antes(e){
 const dlg=e.target.closest?.('#bio-ciclo[open]');
 if(!dlg||!activo()||dlg.querySelector('.bc-repaso'))return;
 let accion;
 if(e.type==='submit'&&e.target.matches('.bc-entrada'))accion='sumar';
 if(e.type==='change'&&e.target.matches('input[data-campo]')&&
    (e.target.dataset.campo!=='title'||e.target.value.trim()))accion='editar';
 if(e.type==='click'){
  const b=e.target.closest('button:enabled');
  if(['usar','todos','cerrar','aplicar'].includes(b?.dataset.bc))accion=b.dataset.bc;
  if(b?.dataset.etapa&&dlg.querySelector('[data-bc=conectar][aria-pressed=true]'))accion='unir';
 }
 if(!accion)return;
 pendientes.set(e,{dlg,accion,previas:dlg.querySelectorAll(flechas).length,
  cerrado:!!dlg.querySelector('.bc-estado.cerrado'),
  etapas:new Set(Array.from(dlg.querySelectorAll('[data-etapa]'),b=>b.dataset.etapa))});
}

function despues(e){
 const previo=pendientes.get(e);
 if(!previo)return;
 const {dlg,accion,etapas,previas,cerrado}=previo;
 const svg=dlg.querySelector('.bc-trazos');
 if(!activo()||!dlg.open||!svg||!dlg.querySelector('.bc-entrada'))return;
 const plantilla=accion==='aplicar';
 if(plantilla&&dlg.querySelector('[data-bc=deshacer]:disabled'))return;
 const estado=dlg.querySelector('.bc-estado.cerrado');
 const cierre=estado&&(!cerrado||plantilla);
 const editar=accion==='editar';
 const rutas=dlg.querySelectorAll(editar?flechas+'[marker-end="url(#bc-foco)"]':flechas);
 // El modelo añade las nuevas flechas al final, también al intercalar etapas.
 const desde=editar||cierre||plantilla?0:previas;
 const trazos=Array.from(rutas).slice(Math.max(desde,rutas.length-limite));
 const actual=dlg.querySelector('[data-etapa][aria-pressed=true]');
 const nuevas=editar?[actual]:Array.from(dlg.querySelectorAll('[data-etapa]'))
  .filter(b=>plantilla||!etapas.has(b.dataset.etapa)).slice(-limite);
 if(!trazos.length&&!nuevas.length)return;
 limpiar();

 const crear=tipo=>document.createElementNS(svg.namespaceURI,tipo);
 const capa=crear('g'),marcas=[];
 capa.setAttribute('class','gc-rastro');
 const paso=Math.min(220,950/Math.max(1,trazos.length-1));
 trazos.forEach((flecha,i)=>{
  const grupo=crear('g');
  grupo.style.setProperty('--gc-demora',i*paso+'ms');
  for(const tipo of ['halo','cola','estrella']){
   const luz=crear('path');
   luz.setAttribute('class','gc-'+tipo);
   luz.setAttribute('pathLength','1');
   luz.setAttribute('d',flecha.getAttribute('d'));
   grupo.append(luz);
  }
  capa.append(grupo);
 });
 if(trazos.length)svg.append(capa);
 function iluminar(el,demora){
  if(!el)return;
  el.style.setProperty('--gc-demora',demora+'ms');
  el.classList.add('gc-encendida');
  marcas.push(el);
 }
 nuevas.forEach((b,i)=>iluminar(b,i*paso));
 if(cierre){
  const llegada=(trazos.length-1)*paso+320;
  iluminar(estado,llegada);
  iluminar(dlg.querySelector('.bc-orbita'),llegada);
 }
 const pausa=new MutationObserver(()=>{if(!activo())limpiar()});
 limpiar=()=>{
  clearTimeout(fin);
  pausa.disconnect();
  dlg.removeEventListener('close',limpiar);
  capa.remove();
  for(const b of marcas){
   b.classList.remove('gc-encendida');
   b.style.removeProperty('--gc-demora');
  }
  limpiar=()=>{};
 };
 pausa.observe(tablero,{attributes:true,attributeFilter:['class']});
 dlg.addEventListener('close',limpiar);
 const fin=setTimeout(limpiar,1900);
}

// La carga del libro puede aplazar la creación del diálogo.
for(const evento of ['submit','click','change']){
 document.addEventListener(evento,antes,true);
 document.addEventListener(evento,despues);
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)limpiar()});
quieto.addEventListener('change',()=>limpiar());
