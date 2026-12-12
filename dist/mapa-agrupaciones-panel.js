import {icon} from './mapa-icones.js';
import {crearSesion,consignasActivas,colocar,completa,corregir} from './mapa-agrupaciones.js';

const filtros={extras:'Con extras',parasitos:'Parásitos',virus:'Virus',todas:'Todas'};
const letra=i=>i?'B':'A';
const resultados=s=>s.rondas.flatMap(r=>r.resultado||[]);
const nombres=(r,ids)=>ids.map(id=>r.tarjetas.find(t=>t.id===id).nombre).join(', ');
const contar=r=>r.grupos.reduce((n,g)=>n+g.cantidad-r.respuestas[g.id].length,0);
const pregunta=g=>g.cantidad+' '+g.titulo;
const titulo=s=>s[0].toUpperCase()+s.slice(1);
const boton=(accion,texto,clase='')=>`<button type="button" data-ag="${accion}" class="${clase}">${texto}</button>`;

// La sesión vive en el catálogo. No escribe en las fichas ni acredita «Lo sé».
export function agrupaciones({panel,barra,plan,total,parciales}){
 const sesiones=new Map();
 let filtro='extras',sesion,arrastre;
 const actual=()=>sesion.rondas[sesion.indice];
 const $=sel=>panel.querySelector(sel);
 function abrir(tipo=filtro,reinicio=false,repetir=null){
  filtro=tipo;
  const banco=plan();
  barra.innerHTML=Object.entries(filtros).map(([id,label])=>{
   const n=consignasActivas(banco,id).length;
   return `<button type="button" data-serie="${id}" aria-pressed="${id===tipo}">${label}<small>${n}</small></button>`;
  }).join('');
  const clave=consignasActivas(banco,tipo).map(g=>g.id).join('|');
  const previa=sesiones.get(tipo);
  if(!reinicio&&previa?.clave===clave)sesion=previa;
  else{
   sesion={...crearSesion(banco,tipo,Math.random,repetir),clave,repitiendo:!!repetir};
   sesiones.set(tipo,sesion);
  }
  render();
 }
 barra.onclick=e=>{
  const btn=e.target.closest('[data-serie]');
  if(!btn)return;
  abrir(btn.dataset.serie);
  barra.querySelector('[aria-pressed=true]').focus({preventScroll:true});
 };
 function casilla(r,g,i){
  const ids=r.respuestas[g.id],evaluacion=r.resultado?.[i];
  const estado=evaluacion?evaluacion.acierto?'acierto':'fallo':r.activa===g.id?'activa':'';
  const n=evaluacion?evaluacion.bien.length:ids.length;
  const accion=`<span class="ag-letra">${letra(i)}</span><strong>${titulo(g.titulo)}</strong>
   <span class="ag-cuenta">${evaluacion?icon(evaluacion.acierto?'check':'close'):''}${n}/${g.cantidad}</span>`;
  const cabecera=evaluacion?`<div class="ag-encabezado">${accion}</div>`:
   `<button type="button" class="ag-encabezado" aria-pressed="${r.activa===g.id}" aria-label="Elegir ${pregunta(g)}" data-elegir="${g.id}">${accion}</button>`;
  const espacios=Array.from({length:g.cantidad},(_,j)=>{
   if(!ids[j])return `<span class="ag-espacio">${evaluacion?'Sin responder':icon('plus')}</span>`;
   const id=ids[j],nombre=nombres(r,[id]);
   if(evaluacion){
    const bien=evaluacion.bien.includes(id);
    return `<span class="ag-asignada ${bien?'bien':'mal'}">${icon(bien?'check':'close')}${nombre}</span>`;
   }
   return `<button type="button" class="ag-asignada" data-tarjeta="${id}" aria-label="Quitar ${nombre} de ${g.titulo}">${nombre}${icon('close')}</button>`;
  }).join('');
  return `<section class="ag-caja ${estado}" data-destino="${g.id}" aria-label="${pregunta(g)}">
   ${cabecera}<div class="ag-huecos">${espacios}</div>
   ${evaluacion?explicacion(r,g,evaluacion):''}</section>`;
 }
 function explicacion(r,g,evaluacion){
  const {acierto,mal,bien,faltan}=evaluacion;
  const errores=mal.map(id=>{
   const otra=r.grupos.find(x=>x.nombres.some(n=>n.id===id));
   return `<p class="ag-error"><b>${nombres(r,[id])}</b> ${otra?'va en '+otra.titulo:'no figura entre las respuestas de esta consigna'}.</p>`;
  }).join('');
  const otras=acierto?g.nombres.map(n=>n.id).filter(id=>!bien.includes(id)):faltan;
  const faltantes=g.cantidad-bien.length;
  const opciones=otras.map(id=>nombres(r,[id]));
  const lista=new Intl.ListFormat('es',{type:'disjunction'}).format(opciones);
  const ayuda=acierto?`También podías elegir <b>${lista}</b>.`:
   faltantes===1?`Podés completar el grupo con <b>${lista}</b>.`:
   `Elegí ${faltantes} entre <b>${new Intl.ListFormat('es').format(opciones)}</b>.`;
  return `<div class="ag-devolucion">
   ${acierto?'<strong>Grupo correcto</strong>':errores}
   ${otras.length?`<p>${ayuda}</p>`:''}
   ${g.nota?`<p>${g.nota}</p>`:''}
   <small>${g.fuente}</small></div>`;
 }
 function mazo(r){
  const retratos=r.tarjetas.every(t=>t.imagen);
  const cartas=r.tarjetas.map(t=>{
   const num=r.grupos.findIndex(g=>r.respuestas[g.id].includes(t.id)),asignada=num!==-1;
   const label=asignada?'Quitar '+t.nombre:r.activa?'Agregar '+t.nombre+' a '+r.grupos.find(g=>g.id===r.activa).titulo:t.nombre;
   return `<button type="button" class="ag-tarjeta" data-tarjeta="${t.id}"
    aria-pressed="${asignada}" aria-label="${label}">
     ${retratos?`<img alt="" draggable="false" width="46" height="46" src="./${t.imagen}">`:''}
     <span>${t.nombre}</span>${asignada?`<b>${letra(num)}</b>`:''}
    </button>`;
  }).join('');
  return `<section class="ag-mazo" data-destino="" aria-label="Tarjetas">
    <div class="ag-sub"><h4>Tarjetas</h4>${boton('vaciar','Vaciar grupos','ag-vaciar')}</div>
    <div class="ag-cartas">${cartas}</div>
   </section>`;
 }
 function resumen(res){
  const fallos=res.filter(x=>!x.acierto),correctos=res.length-fallos.length;
  const filas=sesion.rondas.flatMap(r=>r.grupos.map((g,i)=>{
   const ev=r.resultado[i];
   return `<li class="${ev.acierto?'bien':'mal'}">${icon(ev.acierto?'check':'close')}<span>${titulo(g.titulo)}</span><b>${ev.bien.length}/${g.cantidad}</b></li>`;
  })).join('');
  return `<div class="ag-scroll"><div class="ag-fin">
   <p class="ag-ronda">${sesion.repitiendo?'Reintento':'Sesión'} · ${filtros[filtro]}</p>
   <h3 tabindex="-1">${res.length===1?(correctos?'Grupo correcto':'Grupo para repasar'):`${correctos} de ${res.length} grupos correctos`}</h3>
   <ul>${filas}</ul></div></div>
   <div class="ag-pie">${boton('otra',icon('cycle')+'Nueva sesión',fallos.length?'':'ag-primario')}
   ${fallos.length?boton('fallos','Repetir errores · '+fallos.length,'ag-primario'):''}</div>`;
 }
 function render(foco){
  limpiar();
  const r=actual(),res=resultados(sesion);
  total(res.length,sesion.total,sesion.total===1?'grupo corregido':'grupos corregidos');
  if(!sesion.total){
   panel.innerHTML=`<div class="ag-fin"><h3>Sin consignas activas</h3><p>Podés incluir preguntas desde Parciales o elegir otra serie.</p>${boton('parciales','Ir a Parciales','ag-primario')}</div>`;
   return;
  }
  if(!r)panel.innerHTML=resumen(res);
  else{
   const revisada=!!r.resultado,restan=contar(r),ultimo=sesion.indice===sesion.rondas.length-1;
   const aciertos=r.resultado?.filter(x=>x.acierto).length;
   const instruccion=r.grupos.length===1?'Armá el grupo':'Armá los grupos';
   const encabezado=revisada?(aciertos===r.grupos.length?'¡Todo correcto!':'Revisá tu respuesta'):instruccion;
   const ayuda=revisada?'La corrección usa las respuestas del banco de Parciales.':
    'Tocá las tarjetas para llenar el grupo resaltado o arrastralas al que corresponda. Sobran nombres.';
   const acciones=revisada?boton('siguiente',ultimo?'Ver resultado':'Siguiente ronda','ag-primario'):
    boton('revelar','Ver solución')+`<button type="button" class="ag-primario" data-ag="corregir" ${restan?'disabled':''}>${icon('check')}Corregir</button>`;
   panel.innerHTML=`<div class="ag-scroll">
    <div class="ag-ronda">${sesion.repitiendo?'Reintento · ':''}Ronda ${sesion.indice+1} de ${sesion.rondas.length}</div>
    <h3 tabindex="-1">${encabezado}</h3><p class="ag-ayuda">${ayuda}</p>
    <div class="ag-cajas">${r.grupos.map((g,i)=>casilla(r,g,i)).join('')}</div>
    ${revisada?'':mazo(r)}
   </div>
   <div class="ag-pie"><span role="status">${revisada?`${aciertos}/${r.grupos.length} ${r.grupos.length===1?'correcto':'correctos'}`:
    restan?`Falta${restan===1?'':'n'} ${restan} tarjeta${restan===1?'':'s'}`:'Listo para corregir'}</span>${acciones}</div>`;
  }
  if(foco)$(foco)?.focus({preventScroll:true});
 }
 function mover(id,destino,foco){
  const r=actual();
  if(!r||r.resultado)return;
  const scroll=$('.ag-scroll').scrollTop;
  if(destino===null&&!r.grupos.some(g=>r.respuestas[g.id].includes(id)))return;
  if(!colocar(r,id,destino)){
   $('.ag-pie [role=status]').textContent='Para cambiar una tarjeta, quitá primero la que querés reemplazar.';
   return;
  }
  render(foco);
  $('.ag-scroll').scrollTop=scroll;
 }
 panel.onclick=e=>{
  const r=actual(),btn=e.target.closest('button'),accion=btn?.dataset.ag;
  if(accion==='parciales')return parciales();
  if(accion==='otra'||accion==='fallos'){
   const repetir=accion==='fallos'?resultados(sesion).filter(x=>!x.acierto).map(x=>x.id):null;
   abrir(filtro,true,repetir);$('h3').focus({preventScroll:true});return;
  }
  if(!r)return;
  if(accion==='siguiente'&&r.resultado){sesion.indice++;render('h3');return}
  if(r.resultado)return;
  if(accion==='corregir'||accion==='revelar'){
   if(corregir(r,accion==='revelar'))render('h3');
   return;
  }
  if(accion==='vaciar'){
   for(const g of r.grupos)r.respuestas[g.id]=[];
   r.activa=r.grupos[0].id;render('[data-ag="vaciar"]');return;
  }
  const id=btn?.dataset.tarjeta;
  if(id){
   const asignada=r.grupos.some(g=>r.respuestas[g.id].includes(id));
   if(!asignada&&completa(r)){
    $('.ag-pie [role=status]').textContent='Quitá una tarjeta para elegir otra.';return;
   }
   mover(id,asignada?null:r.activa,`.ag-mazo [data-tarjeta="${id}"]`);
   return;
  }
  const destino=e.target.closest('[data-destino]')?.dataset.destino;
  if(destino){
   const g=r.grupos.find(q=>q.id===destino);
   if(r.respuestas[destino].length===g.cantidad){
    $('.ag-pie [role=status]').textContent='Grupo lleno. Tocá una tarjeta para quitarla.';return;
   }
   const scroll=$('.ag-scroll').scrollTop;
   r.activa=destino;render(`[data-elegir="${destino}"]`);$('.ag-scroll').scrollTop=scroll;
  }
 };
 // La captura se mantiene en el botón para conservar el clic normal.
 // Tras superar el umbral, el destino se lee bajo el puntero, incluso si
 // la tarjeta de origen está en otro grupo o dentro de una zona con scroll.
 let evitarClick=false;
 function limpiar(){
  if(!arrastre)return;
  arrastre.fantasma?.remove();
  arrastre.btn.classList.remove('ag-origen');
  arrastre.zona?.classList.remove('ag-sobre');
  arrastre=null;
 }
 const debajo=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.ag-practica [data-destino]');
 panel.onpointerdown=e=>{
  evitarClick=false;
  const btn=e.target.closest('[data-tarjeta]');
  if(!btn||e.button!==0||!e.isPrimary)return;
  limpiar();
  arrastre={btn,id:btn.dataset.tarjeta,puntero:e.pointerId,x:e.clientX,y:e.clientY};
  btn.setPointerCapture(e.pointerId);
 };
 panel.onpointermove=e=>{
  const a=arrastre;
  if(a?.puntero!==e.pointerId)return;
  if(!a.fantasma){
   if(Math.hypot(e.clientX-a.x,e.clientY-a.y)<6)return;
   a.fantasma=document.createElement('span');
   a.fantasma.className='ag-fantasma';
   a.fantasma.textContent=nombres(actual(),[a.id]);
   panel.append(a.fantasma);
   a.btn.classList.add('ag-origen');
  }
  a.fantasma.style.transform=`translate3d(${e.clientX}px,${e.clientY}px,0) translate(-50%,-120%)`;
  const scroll=$('.ag-scroll'),box=scroll.getBoundingClientRect();
  if(e.clientY<box.top+42)scroll.scrollTop-=17;
  else if(e.clientY>box.bottom-42)scroll.scrollTop+=17;
  const zona=debajo(e);
  if(zona!==a.zona){
   a.zona?.classList.remove('ag-sobre');a.zona=zona;
   zona?.classList.add('ag-sobre');
  }
 };
 panel.onpointerup=e=>{
  if(e.pointerId!==arrastre?.puntero)return;
  const {id,fantasma,btn}=arrastre;
  const zona=debajo(e);
  limpiar();
  if(!fantasma)return;
  evitarClick=true;
  if(zona&&zona!==btn.closest('[data-destino]'))mover(id,zona.dataset.destino||null);
 };
 panel.onpointercancel=panel.onlostpointercapture=e=>{
  if(arrastre?.puntero===e.pointerId)limpiar();
 };
 panel.addEventListener('click',e=>{
  if(evitarClick&&e.detail){e.stopImmediatePropagation();e.preventDefault()}
  evitarClick=false;
 },true);
 return {abrir};
}
