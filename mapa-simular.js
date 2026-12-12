import {icon} from './mapa-icones.js';
import {sistemas,resolverCaso} from './mapa-simular-datos.js';
import {dibujoCaso} from './mapa-simular-arte.js';
import {dibujoHuesped} from './mapa-simular-huesped.js';

// La consigna es independiente del reproductor. La hipótesis solo se conserva
// al comparar entradas del mismo experimento y nunca se escribe en la ficha.
export function crearSimulador({dialog,tema,datos,arteCurso,animar,inicio,alCambiar,verEscena}){
 const grupos=datos.grupos||sistemas[tema];
 let detener;
 function limpiar(){detener?.();detener=null}
 const dibujo=tema==='chagas'?dibujoCaso:dibujoHuesped;
 const zona=document.createElement('section');
 zona.className='si-zona';
 zona.setAttribute('aria-label','Simulador de casos');
 const pantalla=dialog.querySelector('.ra-pantalla'),normal=dialog.querySelector('.ra-cuerpo');
 const botones=(arr,k)=>arr.map((s,i)=>'<button data-'+k+'="'+i+'" aria-pressed="false">'+s+'</button>').join('');
 zona.innerHTML=`
 <div class="si-ejes" role="group" aria-label="Elegí qué explorar">${botones(grupos.map(g=>g.nombre),'eje')}</div>
 <div class="si-cuerpo">
  <div class="si-panel">
   <div class="si-variable">
    <strong></strong>
    <div class="si-entradas" role="group" aria-label="Condición del caso"></div>
   </div>
   <div class="si-visor">
    <div class="si-caso"><div class="si-dibujo"></div><div><b></b><p></p></div></div>
    <div class="si-escena"></div>
   </div>
   <div class="si-ruta"></div>
  </div>
  <div class="si-modelo">
   <strong>Tu hipótesis</strong>
   <h3 id="si-pregunta"></h3>
   <p class="si-pista" hidden></p>
   <div class="si-elegir" role="group" aria-labelledby="si-pregunta"></div>
   <div role="status" aria-atomic="true" class="si-respuesta"></div>
   <div class="si-acciones">
    <button data-si="reiniciar">${icon('undo')}Otra hipótesis</button>
    <button data-si="probar">Otro caso ${icon('play')}</button>
   </div>
  </div>
 </div>`;
 normal.before(zona);
 const $=s=>zona.querySelector(s);
 const marcar=(k,v)=>zona.querySelectorAll('[data-'+k+']').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset[k])===v));
 let eje=Number.isInteger(inicio?.eje)&&grupos[inicio.eje]?inicio.eje:0;
 let entrada=Number.isInteger(inicio?.caso)&&grupos[eje].casos[inicio.caso]?inicio.caso:0;
 let opcion=null,previa=null;
 function iniciar(){
  const grupo=grupos[eje];
  marcar('eje',eje);
  $('.si-variable strong').textContent=grupo.variable;
  $('.si-entradas').innerHTML=botones(grupo.casos.map(c=>c.entrada),'entrada');
  $('#si-pregunta').textContent=grupo.pregunta;
  $('.si-elegir').innerHTML=botones(grupo.opciones.map((o,i)=>'<i>'+String.fromCharCode(65+i)+'</i><span>'+o+'</span>'),'opcion');
 }
 function presentar(){
  const grupo=grupos[eje],caso=grupo.casos[entrada],r=resolverCaso(grupo,entrada,opcion);
  const movimiento=animar();
  zona.classList.toggle('si-quieta',!movimiento);
  marcar('entrada',entrada);marcar('opcion',opcion);
  $('.si-caso b').textContent=caso.entrada;
  $('.si-caso p').textContent=caso.pista;
  // La escena general muestra una exposición. No reproducirla como si la
  // barrera hubiese fallado ni atribuir una entrada cutánea al ojo.
  const cine=!!r&&!['sana','barrera','ojo'].includes(caso.clave);
  $('.si-pista').hidden=!cine;
  $('.si-pista').textContent=cine?caso.pista:'';
  $('.si-caso').hidden=cine;
  $('.si-escena').hidden=!cine;
  limpiar();
  const arte=$('.si-dibujo');
  if(!cine&&arteCurso){
   const lienzo=document.createElement('canvas');
   lienzo.width=640;lienzo.height=480;lienzo.setAttribute('aria-hidden','true');
   arte.replaceChildren(lienzo);
   detener=arteCurso.dibujarEntrada(lienzo,caso,datos,movimiento,dialog.querySelector('.ra-cab img'));
  }else arte.innerHTML=cine?'':dibujo(caso.clave,movimiento);
  const anterior=previa&&previa!==caso?'<small>Antes · '+previa.entrada+' → '+previa.salida+'</small>':'';
  const ruta=r?r.ruta:[caso.entrada,'¿Qué cambia?','¿Qué pasa?'];
  $('.si-ruta').innerHTML='<div class="si-flecha'+(r?' si-resuelta':'')+'">'+ruta.map(v=>'<b>'+v+'</b>').join('<i aria-hidden="true"></i>')+'</div>'+anterior;
  for(const b of zona.querySelectorAll('[data-opcion]')){
   const i=Number(b.dataset.opcion);
   b.classList.toggle('si-acierto',!!r&&i===caso.correcta);
   b.classList.toggle('si-error',!!r&&i===opcion&&!r.acierto);
   b.querySelector('i').textContent=r&&i===caso.correcta?'✓':String.fromCharCode(65+i);
  }
  const respuesta=$('.si-respuesta');
  respuesta.classList.toggle('si-aviso',!!r&&!r.acierto);
  respuesta.innerHTML=r?
   '<b>'+(r.acierto?'Tu hipótesis encaja':r.parcial?'Primer paso correcto. Falta el seguimiento':previa?'La hipótesis no encaja acá':'Revisá este paso')+'</b><p>'+r.detalle+'</p>'+
    (cine?'':'<button data-si="contexto">Ver la vía habitual '+icon('play')+'</button>'):
   '<p>Elegí una respuesta. Después cambiá la condición de arriba para poner a prueba la misma hipótesis.</p>';
  $('[data-si=reiniciar]').hidden=!r;
  alCambiar(caso.escena,cine,caso.clave);
 }
 zona.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if(!b)return;
  const d=b.dataset;
  if(d.eje!==undefined){
   if(eje===+d.eje)return;
   eje=+d.eje;entrada=0;opcion=previa=null;iniciar();
  }else if(d.entrada!==undefined){
   if(+d.entrada===entrada)return;
   previa=opcion===null?null:grupos[eje].casos[entrada];entrada=+d.entrada;
  }else if(d.opcion!==undefined){
   if(opcion===+d.opcion)return;
   opcion=+d.opcion;previa=null;
  }else if(d.si==='reiniciar'){
   opcion=previa=null;$('.si-elegir button').focus({preventScroll:true});
  }else if(d.si==='probar'){
   opcion=previa=null;
   if(++entrada===grupos[eje].casos.length){entrada=0;eje=(eje+1)%grupos.length;iniciar()}
  }else if(d.si==='contexto'){
   verEscena(grupos[eje].casos[entrada].escena);return;
  }else return;
  presentar();
 });
 iniciar();
 const activar=activo=>{
  zona.hidden=!activo;
  normal.hidden=activo;
  dialog.querySelector('.ra-pasos').hidden=activo;
  if(activo){$('.si-escena').append(pantalla);presentar()}
  else{limpiar();normal.prepend(pantalla)}
 };
 activar.cerrar=limpiar;
 return activar;
}
