import {abrirPreguntas,botonPreguntas,grupoPreguntas} from './mapa-preguntas.js?v=ia-1';
import {abrirParcial} from './mapa-parcial.js';
import {entradas,temaPersonaje} from './mapa-curso-indice.js';
import {accesosParciales,abrirRepaso,botonRepaso} from './mapa-repaso.js?v=preguntas-1';
import {indiceDeMapas,gruposDelIndice,formaSolicitada,palabrasDeBusqueda} from './mapa-seletor.js?v=parasitos-1';
import {portadaMapas} from './mapa-seletor-vista.js?v=parasitos-1';
import {bloquesDeCursada} from './mapa-bloques.js';
import {galeriaTemas,buscarMapas,tarjetaMapa,normalizar} from './mapa-galeria.js?v=cursada-1';
import {agrupaciones} from './mapa-agrupaciones-panel.js';
import {panelCiclos} from './mapa-ciclos-panel.js';
import {cicloDeFicha} from './mapa-ciclos-datos.js';
import {planDeEstudio} from './mapa-cursada.js?v=dictado-1';
import {icon} from './mapa-icones.js';
import {personajes,listar,progreso} from './mapa-estudio.js?v=dictado-1';

const niveles=[
 {numero:1,filtro:'inicial',nombre:'Comprensión inicial',corto:'Inicial',ayuda:'Entendí la idea principal.'},
 {numero:2,filtro:'repetido',nombre:'Repetición sin mirar',corto:'Sin mirar',ayuda:'Lo repetí de memoria, sin consultar los detalles.'},
 {numero:3,filtro:'completo',nombre:'Comprensión completa',corto:'Completa',ayuda:'Puedo explicarlo con todos los detalles.'}
];
export function filtrarNivel(clases,filtro){
 if(!filtro)return clases;
 if(filtro==='pendiente')return clases.filter(x=>!x.sabe);
 const numero=niveles.find(n=>n.filtro===filtro)?.numero??0;
 return clases.filter(x=>x.nivel===numero);
}

