import {practicarLaminas} from './mapa-laminas.js';
import {entradas,cargarTema,temaPersonaje} from './mapa-curso-indice.js';
import {sistemas} from './mapa-simular-datos.js';
import {cursada} from './mapa-cursada.js';
import {bloquesDeCursada} from './mapa-bloques.js';
import {crearTrazo} from './mapa-digitar-arte.js';
import {detectarEscritura,interpretarEscritura,ejemplosEscritura} from './mapa-digitar-claves.js';
import {arteTermo} from './mapa-termos-arte.js?v=aulas-1';
import {icon} from './mapa-icones.js';

export function abrirPractica({contexto='',texto='',movimiento,expandir,repaso,consultar}){
 const previo=document.getElementById('dg-practica');
 if(previo)return previo;
 const d=document.createElement('dialog');d.id='dg-practica';d.lang='es';
 d.setAttribute('aria-labelledby','dg-titulo');
 d.innerHTML=`
  <div class="dg-barra">
   <strong>${icon('orbit')} Atlas Viral</strong><small>Mapa mental</small>
   <button class="dg-cerrar" type="button" aria-label="Volver al mapa">${icon('close')}</button>
  </div>
  <div class="dg-columnas">
   <section class="dg-espacio">
    <div class="dg-sky" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
    <div class="dg-rubro"></div>
    <button type="button" class="dg-dibujo" aria-label="Repetir dibujo">
     <canvas aria-hidden="true"></canvas><span class="dg-generic" hidden></span>
    </button>
    <div class="dg-nombre" aria-live="polite"></div>
    <div class="dg-mandos">
     <button type="button" aria-label="Reproducir dibujo">${icon('play')}</button>
     <input type="range" min="0" max="1000" step="1" value="0" aria-label="Avance del dibujo">
     <button type="button" aria-label="Volver al inicio">${icon('undo')}</button>
    </div>
   </section>
   <section class="dg-redaccion">
    <h2 id="dg-titulo">Escribí para animar</h2>
    <p>Probá una palabra o tocá una pista. Podés practicar sin modificar tu mapa.</p>
    <label class="dg-entrada">${icon('pen')}<input type="text" aria-label="Palabra para animar" maxlength="120" autocomplete="off" spellcheck="false" placeholder="Escribí una palabra…"><button type="button" aria-label="Borrar palabra">${icon('close')}</button></label>
    <div class="dg-selector"><select aria-label="Tema para interpretar las pistas"><option value="">Toda la cursada · 46 temas</option></select>
     <button class="dg-otro" type="button" aria-label="Otra palabra de la cursada" title="Otra palabra de la cursada">${icon('orbit')} Al azar</button>
    </div>
    <div class="dg-coincidencias" role="group" aria-labelledby="dg-elegir" hidden>
     <h3 id="dg-elegir">¿De qué tema es la pista?</h3>
     <div class="dg-opciones"></div>
    </div>
    <div class="dg-bandas" role="group" aria-label="Ejes del tema"></div>
    <div class="dg-pistas" role="group" aria-label="Palabras de ejemplo"></div>
    <button type="button" class="dg-laminas">Dibujar de memoria</button>
    <div class="dg-pie">
     <div class="dg-asunto"></div>
     <h3 class="dg-pregunta"></h3>
     <div class="dg-acciones">
      <button class="dg-jugar" type="button">${icon('flow')}Resolver caso</button>
      <button class="dg-ver" type="button">${icon('play')}Ver animación</button>
     </div>
    </div>
   </section>
  </div>`;
 const $=q=>d.querySelector(q),campo=$('.dg-entrada input'),selector=$('select'),dibujo=$('.dg-dibujo');
 const acceso=$('.dg-laminas');
 if(acceso)acceso.onclick=()=>practicarLaminas(campo.value,selector.value);
 const cinta=$('.dg-mandos'),barra=$('input[type=range]'),play=cinta.firstElementChild;
 const canvas=$('canvas'),capa=$('.dg-generic'),ejemplos=$('.dg-pistas'),ejes=$('.dg-bandas');
 const jugar=$('.dg-jugar'),ver=$('.dg-ver');
 const coincidencias=$('.dg-coincidencias'),opciones=$('.dg-opciones'),pie=$('.dg-pie');
 for(const bloque of bloquesDeCursada(cursada)){
  const g=document.createElement('optgroup');g.label=bloque.titulo;
  for(const f of bloque.clases)g.append(new Option(f.nombre,temaPersonaje(f.id)));
  selector.append(g);
 }
 let h=null,actual=null,serie=0,guion=0,estado='',composicion=false,seleccion='';
 const trazo=crearTrazo(canvas,(t,corriendo)=>{
  barra.value=String(Math.round(t*1000));barra.setAttribute('aria-valuetext',Math.round(t*100)+'%');
  const etiqueta=corriendo?'Pausar dibujo':t>=1?'Repetir animación':'Reproducir dibujo';
  if(estado===etiqueta)return;
  estado=etiqueta;
  play.setAttribute('aria-label',estado);play.innerHTML=icon(corriendo?'pause':'play');
 });
 function muestra(s,id){
  if(!d.open)return;
  clearTimeout(guion);
  selector.value=id||'';campo.value=s;campo.placeholder='Escribí una palabra…';
  campo.focus({preventScroll:true});campo.select();actualizar(s);
 }
 function boton(panel,nombre,on,accion){
  const b=document.createElement('button');b.type='button';b.textContent=nombre;
  b.setAttribute('aria-pressed',String(on));b.onclick=accion;panel.append(b);
 }
 function pistas(id,grupos,eje=0,caso=-1){
  const key=[id,eje,caso].join('/');
  if(seleccion===key)return;
  seleccion=key;ejemplos.replaceChildren();ejes.replaceChildren();
  ejes.hidden=!grupos;
  if(grupos){
   const matriz=ejemplosEscritura(id);
   grupos.forEach((g,i)=>boton(ejes,g.nombre,eje===i,()=>muestra(matriz[i][0],id)));
   matriz[eje].forEach((s,i)=>boton(ejemplos,s,i===caso,()=>muestra(s,id)));
  }else{
   for(const s of ['Graham','bradizoíto','Löffler','gp120','anti-HBs','NS1'])boton(ejemplos,s,false,()=>muestra(s,''));
  }
 }
 function ofrecerTemas(temas){
  const elegir=temas.length>0;
  coincidencias.hidden=!elegir;ejemplos.hidden=pie.hidden=elegir;
  opciones.replaceChildren();
  if(!elegir){campo.removeAttribute('aria-describedby');return}
  campo.setAttribute('aria-describedby','dg-elegir');
  ejes.hidden=true;seleccion='';
  // Conservar incluso las tildes y los plurales de la palabra escrita.
  for(const id of temas){
   const b=document.createElement('button');
   b.type='button';b.dataset.tema=id;
   b.textContent=entradas.get(id).titulo+(id==='hidatidosis'?' · Hidatidosis':id==='chagas'?' · Chagas':'');
   b.onclick=()=>muestra(campo.value,id);
   opciones.append(b);
  }
 }
 function casoActivo(m){
  if(!m)return;
  return repaso(m.tema,m);
 }
 function accion(){
  if(!coincidencias.hidden)return opciones.firstElementChild?.focus();
  if(h)return casoActivo(h);
  if(actual?.aula)return expandir(actual);
  if(actual?.tipo==='livre')return expandir(actual);
  return expandir('temas');
 }
 function textoBoton(b,s,i){
  if(b.dataset.caption===s)return;
  b.dataset.caption=s;b.innerHTML=icon(i);b.append(document.createTextNode(s));
 }
 function actualizar(s){
  const numero=++serie;
  const {hallazgo,temas}=interpretarEscritura(s,selector.value);
  h=hallazgo;
  ofrecerTemas(temas);
  // Si una pista inequívoca cambia el tema, que el selector y el dibujo coincidan.
  if(h&&selector.value&&selector.value!==h.tema)selector.value=h.tema;
  actual=h||!s.trim()?null:consultar({title:s.trim()},undefined,selector.value);
  const meta=entradas.get(h?.tema);
  // Una clase elegida por el tipo genérico no debe adelantar la elección.
  if(temas.length&&actual?.id<0)actual=null;
  const generica=!!(!h&&actual&&actual.tipo!=='livre');
  capa.hidden=!generica;canvas.hidden=generica;cinta.hidden=generica;
  if(generica){
   capa.classList.toggle('mt-estatico',!movimiento());
   capa.innerHTML=arteTermo(actual.tipo,actual.id);
  }else capa.replaceChildren();
  trazo.escribir(s,h,movimiento()&&!generica);
  $('.dg-entrada button').hidden=!campo.value;
  const etiqueta=meta?.titulo||actual?.nome||(temas.length?'Varios temas':'Escritura libre');
  if($('.dg-nombre').textContent!==etiqueta)$('.dg-nombre').textContent=etiqueta;
  $('.dg-rubro').textContent=temas.length?temas.length+' temas posibles':meta?.grupo||(generica?'Concepto':'Mapa mental');
  if(temas.length)return;
  jugar.disabled=false;ver.hidden=!h;
  const titulo=$('.dg-asunto'),pregunta=$('.dg-pregunta');
  if(!h){
   pistas(null,null);
   titulo.textContent=generica?'Concepto reconocido':'Probá otra pista';
   pregunta.textContent=generica?'Explorá el concepto y sus conexiones.':'Elegí un tema para distinguir formas que comparten varias especies.';
   textoBoton(jugar,actual?.aula?'Explorar concepto':actual?.tipo==='livre'?'Repasar palabra':'Explorar temas','book');
   return;
  }
  const m=h;
  textoBoton(jugar,'Resolver caso','flow');
  const listo=grupos=>{
   if(numero!==serie||!d.open)return;
   const g=grupos[m.eje],x=g.casos[m.caso];
   pistas(m.tema,grupos,m.eje,m.caso);
   titulo.textContent=g.nombre+' · '+x.entrada;pregunta.textContent=g.pregunta;
  };
  if(sistemas[m.tema])listo(sistemas[m.tema]);
  else cargarTema(m.tema).then(datos=>listo(datos.grupos)).catch(()=>{
   if(numero===serie){titulo.textContent='Caso';pregunta.textContent='No se pudo cargar el caso. Volvé a intentarlo.'}
  });
 }
 function azar(){
  const ids=[...entradas.keys()].filter(k=>k!==h?.tema);
  const id=ids[Math.floor(Math.random()*ids.length)];
  const matriz=ejemplosEscritura(id);
  muestra(matriz[Math.floor(Math.random()*3)][Math.floor(Math.random()*3)],id);
 }
 $('.dg-cerrar').onclick=()=>d.close();
 $('.dg-otro').onclick=azar;
 $('.dg-entrada button').onclick=()=>muestra('',selector.value);
 selector.onchange=()=>{
  const id=selector.value;
  const s=campo.value;
  if(!id||detectarEscritura(s,id)?.tema===id)muestra(s,id);
  else muestra(ejemplosEscritura(id)[0][0],id);
 };
 jugar.onclick=accion;ver.onclick=()=>{if(h)casoActivo({...h,modo:'animacion'})};
 dibujo.onclick=()=>{if(capa.hidden)trazo.repetir();else capa.innerHTML=arteTermo(actual.tipo,actual.id)};
 barra.oninput=()=>trazo.ir(+barra.value/1000);
 play.onclick=()=>trazo.alternar(+barra.value/1000);
 cinta.lastElementChild.onclick=()=>trazo.ir(0);
 const cancelar=()=>{clearTimeout(guion);campo.placeholder='Escribí una palabra…'};
 campo.oncompositionstart=()=>{composicion=true;cancelar()};
 campo.oncompositionend=()=>{composicion=false;actualizar(campo.value)};
 campo.oninput=e=>{cancelar();if(!composicion&&!e.isComposing)actualizar(campo.value)};
 campo.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&!composicion){e.preventDefault();if(!e.repeat)accion()}
 };
 d.onkeydown=e=>e.stopPropagation();
 d.addEventListener('close',()=>{++serie;cancelar();trazo.destruir();d.remove()},{once:true});
 document.body.append(d);d.showModal();
 const id=entradas.has(contexto)?contexto:'';
 selector.value=id;
 if(texto)muestra(texto,id);
 else{
  const muestraInicial=id&&id!=='toxoplasma-gondii-taquizoito'?ejemplosEscritura(id)[0][0]:'bradizoíto';
  const letras=[...muestraInicial];
  let i=movimiento()?0:letras.length;
  function presentar(){
   if(!d.open)return;
   i=Math.min(letras.length,i+1);
   const s=letras.slice(0,i).join('');
   campo.placeholder=s;actualizar(s);
   if(i<letras.length)guion=setTimeout(presentar,64);
  }
  campo.focus({preventScroll:true});presentar();
 }
 return d;
}
