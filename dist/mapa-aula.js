import {registrarIntento,claveAula} from './mapa-preguntas-progreso.js';
import {abrirPreguntas,grupoPreguntas} from './mapa-preguntas.js?v=ia-1';
import {practicarLaminas} from './mapa-laminas.js';
import {catalogo as laminas} from './mapa-laminas-datos.js';
import {abrirParcial} from './mapa-parcial.js';
import {mezclar} from './mapa-parcial-banco.js';
import {temaPersonaje} from './mapa-curso-indice.js';
import {aulas,consignas,buscarAula,normalizar,pasoInicial} from './mapa-aulas.js';
import {arteTermo} from './mapa-termos-arte.js?v=aulas-1';

function texto(parent,tag,s){
 const e=document.createElement(tag);e.textContent=s;parent.append(e);return e;
}
function boton(parent,nombre,clase,accion){
 const b=texto(parent,'button',nombre);b.type='button';b.className=clase;b.onclick=accion;return b;
}
const duracion=2800;
export function abrirAula(entrada='temas',{animar=true,repaso}={}){
 if(document.getElementById('aula-atlas'))return;
 const d=document.createElement('dialog');
 d.id='aula-atlas';d.lang='es';d.setAttribute('aria-labelledby','aa-titulo');
 d.innerHTML=`<div class="aa-barra">
   <button class="aa-volver">‹ Temas</button><b>ATLAS VIRAL</b>
   <button class="aa-grande" aria-label="Ampliar panel" aria-pressed="false" title="Ampliar panel">⤢</button>
   <button class="aa-cerrar" aria-label="Cerrar animaciones">×</button>
  </div><div class="aa-cuerpo"></div>`;
 const $=s=>d.querySelector(s),cuerpo=$('.aa-cuerpo'),volver=$('.aa-volver');
 let limpiar=()=>{},filtro='',examen=entrada==='parciales',alto=0,origen;
 const aberturas=new Set(),aciertos=new Set(),reducir=matchMedia('(prefers-reduced-motion: reduce)');
 function montar(html,titulo){
  limpiar();limpiar=()=>{};
  cuerpo.innerHTML=html;cuerpo.scrollTop=0;
  const h=$('#aa-titulo');h.textContent=titulo;h.focus({preventScroll:true});
 }
 function consigna(p,parent,enlaces){
  const bloque=texto(parent,'details','');bloque.className='aa-consigna';
  const resumen=texto(bloque,'summary','Nombrá '+p.cantidad+' '+p.titulo+'.');
  texto(resumen,'small',p.fuente);texto(bloque,'strong','Respuestas posibles');
  texto(bloque,'p',p.nombres.map(n=>n.nombre).join(' · '));texto(bloque,'small',p.nota);
  boton(bloque,'Responder en el banco','aa-enlace',()=>grupoPreguntas(p.id));
  if(!enlaces)return;
  bloque.open=aberturas.has(p.id);
  bloque.ontoggle=()=>bloque.open?aberturas.add(p.id):aberturas.delete(p.id);
  for(const a of aulas.filter(a=>a.exames.includes(p))){
   boton(bloque,'▶  '+a.titulo,'aa-enlace',()=>ir(a));
  }
 }
 function ir(a){alto=cuerpo.scrollTop;origen=a.id;escena(a)}
 function catalogo(){
  volver.hidden=true;
  montar(`<div class="aa-intro"><h2 tabindex="-1" id="aa-titulo"></h2>
   <p>Elegí un tema o practicá las consignas de parciales anteriores.</p></div>
   <div class="aa-selector"><button>Animaciones · ${aulas.length}</button><button>Parciales</button></div>
   <input type="search" class="aa-buscar" aria-label="Buscar tema o especie" placeholder="Buscar tema o especie">
   <div class="aa-lista"></div>`,'Repaso interactivo');
  const lista=$('.aa-lista'),busca=$('.aa-buscar'),pestanas=[...d.querySelectorAll('.aa-selector button')];
  boton($('.aa-intro'),'Dibujar de memoria','aa-enlace',()=>practicarLaminas(busca.value));
  busca.value=filtro;
  function actualizar(){
   lista.replaceChildren();
   pestanas.forEach((b,i)=>b.setAttribute('aria-pressed',String(examen===!!i)));
   const palabras=normalizar(filtro).split(' ');
   if(examen){
    boton(lista,filtro?'Buscar en las preguntas':'Preguntas por tema','aa-enlace',()=>abrirPreguntas('',filtro));
    if(!filtro)boton(lista,'Simulacro de parcial · 5 preguntas','aa-enlace',abrirParcial);
    for(const p of consignas){
     const s=normalizar([p.titulo,...p.nombres.map(n=>n.nombre)].join(' '));
     if(palabras.every(k=>s.includes(k)))consigna(p,lista,true);
    }
   }else{
    let grupo;
    for(const a of aulas){
     if(!palabras.every(k=>a.busca.includes(k)))continue;
     if(grupo!==a.grupo){grupo=a.grupo;texto(lista,'h3',grupo)}
     const b=boton(lista,'','aa-card mt-estatico',()=>ir(a));b.dataset.aula=a.id;
     b.innerHTML=arteTermo(a.mini);
     const span=texto(b,'span',a.titulo);
     const hechos=a.passos.filter((_,i)=>aciertos.has(a.id+'/'+i)).length;
     texto(span,'small',hechos?hechos+' de '+a.passos.length+' correctas':a.passos.length+' etapas'+(a.exames.length?' · Parcial':''));
     texto(b,'i','›');
    }
   }
   if(!lista.childElementCount)texto(lista,'p','No hay coincidencias. Probá con otro término.');
  }
  pestanas.forEach((b,i)=>b.onclick=()=>{examen=!!i;filtro=busca.value='';actualizar()});
  busca.oninput=()=>{filtro=busca.value;actualizar()};
  actualizar();cuerpo.scrollTop=alto;
  if(origen)lista.querySelector('[data-aula="'+origen+'"]')?.focus({preventScroll:true});
 }
 function reconstruir(a){
  const primero={'genes-vih':'vih1-genes',vih:'vih-virion',hidatide:'hidatide-corte',taenia:'taenia-anatomia',
   platelmintos:'grupo-cestodos',amebas:'grupo-libres',apicomplejos:'grupo-apicomplejos',inmunidad:'inmunidad-tipos',
   ebv:'veb-serologia',loffler:'loffler-helmintos',oculares:'cmp-oculares',herpesvirus:'herpes-subfamilias','toxo-serologia':'cmp-toxo-serologia'};
  const ids=new Set([primero[a.id],...laminas.filter(l=>a.fichas.includes(l.tema)).map(l=>l.id),...a.exames.map(p=>'grupo-'+p.id)].filter(Boolean));
  return practicarLaminas('','',[...ids]);
 }
 const controles=`<div class="aa-controles"><button class="aa-play"></button>
  <input type="range" class="aa-tiempo" aria-label="Posición de la animación" min="0" max="100" value="100">
  <button class="aa-ritmo" aria-label="Cambiar velocidad">1×</button></div>`;
 function reproductor(pintar){
  const play=$('.aa-play'),barra=$('.aa-tiempo'),ritmo=$('.aa-ritmo');
  let cuadro,valor=1,anterior,velocidad=1;
  function etiqueta(){
   play.textContent=cuadro?'Ⅱ':valor>=1?'↻':'▶';
   play.title=cuadro?'Pausar':valor>=1?'Repetir':'Reproducir';
   play.setAttribute('aria-label',play.title);
  }
  function detener(){cancelAnimationFrame(cuadro);cuadro=null;etiqueta()}
  function situar(t){
   valor=Math.min(1,Math.max(t,0));barra.value=Math.round(valor*100);
   pintar(valor);
  }
  function avanzar(ahora){
   situar(valor+Math.max(0,ahora-anterior)*velocidad/duracion);anterior=ahora;
   if(valor>=1||!d.open)detener();else cuadro=requestAnimationFrame(avanzar);
  }
  function iniciar(){
   if(valor>=1)situar(0);
   anterior=performance.now();cuadro=requestAnimationFrame(avanzar);etiqueta();
  }
  play.onclick=()=>cuadro?detener():iniciar();
  barra.oninput=()=>{detener();situar(+barra.value/100);etiqueta()};
  ritmo.onclick=()=>{velocidad=velocidad===1 ? .5 : 1;ritmo.textContent=velocidad===1?'1×':'0,5×'};
  document.addEventListener('visibilitychange',detener);
  reducir.addEventListener('change',detener);
  limpiar=()=>{
   detener();document.removeEventListener('visibilitychange',detener);
   reducir.removeEventListener('change',detener);
  };
  return {detener,reiniciar(){
   detener();
   if(animar&&!reducir.matches&&!document.hidden){situar(0);iniciar()}else{situar(1);etiqueta()}
  }};
 }
 function tarjeta(t){
  volver.hidden=false;
  montar(`<small>MI MAPA</small><h2 tabindex="-1" id="aa-titulo"></h2>
   <div class="aa-libre"></div>${controles}
   <p>Sin mirar tu mapa, ¿cómo se conecta esta palabra con las demás?</p>
   <button class="aa-primario">Revelar palabra</button>`,'Recordá el término');
  const zona=$('.aa-libre');zona.innerHTML=arteTermo('livre',t.id);
  const animaciones=zona.getAnimations({subtree:true});
  for(const a of animaciones)a.pause();
  reproductor(v=>{for(const a of animaciones)a.currentTime=v*duracion}).reiniciar();
  const b=$('.aa-primario');let revelar=false;
  b.onclick=()=>{
   revelar=!revelar;$('#aa-titulo').textContent=revelar?t.nome:'Recordá el término';
   b.textContent=revelar?'Ocultar palabra':'Revelar palabra';
  };
 }
 function escena(a,paso=0){
  volver.hidden=false;
  montar(`<div class="aa-titulo"><small></small><h2 tabindex="-1" id="aa-titulo"></h2></div>
   <div class="aa-selector"><button>Explorar</button><button>Preguntame</button></div>
   <div class="aa-ver"><div class="aa-lienzo">
    <svg class="aa-svg" viewBox="0 0 480 236" role="img"></svg>
    ${controles}</div><small>Tocá el dibujo o elegí una etapa.</small></div>
   <div class="aa-pasos" role="group" aria-label="Etapas"></div>
   <div class="aa-reto"></div>
   <div class="aa-pie"><button class="aa-anterior" aria-label="Etapa anterior">‹</button>
    <small class="aa-cuenta"></small><button class="aa-primario"></button></div>
   <div class="aa-extra"></div>
   <details class="aa-fuentes"><summary>Fuentes y fichas</summary></details>`,a.titulo);
  $('.aa-titulo small').textContent=a.grupo;
  const svg=$('.aa-svg'),reto=$('.aa-reto'),extra=$('.aa-extra'),pie=$('.aa-pie');
  const nav=$('.aa-pasos'),siguiente=$('.aa-primario'),modos=[...d.querySelectorAll('.aa-selector button')];
  let i=paso,quiz=false,respondida=false;
  const reloj=reproductor(v=>{svg.innerHTML=a.desenho(i,v)});
  boton($('.aa-selector'),'Dibujar','aa-dibujar',()=>{reloj.detener();reconstruir(a)});
  $('.aa-selector').classList.add('aa-tres');
  const tabs=a.passos.map((p,j)=>boton(nav,p.nome,'',()=>elegir(j)));
  function preguntar(p){
   const k=a.id+'/'+i;
   texto(reto,'h3',p.pergunta);
   const opciones=texto(reto,'div','');opciones.className='aa-opciones';
   const comentario=texto(reto,'p','');comentario.setAttribute('role','status');
   const orden=mezclar(p.opcoes.map((_,j)=>j));
   orden.forEach(j=>{
    const op=p.opcoes[j];
    const b=boton(opciones,op,'',()=>{
     if(respondida)return;
     respondida=true;
     const acerto=j===p.correta;
     registrarIntento(claveAula(a.id,i),acerto);
     if(acerto)aciertos.add(k);
     for(const e of opciones.children)e.disabled=true;
     opciones.children[orden.indexOf(p.correta)].classList.add('aa-bien');
     if(!acerto)b.classList.add('aa-mal');
     comentario.textContent=(acerto?'¡Correcto! ':'La respuesta es «'+p.opcoes[p.correta]+'». ')+p.porque;
     if(!acerto)boton(reto,'Volver a intentar','aa-enlace',()=>{elegir(i);reto.querySelector('button').focus()});
     actualizarPie();siguiente.focus({preventScroll:true});
    });
   });
  }
  function actualizarPie(){
   const fin=i===a.passos.length-1;
   const total=a.passos.filter((_,j)=>aciertos.has(a.id+'/'+j)).length;
   $('.aa-cuenta').textContent=quiz?total+' de '+a.passos.length+' correctas':(i+1)+' / '+a.passos.length;
   $('.aa-anterior').disabled=i===0;
   siguiente.textContent=fin?(quiz?'Ver resultado':'Practicar'):'Siguiente  ›';
   siguiente.disabled=quiz&&!respondida;
  }
  function elegir(j){
   i=j;respondida=false;reloj.detener();
   const p=a.passos[i];reto.replaceChildren();
   $('.aa-ver').hidden=quiz;nav.hidden=quiz;extra.hidden=quiz;pie.hidden=false;
   $('.aa-fuentes').hidden=quiz;
   modos.forEach((b,n)=>b.setAttribute('aria-pressed',String(quiz===!!n)));
   tabs.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
   if(quiz){
    svg.replaceChildren();svg.removeAttribute('aria-label');
    texto(reto,'small','PREGUNTA '+(i+1)+' DE '+a.passos.length);
    preguntar(p);
   }else{
    const frase=texto(reto,'p',p.texto);frase.setAttribute('aria-live','polite');
    svg.setAttribute('aria-label',p.nome+'. '+p.texto);reloj.reiniciar();
   }
   actualizarPie();
  }
  function resultado(){
   pie.hidden=true;reto.replaceChildren();
   const faltan=a.passos.map((p,n)=>n).filter(n=>!aciertos.has(a.id+'/'+n));
   texto(reto,'h3',faltan.length?'Para volver a practicar':'¡Completaste el tema!');
   texto(reto,'p',(a.passos.length-faltan.length)+' de '+a.passos.length+' respuestas correctas en esta sesión.');
   for(const n of faltan)boton(reto,a.passos[n].nome,'aa-enlace',()=>elegir(n));
   boton(reto,'Elegir otro tema','aa-primario',catalogo).focus();
  }
  modos.forEach((b,n)=>b.onclick=()=>{quiz=!!n;elegir(i)});
  $('.aa-anterior').onclick=()=>elegir(i-1);
  siguiente.onclick=()=>{
   if(i<a.passos.length-1)elegir(i+1);
   else if(!quiz){quiz=true;elegir(0)}
   else resultado();
   if(quiz){cuerpo.scrollTop=0;reto.querySelector('.aa-opciones button')?.focus({preventScroll:true})}
  };
  // Los nodos internos cambian con cada cuadro. Capturamos el gesto sobre el
  // SVG estable y descartamos arrastres y cancelaciones.
  let toque;
  svg.onpointerdown=e=>{
   const g=e.target.closest('[data-passo]');
   if(g&&e.button===0){toque={id:e.pointerId,x:e.clientX,y:e.clientY,n:+g.dataset.passo};svg.setPointerCapture(e.pointerId)}
  };
  svg.onpointercancel=()=>{toque=null};
  svg.onpointerup=e=>{
   const t=toque;toque=null;
   if(t&&t.id===e.pointerId&&Math.hypot(e.clientX-t.x,e.clientY-t.y)<14&&a.passos[t.n])elegir(t.n);
  };
  if(a.exames.length){
   texto(extra,'h3','En parciales anteriores');
   for(const p of a.exames)consigna(p,extra,false);
  }
  if(repaso&&a.fichas.length){
   const accesos=texto(extra,'div','');
   accesos.className='aa-simuladores';
   texto(accesos,'h3',a.fichas.length===1?'Simulador del tema':'Simuladores del tema');
   a.fichas.forEach((id,i)=>{
    const tema=temaPersonaje(id);
    if(tema)boton(accesos,'Simular '+a.nomes[i],'aa-enlace',()=>{reloj.detener();repaso(tema)});
   });
  }
  const fuentes=$('.aa-fuentes');
  texto(fuentes,'p',a.fonte);
  if(a.nomes.length)texto(fuentes,'p',a.nomes.join(' · '));
  for(const url of a.urls){
   const u=new URL(url);if(u.protocol!=='https:')continue;
   const link=texto(fuentes,'a',u.hostname.replace(/^www\./,'')+' · '+(u.pathname.split('/').filter(Boolean).pop()||'Referencia').replace(/[-_]/g,' ').replace(/\.html?$/,'')+' ↗');
   link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';link.referrerPolicy='no-referrer';
  }
  elegir(i);
 }
 volver.onclick=catalogo;
 $('.aa-grande').onclick=e=>{
  const grande=d.classList.toggle('aa-ampliada');
  e.currentTarget.setAttribute('aria-pressed',String(grande));
  e.currentTarget.title=grande?'Reducir panel':'Ampliar panel';
  e.currentTarget.setAttribute('aria-label',e.currentTarget.title);
 };
 $('.aa-cerrar').onclick=()=>d.close();
 d.onclose=()=>{limpiar();d.remove()};
 d.onclick=e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
 };
 d.onkeydown=e=>e.stopPropagation();
 document.body.append(d);
 const id=typeof entrada==='string'?entrada:entrada.aula;
 const a=aulas.find(a=>a.id===id)||buscarAula(entrada.nome||id,entrada.tipo);
 d.showModal();
 if(a)escena(a,entrada.passo??pasoInicial(a,entrada.nome,entrada.tipo));
 else if(entrada.tipo==='livre')tarjeta(entrada);
 else catalogo();
 return d;
}
