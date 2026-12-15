import {construirMapa,camino,filtros} from './mapa-comun-modelo.js';
import {esc,retrato,vistaComun} from './mapa-comun-vista.js';
import {simbolo,tonos} from './mapa-comun-arte.js';
import {icon} from './mapa-icones.js';
import {identificar} from './mapa-fontes-curso.js';
import {temaPersonaje,temaTitulo} from './mapa-curso-indice.js';
import {rootOf} from './mapa-modelo.js';
import {abrirPreguntas} from './mapa-preguntas.js?v=ia-1';

const svg=d=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
const marcas={
 inicio:svg('M3 11 12 3l9 8m-16-1v10h5v-6h4v6h5V10'),
 todo:svg('M12 9V5m0 10v4M5 5h14M5 19h14M3 3h4v4H3zm14 0h4v4h-4zM3 17h4v4H3zm14 0h4v4h-4zM9 9h6v6H9z'),
 antes:svg('M15 5 8 12l7 7'), info:svg('M12 11v5m0-9v.3M2 12a10 10 0 1 1 20 0 10 10 0 1 1-20 0'),
 rueda:svg('M5 8a7 7 0 1 1 14 0v8a7 7 0 1 1-14 0ZM12 6v5')
};
const boton=(k,n,i,t='')=>'<button type="button" data-mc="'+k+'" title="'+n+'" aria-label="'+n+'">'+(marcas[i]||icon(i))+(t?'<span>'+t+'</span>':'')+'</button>';
const ruta=n=>camino(n).slice(1).map(p=>p.label).join(' › ');
const esGrupo=n=>n.nivel&&!n.tema;
const cabecera=()=>'<div class="mc-cab">'+
 '<div class="mc-logo">'+document.querySelector('.brand svg').outerHTML+'<strong>Atlas Viral</strong><h2>Mapa conceptual</h2></div>'+
 '<div class="mc-busca">'+icon('search')+'<input type="search" placeholder="Buscar tema o concepto" aria-label="Buscar tema o concepto" autocomplete="off" aria-controls="mc-resultados"><kbd>/</kbd><div id="mc-resultados" hidden></div></div>'+
 '<div class="mc-salir">'+boton('ayuda','Cómo usar el mapa','help')+boton('cerrar','Volver al mapa mental','close')+'</div></div>'+
 '<div class="mc-opciones"><div class="mc-filtros" role="group" aria-label="Filtrar temas">'+filtros.map(f=>'<button type="button" data-filtro="'+f+'">'+f+'</button>').join('')+'</div>'+
 '<div class="mc-acciones">'+boton('inicio','Vista inicial','inicio','Inicio')+boton('todo','Expandir todo','todo','Expandir todo')+'</div></div>'+
 '<div class="mc-ruta" hidden></div>';
const cuerpo=()=>'<div class="mc-contenido"><div class="mc-area">'+
 '<div class="mc-campo" role="group" aria-label="Mapa de microbiología"><div class="mc-plano"></div></div>'+
 '<button class="mc-mini" hidden title="Mover la vista" aria-label="Minimapa"></button>'+
 '<div class="mc-pie"><div class="mc-consejo">'+icon('hand')+'<span>Arrastrá para mover</span><i></i>'+marcas.rueda+'<span>Usá la rueda para acercar</span></div>'+
 '<button class="mc-nota" hidden></button><div class="mc-zoom">'+boton('menos','Alejar','minus')+
 '<button class="mc-escala" title="Escala original" data-mc="escala">100%</button>'+boton('mas','Acercar','plus')+'<i></i>'+boton('ajustar','Ajustar a la pantalla','fit')+'</div></div></div>'+
 '<aside class="mc-detalle" aria-label="Detalle del concepto" hidden></aside></div>';

