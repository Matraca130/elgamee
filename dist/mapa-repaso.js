import {icon} from './mapa-icones.js';
import {personajes} from './mapa-estudio.js';
import {esRepaso,repasos,temaDeFicha} from './mapa-repaso-datos.js';

export function botonRepaso(p){
 const tema=temaDeFicha(p);
 if(!tema)return '';
 const titulo='Repaso animado de '+repasos[tema].titulo;
 return `<button type="button" class="ra-abrir" lang="es" data-repaso="${tema}" title="${titulo}" aria-label="${titulo}">${icon('play')}<span>Repaso animado</span></button>`;
}
export function accesosParciales(texto,grupo){
 const normalizar=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const palabras=normalizar(texto).trim().split(/\s+/);
 const temas=Object.entries(repasos).filter(([,d])=>{
  const fichas=d.imagenes.map(id=>personajes.get(id));
  const h=normalizar([d.titulo,d.especie,...fichas.map(f=>f.busqueda)].join(' '));
  return (!grupo||fichas.some(f=>f.grupo===grupo))&&palabras.every(t=>h.includes(t));
 });
 if(!temas.length)return '';
 return `<section class="ra-accesos" aria-label="Repasos animados">
  ${temas.map(([k,d])=>`<button type="button" data-repaso="${k}"><img alt="" width="62" height="62" src="./${personajes.get(d.portada).imagen}"><span><strong>${d.titulo}</strong>Repaso animado</span>${icon('play')}</button>`).join('')}
 </section>`;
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
export function abrirRepaso(tema){
 if(!esRepaso(tema)||document.getElementById('repaso-animado'))return;
 const d=repasos[tema],fin=duracion*d.escenas.length;
 const dialog=document.createElement('dialog');
 dialog.id='repaso-animado';dialog.lang='es';dialog.dataset.tema=tema;
 dialog.setAttribute('aria-labelledby','ra-titulo');
 dialog.innerHTML=`
 <div class="ra-cab">
  <img width="70" height="70" src="./${personajes.get(d.portada).imagen}" alt="">
  <div><h2 id="ra-titulo">${d.titulo}</h2><i>${d.especie}</i></div>
  <div class="ra-modo" role="group" aria-label="Modo de repaso">
   <button data-ra="ver" aria-pressed="true">${icon('play')}Animación</button>
   <button data-ra="practicar" aria-pressed="false">${icon('book')}Preguntame</button>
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
  </div>
 </div>
 <div class="ra-pasos" role="group" aria-label="Elegir escena">
  ${d.escenas.map((s,i)=>`<button data-paso="${i}">${s.nombre}</button>`).join('')}
 </div>
 <details><summary>Segundo parcial · 4 de 14 bloques <span>Fuentes</span></summary>
  <p>Banco de preguntas de Microbiología, UNLP, p. 1 y ${d.paginas.includes('–')?'pp.':'p.'} ${d.paginas}. El recuento incluye 12 comisiones y cuenta cada tema una vez por bloque. Los dibujos son esquemas sin escala.</p>
  ${d.fuentes.map(([t,url])=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('')}
 </details>`;
 document.body.append(dialog);
 const $=q=>dialog.querySelector(q),boton=id=>$('[data-ra="'+id+'"]');
 const canvas=$('canvas'),c=canvas.getContext('2d'),barra=$('input');
 const pasos=[...dialog.querySelectorAll('[data-paso]')];
 const reducido=matchMedia('(prefers-reduced-motion: reduce)');
 let tiempo=reducido.matches?duracion*.78:0,corriendo=!reducido.matches;
 let practica=false,revelado=false,actual=-1,dibujar,imagenes,frame,anterior;
 function controles(){
  const estado=corriendo?'Pausar':tiempo===fin?'Volver a reproducir':'Reproducir';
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
  canvas.setAttribute('aria-label',s.titulo+'. '+s.texto);
  boton('accion').hidden=!practica;
  boton('accion').textContent=pregunta?'Ver respuesta':actual===pasos.length-1?'Volver a practicar':'Siguiente pregunta';
  pasos.forEach((b,i)=>{
   b.textContent=practica?'Pregunta '+(i+1):d.escenas[i].nombre;
   b.setAttribute('aria-pressed',i===actual);
  });
  boton('ver').setAttribute('aria-pressed',!practica);
  boton('practicar').setAttribute('aria-pressed',practica);
 }
 function pintar(){
  const {indice,t}=posicion(tiempo,pasos.length);
  if(actual!==indice){actual=indice;mostrar()}
  if(Math.abs(barra.valueAsNumber-tiempo)>.05)barra.value=tiempo;
  const dur=reloj(tiempo)+' / '+reloj(fin);
  if($('output').textContent!==dur){$('output').textContent=dur;barra.setAttribute('aria-valuetext',dur)}
  if(!dibujar||!c||practica&&!revelado)return;
  const escala=Math.min(3,Math.max(1,(canvas.clientWidth/800)*Math.max(1.5,devicePixelRatio||1)));
  const ancho=Math.round(800*escala);
  if(canvas.width!==ancho){canvas.width=ancho;canvas.height=Math.round(380*escala)}
  c.setTransform(canvas.width/800,0,0,canvas.height/380,0,0);
  dibujar(c,tema,indice,t,imagenes);
 }
 function tick(ahora){
  if(!dialog.open||!corriendo)return;
  tiempo=Math.min(fin,tiempo+Math.min(100,ahora-anterior)/1000);
  anterior=ahora;pintar();
  if(tiempo>=fin){correr(false);return}
  frame=requestAnimationFrame(tick);
 }
 function correr(si){
  cancelAnimationFrame(frame);corriendo=si&&!practica;
  controles();anterior=performance.now();
  if(corriendo&&dibujar)frame=requestAnimationFrame(tick);
 }
 function ir(i,iniciar=false){
  const estatico=practica||(reducido.matches&&!iniciar);
  tiempo=duracion*(i+(estatico ? .78 : 0));
  revelado=false;actual=-1;pintar();correr(iniciar);
 }
 function modo(juego){
  if(juego===practica)return;
  practica=juego;ir(juego?0:actual,!juego&&!reducido.matches);
 }
 boton('cerrar').onclick=()=>dialog.close();
 boton('ver').onclick=()=>modo(false);
 boton('practicar').onclick=()=>modo(true);
 boton('accion').onclick=()=>{
  if(!revelado){revelado=true;mostrar();pintar()}
  else ir((actual+1)%pasos.length);
 };
 pasos.forEach((b,i)=>b.onclick=()=>ir(i,!practica&&!reducido.matches));
 boton('repetir').onclick=()=>ir(actual,true);
 boton('reproducir').onclick=()=>{
  if(tiempo===fin){tiempo=0;pintar()}
  correr(!corriendo);
 };
 barra.oninput=()=>{correr(false);tiempo=barra.valueAsNumber;pintar()};
 const pausar=()=>{if(document.hidden||reducido.matches)correr(false)};
 const tamano=new ResizeObserver(()=>{if(dialog.open&&!corriendo)pintar()});
 dialog.addEventListener('close',()=>{
  cancelAnimationFrame(frame);tamano.disconnect();document.removeEventListener('visibilitychange',pausar);
  reducido.removeEventListener('change',pausar);dialog.remove();
 },{once:true});
 dialog.showModal();pintar();controles();tamano.observe(canvas);
 document.addEventListener('visibilitychange',pausar);
 reducido.addEventListener('change',pausar);
 Promise.all([import('./mapa-repaso-arte.js'),Promise.all(d.imagenes.map(cargar))])
  .then(([arte,pares])=>{
   if(!dialog.open)return;
   if(!c)throw Error('Canvas');
   imagenes=Object.fromEntries(pares);dibujar=arte.cuadro;pintar();
   $('.ra-estado').hidden=true;boton('reproducir').disabled=false;correr(corriendo);
  }).catch(()=>{
   if(!dialog.open)return;
   correr(false);dibujar=null;
   $('.ra-estado').textContent='No se pudo cargar la animación. Podés repasar con el texto y las preguntas.';
   for(const el of dialog.querySelectorAll('.ra-mandos button,.ra-mandos input'))el.disabled=true;
  });
 return dialog;
}