export function avanceCentral(p){
 const {hechos,total,estado}=progreso(p);
 const completo=estado==='completo';
 if(completo)return '<div class="avance-ficha lista" lang="es"><button type="button" class="repetir-onda" title="Repetir onda de plasma"><span aria-live="polite">'+icon('check')+'Completado</span></button></div>';
 const texto=hechos+' de '+total+' temas';
 return '<div class="avance-ficha" lang="es"><span aria-live="polite">'+texto+'</span>'+
  (total?'<button class="marcar-ficha" type="button" title="Marcar todos los temas como completados">Completar todo</button>':'')+'</div>';
}
export function botonTema(n,titulo){
 const accion=(n.completo?'Reabrir ':'Completar ')+titulo;
 return '<button type="button" class="marcar-tema" lang="es" title="'+accion+'" aria-label="'+accion+'" aria-pressed="'+!!n.completo+'">'+icon('check')+'</button>';
}
export function catalogo({practicar,paginas,elegir,repaso,registrar,celebrar,mapas,actual:actualId,retrato,abrirMapa,nuevoMapa}){
 const dialog=document.createElement('dialog');
 dialog.id='catalogo-estudio';dialog.lang='es';dialog.setAttribute('aria-labelledby','ce-titulo');
 dialog.innerHTML=`
  <div class="ce-top">
   <div class="ce-head">
    <h2 id="ce-titulo">Personajes</h2>
    <div class="ce-total"><span aria-live="polite"></span><progress></progress></div>
    <button class="ce-simuladores" type="button" aria-pressed="false">${icon('play')}Simuladores</button>
    <button class="ce-vista" type="button"></button>
    <button class="ce-cerrar" aria-label="Cerrar" type="button">${icon('close')}</button>
   </div>
   <div class="ce-modos" role="group" aria-label="Qué estudiar">
    <button data-modo="clase">Cursada</button>
    <button data-modo="ciclos">Ciclos</button>
    <button data-modo="mapas">Mis mapas</button>
    <button data-modo="parcial">Parciales</button>
    <button data-modo="agrupar">Agrupaciones</button>
    <button data-modo="todos">Todos · ${personajes.size}</button>
   </div>
   <div class="ag-filtros" role="group" aria-label="Serie de agrupaciones" hidden></div>
   <div class="ce-controles">
    <label>${icon('search')}<input type="search" aria-label="Buscar nombre o consigna" placeholder="Buscar nombre o consigna" autocomplete="off"></label>
    <button type="button" class="crear-libre" aria-haspopup="dialog" hidden>${icon('plus')}Mapa libre</button>
    <select aria-label="Progreso" class="ce-estado"></select>
   </div>
   <div class="ce-contexto">
    <div class="ce-ruta" hidden><button type="button">${icon('undo')}Volver</button><strong></strong></div>
    <div class="ce-etapas" role="group" aria-label="Filtrar por nivel de estudio" hidden>
     ${niveles.map(n=>`<button type="button" data-filtro="${n.filtro}" data-etapa="${n.numero}" title="${n.nombre} · ${n.ayuda}">
      <b>${n.numero}</b><span>${n.nombre}</span><span class="ce-corto">${n.corto}</span><strong></strong>
     </button>`).join('')}
    </div>
   </div>
   <div class="ce-grupos" role="group" aria-label="Grupos"></div>
  </div>
  <section class="ag-practica" aria-label="Practicar agrupaciones" hidden></section>
  <section class="cp-panel" aria-label="Ciclos de parásitos" hidden></section>
  <div class="ce-scroll">
   <div class="ce-resumen"></div>
   <div class="ce-grid"></div>
   <div class="ce-pendientes"></div>
   <div class="ce-vacio" hidden><p>No hay resultados con esos filtros.</p><button>Limpiar filtros</button></div>
  </div>`;
 document.body.append(dialog);
 const $=q=>dialog.querySelector(q),grid=$('.ce-grid'),scroller=$('.ce-scroll'),input=$('input'),estado=$('select');
 const vista=$('.ce-vista'),ruta=$('.ce-ruta'),etapas=$('.ce-etapas');
 const simuladores=$('.ce-simuladores');
 let simular=false,modo='clase',grupo='',bloque='',lista=false,origen=0;
 const grupos=['',...new Set([...personajes.values()].map(f=>f.grupo))].map(nombre=>{
  const btn=document.createElement('button');btn.textContent=nombre||'Todos';
  btn.onclick=()=>{grupo=nombre;dibujar()};
  $('.ce-grupos').append(btn);return {btn,nombre};
 });
 const filtros={
  todos:[['','Todo el progreso'],['pendiente','Sin empezar'],['curso','En curso'],['completo','Completados']],
  clase:[['','Todos los nombres'],['pendiente','Pendientes'],['sin-empezar','Sin empezar'],
   ...niveles.map(n=>[n.filtro,n.numero+' · '+n.corto])],
  parcial:[['','Todas las consignas'],['pendiente','Pendientes'],['extra','Faltan extras'],['completo','Resueltas'],['inactiva','Desactivadas']]
 };
 const panel=$('.ag-practica'),barra=$('.ag-filtros');
 const practica=agrupaciones({panel,barra,plan:()=>planDeEstudio(paginas(),repaso()),total,parciales:()=>cambiar('parcial')});
 const panelDeCiclos=$('.cp-panel');
 const ciclos=panelCiclos({panel:panelDeCiclos,abrirFicha(id){
  const desde=regreso();dialog.close();elegir(id,false,desde);
 }});
 const estrecho=matchMedia('(max-width:540px)');
 function adaptarBusqueda(){
  if(modo!=='clase')return;
  input.placeholder=estrecho.matches?'Buscar':input.getAttribute('aria-label');
  estado.options[0].textContent=estrecho.matches?'Todos':filtros.clase[0][1];
 }
 estrecho.addEventListener('change',adaptarBusqueda);
 function cambiar(vista,serie){
  simular=vista==='simular';
  modo=simular?'clase':vista;input.value=grupo=bloque='';lista=false;
  simuladores.hidden=modo!=='clase';
  simuladores.setAttribute('aria-pressed',simular);
  simuladores.innerHTML=icon(simular?'book':'play')+(simular?'Ver fichas':'Simuladores');
  dialog.classList.toggle('ce-simulando',simular);
  const juego=modo==='agrupar',verCiclos=modo==='ciclos';
  panel.hidden=barra.hidden=!juego;
  panelDeCiclos.hidden=!verCiclos;
  $('.ce-controles').hidden=scroller.hidden=juego||verCiclos;
  $('.ce-grupos').hidden=ruta.hidden=etapas.hidden=true;
  $('.ce-vista').hidden=juego||verCiclos||modo==='parcial';
  estado.hidden=modo==='mapas';
  $('.crear-libre').hidden=modo!=='mapas';
  $('.ce-total').hidden=modo==='mapas'||simular||verCiclos;
  $('#ce-titulo').textContent=simular?'Simuladores':modo==='mapas'?'Mis mapas':verCiclos?'Ciclos':'Personajes';
  for(const b of dialog.querySelectorAll('[data-modo]'))b.setAttribute('aria-pressed',b.dataset.modo===modo);
  if(juego){practica.abrir(serie);return}
  if(verCiclos){ciclos.abrir();return}
  estado.innerHTML=(filtros[modo]||[]).map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
  input.placeholder={clase:'Buscar nombre, tema o sigla',mapas:'Buscar en mis mapas',todos:'Buscar personaje o forma',parcial:'Buscar nombre o consigna'}[modo];
  input.setAttribute('aria-label',input.placeholder);
  adaptarBusqueda();
  dibujar();
 }
 etapas.onclick=e=>{
  const btn=e.target.closest('[data-filtro]');if(!btn)return;
  estado.value=btn.dataset.filtro===estado.value?'':btn.dataset.filtro;
  dibujar();
 };
 simuladores.onclick=()=>{
  const anterior={bloque,grupo,texto:input.value,estado:estado.value,origen};
  cambiar(simular?'clase':'simular');
  bloque=anterior.bloque;grupo=anterior.grupo;input.value=anterior.texto;estado.value=anterior.estado;origen=anterior.origen;
  dibujar();
 };
 cambiar(modo);
 function total(listos,cantidad,titulo){
  const texto=`${listos} de ${cantidad} ${titulo}`;
  $('.ce-total span').textContent=texto;
  $('progress').setAttribute('aria-label',texto);
  $('progress').max=cantidad||1;$('progress').value=listos;
 }
 function atlas(){
  const {resultados,completos,total:cantidad}=listar(paginas(),grupo,estado.value,input.value);
  total(completos,cantidad,'fichas completas');
  grid.innerHTML=resultados.map(({f,estado,hechos,total})=>{
   const status=estado==='completo'?icon('check')+'Completado':estado==='curso'?'En curso · '+hechos+'/'+total:'Sin empezar';
   return `<article class="ce-nombre"><button class="ce-ficha ${estado}" type="button" data-ficha="${f.id}">
     <img alt="" loading="lazy" width="108" height="108" src="./${f.imagen}">
     <strong>${f.nombre}</strong><span>${f.forma}</span>
     <small>${status}</small>
    </button>${botonPreguntas(f.id)}</article>`;
  }).join('');
 }
 function consigna(p){
  const toggle=`<button class="ce-incluir" data-marca="incluir-${p.id}" aria-pressed="${p.activa}" aria-label="Incluir ${p.titulo} en el repaso">${p.activa?'Quitar del repaso':'Incluir en el repaso'}</button>`;
  const fuente=p.opcional?`<a target="_blank" rel="noreferrer" href="https://www.paho.org/sites/default/files/2025-07/2011-cde-hsd-manual-capacitacao-malaria-chagas-laboratoristas-final-low.pdf#page=182">${p.fuente}</a>`:p.fuente;
  const extra=p.opciones.filter(x=>!x.enClase&&!x.sabe).length;
  const cubre=p.opciones.some(x=>!x.enClase&&x.sabe)?'Ya tenés los extras necesarios':'Alcanza con la cursada';
  const otras=p.alternativas.length?`<details class="ce-otras">
   <summary>Ya sé otro nombre</summary>
   <div class="ce-opciones">${p.alternativas.map(x=>`<button data-marca="${x.id}" aria-pressed="false" aria-label="Lo sé, ${x.nombre}">${icon('check')}${x.nombre}</button>`).join('')}</div>
  </details>`:'';
  return `<article class="ce-pregunta${p.completa?' resuelta':''}${p.activa?'':' inactiva'}" id="ce-${p.id}">
    <div class="ce-cabecera">
     <h3>${p.cantidad} ${p.titulo}</h3>
     ${p.activa?`<span class="ce-cuenta">${p.completa?icon('check'):''}${p.hechos}/${p.cantidad}</span>`:toggle}
    </div>
    ${p.activa?`<p class="ce-falta">${p.completa?'Consigna cubierta':extra?`Falta${extra>1?'n':''} ${extra} ${extra===1?'nombre extra':'nombres extra'}`:cubre}</p>
    <div class="ce-opciones">${p.opciones.map(x=>`
     <button data-marca="${x.id}" aria-pressed="${x.sabe}" aria-label="Lo sé, ${x.nombre}" class="${x.enClase?'':'adicional'}">
      ${icon('check')}${x.nombre}${!x.enClase&&!x.sabe?'<small>Extra</small>':''}
     </button>`).join('')}</div>${otras}`:''}
    ${p.nota&&(p.activa||p.opcional)?`<p class="ce-nota">${p.nota}</p>`:''}
    <button class="pq-abrir" type="button" data-grupo-pregunta="${p.id}">${icon('pen')}Responder</button>
    <footer><span>${fuente}</span>${p.activa?toggle:''}</footer>
   </article>`;
 }
 function foco(){
  const {clases,consignas,pendientes}=planDeEstudio(paginas(),repaso());
  const palabras=modo==='clase'?palabrasDeBusqueda(normalizar(input.value)):normalizar(input.value).trim().split(/\s+/);
  const coincide=(g,t)=>(!grupo||grupo===g)&&palabras.every(p=>normalizar(t).includes(p));
  const extras=pendientes.filter(x=>coincide(x.grupo,x.nombre+' '+x.titulo));
  const resumen=$('.ce-resumen');
  if(modo==='clase'){
   const bloques=bloquesDeCursada(clases),unidad=bloques.find(b=>b.id===bloque);
   const opciones=unidad?.clases||clases;
   const portada=!bloque&&!lista&&!grupo&&!estado.value&&!input.value.trim();
   const temas=new Map(bloques.flatMap(b=>b.clases.map(c=>[c.id,b.area+' '+b.titulo])));
   const seleccion=portada?opciones:opciones.filter(x=>coincide(x.grupo,[x.nombre,x.detalle,x.grupo,temas.get(x.id),...x.formas.map(f=>f.busqueda)].join(' ')));
   const cuentas=[0,0,0,0];
   for(const x of seleccion)cuentas[x.nivel]++;
   total(cuentas[3],seleccion.length,'completos');
   etapas.hidden=simular||portada;
   if(!etapas.hidden)for(const n of niveles){
    const btn=etapas.querySelector('[data-filtro="'+n.filtro+'"]');
    btn.setAttribute('aria-pressed',estado.value===n.filtro);
    btn.setAttribute('aria-label',`Filtrar por nivel ${n.numero} · ${n.nombre} (${cuentas[n.numero]})`);
    btn.querySelector('strong').textContent=cuentas[n.numero];
   }
   ruta.hidden=!bloque;
   if(bloque)ruta.querySelector('strong').textContent=unidad?.titulo||'Toda la cursada';
   $('.ce-grupos').hidden=portada||!!unidad;
   grid.classList.toggle('ce-portada',portada);
   if(simular)resumen.innerHTML='<p class="ce-simulacion-nota">'+(unidad?unidad.clases.length:clases.length)+' temas · 9 casos y 4 preguntas orales por tema. Elegí una hipótesis y cambiá una condición para compararlas.</p>';
   if(simular&&practicar){
    const btn=document.createElement('button');btn.type='button';btn.className='dg-practicar';
    btn.innerHTML=icon('pen')+'Escribir y animar';btn.onclick=()=>practicar();
    resumen.querySelector('.ce-simulacion-nota').append(btn);
   }
   if(portada)grid.innerHTML=galeriaTemas(bloques,simular);
   else{
    const visibles=filtrarNivel(seleccion,estado.value);
    grid.innerHTML=visibles.map(x=>simular?tarjetaSimular(x,input.value):tarjetaDeClase(x,input.value)).join('');
   }
   if(!simular&&!unidad&&extras.length&&(!estado.value||estado.value==='pendiente')){
    $('.ce-pendientes').innerHTML=`<section class="ce-extras">
     <div class="ce-cabecera"><h3>${icon('flag')}${extras.length} ${extras.length===1?'extra pendiente':'extras pendientes'}</h3>
      <div class="ce-accesos"><button data-ver="extra">Ver consignas ${icon('pages')}</button>
       <button data-practicar="extras">${icon('play')}Practicar agrupaciones</button></div></div>
     <div>${extras.map(x=>`<button data-ver="${x.consigna}" title="Ver ${x.titulo}">${x.nombre}</button>`).join('')}</div>
    </section>`;
   }
  }else{
   const activas=consignas.filter(p=>p.activa);
   total(activas.filter(p=>p.completa).length,activas.length,'consignas resueltas');
   const lista=consignas.filter(p=>{
    if(!p.opciones.some(x=>coincide(x.grupo,[x.nombre,p.cantidad,p.titulo,p.nota,x.grupo].join(' '))))return false;
    switch(estado.value){
     case 'pendiente':return p.activa&&!p.completa;
     case 'extra':return extras.some(x=>x.consigna===p.id);
     case 'completo':return p.activa&&p.completa;
     case 'inactiva':return !p.activa;
     default:return true;
    }
   });
   resumen.innerHTML=(!estado.value?accesosParciales(input.value,grupo):'')+'<p class="ce-ayuda">Marcá cada nombre que recordás. Las opciones en ámbar completan lo que falta fuera de la cursada.</p>';
   grid.innerHTML=lista.map(consigna).join('');
  }
  if((modo==='parcial'||simular&&!bloque)&&!input.value.trim()&&!estado.value&&!grupo){
   const b=document.createElement('button');
   b.type='button';b.className='pa-abrir';b.setAttribute('aria-haspopup','dialog');
   b.innerHTML=icon('pen')+'Simulacro de parcial · 5 preguntas';
   b.onclick=abrirParcial;resumen.prepend(b);
  }
  if(modo==='parcial'||simular&&!bloque){
   const acceso=document.createElement('button');
   acceso.type='button';acceso.className='pq-abrir pq-banco';acceso.setAttribute('aria-haspopup','dialog');
   acceso.innerHTML=icon('book')+(input.value.trim()?'Buscar en las preguntas':'Preguntas por tema');
   acceso.onclick=()=>abrirPreguntas('',input.value);
   resumen.prepend(acceso);
  }
 }
 function dibujar(conservar=false){
  if(!dialog.open)return;
  if(modo==='agrupar'){practica.abrir();return}
  if(modo==='ciclos')return;
  const scroll=conservar?scroller.scrollTop:0;
  const actual=dialog.querySelector(':focus');
  const selector=actual?.dataset.bloque?`[data-bloque="${actual.dataset.bloque}"]`:
   actual?.dataset.mapa?`[data-mapa="${CSS.escape(actual.dataset.mapa)}"]`:
   actual?.dataset.marca?`[data-marca="${actual.dataset.marca}"]`+(actual.dataset.etapa?`[data-etapa="${actual.dataset.etapa}"]`:''):
   actual?.dataset.ficha?`[data-ficha="${actual.dataset.ficha}"]`:null;
  const pregunta=actual?.closest('.ce-pregunta')?.id;
  const anterior=conservar&&selector?actual.getBoundingClientRect().top:null;
  for(const g of grupos)g.btn.setAttribute('aria-pressed',String(grupo===g.nombre));
  $('.ce-resumen').innerHTML=$('.ce-pendientes').innerHTML='';
  grid.classList.remove('ce-portada');
  grid.classList.toggle('ce-parciales',modo==='parcial');
  grid.classList.toggle('ce-lista',lista);
  vista.innerHTML=lista?icon('layout')+'Galería':icon('pages')+'Lista';
  $('.ce-grupos').hidden=modo==='mapas';
  if(modo==='todos')atlas();
  else if(modo==='mapas'){
   const guardados=mapas();
   const indice=indiceDeMapas(guardados.map(x=>x.p));
   const unidades=gruposDelIndice(indice).filter(g=>g.paginas.length);
   const unidad=unidades.find(g=>g.id===bloque);
   if(!unidad)bloque='';
   ruta.hidden=!unidad;
   ruta.querySelector('strong').textContent=unidad?.titulo||'';
   if(!unidad&&!lista&&!input.value.trim())grid.innerHTML=portadaMapas(unidades,actualId());
   else{
    const seleccion=unidad&&new Set(unidad.paginas);
    const visibles=seleccion?guardados.filter(x=>seleccion.has(x.p)):guardados;
    const numeros=new Map(indice.libres.map(item=>[item.paginas[0],item.numero]));
    grid.innerHTML=buscarMapas(visibles,input.value).map(x=>tarjetaMapa(x,actualId(),retrato,numeros.get(x.p))).join('');
    if(lista&&!unidad&&!input.value.trim())vista.innerHTML=icon('layout')+'Grupos';
   }
  }else foco();
  $('.ce-vacio').hidden=!!(grid.childElementCount||$('.ce-extras,.ra-accesos'));
  scroller.scrollTop=scroll;
  if(anterior!==null){
   const siguiente=$(pregunta?'#'+pregunta+' '+selector:selector);
   if(siguiente){
    siguiente.focus({preventScroll:true});
    scroller.scrollTop+=siguiente.getBoundingClientRect().top-anterior;
   }else (estado.hidden?input:estado).focus({preventScroll:true});
  }
 }
 function volver(){
  const id=bloque;
  bloque=grupo=input.value=estado.value='';lista=false;dibujar();
  scroller.scrollTop=origen;
  grid.querySelector('[data-bloque="'+id+'"]')?.focus({preventScroll:true});
 }
 ruta.querySelector('button').onclick=volver;
 dialog.addEventListener('cancel',e=>{
  if(bloque){e.preventDefault();volver()}
 });
 vista.onclick=()=>{lista=!lista;dibujar()};
 input.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing){
   const unica=grid.querySelectorAll('.ce-ficha');
   if(unica.length===1){e.preventDefault();unica[0].click()}
  }
 };
 $('.ce-cerrar').onclick=()=>dialog.close();
 $('.ce-vacio button').onclick=()=>{grupo=input.value=estado.value='';dibujar()};
 input.oninput=estado.onchange=()=>dibujar();
 $('.ce-modos').onclick=e=>{
  const btn=e.target.closest('[data-modo]');if(btn)cambiar(btn.dataset.modo);
 };
 const regreso=()=>({tipo:modo==='mapas'?'lista':'personajes',modo,bloque,grupo,lista,
  texto:input.value,estado:estado.value,scroll:modo==='ciclos'?panelDeCiclos.scrollTop:scroller.scrollTop,origen});
 $('.crear-libre').onclick=()=>{
  const desde=regreso();dialog.close();nuevoMapa(desde);
 };
 scroller.onclick=e=>{
  const btn=e.target.closest('button');if(!btn)return;
  if(btn.dataset.preguntas){abrirPreguntas(btn.dataset.preguntas);return}
  if(btn.dataset.grupoPregunta){grupoPreguntas(btn.dataset.grupoPregunta);return}
  if(btn.dataset.repaso){abrirRepaso(btn.dataset.repaso);return}
  const {marca,ver,ficha,practicar,mapa}=btn.dataset;
  if(mapa){const desde=regreso();dialog.close();abrirMapa(mapa,desde);return}
  if(btn.dataset.bloque){
   origen=scroller.scrollTop;bloque=btn.dataset.bloque;
   dibujar();grid.querySelector('.ce-ficha')?.focus({preventScroll:true});return;
  }
  if(practicar){cambiar('agrupar',practicar);panel.querySelector('h3').focus({preventScroll:true});return}
  if(marca){
   // La misma etapa se puede desmarcar. Las opciones de Parciales siguen siendo binarias.
   const nivel=Number(btn.dataset.etapa||3);
   const valor=btn.getAttribute('aria-pressed')==='true'?false:nivel===3?true:nivel;
   registrar(marca,valor);
   dibujar(true);
   // La tarjeta puede desaparecer al cambiar de nivel con un filtro activo.
   if(valor!==false&&btn.dataset.etapa){
    const marcado=grid.querySelector(`[data-marca="${marca}"][data-etapa="${nivel}"]`);
    const contador=etapas.querySelector(`[data-etapa="${nivel}"] b`);
    celebrar?.(nivel,marcado,contador,dialog);
   }
  }else if(ver){
   cambiar('parcial');
   if(ver==='extra'){estado.value='extra';dibujar();estado.focus({preventScroll:true})}
   else{
    const bloque=$('#ce-'+ver);
    scroller.scrollTop+=bloque.getBoundingClientRect().top-scroller.getBoundingClientRect().top-10;
    bloque.querySelector('[data-marca]')?.focus({preventScroll:true});
   }
  }else if(ficha){
   const aprendido=!!btn.closest('.ce-nombre.sabido');
   const desde=regreso();dialog.close();elegir(ficha,aprendido,desde);
  }
 };
 dialog.addEventListener('click',e=>{
  if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
 });
 return {
  abrir(vista,anterior){
   dialog.showModal();
   if(vista==='agrupaciones')cambiar('agrupar','extras');
   else{
    cambiar(vista==='simular'?'simular':vista==='parcial'?'parcial':vista==='mapas'?'mapas':vista==='ciclos'||anterior?.modo==='ciclos'?'ciclos':anterior?.modo==='todos'?'todos':'clase');
    if(modo==='clase'&&!anterior&&vista){
     const id=new URLSearchParams(location.search).get('bloque');
     if(id&&bloquesDeCursada(planDeEstudio(paginas(),repaso()).clases).some(b=>b.id===id)){
      bloque=id;dibujar();
     }
    }
    if(anterior&&modo!=='ciclos'){
     lista=!!anterior.lista;bloque=anterior.bloque||'';grupo=anterior.grupo||'';origen=anterior.origen||0;
     input.value=anterior.texto||'';estado.value=anterior.estado||'';dibujar();
    }
   }
   if(modo==='agrupar')$('.ce-modos [data-modo=agrupar]').focus({preventScroll:true});
   else if(modo==='ciclos'){
    panelDeCiclos.scrollTop=anterior?.scroll||0;
    $('.ce-modos [data-modo=ciclos]').focus({preventScroll:true});
   }
   else{
    scroller.scrollTop=anterior?.scroll||0;
    if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
   }
  },
  actualizar(){dibujar(true)}
 };
}

