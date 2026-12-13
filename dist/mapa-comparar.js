import {icon} from './mapa-icones.js';
import {resolverCaso} from './mapa-simular-datos.js';

// Comparar es otro intento con la misma hipótesis. El grupo de origen limita
// las opciones y nunca se modifica la selección del simulador.
export function compararCasos(grupo,entrada,otra,opcion){
 if(!Number.isInteger(entrada)||!Number.isInteger(otra)||entrada===otra)return null;
 const par=[entrada,otra].map(i=>{
  const respuesta=resolverCaso(grupo,i,opcion);
  if(!respuesta)return null;
  const estado=respuesta.acierto?'Encaja':respuesta.parcial?'Parcial':'No encaja';
  return {caso:grupo.casos[i],estado};
 });
 return par.every(Boolean)?par:null;
}

// Ambos lienzos usan el mismo instante de la escena, incluso al arrastrar.
export function cuadrosComparados(contextos,par,tiempo,pintarCaso){
 const t=Math.max(0,Math.min(1,tiempo));
 for(const [i,{caso}] of par.entries()){
  const c=contextos[i];
  if(!c)return false;
  c.setTransform(c.canvas.width/800,0,0,c.canvas.height/380,0,0);
  if(!pintarCaso(c,caso,t))return false;
 }
 return true;
}

export function crearComparador({zona,animar,pausar,pintarCaso,duracion}){
 const abrir=document.createElement('button');
 abrir.type='button';abrir.className='si-comparar';abrir.hidden=true;
 abrir.setAttribute('aria-haspopup','dialog');
 abrir.innerHTML=icon('split')+'Comparar casos';
 zona.querySelector('.si-acciones').before(abrir);
 let modal;
 function cerrar(){
  if(modal?.open)modal.close();
 }
 function actualizar({grupo,entrada,opcion,previa}){
  abrir.hidden=!resolverCaso(grupo,entrada,opcion);
  abrir.onclick=abrir.hidden?null:()=>{
   pausar();
   modal=comparador({grupo,entrada,opcion,previa,animar,pintarCaso,duracion});
   modal.addEventListener('close',e=>{if(modal===e.target)modal=null},{once:true});
   zona.append(modal);modal.showModal();
  };
 }
 return {actualizar,cerrar};
}

