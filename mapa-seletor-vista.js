import {indiceDeMapas,buscarEnIndice} from './mapa-seletor.js';
import {personajes,progreso} from './mapa-estudio.js';
import {rootOf} from './mapa-modelo.js';
import {icon} from './mapa-icones.js';

const escapar=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const cantidad=n=>n===1?'1 mapa':n+' mapas';
const caratulas={
 virus:['influenza-a','hepatitis-b'],parasitos:['ascaris-lumbricoides-adulto','toxoplasma-gondii-taquizoito']
};
const imagen=id=>'<img src="./'+personajes.get(id).imagen+'" alt="" draggable="false">';

// La ruta sólo vive mientras esté abierto el selector. Cada paso conserva
// la posición y el botón de origen, incluso tras una búsqueda.
export function selectorRapido(picker,{paginas,actual,retrato}){
 const grid=picker.querySelector('#map-grid'),busca=picker.querySelector('#map-find');
 const ruta=picker.querySelector('.map-route'),volver=ruta.querySelector('button');
 const pila=[];
 let indice;
 function portada(){
  const areas=indice.areas.map(a=>{
   const desde=a.unidades[0].numero,hasta=a.unidades.at(-1).numero;
   return `<button type="button" class="map-area ${a.id}" data-area="${a.id}">
    <span class="map-portraits">${caratulas[a.id].map(imagen).join('')}</span>
    <strong>${a.titulo}</strong><small>Unidades ${desde}–${hasta}</small>
   </button>`;
  }).join('');
  const otros=indice.otros.reduce((n,i)=>n+i.paginas.length,0);
  return areas+(otros?`<button type="button" class="map-row map-other" data-area="otros">
   ${icon('folder')}Otros mapas<small>${otros}</small></button>`:'');
 }
 function unidades(area){
  return area.unidades.map(u=>{
   const n=u.items.reduce((n,x)=>n+x.paginas.length,0);
   const retrato=u.items.find(x=>x.ficha)?.ficha;
   return `<button type="button" class="map-row" data-unit="${u.id}" title="${u.referencia}">
    <span class="map-number">${u.numero}</span><strong>${u.titulo}</strong>
    ${n?'<small>'+cantidad(n)+'</small>':''}${retrato?imagen(retrato):''}</button>`;
  }).join('');
 }
 function tarjeta(item){
  const {nombre,ficha,paginas}=item,p=paginas[0],n=paginas.length;
  const abierta=paginas.some(p=>p.id===actual());
  const destino=n>1?'data-copies="'+escapar(item.id)+'"':n?'data-page-id="'+escapar(p.id)+'"':'data-new-ficha="'+ficha+'"';
  const titulo=n===1?rootOf(p).title:nombre;
  const nombreVisible=n===1&&p.personaje&&titulo.startsWith(nombre+' · ')?nombre:titulo;
  const arte=ficha&&!(n===1&&p.personaje)?'<span class="thumb">'+imagen(ficha)+'</span>':retrato(p);
  const hecho=n===1&&p.personaje&&progreso(p).estado==='completo';
  const detalle=n>1?cantidad(n):!n?'Crear ficha':abierta?'Abierto':hecho?'Completado':
   nombreVisible!==titulo?titulo.replace(nombre+' · ',''):'Guardado';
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
   const item=indice.items.find(x=>x.id===paso.copies);
   if(!item){pila.pop();return render()}
   titulo=item.nombre;tipo='rows';html=opciones(item);
  }else if(paso?.unit||paso?.area==='otros'){
   const unidad=indice.areas.flatMap(a=>a.unidades).find(u=>u.id===paso.unit);
   titulo=unidad?unidad.numero+' · '+unidad.titulo:'Otros mapas';
   tipo='items';html=(unidad?.items||indice.otros).map(tarjeta).join('');
  }else if(paso?.area){
   const area=indice.areas.find(a=>a.id===paso.area);
   titulo=area.titulo;tipo='rows';html=unidades(area);
  }else if(busca.value.trim()){
   tipo='items';html=buscarEnIndice(indice,busca.value).map(tarjeta).join('');
  }else html=portada();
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
   pila.length=0;busca.value='';indice=indiceDeMapas(paginas());render();
  },
  actualizar(){
   const scroll=grid.scrollTop,i=[...grid.querySelectorAll('button')].indexOf(document.activeElement);
   indice=indiceDeMapas(paginas());render();grid.scrollTop=scroll;if(i>=0)enfocar(i);
  },
  atras,
  navegar(btn){
   if(btn===volver)return atras();
   const {area,unit,copies}=btn.dataset;
   if(!area&&!unit&&!copies)return false;
   pila.push({area,unit,copies,scroll:grid.scrollTop,indice:[...grid.querySelectorAll('button')].indexOf(btn)});
   render();enfocar();return true;
  }
 };
}
