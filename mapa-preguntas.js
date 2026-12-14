import {resolverBanco,referenciasBanco} from './mapa-preguntas-ia.js';
import {registroPreguntas} from './mapa-preguntas-progreso.js';
import {icon} from './mapa-icones.js';
import {mezclar} from './mapa-parcial-banco.js';
import {entradas} from './mapa-curso-indice.js';
import {personajes} from './mapa-estudio.js';
import {cargarPreguntas,filtrarPreguntas,fuentes,nombreTema,secciones,temaSolicitado} from './mapa-preguntas-indice.js';

let servicios={};
export function conectarBanco(opciones){servicios=opciones}

export function botonPreguntas(id){
 const t=temaSolicitado(id);
 if(!t)return '';
 const etiqueta='Preguntas de '+nombreTema(t);
 return '<button type="button" class="pq-abrir" data-preguntas="'+t+'" aria-haspopup="dialog" aria-label="'+etiqueta+'" title="'+etiqueta+'">'+icon('book')+'<span>Preguntas</span></button>';
}

function poner(padre,tag,texto,clase=''){
 const x=document.createElement(tag);x.className=clase;x.textContent=texto;padre.append(x);return x;
}
function accion(padre,nombre,fn,clase=''){
 const b=poner(padre,'button',nombre,clase);b.type='button';b.onclick=fn;return b;
}
function opcion(padre,valor,nombre){
 const op=poner(padre,'option',nombre);op.value=valor;return op;
}
function etiqueta(f){
 if(f.refs.memoria)return 'Parcial · '+f.refs.memoria;
 if(f.refs.testimonios)return 'Testimonio · '+f.refs.testimonios.split(', ')[0].split(' · ').slice(1).join(' · ');
 const k=f.origenes[0];
 return fuentes[k]+(['p24','p25','banco100','anteriores'].includes(k)?' · '+f.refs[k].split(', ')[0]:'');
}
const etiquetas={hecha:'Hecha',repasar:'Para repasar','':'Sin hacer'};
const conteo=(n,singular,plural)=>n+' '+(n===1?singular:plural);
export function grupoPreguntas(grupo){
 const tema={loffler:'loeffler',ectos:'ectoparasitos',flavivirus:'arbovirus',lenti:'vih',libres:'protozoos',monoxenos:'helmintos',heteroxenos:'parasitologia',eosinofilia:'helmintos',triatominos:'vectores'}[grupo]||grupo;
 return abrirPreguntas(tema,'','grupo-'+grupo);
}
const bloque=32;
export function abrirPreguntas(id='',texto='',enfocar=''){
 const abierto=document.getElementById('preguntas-atlas');
 if(abierto)return abierto;
 const d=document.createElement('dialog');
 d.lang='es';d.id='preguntas-atlas';d.setAttribute('aria-labelledby','pq-titulo');
 d.innerHTML=`
  <div class="pq-cab">
   <div class="pq-emblema">${icon('book')}</div>
   <div class="pq-nombre"><h2 id="pq-titulo">Preguntas por tema</h2><div class="pq-cuenta" role="status">Preparando las preguntas…</div></div>
   <button type="button" class="pq-listar">${icon('pages')} Lista</button>
   <button type="button" class="pq-cerrar" aria-label="Cerrar preguntas">${icon('close')}</button>
  </div>
  <div class="pq-filtros" hidden>
   <select aria-label="Tema" class="pq-tema"></select>
   <select aria-label="Origen de la pregunta" class="pq-origen"></select>
   <select aria-label="Estado de la pregunta" class="pq-filtro">
    <option value="">Todo el progreso</option><option value="pendiente">Sin hacer</option><option value="repasar">Para repasar</option><option value="hecha">Hechas</option>
   </select>
   <label class="pq-busca">${icon('search')}<input type="search" autocomplete="off" aria-label="Buscar en las preguntas" placeholder="Buscar consigna o tema"></label>
  </div>
  <div class="pq-interior">
   <div class="pq-indice" aria-label="Consignas" role="navigation"></div>
   <section class="pq-practica" aria-label="Práctica"></section>
  </div>
  <div class="pq-estado"><span></span><span class="pq-guardar">Progreso y respuestas en este navegador</span></div>`;
 const $=s=>d.querySelector(s);
 const lista=$('.pq-indice'),zona=$('.pq-practica'),temas=$('.pq-tema'),origen=$('.pq-origen'),estado=$('.pq-filtro'),buscar=$('input');
 const error=()=>{$('.pq-guardar').textContent='Sin almacenamiento · solo durante esta sesión'};
 let almacen;
 try{almacen=window.localStorage}catch{error()}
 const {marca,guardar,leer}=registroPreguntas(almacen,error);
 const tema=temaSolicitado(id);
 let banco,visibles=[],actual,limite=bloque,filtradas=[],seleccion=null;
 let pedido;
 function cancelar(){pedido?.abort();pedido=null}
 const pausa=new Set();
 const movil=matchMedia('(max-width:720px)');
 const verLista=si=>{
  d.classList.toggle('pq-elegir',si);
  $('.pq-listar').setAttribute('aria-expanded',String(si));
  if(si&&!buscar.matches(':focus'))lista.querySelector('[aria-current]')?.focus();
 };
 $('.pq-cerrar').onclick=()=>d.close();
 $('.pq-listar').onclick=()=>verLista(!d.classList.contains('pq-elegir'));
 d.addEventListener('close',()=>{cancelar();d.remove()},{once:true});
 d.addEventListener('cancel',e=>{
  if(movil.matches&&actual&&d.classList.contains('pq-elegir')){e.preventDefault();verLista(false)}
 });
 d.addEventListener('keydown',e=>e.stopPropagation());
 document.body.append(d);d.showModal();
 function iniciar(datos){
  if(!d.open)return;
  banco=datos;
  const cuenta=new Map();
  for(const q of banco)for(const k of q.temas)cuenta.set(k,1+(cuenta.get(k)||0));
  opcion(temas,'','Todos los temas');
  for(const [nombre,ids] of secciones){
   const grupo=poner(temas,'optgroup','');grupo.label=nombre;
   for(const k of ids)if(cuenta.has(k)||tema===k)opcion(grupo,k,nombreTema(k)+' · '+(cuenta.get(k)||0));
  }
  temas.value=tema;buscar.value=texto;
  opcion(origen,'','Todos los orígenes');
  opcion(origen,'parcial','Solo parciales');
  opcion(origen,'practica','Solo práctica');
  const exactas=poner(origen,'optgroup','');exactas.label='Elegir una fuente';
  for(const [k,n] of Object.entries(fuentes))opcion(exactas,k,n);
  $('.pq-filtros').hidden=false;
  temas.onchange=()=>{buscar.value='';origen.value=estado.value='';filtrar()};
  origen.onchange=estado.onchange=()=>filtrar();
  buscar.oninput=()=>filtrar('',true);
  buscar.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&actual){e.preventDefault();abrir(actual,true)}};
  filtrar(enfocar);
 }
 function filtrar(elegida='',desdeBusqueda=false){
  filtradas=filtrarPreguntas(banco,{tema:temas.value,texto:buscar.value,origen:origen.value},marca);
  visibles=filtrarPreguntas(filtradas,{estado:estado.value},marca);
  pausa.clear();limite=bloque;lista.scrollTop=0;
  const predeterminada=visibles.find(q=>q.id===elegida)||visibles.find(q=>!marca(q.id))||
   visibles.find(q=>marca(q.id)==='repasar')||visibles[0];
  const portada=entradas.get(temas.value)?.portada||temas.value;
  const img=personajes.get(portada)?.imagen;
  const emblema=$('.pq-emblema');
  if(img){emblema.replaceChildren();const foto=poner(emblema,'img','');foto.src='./'+img;foto.alt=''}
  else emblema.innerHTML=icon('book');
  $('#pq-titulo').textContent=nombreTema(temas.value)||'Preguntas por tema';
  if(predeterminada)abrir(predeterminada,false,true);
  else vacio();
  if(desdeBusqueda&&movil.matches&&actual)verLista(true);
 }
 function limpiar(){
  temas.value=origen.value=estado.value=buscar.value='';filtrar();
 }
 function vacio(){
  cancelar();
  actual=null;verLista(false);resumen();lista.replaceChildren();zona.replaceChildren();
  d.classList.add('pq-vacio');
  poner(zona,'h3','No hay preguntas con esos filtros.');
  if(temas.value&&(buscar.value||estado.value||origen.value)){
   accion(zona,'Todas las de este tema',()=>{origen.value=estado.value=buscar.value='';filtrar()},'pq-principal');
  }
  accion(zona,'Ver todo el banco',limpiar);
 }
 function resumen(){
  const n=visibles.length,h=filtradas.filter(q=>marca(q.id)==='hecha').length;
  const pendientes=filtradas.filter(q=>!marca(q.id)).length;
  const reales=visibles.filter(q=>q.parcial).length;
  $('.pq-cuenta').textContent=conteo(n,'pregunta','preguntas')+' · '+reales+' de parciales';
  $('.pq-estado span').textContent=pendientes+' sin hacer · '+(filtradas.length-h-pendientes)+' para repasar · '+conteo(h,'hecha','hechas');
 }
 function indice(reiniciar=false){
  const indiceActual=visibles.indexOf(actual);
  const previo=lista.scrollTop;
  limite=Math.max(limite,Math.ceil((indiceActual+1)/bloque)*bloque);
  if(reiniciar||!lista.querySelector('[data-fila="'+indiceActual+'"]')){
   lista.replaceChildren();
   for(const [i,q] of visibles.slice(0,limite).entries()){
    const b=accion(lista,'',()=>abrir(q,true),'pq-fila');
    b.dataset.fila=i;
    const meta=poner(b,'span','','pq-meta');
    poner(meta,'b',etiqueta(q));poner(meta,'span',etiquetas[marca(q.id)],'pq-marca');
    poner(b,'span',q.pregunta.replace(' [incompleta]',''),'pq-corta');
    b.dataset.estado=marca(q.id);
   }
   if(limite<visibles.length)accion(lista,'Ver más preguntas',()=>{
    const i=limite;limite+=bloque;indice(true);lista.querySelector('[data-fila="'+i+'"]')?.focus({preventScroll:true});
   },'pq-mas');
   lista.scrollTop=previo;
  }
  lista.querySelector('[aria-current]')?.removeAttribute('aria-current');
  const b=lista.querySelector('[data-fila="'+indiceActual+'"]');
  if(b){
   b.setAttribute('aria-current','true');
   const r=b.getBoundingClientRect(),v=lista.getBoundingClientRect();
   if(r.bottom>v.bottom||r.top<v.top)lista.scrollTop+=r.top-v.top-8;
  }
 }
 function avanzar(){
  cancelar();
  const i=visibles.indexOf(actual);
  const cola=visibles.slice(i+1).concat(visibles.slice(0,i)).filter(q=>!pausa.has(q.id));
  if(estado.value)visibles=filtrarPreguntas(filtradas,{estado:estado.value},marca);
  const quedan=cola.filter(q=>!estado.value||visibles.includes(q));
  const proxima=quedan.find(q=>!marca(q.id))||quedan[0];
  if(proxima)abrir(proxima,true,!!estado.value);
  else{
   actual=null;resumen();zona.replaceChildren();indice(true);zona.scrollTop=0;
   const h=poner(zona,'h3','Terminaste esta vuelta.');h.tabIndex=-1;h.focus({preventScroll:true});
   const rep=filtradas.filter(q=>marca(q.id)==='repasar').length;
   const sin=filtradas.filter(q=>!marca(q.id)).length;
   poner(zona,'p',sin+' sin hacer · '+rep+' para repasar · '+conteo(filtradas.length-rep-sin,'hecha','hechas'));
   if(rep)accion(zona,'Repasar pendientes',()=>{estado.value='repasar';filtrar()},'pq-principal');
   if(sin)accion(zona,'Hacer las que faltan',()=>{estado.value='pendiente';filtrar()},'pq-principal');
   accion(zona,'Volver a la lista',()=>{estado.value='';filtrar();if(movil.matches)verLista(true)});
  }
 }
 function abrir(q,foco=false,reiniciar=false){
  cancelar();
  d.classList.remove('pq-vacio');
  actual=q;seleccion=null;verLista(false);resumen();indice(reiniciar);
  const i=visibles.indexOf(q),datos=leer(q.id);
  zona.replaceChildren();zona.scrollTop=0;
  const meta=poner(zona,'div','','pq-meta');
  poner(meta,'b',etiqueta(q));poner(meta,'span',(i+1)+' de '+visibles.length);
  if(q.afines.includes(temas.value))poner(zona,'small','Consigna general del grupo. Podés usar este personaje como ejemplo.','pq-aviso');
  if(q.pregunta.endsWith('[incompleta]'))poner(zona,'small','Enunciado incompleto en la fuente · versión para practicar','pq-aviso');
  const pregunta=poner(zona,'h3',q.pregunta.replace(' [incompleta]',''));pregunta.tabIndex=-1;
  if(foco)pregunta.focus({preventScroll:true});
  let opciones;
  if(q.opciones){
   opciones=poner(zona,'div','','pq-opciones');
   for(const [j,k] of mezclar(q.opciones.map((_,i)=>i)).entries()){
    const b=accion(opciones,'',()=>{
     seleccion=k;for(const x of opciones.children)x.setAttribute('aria-pressed',String(x===b));
    });
    b.dataset.op=k;b.setAttribute('aria-pressed','false');poner(b,'b',String.fromCharCode(65+j));poner(b,'span',q.opciones[k]);
   }
  }
  const titulo=poner(zona,'div','','pq-renglon');
  const label=poner(titulo,'label',q.opciones?'Tu razonamiento':'Tu respuesta');label.htmlFor='pq-texto';
  const marcaActiva=poner(titulo,'span',etiquetas[datos.estado],'pq-marca');marcaActiva.dataset.estado=datos.estado;
  const campo=poner(zona,'textarea','');campo.id='pq-texto';campo.rows=q.opciones?2:5;
  campo.placeholder='Escribí acá o respondé en voz alta.';
  // Una respuesta ya terminada no revela la solución en el próximo intento.
  if(datos.estado&&datos.texto){
   const viejo=poner(zona,'details','','pq-anterior');
   poner(viejo,'summary','Tu respuesta anterior');poner(viejo,'p',datos.texto);
  }else campo.value=datos.texto;
  campo.oninput=()=>guardar(q.id,{texto:campo.value});
  const solucion=poner(zona,'div','','pq-solucion');solucion.hidden=true;
  const botones=poner(zona,'div','','pq-botones');
  function calificar(valor){
   guardar(q.id,{estado:valor,texto:campo.value||datos.texto});
   const b=lista.querySelector('[aria-current]');
   if(b){b.dataset.estado=valor;b.querySelector('.pq-marca').textContent=etiquetas[valor]}
   pausa.add(q.id);avanzar();
  }
  function citar(padre,ref){
   const fuente=poner(padre,'details','','pq-cita');
   poner(fuente,'summary',ref.titulo+' · pág. '+ref.pagina);
   poner(fuente,'p',ref.cita||ref.snippet);
   if(ref.id&&servicios.abrirPagina)accion(fuente,'Ver página',()=>servicios.abrirPagina(ref.id,ref.pagina,'es',ref.cita||ref.snippet));
  }
  function mostrarIA(panel,resultado){
   panel.replaceChildren();
   const {texto,refs,nombre,aviso,desconectada,permiteGeneral,general,fonte}=resultado;
   const respaldo=referenciasBanco.get(q.id);
   if(texto){
    poner(panel,'strong',nombre+(general?' · Respuesta general sin verificar con tus PDF':' · Respuesta con tus apuntes'));
    poner(panel,'p',texto);
    for(const ref of refs||[])citar(panel,ref);
    return;
   }
   if(respaldo){
    poner(panel,'strong','Respuesta de referencia');
    poner(panel,'p',respaldo.texto);
    const fuente=poner(panel,'details','','pq-cita');
    poner(fuente,'summary',respaldo.fuente);
    poner(fuente,'p',respaldo.url);
   }
   if(fonte){
    poner(panel,'small','Pasaje relacionado de tus apuntes','pq-aviso');
    citar(panel,fonte);
   }
   poner(panel,'p',aviso,'pq-aviso');
   const opciones=poner(panel,'div','','pq-enlaces');
   if(desconectada&&servicios.conectar){
    accion(opciones,'Conectar ChatGPT',async()=>{
     try{await servicios.conectar({tema:temas.value,id:q.id},()=>d.open&&actual===q&&panel.isConnected)}
     catch{poner(panel,'p','No pude conectar esta pestaña. Volvé a abrir Atlas en tu PC.')}
    });
   }
   if(permiteGeneral)accion(opciones,'Consultar sin PDF',()=>consultar(panel,true));
   accion(opciones,'Reintentar',()=>consultar(panel));
  }
  async function consultar(panel,general=false){
   cancelar();
   const trabajo=pedido=new AbortController();
   const {signal}=trabajo;
   panel.replaceChildren();
   const activo=()=>!signal.aborted&&d.open&&actual===q&&panel.isConnected;
   const demora=setTimeout(()=>{
    if(!activo())return;
    cancelar();
    mostrarIA(panel,{aviso:'La consulta tardó demasiado. Podés volver a intentarlo.'});
   },90000);
   signal.addEventListener('abort',()=>clearTimeout(demora),{once:true});
   poner(panel,'strong',general?'Consultando sin PDF…':'Consultando la IA con tus apuntes…');
   accion(panel,'Cancelar',()=>{
    cancelar();panel.replaceChildren();
    accion(panel,'Responder con IA',()=>consultar(panel));
   },'pq-cancelar');
   try{
    const resultado=await resolverBanco(q,servicios,{signal,general});
    if(activo())mostrarIA(panel,resultado);
   }catch(e){
    if(activo())mostrarIA(panel,{aviso:'No pude consultar la IA. Revisá la conexión y volvé a intentarlo.',desconectada:!!e.conectar||[401,403].includes(e.status)});
   }finally{
    clearTimeout(demora);
    if(pedido===trabajo)pedido=null;
   }
  }
  function revelar(){
   botones.replaceChildren();solucion.hidden=false;
   if(opciones){
    for(const x of opciones.children){
     x.disabled=true;
     if(Number(x.dataset.op)===q.correcta)x.classList.add('pq-correcta');
     else if(x.getAttribute('aria-pressed')==='true')x.classList.add('pq-error');
    }
   }
   const r=seleccion==null?'Respuesta de referencia':seleccion===q.correcta?'Opción correcta':'Revisá tu elección';
   solucion.tabIndex=-1;
   const tit=q.respuesta?poner(solucion,'strong',r):solucion;
   if(q.respuesta)poner(solucion,'p',q.respuesta);
   const panel=poner(solucion,'div','','pq-ia');
   panel.setAttribute('role','status');
   if(q.respuesta)accion(panel,'Explicar con IA',()=>consultar(panel));
   else consultar(panel);
   accion(botones,'Repasar',()=>calificar('repasar'),'pq-repasar');
   accion(botones,'La sé',()=>calificar('hecha'),'pq-principal');
   tit.tabIndex=-1;tit.focus({preventScroll:true});
   if(botones.getBoundingClientRect().bottom>zona.getBoundingClientRect().bottom)
    zona.scrollTop+=solucion.getBoundingClientRect().top-zona.getBoundingClientRect().top-16;
  }
  accion(botones,'Saltar',()=>{pausa.add(q.id);avanzar()});
  accion(botones,q.respuesta?'Ver respuesta':'Responder con IA',revelar,'pq-principal');
  if(!q.respuesta)poner(zona,'small','La IA recibe la consigna y hasta tres fragmentos de tus PDF. Tu respuesta queda en este navegador.','pq-privacidad');
  const fuentesQ=poner(zona,'details','','pq-fuentes');
  poner(fuentesQ,'summary','Fuentes y temas relacionados');
  const usadas=new Set();
  for(const k of q.origenes){
   const ref=q.refs[k];if(usadas.has(ref))continue;usadas.add(ref);
   poner(fuentesQ,'p',fuentes[k]+' · '+ref);
  }
  const enlaces=poner(fuentesQ,'div','','pq-enlaces');
  for(const t of q.temas){
   const btn=accion(enlaces,nombreTema(t),()=>{
    temas.value=t;buscar.value=origen.value=estado.value='';filtrar(q.id);
   });btn.disabled=t===temas.value;
  }
 }
 function cargar(){
  cargarPreguntas().then(iniciar).catch(e=>{
   if(!d.open)return;
   console.error('Banco de preguntas',e);
   $('.pq-cuenta').textContent='No se pudo cargar el banco. Revisá la conexión.';
   zona.replaceChildren();accion(zona,'Reintentar',cargar,'pq-principal');
  });
 }
 cargar();return d;
}
