import {abrirPreguntas,botonPreguntas} from './mapa-preguntas.js?v=ia-1';
import {cargarFirma,cargarTema,entradas,destacados} from './mapa-curso-indice.js';
import {crearSimulador} from './mapa-simular.js?v=recorrido-1';
import {sistemas} from './mapa-simular-datos.js';
import {icon} from './mapa-icones.js';
import {personajes} from './mapa-estudio.js';
import {esRepaso,repasos,temaDeFicha} from './mapa-repaso-datos.js?v=recorrido-1';

export function botonRepaso(p){
 const tema=temaDeFicha(p);
 if(!tema)return '';
 const titulo='Simular y repasar '+(repasos[tema]||entradas.get(tema)).titulo;
 return `<button type="button" class="ra-abrir" lang="es" data-repaso="${tema}" title="${titulo}" aria-label="${titulo}">${icon('play')}<span>Simular</span></button>`;
}
export function accesosParciales(texto,grupo){
 const normalizar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const palabras=normalizar(texto).trim().split(/\s+/);
 const temas=destacados.filter(([id,titulo,,pista])=>{
  const d=entradas.get(id);
  const h=normalizar([titulo,pista,d.titulo,...d.imagenes.map(f=>personajes.get(f).busqueda)].join(' '));
  return (!grupo||d.grupo===grupo)&&palabras.every(t=>h.includes(t));
 });
 if(!temas.length)return '';
 return `<section class="ra-destacados"><h3>Temas más repetidos</h3>
  <p>Banco de preguntas · 14 bloques del segundo parcial, 12 comisiones. Cada tema cuenta una vez por bloque.</p>
  <div class="ra-accesos" aria-label="Repasos animados">
  ${temas.map(([k,titulo,n,pista])=>`<button type="button" data-repaso="${k}"><img alt="" width="52" height="52" src="./${personajes.get(entradas.get(k).portada).imagen}"><span><strong>${titulo}</strong>${pista}</span><b>${n}/14</b></button>`).join('')}
 </div></section>`;
}

function fuentesTema(d){
 const n=d.destacado;
 const titulo=n?n[1]+' · '+n[2]+' de 14 bloques':'Segundo parcial · '+d.titulo;
 const nota=n?' El recuento de la p. 1 corresponde al tema «'+n[1]+'» en 12 comisiones. Cada bloque cuenta una vez.':'';
 return `<details><summary>${titulo} <span>Fuentes</span></summary>
  <p>GP Cursada, pp. ${d.guia}. Banco de preguntas de Microbiología, UNLP, consignas relacionadas (${d.banco}).${nota} Los casos son de práctica y los dibujos son esquemas sin escala.</p>
  ${d.fuentes.map(([t,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('')}
 </details>`;
}
export const duracion=8;
export function posicion(segundos,total=4){
 const valor=Math.max(0,Math.min(total*duracion,segundos));
 const indice=Math.min(total-1,Math.floor(valor/duracion));
 return {indice,t:valor/duracion-indice};
}
const reloj=s=>'0:'+String(Math.floor(s)).padStart(2,'0');
function cargar(id){
 return new Promise((resolve,reject)=>{
  const img=new Image();
  img.onload=()=>resolve([id,img]);img.onerror=reject;
  img.src='./'+personajes.get(id).imagen;
 });
}