export function tarjetaDeClase(x,texto=''){
 const f=formaSolicitada(x.id,texto)||personajes.get(x.ficha);
 const detalle=x.formas.length>1&&f.grupo!=='Virus'?f.forma:x.detalle;
 const ciclo=cicloDeFicha(x.id);
 return `<article class="ce-nombre${x.sabe?' sabido':''}" data-nivel="${x.nivel}">
  <button class="ce-ficha" data-ficha="${f.id}" title="Abrir ficha de ${f.nombre} · ${f.forma} · GP Cursada, pp. ${x.paginas}">
   <img alt="" loading="lazy" width="98" height="98" src="./${f.imagen}">
   <strong>${x.nombre}</strong><span>${detalle}</span>${ciclo?'<small class="cp-insignia">Ciclo '+ciclo.tipo+'</small>':''}
  </button>
  ${botonRepaso({personaje:f.id})}${botonPreguntas(f.id)}
  <div class="ce-niveles" role="group" aria-label="Nivel de estudio de ${x.nombre}">
   ${niveles.map(n=>{
    const activo=x.nivel===n.numero;
    return `<button type="button" data-marca="${x.id}" data-etapa="${n.numero}" aria-pressed="${activo}"
     aria-label="${x.nombre} · ${n.numero} · ${n.nombre}" title="${n.nombre} · ${n.ayuda}${activo?' Volvé a tocar para desmarcar.':''}">${activo?icon('check'):''}${n.numero}</button>`;
   }).join('')}
  </div>
 </article>`;
}

export function tarjetaSimular(x,texto=''){
 const f=formaSolicitada(x.id,texto)||personajes.get(x.ficha||x.id);
 const tema=temaPersonaje(f.id);
 const item=entradas.get(tema);
 const pista=item.destacado?.[3]||x.detalle;
 return `<article class="ce-nombre"><button type="button" class="ce-ficha ce-caso" data-repaso="${tema}" aria-label="Simular ${x.nombre}">
  <img alt="" loading="lazy" width="112" height="112" src="./${f.imagen}">
  <strong>${x.nombre}</strong><span>${pista}</span><small>${icon('play')}Simular</small>
 </button>${botonPreguntas(tema)}</article>`;
}