function comparador({grupo,entrada,opcion,previa,animar,pintarCaso,duracion}){
 const dialog=document.createElement('dialog');
 dialog.className='si-par';
 dialog.setAttribute('aria-labelledby','si-par-titulo');
 dialog.innerHTML=`
  <div class="si-par-cab">
   <div><span></span><h2 id="si-par-titulo">Comparar casos</h2></div>
   <button type="button" aria-label="Cerrar comparación" data-par="cerrar">${icon('close')}</button>
  </div>
  <p class="si-par-hipotesis">Tu hipótesis <b></b></p>
  <div class="si-par-opciones" role="group" aria-labelledby="si-par-instruccion">
   <span id="si-par-instruccion"></span>
  </div>
  <div class="si-par-casos" hidden>
   ${['Condición inicial','Segunda condición'].map(etiqueta=>`
    <article>
     <div><h3 aria-label="${etiqueta}"></h3><b></b></div>
     <canvas width="1600" height="760" aria-hidden="true"></canvas>
     <dl><div><dt>Qué cambia</dt><dd></dd></div><div><dt>Resultado</dt><dd></dd></div></dl>
    </article>`).join('')}
  </div>
  <p class="si-par-lectura" role="status" aria-atomic="true"></p>
  <div class="si-par-mandos" hidden>
   <button type="button" data-par="reproducir"></button>
   <input type="range" min="0" step="0.05" max="${duracion}" value="0" aria-label="Tiempo de ambos casos">
   <span></span>
   <button type="button" data-par="repetir" aria-label="Repetir ambos casos" title="Repetir ambos casos">${icon('undo')}</button>
  </div>
  <button type="button" data-par="reintentar" hidden>Volver a cargar las animaciones</button>`;
 const $=s=>dialog.querySelector(s);
 const boton=k=>$('[data-par="'+k+'"]');
 const alternativas=$('.si-par-opciones'),tarjetas=$('.si-par-casos'),mandos=$('.si-par-mandos');
 const barra=$('input'),reloj=$('.si-par-mandos span'),estado=$('.si-par-lectura'),reproducir=boton('reproducir');
 const contextos=Array.from(tarjetas.querySelectorAll('canvas'),c=>c.getContext('2d'));
 const movimiento=matchMedia('(prefers-reduced-motion: reduce)');
 let par,tiempo=0,frame=0,anterior=0;
 $('.si-par-cab span').textContent=grupo.nombre;
 $('.si-par-hipotesis b').textContent=grupo.opciones[opcion];
 $('#si-par-instruccion').textContent='Probá la hipótesis de «'+grupo.casos[entrada].entrada+'» con otra condición.';
 function pintar(){
  let listo=false;
  try{listo=cuadrosComparados(contextos,par,tiempo/duracion,pintarCaso)}
  catch{/* Los resultados siguen disponibles aunque falle el arte. */}
  mandos.hidden=!listo;boton('reintentar').hidden=listo;
  if(!listo){
   tarjetas.classList.add('si-par-texto');
   estado.textContent='Las animaciones todavía no están disponibles. Podés comparar los resultados escritos.';
   return false;
  }
  tarjetas.classList.remove('si-par-texto');
  if(Math.abs(barra.valueAsNumber-tiempo)>.025)barra.value=tiempo;
  const marca=tiempo.toFixed(1).replace('.',',')+' / '+duracion+' s';
  if(reloj.textContent!==marca){reloj.textContent=marca;barra.setAttribute('aria-valuetext',marca)}
  return true;
 }
 function correr(si){
  cancelAnimationFrame(frame);frame=0;
  const accion=si?'Pausar ambos casos':tiempo>=duracion?'Repetir comparación':'Reproducir ambos casos';
  reproducir.innerHTML=icon(si?'pause':'play');
  reproducir.title=accion;reproducir.setAttribute('aria-label',accion);
  if(si){anterior=performance.now();frame=requestAnimationFrame(tick)}
 }
 function tick(ahora){
  if(!dialog.open||document.hidden){correr(false);return}
  tiempo=Math.min(duracion,tiempo+Math.max(0,Math.min(100,ahora-anterior))/1000);
  anterior=ahora;
  if(!pintar()||tiempo>=duracion){correr(false);return}
  frame=requestAnimationFrame(tick);
 }
 function iniciar(mover){
  tiempo=mover?0:duracion;
  estado.textContent=par.map(({caso,estado})=>caso.entrada+'. '+estado+'. '+caso.medio+'. '+caso.salida+'.').join(' ');
  correr(pintar()&&mover);
 }
 function elegir(i){
  const resultados=compararCasos(grupo,entrada,i,opcion);
  if(!resultados)return;
  par=resultados;
  for(const b of alternativas.querySelectorAll('button'))b.setAttribute('aria-pressed',Number(b.dataset.otra)===i);
  tarjetas.hidden=false;
  par.forEach(({caso,estado},j)=>{
   const tarjeta=tarjetas.children[j],titulo=tarjeta.querySelector('h3'),veredicto=tarjeta.querySelector('b');
   titulo.textContent=caso.entrada;
   titulo.setAttribute('aria-label',(j?'Segunda condición. ':'Condición inicial. ')+caso.entrada);
   veredicto.textContent=estado;
   veredicto.classList.toggle('si-par-acierto',caso.correcta===opcion);
   const [medio,salida]=tarjeta.querySelectorAll('dd');
   medio.textContent=caso.medio;salida.textContent=caso.salida;
  });
  iniciar(animar());
 }
 grupo.casos.forEach((caso,i)=>{
  if(i===entrada)return;
  const b=document.createElement('button');
  b.type='button';b.dataset.otra=i;b.textContent=caso.entrada;
  b.setAttribute('aria-pressed','false');b.onclick=()=>elegir(i);
  alternativas.append(b);
 });
 boton('cerrar').onclick=()=>dialog.close();
 boton('repetir').onclick=()=>iniciar(true);
 boton('reintentar').onclick=()=>iniciar(animar());
 reproducir.onclick=()=>tiempo>=duracion?iniciar(true):correr(!frame);
 barra.oninput=()=>{tiempo=barra.valueAsNumber;correr(false);pintar()};
 const pausa=()=>{if(document.hidden||movimiento.matches)correr(false)};
 movimiento.addEventListener('change',pausa);
 document.addEventListener('visibilitychange',pausa);
 dialog.addEventListener('close',()=>{
  correr(false);document.removeEventListener('visibilitychange',pausa);
  movimiento.removeEventListener('change',pausa);dialog.remove();
 },{once:true});
 // Al cambiar de condición en el simulador ya se probó la misma hipótesis
 // en las dos. Una condición inédita requiere elegirla de forma explícita.
 if(previa)elegir(grupo.casos.indexOf(previa));
 return dialog;
}