// No abre fichas ni guarda resultados. Puede apilarse sobre el catálogo y al
// cerrar devuelve el foco al botón original, incluso en un mapa ya completado.
export function abrirRepaso(tema,inicio){
 if(!esRepaso(tema)||document.getElementById('repaso-animado'))return;
 const ficha=entradas.get(tema);
 const dialog=document.createElement('dialog');
 dialog.id='repaso-animado';dialog.lang='es';dialog.dataset.tema=tema;
 if(repasos[tema])return montar(dialog,tema,{...ficha,...repasos[tema]},null,inicio);
 dialog.dataset.grupo=ficha.grupo;
 dialog.setAttribute('aria-label',ficha.titulo);
 dialog.innerHTML='<div class="ra-cargando"><p role="status">Preparando '+ficha.titulo+'…</p><button>Cerrar</button></div>';
 document.body.append(dialog);
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.showModal();
 Promise.all([cargarTema(tema),import('./mapa-curso-arte.js')]).then(([data,arte])=>{
  if(!dialog.open)return;
  montar(dialog,tema,data,arte,inicio);
 }).catch(()=>{
  if(!dialog.open)return;
  dialog.innerHTML='<div class="ra-cargando"><p role="alert">No se pudo abrir este simulador. Revisá la conexión y volvé a intentarlo.</p><button>Cerrar</button></div>';
  dialog.querySelector('button').onclick=()=>dialog.close();
 });
 return dialog;
}
// Una variante elegida acompaña al usuario al pasar del simulador al relato.
// Nunca se altera el tema compartido ni el orden de las situaciones.
export function escenasDelCaso(d,inicio){
 // En los dos ciclos ilustrados, varios ejes comparten una misma escena y
 // hasta el primer caso puede diferir del relato general.
 const g=(d.grupos||sistemas[d.tema])?.[inicio?.eje],c=g?.casos[inicio?.caso];
 if(!c||c===d.escenas[c.escena].caso)return d.escenas;
 const escenas=d.escenas.slice();
 escenas[c.escena]={...escenas[c.escena],nombre:d.grupos?g.nombre:c.entrada,
  caso:c,titulo:c.entrada+' → '+c.salida,texto:c.razon,
  pregunta:c.pista.trim().endsWith('?')?c.pista:c.pista+' '+g.pregunta,
  respuesta:g.opciones[c.correcta].replace(/[.?!]+$/,'')+'. '+c.razon};
 return escenas;
}
function montar(dialog,tema,d,arteCurso,inicio){
 const originales=d;
 d={...d};
 const fin=duracion*d.escenas.length;
 dialog.setAttribute('aria-labelledby','ra-titulo');
 dialog.innerHTML=`
 <div class="ra-cab">
  <img width="70" height="70" src="./${personajes.get(d.portada).imagen}" alt="">
  <div><h2 id="ra-titulo">${d.titulo}</h2><i>${d.especie}</i></div>
  <div class="ra-modo" role="group" aria-label="Modo de repaso">
   <button data-ra="simular" aria-pressed="true">${icon('flow')}Simular</button>
   <button data-ra="ver" aria-pressed="false">${icon('play')}Animación</button>
   <button data-ra="practicar" aria-pressed="false">${icon('book')}Preguntame</button>
   ${botonPreguntas(tema)}
  </div>
  <button data-ra="cerrar" aria-label="Cerrar repaso">${icon('close')}</button>
 </div>
 <div class="ra-cuerpo">
  <div class="ra-pantalla">
   <canvas width="1600" height="760" role="img"></canvas>
   <div class="ra-estado" role="status">Cargando animación…</div>
   <div class="ra-mandos">
    <button data-ra="reproducir" disabled></button>
    <input type="range" min="0" max="${fin}" value="0" step="0.1" aria-label="Tiempo de la animación">
    <output></output>
    <button data-ra="repetir" aria-label="Repetir escena" title="Repetir escena">${icon('undo')}</button>
   </div>
  </div>
  <div class="ra-info">
   <div aria-live="polite" aria-atomic="true"><strong></strong><h3></h3><p></p></div>
   <button data-ra="accion" hidden></button>
   <button data-ra="contexto" hidden></button>
  </div>
 </div>
 <div class="ra-pasos" role="group" aria-label="Elegir escena">
  ${d.escenas.map((s,i)=>`<button data-paso="${i}">${s.nombre}</button>`).join('')}
 </div>
 ${fuentesTema(d)}`;
 if(!dialog.isConnected)document.body.append(dialog);
 const $=q=>dialog.querySelector(q),boton=id=>$('[data-ra="'+id+'"]');
 const canvas=$('canvas'),c=canvas.getContext('2d'),barra=$('input');
 const pasos=[...dialog.querySelectorAll('[data-paso]')];
 const reducido=matchMedia('(prefers-reduced-motion: reduce)');
 const animar=()=>!reducido.matches&&document.getElementById('board')?.classList.contains('fx-active')!==false;
 let tiempo=0,corriendo=false,simulando=true,escena=0,cine=false,clave='';
 let seleccion=null,habitual=false,individual=false;
 const limite=()=>individual?(escena+1)*duracion:fin;
 const relativo=()=>individual?tiempo-escena*duracion:tiempo;
 let practica=false,revelado=false,actual=-1,dibujar,imagenes,frame,anterior;
 function controles(){
  const estado=corriendo?'Pausar':tiempo>=limite()?'Volver a reproducir':'Reproducir';
  const b=boton('reproducir');
  b.innerHTML=icon(corriendo?'pause':'play');b.title=estado;b.setAttribute('aria-label',estado);
 }
 function mostrar(){
  const s=d.escenas[actual],pregunta=practica&&!revelado;
  dialog.classList.toggle('ra-pregunta',pregunta);
  $('.ra-pantalla').hidden=pregunta;
  $('.ra-mandos').hidden=practica;
  $('.ra-info strong').textContent=(practica?'Pregunta ':'Escena ')+(actual+1)+' de '+pasos.length;
  $('.ra-info h3').textContent=practica?s.pregunta:s.titulo;
  $('.ra-info p').hidden=pregunta;
  $('.ra-info p').textContent=practica?(revelado?s.respuesta:''):s.texto;
  const caso=s.caso?.oral?null:s.caso;
  canvas.setAttribute('aria-label',caso?[caso.entrada,caso.medio,caso.salida,caso.razon].join('. '):s.titulo+(/[.?!]$/.test(s.titulo)?' ':'. ')+s.texto);
  boton('contexto').hidden=!!arteCurso||!seleccion||simulando||practica;
  boton('contexto').textContent=habitual||actual!==escena?'Volver a mi caso':'Ver la vía habitual';
  boton('accion').hidden=!practica;
  boton('accion').textContent=pregunta?'Ver respuesta':actual===pasos.length-1?'Volver a practicar':'Siguiente pregunta';
  pasos.forEach((b,i)=>{
   b.textContent=practica?'Pregunta '+(i+1):d.escenas[i].nombre;
   b.setAttribute('aria-pressed',i===actual);
  });
  boton('simular').setAttribute('aria-pressed',simulando);
  boton('ver').setAttribute('aria-pressed',!practica&&!simulando);
  boton('practicar').setAttribute('aria-pressed',practica);
 }
 function pintar(){
  const {indice,t}=individual?{indice:escena,t:relativo()/duracion}:posicion(tiempo,pasos.length);
  if(actual!==indice){
   actual=indice;mostrar();
   if(animar()&&corriendo&&!simulando)canvas.animate?.([{opacity:.4},{opacity:1}],{duration:230,easing:'ease-out'});
  }
  if(simulando&&!cine)return;
  if(Math.abs(barra.valueAsNumber-relativo())>.05)barra.value=relativo();
  const dur=reloj(relativo())+' / '+reloj(individual?duracion:fin);
  if($('output').textContent!==dur){$('output').textContent=dur;barra.setAttribute('aria-valuetext',dur)}
  if(!dibujar||!c||practica&&!revelado)return;
  const escala=Math.min(3,Math.max(1,(canvas.clientWidth/800)*Math.max(1.5,devicePixelRatio||1)));
  const ancho=Math.round(800*escala);
  if(canvas.width!==ancho){canvas.width=ancho;canvas.height=Math.round(380*escala)}
  c.setTransform(canvas.width/800,0,0,canvas.height/380,0,0);
  dibujar(c,tema,indice,t,imagenes,simulando?clave:'',d);
 }
 function tick(ahora){
  if(!dialog.open||!corriendo)return;
  tiempo=Math.min(limite(),tiempo+Math.max(0,Math.min(100,ahora-anterior))/1000);
  anterior=ahora;pintar();
  if(tiempo>=limite()){correr(false);return}
  frame=requestAnimationFrame(tick);
 }
 function correr(si){
  cancelAnimationFrame(frame);corriendo=si&&!practica&&(!simulando||cine);
  controles();anterior=performance.now();
  if(corriendo&&dibujar)frame=requestAnimationFrame(tick);
 }
 function ir(i,iniciar=false){
  // Al ver el resultado de una condición, dejar su último cuadro visible
  // hasta que el alumno pida otra escena o abra la vía habitual.
  individual=simulando||(!arteCurso&&!practica&&!!d.escenas[i]?.caso);
  barra.max=individual?duracion:fin;
  const estatico=practica||(!animar()&&!iniciar);
  tiempo=duracion*(i+(estatico ? .97 : 0));
  revelado=false;actual=-1;pintar();correr(iniciar);
 }
 function pintarCaso(ctx,caso,t){
  if(!dibujar)return false;
  dibujar(ctx,tema,caso.escena,t,imagenes,caso.clave,d);
  return true;
 }
 const activar=crearSimulador({dialog,tema,datos:d,arteCurso,animar,inicio,duracion,pintarCaso,pausar:()=>correr(false),
 alCambiar:(i,visible,entrada,elegido)=>{
  clave=entrada;seleccion=elegido;habitual=false;
  d.escenas=escenasDelCaso(originales,seleccion);
  escena=i;cine=visible;ir(i,visible&&animar());
  if(visible&&animar())canvas.animate?.([{opacity:.48},{opacity:1}],{duration:250,easing:'ease-out'});
 },verEscena:i=>modo('ver',i,true)});
 function modo(nombre,desde,general=false){
  const juego=nombre==='practicar',sim=nombre==='simular';
  if(desde===undefined&&sim===simulando&&juego===practica)return;
  correr(false);practica=juego;simulando=sim;
  habitual=general;
  d.escenas=habitual?originales.escenas:escenasDelCaso(originales,seleccion);
  activar(sim);
  if(!sim)ir(desde??(!arteCurso&&seleccion?escena:juego?0:actual),!juego&&animar());
 }
 $('.pq-abrir').onclick=()=>{correr(false);abrirPreguntas(tema)};
 boton('contexto').onclick=()=>modo('ver',escena,!habitual&&actual===escena);
 boton('cerrar').onclick=()=>dialog.close();
 for(const id of ['simular','ver','practicar'])boton(id).onclick=()=>modo(id);
 boton('accion').onclick=()=>{
  if(!revelado){revelado=true;mostrar();pintar()}
  else ir((actual+1)%pasos.length);
 };
 pasos.forEach((b,i)=>b.onclick=()=>ir(i,!practica&&animar()));
 boton('repetir').onclick=()=>ir(actual,true);
 boton('reproducir').onclick=()=>{
  if(tiempo>=limite()){tiempo=individual?escena*duracion:0;pintar()}
  correr(!corriendo);
 };
 barra.oninput=()=>{correr(false);tiempo=barra.valueAsNumber+(individual?escena*duracion:0);pintar()};
 const pausar=()=>{if(document.hidden||reducido.matches)correr(false)};
 const tamano=new ResizeObserver(()=>{if(dialog.open&&!corriendo)pintar()});
 dialog.addEventListener('close',()=>{
  activar.cerrar?.();cancelAnimationFrame(frame);tamano.disconnect();document.removeEventListener('visibilitychange',pausar);
  reducido.removeEventListener('change',pausar);dialog.remove();
 },{once:true});
 barra.max=duracion;activar(true);
 if(inicio?.modo==='animacion')modo('ver',escena);
 if(!dialog.open)dialog.showModal();else boton('simular').focus({preventScroll:true});
 tamano.observe(canvas);
 document.addEventListener('visibilitychange',pausar);
 reducido.addEventListener('change',pausar);
 Promise.all([arteCurso||import('./mapa-repaso-arte.js?v=recorrido-1'),Promise.all(d.imagenes.map(cargar)),
  d.grupos?cargarFirma(d.paquete):null])
  .then(([arte,pares,firma])=>{
   if(!dialog.open)return;
   if(!c)throw Error('Canvas');
   imagenes=Object.fromEntries(pares);d.firma=firma?.firma;dibujar=arte.cuadro;pintar();
   $('.ra-estado').hidden=true;boton('reproducir').disabled=false;correr(corriendo);
  }).catch(()=>{
   if(!dialog.open)return;
   correr(false);dibujar=null;
   $('.ra-estado').textContent='No se pudo cargar la animación. Podés repasar con el texto y las preguntas.';
   for(const el of dialog.querySelectorAll('.ra-mandos button,.ra-mandos input'))el.disabled=true;
  });
 return dialog;
}