export function instalarConceptos({boton:entrada,paginas,select,confirm}){
 if(!entrada)return;
 let ultimo;
 function abrir(){
  if(document.getElementById('atlas-comun'))return;
  const d=document.createElement('dialog');
  d.id='atlas-comun';d.setAttribute('aria-label','Mapa conceptual de microbiología');d.lang='es';
  d.innerHTML=cabecera()+cuerpo();
  document.body.append(d);
  const $=s=>d.querySelector(s),accion=k=>$('[data-mc="'+k+'"]');
  const rutaBarra=$('.mc-ruta'),detalle=$('.mc-detalle'),nota=$('.mc-nota'),input=$('.mc-busca input'),resultados=$('#mc-resultados');
  const vista=vistaComun(d,elegir);
  const pila=[];
  let filtro='Todos',modelo=construirMapa(),abiertos=new Set(),actual,modo='inicio',panel=false;
  const grupos=()=>[...modelo.indice.values()].filter(esGrupo);
  const estado=()=>({filtro,ids:[...abiertos],id:actual?.id,modo,panel});
  function recordar(){
   pila.push(estado());
   if(pila.length>60)pila.shift();
  }
  function restaurar(s){
   if(filtro!==s.filtro){filtro=s.filtro;modelo=construirMapa(filtro)}
   abiertos=new Set(s.ids);actual=modelo.indice.get(s.id);modo=s.modo;panel=s.panel;
   pintar();
  }
  function inicio(f=filtro){
   filtro=f;modelo=construirMapa(filtro);
   abiertos=new Set(modelo.centro.hijos.map(n=>n.id));
   actual=null;modo='inicio';panel=false;pintar();
  }
  function ir(n,teclado=false,desdeLejos=false){
   // Desde el panorama, acercar el grupo con sus hijos inmediatos, sin
   // dejar a esos hijos separados por centenares de fichas de otras ramas.
   if(modo==='todo'||desdeLejos)abiertos=new Set(modelo.centro.hijos.map(h=>h.id));
   if(!n.tema)for(const id of abiertos)if(id.startsWith(n.id+'-'))abiertos.delete(id);
   for(const p of camino(n))if(esGrupo(p))abiertos.add(p.id);
   actual=n;panel=!!n.tema;modo='rama';pintar(teclado);
  }
  function elegir(n,teclado,desdeLejos=false){
   recordar();
   if(n===modelo.centro){inicio();return}
   if(!desdeLejos&&!n.tema&&abiertos.has(n.id)&&modo!=='todo'&&!(modo==='inicio'&&$('.mc-campo').clientWidth<760)){
    for(const id of abiertos)if(id===n.id||id.startsWith(n.id+'-'))abiertos.delete(id);
    actual=n.padre.nivel?n.padre:null;
    modo=actual?'rama':'ajuste';panel=false;
    pintar(teclado);
   }else ir(n,teclado,desdeLejos);
  }
  function volver(){
   if(pila.length)restaurar(pila.pop());else inicio();
  }
  function pintar(teclado=false){
   for(const b of d.querySelectorAll('[data-filtro]'))b.setAttribute('aria-pressed',String(b.dataset.filtro===filtro));
   const completo=grupos().every(n=>abiertos.has(n.id));
   const rotulo=completo?'Contraer todo':'Expandir todo';
   const expandir=accion('todo');
   expandir.title=rotulo;expandir.setAttribute('aria-label',rotulo);
   expandir.innerHTML=(completo?icon('minus'):marcas.todo)+'<span>'+rotulo+'</span>';
   accion('inicio').hidden=modo==='inicio'&&filtro==='Todos';
   rutaBarra.hidden=!actual;
   rutaBarra.innerHTML=actual?boton('antes','Volver a la vista anterior','antes')+'<div>'+
    camino(actual).map(p=>'<button data-ir="'+p.id+'">'+esc(p.label)+'</button>').join('<span>›</span>')+'</div>':'';
   if(actual)rutaBarra.lastChild.scrollLeft=rutaBarra.lastChild.scrollWidth;
   nota.hidden=!actual||!!actual.tema||panel;
   $('.mc-consejo').hidden=!!actual;
   if(!nota.hidden){
    nota.innerHTML=marcas.info+'<span>'+esc(actual.note)+'</span><b>Ver '+actual.temas.size+(actual.temas.size===1?' tema':' temas')+'</b>';
    nota.title='Ver explicación y temas';nota.style.setProperty('--tono',tonos[actual.eje]);
   }
   detalle.hidden=!panel;
   if(panel)mostrarDetalle();
   vista.mostrar(modelo.centro,abiertos,actual,modo,teclado);
  }
  function mostrarDetalle(){
   const n=actual;
   detalle.style.setProperty('--tono',tonos[n.eje]);
   const referencias=new Map();
   for(const p of camino(n).reverse())for(const [nombre,url] of p.sources||[])if(!referencias.has(url))referencias.set(url,nombre);
   const gp=n.tema&&(identificar(n.label)?.faixas.get('gp-cursada')||n.entrada.guia);
   let html='<div class="mc-dcab">'+(n.tema?retrato(n):simbolo(n.eje))+'<div><small>'+esc(n.entrada?.grupo||'Grupo')+'</small><h3>'+esc(n.label)+'</h3></div>'+boton('ocultar','Cerrar detalle','close')+'</div>'+
    '<div class="mc-texto"><strong>'+esc(n.padre.label)+'</strong><p>'+esc(n.note)+'</p></div>';
   if(n.tema){
    html+='<h4>Conexiones del tema</h4>';
    const lista=modelo.temas.get(n.tema);
    for(const eje of modelo.centro.hijos){
     const opciones=lista.filter(p=>p.eje===eje.eje);
     if(!opciones.length)continue;
     html+='<div class="mc-rel" style="--tono:'+tonos[eje.eje]+'"><strong>'+simbolo(eje.eje)+esc(eje.label)+'</strong>'+
      opciones.map(p=>'<button data-ir="'+p.id+'" '+(n===p?'aria-current="true"':'')+'>'+
      esc(camino(p).slice(2,-1).map(a=>a.label).join(' › '))+'</button>').join('')+'</div>';
    }
    const mapas=paginas().filter(p=>!p.libre&&(temaPersonaje(p.personaje)||temaTitulo(rootOf(p).title))===n.tema);
    html+='<div class="mc-estudio">'+boton('preguntas','Preguntas de '+esc(n.label),'book','Preguntas de práctica')+
     mapas.map(p=>'<button data-pagina="'+esc(p.id)+'">'+icon('tree')+'Abrir mi mapa · '+esc(rootOf(p).title)+'</button>').join('')+'</div>';
   }else{
    html+='<h4>'+n.temas.size+(n.temas.size===1?' tema en común':' temas en el grupo')+'</h4>';
    const miembros=[...n.temas].map(id=>modelo.temas.get(id).find(p=>p.id.startsWith(n.id+'-')));
    html+=miembros.sort((a,b)=>a.label.localeCompare(b.label,'es')).map(p=>'<button class="mc-miembro" data-ir="'+p.id+'">'+retrato(p)+esc(p.label)+'</button>').join('');
   }
   if(gp||referencias.size)html+='<details class="mc-referencias"><summary>Fuentes de estudio</summary>'+
    (gp?'<p>GP de Cursada · págs. '+esc(gp)+'</p>':'')+
    [...referencias].map(([url,nombre])=>'<a href="'+esc(url)+'" rel="noreferrer">'+esc(nombre)+'</a>').join('')+'</details>';
   detalle.innerHTML=html;detalle.scrollTop=0;
  }
  function ocultarDetalle(){
   panel=false;
   if(actual?.tema)actual=actual.padre;
   pintar();
  }
  function cerrarBusqueda(){
   resultados.hidden=true;input.value='';
  }
  function buscar(){
   const lista=modelo.buscar(input.value);
   resultados.hidden=!input.value.trim();
   resultados.innerHTML=lista.map(n=>'<button type="button" data-ir="'+n.id+'" style="--tono:'+tonos[n.eje]+'">'+
    (n.tema?retrato(n):simbolo(n.eje))+'<span>'+esc(n.label)+'<small>'+
    esc(n.tema?n.entrada.grupo+' · '+modelo.temas.get(n.tema).length+' conexiones':ruta(n.padre))+'</small></span></button>').join('')||
    '<p>Sin coincidencias'+(filtro!=='Todos'?' en '+filtro:'')+'.</p>';
   resultados.scrollTop=0;
  }
  input.oninput=buscar;
  input.onkeydown=e=>{
   if(e.key==='Enter'&&!e.isComposing){e.preventDefault();resultados.querySelector('button')?.click()}
   if(e.key==='ArrowDown'){e.preventDefault();resultados.querySelector('button')?.focus()}
  };
  d.addEventListener('pointerdown',e=>{if(!e.target.closest('.mc-busca'))cerrarBusqueda()});
  nota.onclick=()=>{panel=true;pintar()};
  d.onclick=e=>{
   const b=e.target.closest('button');
   if(!b)return;
   const {mc,filtro:f,ir:id,pagina}=b.dataset;
   if(f){recordar();inicio(f);return}
   if(id){
    const n=modelo.indice.get(id);
    cerrarBusqueda();input.blur();
    if(!n)return;
    recordar();
    if(!n.nivel)inicio();else ir(n,e.detail===0);
    return;
   }
   if(pagina){ultimo=estado();d.close();select(pagina);return}
   switch(mc){
    case 'cerrar':ultimo=undefined;d.close();break;
    case 'inicio':recordar();inicio('Todos');break;
    case 'antes':volver();break;
    case 'ocultar':ocultarDetalle();break;
    case 'todo':{
     recordar();
     const lista=grupos(),plegar=lista.every(n=>abiertos.has(n.id));
     abiertos=new Set(plegar?[]:lista.map(n=>n.id));
     panel=false;modo=plegar?'ajuste':'todo';actual=null;pintar();break;
    }
    case 'ajustar':recordar();actual=null;panel=false;modo='ajuste';pintar();break;
    case 'mas':vista.zoom(1.3);break;
    case 'menos':vista.zoom(1/1.3);break;
    case 'escala':vista.restaurar();break;
    case 'preguntas':abrirPreguntas(actual.tema);break;
    case 'ayuda':{
     if(!detalle.hidden&&detalle.querySelector('.mc-ayuda')){pintar();break}
     detalle.hidden=false;
     detalle.innerHTML='<div class="mc-dcab mc-ayuda"><h3>Cómo explorar</h3>'+boton('finayuda','Cerrar ayuda','close')+'</div>'+
      '<p>Tocá un grupo para abrirlo o cerrarlo. El número cuenta temas distintos dentro de esa rama. Un mismo tema puede pertenecer a varios grupos.</p>'+
      '<p>Tocá el nombre de un agente para ver qué tiene en común con los demás. Elegí otra conexión para seguirlo por el mapa.</p>'+
      '<p>Para moverte, arrastrá el fondo. Acercá y alejá con dos dedos, la rueda o los botones + y −. Usá el minimapa para cambiar de zona.</p>'+
      '<p>El botón de encuadre muestra todas las ramas abiertas. El centro vuelve a la vista inicial.</p>'+
      '<p>Con el teclado usá / para buscar, las flechas para desplazarte y Esc para volver.</p>'+
      '<p>El mapa reúne los 46 temas de la cursada, incluidos los vectores. Los filtros siguen las categorías del Atlas. Los ectoparásitos se incluyen en Parásitos.</p>';
     detalle.scrollTop=0;break;
    }
    case 'finayuda':pintar();break;
   }
  };
  d.onkeydown=e=>{
   e.stopPropagation();
   if(e.key==='Escape'){
    e.preventDefault();
    if(!resultados.hidden)cerrarBusqueda();
    else if(detalle.querySelector('.mc-ayuda')&&!detalle.hidden)pintar();
    else if(panel)ocultarDetalle();
    else if(modo!=='inicio'&&pila.length)volver();
    else d.close();
    return;
   }
   if(e.target===input||e.altKey||e.metaKey||e.ctrlKey)return;
   if(e.target.closest('#mc-resultados')&&['ArrowUp','ArrowDown'].includes(e.key)){
    e.preventDefault();(e.key==='ArrowUp'?e.target.previousElementSibling||input:e.target.nextElementSibling)?.focus();return;
   }
   if(e.key==='/'){e.preventDefault();input.focus()}
   if(e.key==='+'||e.key==='=')vista.zoom(1.3);
   if(e.key==='-')vista.zoom(1/1.3);
   if(e.target.closest('.mc-detalle'))return;
   const delta={ArrowLeft:[65,0],ArrowRight:[-65,0],ArrowUp:[0,65],ArrowDown:[0,-65]}[e.key];
   if(delta){e.preventDefault();vista.pan(...delta)}
  };
  d.addEventListener('close',()=>{
   d.remove();
   const url=new URL(location.href);
   if(url.searchParams.has('conceptos')){
    url.searchParams.delete('conceptos');history.replaceState(history.state,'',url);
   }
  },{once:true});
  accion('ayuda').autofocus=true;
  d.showModal();
  accion('ayuda').blur();
  if(ultimo){restaurar(ultimo);ultimo=undefined}else inicio();
 }
 entrada.addEventListener('click',()=>{confirm();abrir()});
 if(new URLSearchParams(location.search).has('conceptos'))queueMicrotask(abrir);
}
