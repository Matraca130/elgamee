import {pintarCatalogo} from './mapa-laminas-catalogo.js';
import {ampliarFigura} from './mapa-laminas-ampliar.js';
import {catalogo,fichaLamina,sugerir,tituloArea,rotulo,tituloReto,opcionesDePalabra} from './mapa-laminas-datos.js';
import {figura} from './mapa-laminas-figura.js';
import {claveIntento,nuevaPractica,repasarDificiles,trazosPractica,segunda,clavePregunta,consigna,pistaUsada,corregir,descripcion,errata} from './mapa-laminas-practica.js';
export {fichaLamina,sugerir,opcionesDePalabra};

// Borradores locales y efímeros por mapa, nodo y ejercicio. Nunca se sincroniza
// el texto ingresado en una respuesta. Sólo llega al libro el ID completado.
const pendientes=new Map();

const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

function ubicar(d,ancla){
 const ancho=innerWidth,alto=innerHeight;
 const teclado=window.visualViewport;
 d.style.setProperty('--lm-alto',Math.min(alto,teclado?.height||alto)+'px');
 if(ancho<670){d.style.left='0px';d.style.top='auto';d.style.bottom=Math.max(0,alto-((teclado?.height||alto)+(teclado?.offsetTop||0)))+'px';return}
 const r=ancla||{left:ancho/2,right:ancho/2,top:alto/2,height:0};
 const w=d.offsetWidth,h=d.offsetHeight;
 const derecha=ancho-r.right>r.left;
 d.style.left=Math.max(12,Math.min(ancho-w-12,derecha?r.right+18:r.left-w-18))+'px';
 d.style.top=Math.max(12,Math.min(alto-h-12,r.top+r.height/2-h/2))+'px';
 d.style.bottom='auto';
}
// Las entradas desde las aulas nunca se asocian al último mapa abierto.
export function practicarLaminas(texto='',tema='',ids=[]){
 const grupo=opcionesDePalabra(texto,tema);
 const sugerencias=ids.length?ids:grupo.opciones.map(l=>l.id);
 return abrirLamina({id:sugerencias.length===1?sugerencias[0]:undefined,sugerencias,
  consulta:grupo.titulo,enfoques:ids.length?[]:grupo.opciones.filter(f=>Number.isInteger(f.enfoque)),independiente:true,claveNodo:'práctica sin mapa'});
}
// Sólo SVG del catálogo local. Sin rótulos, zonas enfocables ni IDs repetidos.
const iconos=new Map();
export function miniatura(l){
 if(!l?.dibujar)return;
 if(!iconos.has(l.id)){
  const svg=figura(l,l.partes.map(()=>false),-1,false,!l.inicial)
   .replace(/<text[\s\S]*?<\/text>/g,'').replace(/ (?:role|tabindex|aria-label|data-part|style)="[^"]*"/g,'')
   .replaceAll('id="','id="mini-'+l.id+'-').replaceAll('url(#','url(#mini-'+l.id+'-')
   .replaceAll('href="#','href="#mini-'+l.id+'-')
   .replace('class="lm-dibujo"','class="lamina-mini" aria-hidden="true" focusable="false"');
  iconos.set(l.id,svg);
 }
 return iconos.get(l.id);
}
export function abrirLamina({id,ancla,palabra="",temporal=false,guardadas=[],consulta='',independiente=false,modoInicial='',sinGuardar=()=>false,sugerencias=[],enfoques=[],claveNodo='',alCompletar,alQuitar,alVisibilidad,alCerrar,alExplorar,alSimular}={}){
 const previo=document.getElementById('lm-panel');
 if(previo)return previo;
 const d=document.createElement('dialog');
 d.id='lm-panel';d.lang='es';d.setAttribute('aria-labelledby','lm-title');
 d.innerHTML=`<div class="lm-top"><button class="lm-home" type="button" aria-label="Todas las láminas"><svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.4"><rect x="2" y="2" width="6" height="6" rx="1.5"/><rect x="12" y="2" width="6" height="6" rx="1.5"/><rect x="2" y="12" width="6" height="6" rx="1.5"/><rect x="12" y="12" width="6" height="6" rx="1.5"/></svg> Láminas</button><span class="lm-extra"></span><button type="button" aria-label="Cerrar láminas" class="lm-x">×</button></div><div class="lm-body"></div>`;
 const $=s=>d.querySelector(s),body=$('.lm-body');
 const versiones=new Map(guardadas.map(x=>[x.id,x.version||1]));
 const faltantes=guardadas.filter(x=>!fichaLamina(x.id));
 const guard=new Map(guardadas.filter(x=>fichaLamina(x.id)).map(x=>[x.id,x.visible!==false]));
 const sug=enfoques.length?enfoques:[...new Set(sugerencias)].map(fichaLamina).filter(Boolean);
 let actual,estado,fin=false,nota='',repeticion=false,resumen='',siguienteRepaso;
 let anclaje=ancla?.getBoundingClientRect?.();
 const memoria={filtro:'',area:''};
 const clave=l=>claveIntento(claveNodo,l);
 const alterna=l=>l.construir?{...l,...l.construir}:null;
 const avisoLocal=()=>independiente?'Práctica independiente · Sin cambios en el mapa':sinGuardar()?'Sin almacenamiento. El progreso queda en memoria hasta cerrar esta página.':'';
 function olvidar(l){
  pendientes.delete(clave(fichaLamina(l.id)));
  if(l.construir)pendientes.delete(clave(alterna(l)));
 }
 const boton=(padre,titulo,fn,clase='')=>{
  const e=document.createElement('button');e.type='button';e.className=clase;e.textContent=titulo;e.onclick=fn;padre.append(e);return e;
 };
 function lanzar(fn){d.addEventListener('close',()=>requestAnimationFrame(()=>fn()),{once:true});d.close()}
 if(alExplorar)boton($('.lm-extra'),'Explorar',()=>lanzar(alExplorar));
 if(alSimular)boton($('.lm-extra'),'Simular',()=>lanzar(alSimular));
 function ajustar(){if(d.open)ubicar(d,anclaje)}
 function verElemento(el){
  if(!el||!d.open||!body.contains(el)||el.hidden)return;
  const r=el.getBoundingClientRect(),b=body.getBoundingClientRect();
  if(r.bottom>b.bottom-6)body.scrollTop+=r.bottom-b.bottom+6;
  if(r.top<b.top+6)body.scrollTop+=r.top-b.top-6;
 }
 function ajustarVentana(){
  if(!window.visualViewport||visualViewport.height>=innerHeight*.88)anclaje=ancla?.getBoundingClientRect?.();
  ajustar();
  if(document.activeElement?.matches('#lm-name,#lm-trait'))verElemento(document.activeElement);
 }
 function enfocarCampo(el){
  if(!el)return;
  el.focus({preventScroll:true});verElemento(el);
  const form=$('form');
  if(form&&form.offsetHeight+12<body.clientHeight)verElemento(form);
 }
 function reiniciarEn(contenedor,l,clase){
  const reset=boton(contenedor,'Desde cero',()=>{
   if(!reset.dataset.seguro){reset.dataset.seguro='1';reset.textContent='Confirmar reinicio';return}
   abrir(l,true,!!l.validarSignos,true);
  },clase);
  reset.onblur=()=>{delete reset.dataset.seguro;reset.textContent='Desde cero'};
 }
 function conservar(){
  if(!actual||fin)return;
  const k=clavePregunta(actual,estado);
  if($('#lm-name')&&!estado.reveladas[k])estado.escritos[k]=[$('#lm-name').value,$('#lm-trait')?.value||''];
  if(!estado.seleccion&&!Object.keys(estado.intentos).length&&!Object.keys(estado.ayudas).length&&
   !Object.values(estado.escritos).some(par=>par.some(Boolean))){pendientes.delete(clave(actual));return}
  estado.ultima=Date.now();pendientes.delete(clave(actual));pendientes.set(clave(actual),estado);
  if(pendientes.size>160)pendientes.delete(pendientes.keys().next().value);
 }
 function lista(){
  conservar();actual=estado=siguienteRepaso=null;fin=false;nota=resumen='';
  d.classList.remove('lm-practica');d.classList.add('lm-catalogo');
  $('.lm-home').disabled=true;
  pintarCatalogo({body,memoria,guard,sug,consulta,palabra,independiente,alerta:avisoLocal(),faltantes,
   pendientes,clave,boton,miniatura,abrir,cerrar:()=>d.close(),ajustar});
 }
 function abrir(base,otra=false,construir,reiniciar=false){
  const l=fichaLamina(base.id);
  body.onkeydown=null;body.scrollTop=0;
  d.classList.remove('lm-catalogo');
  siguienteRepaso=null;
  if(construir===undefined&&l.construir)construir=!pendientes.has(clave(l))&&pendientes.has(clave(alterna(l)));
  actual=construir&&l.construir?alterna(l):l;
  nota=resumen='';$('.lm-home').disabled=false;
  repeticion=guard.has(l.id);fin=!otra&&repeticion;
  if(reiniciar)pendientes.delete(clave(actual));
  estado=fin?{...nuevaPractica(actual),hecho:l.partes.map(()=>true),zona:-1,inicio:true}:
   pendientes.get(clave(actual))||nuevaPractica(actual);
  // El gráfico se reconstruye en orden. Al terminar, destacar la fase pedida.
  if(Number.isInteger(base.enfoque)){
   if(fin&&guard.get(l.id))estado.zona=base.enfoque;
   else if(!fin)estado.enfoque=base.enfoque;
  }
  escena();
 }
 function elegir(i){
  if(fin&&actual&&!guard.get(actual.id)&&actual.partes[i]){
   const l=actual;
   const previa=pendientes.get(clave(l));
   if(previa&&(previa.seleccion||previa.hecho[i]||!previa.inicio||segunda(l,previa))){
    abrir(l,true,!!l.validarSignos);return;
   }
   const e=previa||nuevaPractica(l);
   if(e.inicio&&l.tipo!=='serie')e.zona=i;
   pendientes.set(clave(l),e);abrir(l,true,!!l.validarSignos);
   return;
  }
  if(!actual||!estado.inicio||!actual.partes[i]||(!fin&&segunda(actual,estado)))return;
  if(!fin){
   if(estado.seleccion||estado.reveladas[clavePregunta(actual,estado)])return;
   if(estado.hecho[i]){mensaje(descripcion(actual.partes[i]),'ok');return}
   if(actual.tipo==='serie'&&i!==estado.hecho.indexOf(false)){
    mensaje('Completá primero la zona '+(estado.zona+1)+' para seguir el orden.','info');return;
   }
  }
  if(i===estado.zona&&!fin){enfocarCampo($('#lm-name'));return}
  conservar();estado.zona=i;nota='';escena(!fin);
  if(fin)$('.lm-zonas [aria-pressed=true]')?.focus({preventScroll:true});
 }
 function terminar(){
  const l=actual;
  fin=true;pendientes.delete(clave(l));
  const actualizar=repeticion&&versiones.get(l.id)<l.version;
  if((!repeticion||actualizar)&&alCompletar?.(l.id)===false){
   nota='Completaste la práctica. La palabra cambió o ya no está disponible. Revisá el mapa.';
   guard.delete(l.id);return;
  }
  if(!repeticion)guard.set(l.id,true);
  versiones.set(l.id,Math.max(l.version,versiones.get(l.id)||1));
  if(Number.isInteger(estado.enfoque)&&guard.get(l.id))estado.zona=estado.enfoque;
  nota=independiente?'Práctica completa.':repeticion?'Repaso completo.':temporal?'Confirmá la palabra para guardar la lámina.':'Lámina vinculada a la palabra.';
  siguienteRepaso=repasarDificiles(l,estado);
  const total=Object.keys(estado.intentos).length,ayuda=Object.keys(estado.ayudas).length;
  resumen=estado.primeras+' de '+total+' al primer intento · '+ayuda+' con ayuda';
 }
 function resaltar(i){
  if(matchMedia('(prefers-reduced-motion: reduce)').matches||document.querySelector('#board:not(.fx-active)'))return;
  const grupo=$('.lm-stage [data-part="'+i+'"]');
  if(!grupo&&i>=0)return;
  const parte=grupo||$('.lm-stage');
  parte.animate?.([{opacity:.4,filter:'brightness(1.65)'},{opacity:1,filter:'brightness(1)'}],{duration:280});
  const guia=grupo?.querySelector('path[stroke]:not([fill="transparent"])');
  if(guia?.getTotalLength){
   const largo=guia.getTotalLength();
   guia.animate?.([{strokeDasharray:largo,strokeDashoffset:largo},{strokeDasharray:largo,strokeDashoffset:0}],{duration:280});
  }
 }
 function escena(enfocar=true){
  const l=actual,i=estado.zona,done=estado.hecho;
  const extra=!fin&&segunda(l,estado),acotado=!fin&&!!estado.seleccion;
  const ver=fin?!!guard.get(l.id):!extra;
  const n=done.filter(Boolean).length;
  const total=acotado?estado.seleccion.length:extra?l.extra.length:done.length;
  const hechos=acotado?estado.paso:extra?estado.ronda:n;
  const zona=estado.inicio&&!fin&&!extra?' · Zona '+(i+1):'';
  const titulo=fin&&ver?l.titulo:tituloReto(l);
  const alerta=avisoLocal(),fuente=fin&&ver?l.fuente:'';
  d.classList.toggle('lm-practica',!fin||!ver);
  // Conservar el mismo input evita cerrar el teclado virtual al avanzar.
  const misma=!!$('.lm-sheet');
  if(!misma)body.innerHTML='<div class="lm-sheet"><div class="lm-head"></div><div class="lm-aviso" hidden></div><div class="lm-modos"></div><div class="lm-stage"></div><div class="lm-tools"><div class="lm-zonas" role="group" aria-label="Zonas de la lámina"></div><button type="button" class="lm-zoom" aria-label="Ampliar dibujo" title="Ampliar dibujo"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6M10 7v6"/></svg></button></div><div class="lm-question"></div><footer class="lm-source" hidden></footer></div>';
  const etapa=acotado?'Repaso de difíciles':extra?'Segunda vuelta':tituloArea(l);
  $('.lm-head').innerHTML='<div class="lm-label">'+esc(etapa+zona)+'</div><h2 id="lm-title" tabindex="-1">'+esc(titulo)+'</h2>'+
   '<span class="lm-score" aria-live="polite">'+(fin?'✓ ':'')+hechos+'/'+total+'</span>'+
   '<div class="lm-avance" aria-hidden="true"><i style="width:'+100*hechos/total+'%"></i></div>';
  $('.lm-aviso').hidden=!alerta;$('.lm-aviso').textContent=alerta;
  $('footer.lm-source').hidden=!fuente;$('footer.lm-source').textContent=fuente;
  $('.lm-modos').replaceChildren();
  $('.lm-stage').innerHTML=figura(l,trazosPractica(l,estado),i,ver,estado.inicio);
  const zoom=$('.lm-zoom');
  zoom.onclick=()=>ampliarFigura({panel:d,escenario:$('.lm-stage'),titulo,volver:zoom,elegir});
  if(l.construir){
   for(const [j,t] of ['Interpretar','Construir'].entries()){
    const btn=boton($('.lm-modos'),t,()=>{conservar();abrir(l,true,!!j)});
    btn.setAttribute('aria-pressed',String(!!j===!!l.validarSignos));
    btn.disabled=!fin&&!!j===!!l.validarSignos;
   }
  }
  const z=$('.lm-zonas'),box=$('.lm-question');
  z.replaceChildren();
  const bloqueado=!!extra||acotado;
  if(estado.inicio&&!bloqueado){
   done.forEach((ok,j)=>{
    const activo=j===i;
    const b=boton(z,String(j+1),()=>elegir(j),ok&&!fin?'lm-ok':'');
    b.tabIndex=activo||i===-1&&j===0?0:-1;
    b.setAttribute('aria-label','Zona '+(j+1)+(ok&&!fin?', completada':''));
    b.setAttribute('aria-pressed',String(activo));

   });
  }
  for(const g of d.querySelectorAll('[data-part]')){
   const j=Number(g.dataset.part);
   if(!ver)g.setAttribute('aria-label','Zona '+(j+1));
   g.setAttribute('aria-pressed',String(j===i));
   g.setAttribute('tabindex','-1');
   if(bloqueado)g.setAttribute('aria-disabled','true');
  }
  if(!z.childElementCount)z.textContent=!estado.inicio?'Primero, indicá la cantidad':acotado?'Pregunta '+(hechos+1)+' de '+total:'Pregunta '+(estado.ronda+1)+' de '+total;
  if(fin)resultado(box,ver);
  else pregunta(box,extra);
  ajustar();
  if(enfocar){
   if(!fin&&(misma||innerWidth>=670)){
    const primero=$('#lm-name');
    enfocarCampo(primero.value&&!$('#lm-trait').disabled&&!$('#lm-trait').value?$('#lm-trait'):primero);
   }else{
    $('#lm-title')?.focus({preventScroll:true});
    if(fin)verElemento($('.lm-dificiles')||$('.lm-actions'));else body.scrollTop=0;
   }
  }
 }
 function resultado(box,ver){
  const l=actual,i=estado.zona;
  const aviso=ver&&i>=0?descripcion(l.partes[i]):ver?'Tocá una zona para ver el rasgo.':'Nombres ocultos. Tocá una zona para empezar el repaso.';
  const viejo=versiones.get(l.id)<l.version;
  box.innerHTML=`<p class="lm-result" role="status">${esc(nota||aviso)}</p>
   ${resumen?'<p class="lm-resumen">'+esc(resumen)+'</p>':''}
   ${viejo?'<p class="lm-resumen">Conservás la lámina anterior. Hay consignas nuevas para practicar.</p>':''}
   <div class="lm-actions"></div>`;
  nota='';
  const a=$('.lm-actions');
  const error=()=>{$('.lm-result').textContent='La palabra cambió. Volvé al mapa para revisar el vínculo.'};
  if(!guard.has(l.id)){boton(a,'Volver al mapa',()=>d.close());return}
  boton(a,ver?'Ocultar nombres':'Mostrar nombres',()=>{
   if(alVisibilidad?.(l.id,!ver)===false)return error();
   estado.zona=-1;guard.set(l.id,!ver);escena();
  });
  const rep=pendientes.has(clave(l));
  if(l.construir){
   const opuesto=l.validarSignos?fichaLamina(l.id):alterna(l);
   if(pendientes.has(clave(opuesto)))boton(box,'Continuar · '+(l.validarSignos?'Interpretar':'Construir'),()=>abrir(l,true,!l.validarSignos),'lm-next');
  }
  boton(a,rep?'Continuar repaso':'Practicar otra vez',()=>abrir(l,true,!!l.validarSignos),'lm-main');
  if(rep)reiniciarEn(a,l,'lm-reset');
  if(siguienteRepaso)boton(box,'Repetir solo las difíciles · '+siguienteRepaso.seleccion.length,()=>{
   pendientes.set(clave(l),siguienteRepaso);abrir(l,true,!!l.validarSignos);
  },'lm-next lm-dificiles');
  if(ver&&fichaLamina(l.siguiente)){
   const sig=fichaLamina(l.siguiente);
   boton(box,'Seguir con '+sig.titulo,()=>abrir(sig),'lm-next');
  }
  if(!independiente){
   const quitar=boton(box,'Quitar lámina',()=>{
    if(!quitar.dataset.seguro){quitar.dataset.seguro='1';quitar.textContent='Confirmar que se quite';return}
    if(alQuitar?.(l.id)===false)return error();
    guard.delete(l.id);versiones.delete(l.id);olvidar(l);lista()
   },'lm-remove');
  }
 }
 function mensaje(texto,tipo='info'){
  const el=$('#lm-msg');if(!el)return;
  el.textContent=texto;el.dataset.tipo=tipo;ajustar();verElemento(el);
 }
 function pregunta(box,extra){
  const l=actual,i=estado.zona,k=clavePregunta(l,estado);
  const p=consigna(l,estado),inicial=!estado.inicio,datos=estado.escritos[k]||['',''];
  // Los controles se reutilizan, también al pasar de una vuelta a la siguiente.
  if(!box.querySelector('form')){
   const campo=id=>'<label for="lm-'+id+'"></label><div class="lm-field"><input type="text" id="lm-'+id+'" maxlength="180" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="lm-msg"><span class="lm-mark" aria-hidden="true"></span></div>';
   box.innerHTML='<form autocomplete="off"><div class="lm-campos">'+campo('name')+'<div class="lm-otro">'+campo('trait')+'</div></div>'+
    '<div class="lm-status" id="lm-msg" role="status" aria-live="polite"></div>'+
    '<div class="lm-actions"><button type="button" class="lm-hint">Pista</button><button type="button" class="lm-reveal">Ver clave</button><button class="lm-main" type="submit"></button></div><div class="lm-key"></div></form>';
  }
  const msg=$('#lm-msg'),nombre=$('#lm-name'),rasgo=p[1]?$('#lm-trait'):null,form=$('form');
  const campos=$('.lm-campos'),acciones=$('.lm-actions'),respuesta=$('.lm-key');
  campos.hidden=false;acciones.hidden=false;respuesta.replaceChildren();
  $('.lm-otro').hidden=!rasgo;
  form.querySelector('.lm-main').textContent=inicial?'Dibujar':'Comprobar';
  msg.textContent=nota;msg.dataset.tipo='ok';nota='';
  box.querySelector('.lm-reset')?.remove();
  if(Object.keys(estado.intentos).length||Object.keys(estado.escritos).some(x=>estado.escritos[x].some(Boolean))){
   reiniciarEn(box,l,'lm-reset');
  }
  function marcar(input,ok){
   if(!input)return;
   if(ok==null)input.removeAttribute('aria-invalid');
   else input.setAttribute('aria-invalid',String(!ok));
   input.nextElementSibling.textContent=ok==null?'':ok?'✓':'!';
  }
  const signos=!!l.validarSignos&&!extra;
  for(const [j,c] of [nombre,$('#lm-trait')].entries()){
   c.disabled=j===1&&!rasgo;c.required=!c.disabled;c.value=datos[j]||'';
   c.setAttribute('enterkeyhint',!j&&rasgo?'next':'go');
   c.placeholder=inicial?'Cantidad':extra?'Respuesta breve':j?'Rasgo breve':signos?'Cuatro signos':'Nombre';
   c.labels[0].textContent=p[j+2]||'';
   marcar(c);
   c.oninput=()=>{
    marcar(c);if(msg.dataset.tipo!=='pista'){msg.replaceChildren();msg.dataset.tipo=''}
   };
  }
  const field=nombre.parentElement;
  field.querySelector('.lm-signos')?.remove();field.classList.toggle('con-signos',signos);
  if(signos){
   const pad=document.createElement('span');pad.className='lm-signos';field.append(pad);
   for(const [signo,etiqueta] of [['+','Agregar positivo'],['−','Agregar negativo'],['⌫','Borrar último signo']]){
    const b=boton(pad,signo,()=>{
     const v=nombre.value.trimEnd();
     if(signo==='⌫')nombre.value=v.slice(0,-1).trimEnd();
     else if((v.match(/[+−–—-]/g)||[]).length<4)nombre.value=v+(v?' ':'')+signo;
     else {mensaje('Ya hay cuatro signos. Borrá uno para cambiarlo.');return}
     nombre.oninput();
     if(signo!=='⌫'&&/^[+−–—\s-]+$/.test(nombre.value)&&nombre.value.replace(/\s/g,'').length===4)enfocarCampo(rasgo);
    });
    b.setAttribute('aria-label',etiqueta);b.title=etiqueta;
   }
  }
  $('.lm-hint').onclick=()=>{pistaUsada(l,estado);mensaje(p[4],'pista')};
  $('.lm-reveal').onclick=()=>{
   pistaUsada(l,estado,true);
   campos.hidden=true;acciones.hidden=true;
   nombre.value='';if(rasgo)rasgo.value='';
   mensaje(rotulo(p[0])+(p[1]?' · '+rotulo(p[1]):'')+(p[6]?' · '+p[6]:''),'clave');
   const f=document.createElement('p');f.className='lm-source';f.textContent=l.fuente;respuesta.append(f);
   const cerrar=boton(respuesta,'Ocultar y responder',()=>{delete estado.reveladas[k];escena();enfocarCampo(nombre)},'lm-main');
   cerrar.focus({preventScroll:true});ajustar();verElemento(respuesta);
  };
  delete estado.reveladas[k];
  nombre.onkeydown=e=>{
   if(e.key==='Enter'&&rasgo&&!e.isComposing&&!rasgo.value.trim()&&nombre.value.trim()){
    e.preventDefault();enfocarCampo(rasgo);
   }
  };
  form.onsubmit=e=>{
   e.preventDefault();
   if(campos.hidden||!form.isConnected)return;
   const vacio=[nombre,rasgo].find(c=>c&&!c.value.trim());
   if(vacio){mensaje('Escribí una respuesta breve para continuar.');enfocarCampo(vacio);return}
   const r=corregir(l,estado,nombre.value,rasgo?.value);
   if(!r.correcto){
    marcar(nombre,r.nombre);marcar(rasgo,r.rasgo);msg.dataset.tipo='revisar';
    msg.textContent=inicial?'Revisá la cantidad del esquema típico.':extra?'Por revisar. Probá con los términos pedidos o consultá la clave.':
     r.otraZona?(l.id==='eg-adulto'&&i>=5?'Revisá la distancia al cuello.':'Ese nombre corresponde a otra zona. Revisá la ubicación.'):
     r.nombre?(l.id==='eg-adulto'&&i===7?'Nombre correcto. ¿Qué contiene el útero en esta etapa?':(l.validarSignos?'Signos correctos. ':'Nombre correcto. ')+'Rasgo por revisar. Reformulalo o compará con la clave.'):
     l.validarSignos?'Revisá los cuatro signos en el orden de las columnas.':r.rasgo?'Rasgo correcto. Nombre y ubicación por revisar.':'Por revisar. Probá con una frase breve o compará con la clave.';
    const revisar=r.nombre?rasgo:nombre;
    const propuesta=!extra&&!r.otraZona&&errata(l,revisar.value,p[r.nombre?1:0]);
    if(propuesta)boton(msg,'¿Quisiste decir «'+propuesta+'»?',()=>{
     pistaUsada(l,estado);revisar.value=propuesta;revisar.focus();msg.textContent='Confirmá la respuesta con Comprobar.';
    },'lm-correct');
    ajustar();enfocarCampo(revisar);revisar.select();verElemento(msg);return;
   }
   nota=inicial?'Cantidad correcta. Identificá cada zona.':r.extra||estado.seleccion||segunda(l,estado)?'✓ Respuesta correcta':'✓ '+rotulo(p[0])+' · '+rotulo(p[1]);
   if(r.fin)terminar();
   escena();
   if(!r.extra)resaltar(i);
  };
 }
 d.addEventListener('click',e=>{
  const z=e.target.closest('[data-part]');
  if(z){elegir(Number(z.dataset.part));return}
  if(e.target===d){
   const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
  }
 });
 d.addEventListener('keydown',e=>{
  e.stopPropagation();
  if(e.key==='Escape'&&!e.isComposing){e.preventDefault();d.close();return}
  const btn=e.target.closest('.lm-zonas button');
  if(btn&&['ArrowLeft','ArrowRight','ArrowDown','ArrowUp','Home','End'].includes(e.key)){
   e.preventDefault();
   const botones=[...$('.lm-zonas').children],pos=botones.indexOf(btn);
   const paso=e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:1;
   const n=e.key==='Home'?0:e.key==='End'?botones.length-1:(pos+paso+botones.length)%botones.length;
   btn.tabIndex=-1;botones[n].tabIndex=0;botones[n].focus();return;
  }
  const z=e.target.closest('[data-part]');
  if(z&&(e.key==='Enter'||e.key===' ')){e.preventDefault();elegir(Number(z.dataset.part))}
 });
 for(const ev of ['pointerdown','pointerup','dblclick','contextmenu','wheel'])d.addEventListener(ev,e=>e.stopPropagation());
 d.addEventListener('close',()=>{conservar();removeEventListener('resize',ajustarVentana);window.visualViewport?.removeEventListener('resize',ajustarVentana);d.remove();alCerrar?.()},{once:true});
 $('.lm-home').onclick=lista;$('.lm-x').onclick=()=>d.close();
 document.body.append(d);d.showModal();
 addEventListener('resize',ajustarVentana);window.visualViewport?.addEventListener('resize',ajustarVentana);
 const l=fichaLamina(id);
 if(l)abrir(l,!!l.construir&&!!modoInicial,modoInicial?modoInicial==='construir':undefined);else lista();
 return d;
}
