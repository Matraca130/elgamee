import {indiceDeMapas,buscarEnIndice,gruposDelIndice,formaSolicitada} from './mapa-seletor.js?v=parasitos-1';
import {personajes,progreso} from './mapa-estudio.js';
import {rootOf} from './mapa-modelo.js';
import {icon} from './mapa-icones.js';

const escapar=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cantidad=n=>n===1?'1 mapa':n+' mapas';
const imagen=id=>'<img src="./'+personajes.get(id).imagen+'" alt="" draggable="false">';

// Las dos áreas se ven a la vez. El primer clic ya abre la unidad.
export function portadaMapas(grupos,actual){
 const areas=new Map();
 for(const {id,area,titulo,paginas,referencia,numero} of grupos){
  if(!areas.has(area))areas.set(area,[]);
  const n=paginas.length,activo=paginas.some(p=>p.id===actual);
  const ayuda=referencia?numero+' · '+titulo+' · '+referencia:titulo;
  areas.get(area).push(`<button type="button" class="mp-grupo" data-bloque="${id}" title="${ayuda}"
   aria-label="${titulo}${n?', '+cantidad(n):''}" ${activo?'aria-current="true"':''}>
   <span>${titulo}</span>${n?'<b>'+n+'</b>':''}</button>`);
 }
 return [...areas].map(([area,botones])=>`<section class="mp-area">
  ${area?'<h3>'+area+'</h3>':''}<div>${botones.join('')}</div></section>`).join('');
}

// La ruta sólo vive mientras esté abierto el selector. Cada paso conserva
// la posición y el botón de origen, incluso tras una búsqueda.
export function selectorRapido(picker,{paginas,actual,retrato}){
 const grid=picker.querySelector('#map-grid'),busca=picker.querySelector('#map-find');
 const ruta=picker.querySelector('.map-route'),volver=ruta.querySelector('button');
 const pila=[];
 let indice,grupos;
 function actualizarIndice(){
  indice=indiceDeMapas(paginas());
  grupos=gruposDelIndice(indice);
 }
 function tarjeta(item){
  const {nombre,ficha,paginas}=item,p=paginas[0],n=paginas.length;
  const abierta=paginas.some(p=>p.id===actual());
  const destino=n>1?'data-copies="'+escapar(item.id)+'"':n?'data-page-id="'+escapar(p.id)+'"':'data-new-ficha="'+ficha+'"';
  const titulo=n===1?rootOf(p).title:nombre;
  const nombreVisible=n===1&&p.personaje&&titulo.startsWith(nombre+' · ')?nombre:titulo;
  const estadio=n===1&&ficha&&!p.personaje?formaSolicitada(item.id,titulo):null;
  const arte=ficha&&!(n===1&&p.personaje)?'<span class="thumb">'+imagen(estadio?.id||ficha)+'</span>':retrato(p);
  const hecho=n===1&&p.personaje&&progreso(p).estado==='completo';
  const estado=n>1?cantidad(n):!n?'Crear ficha':abierta?'Abierto':hecho?'Completado':
   nombreVisible!==titulo?titulo.replace(nombre+' · ',''):'Guardado';
  const detalle=p?.libre===true?'Mapa libre'+(item.numero?' '+item.numero:'')+(abierta?' · Abierto':''):
   item.forma&&item.forma!==estado?item.forma+' · '+estado:estado;
  return `<button type="button" class="map-item" ${destino} ${abierta?'aria-current="page"':''} title="${escapar(titulo)}">
   ${arte}${hecho?'<span class="hecha">'+icon('check')+'</span>':''}
   <span class="name">${escapar(nombreVisible)}</span><small>${!n?icon('plus'):''}${escapar(detalle)}</small></button>`;
 }
 function opciones(item){
  return item.paginas.map((p,i)=>{
   const abierta=p.id===actual(),n=p.nodes.length-1;
   const detalle=[personajes.get(p.personaje)?.forma||'Mapa '+(i+1),n+(n===1?' tópico':' tópicos'),abierta?'Abierto':''].filter(Boolean);
   return `<button type="button" class="map-row map-copy" data-page-id="${escapar(p.id)}" ${abierta?'aria-current="page"':''}>
    ${retrato(p)}<span>${escapar(rootOf(p).title)}<small>${escapar(detalle.join(' · '))}</small></span></button>`;
  }).join('');
 }
 function render(){
  let titulo='',html='',tipo='areas';
  const paso=pila.at(-1);
  if(paso?.copies){
   const opcionesVisibles=busca.value.trim()?buscarEnIndice(indice,busca.value):indice.items;
   const item=opcionesVisibles.find(x=>x.id===paso.copies);
   if(!item){pila.pop();return render()}
   titulo=item.nombre;tipo='rows';html=opciones(item);
  }else if(paso?.unit){
   const unidad=grupos.find(u=>u.id===paso.unit);
   if(!unidad){pila.pop();return render()}
   titulo=unidad.numero?unidad.numero+' · '+unidad.titulo:unidad.titulo;
   tipo='items';html=unidad.items.map(tarjeta).join('');
  }else if(busca.value.trim()){
   tipo='items';html=buscarEnIndice(indice,busca.value).map(tarjeta).join('');
  }else html=portadaMapas(grupos,actual());
  busca.parentElement.hidden=!!paso;ruta.hidden=!paso;
  ruta.querySelector('strong').textContent=titulo;
  grid.dataset.view=tipo;
  grid.setAttribute('aria-label',titulo||'Microorganismos');
  grid.innerHTML=html||'<p role="status">No se encontraron mapas ni fichas.</p>';
  grid.scrollTop=0;
 }
 function enfocar(i=0){
  (grid.querySelectorAll('button')[i]||grid.querySelector('button')||(!ruta.hidden?volver:busca)).focus({preventScroll:true});
 }
 function atras(){
  const paso=pila.pop();
  if(paso){
   render();grid.scrollTop=paso.scroll;enfocar(paso.indice);return true;
  }
  if(!busca.value)return false;
  busca.value='';render();busca.focus({preventScroll:true});return true;
 }
 busca.oninput=render;
 busca.onkeydown=e=>{
  if(e.key!=='Enter'||e.isComposing||!busca.value.trim())return;
  const resultados=grid.querySelectorAll('button');
  if(resultados.length===1){e.preventDefault();resultados[0].click()}
 };
 return {
  abrir(){
   pila.length=0;busca.value='';actualizarIndice();render();
  },
  actualizar(){
   const scroll=grid.scrollTop,i=[...grid.querySelectorAll('button')].indexOf(document.activeElement);
   actualizarIndice();render();grid.scrollTop=scroll;if(i>=0)enfocar(i);
  },
  atras,
  navegar(btn){
   if(btn===volver)return atras();
   const {bloque:unit,copies}=btn.dataset;
   if(!unit&&!copies)return false;
   pila.push({unit,copies,scroll:grid.scrollTop,indice:[...grid.querySelectorAll('button')].indexOf(btn)});
   render();enfocar();return true;
  }
 };
}
