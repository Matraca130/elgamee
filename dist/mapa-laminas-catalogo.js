import {catalogo,fichaLamina,tituloArea} from './mapa-laminas-datos.js';
import {buscarLaminas} from './mapa-laminas-busqueda.js';
import {segunda} from './mapa-laminas-practica.js';

const temas=[...new Set(catalogo.map(tituloArea))].map(nombre=>({nombre,grupo:catalogo.filter(l=>tituloArea(l)===nombre)}));
const variantes=l=>l.construir?[l,{...l,...l.construir}]:[l];
export function detalleAvance(l,e){
 if(!e)return '';
 if(e.seleccion)return 'Difíciles · '+e.paso+'/'+e.seleccion.length;
 if(!e.inicio)return 'Cantidad inicial';
 if(segunda(l,e))return 'Segunda vuelta · '+e.ronda+'/'+l.extra.length;
 const n=e.hecho.filter(Boolean).length;
 return n?n+'/'+l.partes.length+' zonas':'Zona '+(e.zona+1);
}
export function pausas(clave,pendientes){
 const pausados=[];
 for(const l of catalogo)for(const variante of variantes(l)){
  const e=pendientes.get(clave(variante));
  if(e)pausados.push({l:variante,e});
 }
 return pausados.sort((a,b)=>(b.e.ultima||0)-(a.e.ultima||0));
}
// El dibujo del selector es el esquema sin texto. Cada imagen mantiene su propio espacio de IDs.
const imagenes=new Map();
function muestra(l,miniatura){
 if(!imagenes.has(l.id)){
  const dibujo=miniatura(fichaLamina(l.id));
  imagenes.set(l.id,dibujo?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(dibujo):l.imagen);
 }
 const img=document.createElement('img');
 img.alt='';img.loading='lazy';img.draggable=false;img.src=imagenes.get(l.id);
 return img;
}
const lupa='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>';
const el=(tag,clase,texto='')=>{const a=document.createElement(tag);a.className=clase;a.textContent=texto;return a};
export function pintarCatalogo({body,memoria,guard,sug,consulta,palabra,independiente,alerta,faltantes,pendientes,clave,boton,miniatura,abrir,cerrar,ajustar}){
 const interrumpidas=pausas(clave,pendientes);
 const guardadas=[...guard.keys()].map(fichaLamina).filter(Boolean);
 body.innerHTML='<div class="lm-cabecera"><h2 id="lm-title" tabindex="-1">Dibujar de memoria</h2><p class="lm-caption"></p>'+
  '<div class="lm-buscador">'+lupa+'<input type="search" class="lm-busca" aria-label="Buscar láminas" placeholder="Buscar tema, estructura o sigla" autocomplete="off" enterkeyhint="search" spellcheck="false"></div></div>'+
  '<div class="lm-list"></div>';
 const b=body.querySelector('.lm-busca'),lista=body.querySelector('.lm-list'),caption=body.querySelector('.lm-caption');
 b.value=memoria.filtro;
 caption.textContent=alerta||(palabra?'Se guardará en «'+palabra+'»':'Elegí una lámina para guardar en esta palabra.');
 const seccion=nombre=>lista.append(el('h3','lm-label',nombre));
 function abrirDesde(fila,accion){
  memoria.pos=body.scrollTop;memoria.origen=fila.dataset.fila;accion();
 }
 function fila(l,modo='normal',e){
  const item=boton(lista,'',()=>abrirDesde(item,()=>abrir(l,modo==='pausa',modo==='pausa'?!!l.validarSignos:undefined)),'lm-row');
  item.dataset.lamina=l.id;
  item.dataset.fila=[modo,l.id,l.enfoque??'',l.validarSignos?1:0].join('.');
  const text=el('span','',l.titulo);
  const etiqueta=l.construir?(l.validarSignos?'Construir':'Interpretar'):tituloArea(l);
  text.append(el('small','',e?etiqueta+' · '+detalleAvance(l,e):tituloArea(l)+' · '+l.partes.length+' zonas'));
  item.append(muestra(l,miniatura),text);
  if(e)item.append(el('strong','','Continuar'));
  else if(guard.has(l.id))item.append(el('strong','','✓ Guardada'));
  else if(interrumpidas.some(x=>x.l.id===l.id))item.append(el('strong','','En pausa'));
 }
 function dibujar(){
  lista.replaceChildren();
  const q=b.value.trim();
  if(q){
   const res=buscarLaminas(q,catalogo);
   const texto=el('h3','lm-label',res.length===1?'1 resultado':res.length+' resultados');
   texto.setAttribute('role','status');lista.append(texto);
   if(!res.length){
    lista.append(el('p','lm-caption','Probá con una sigla, el nombre de una estructura o el tema de la cursada.'));
    boton(lista,'Ver todos los temas',()=>{memoria.area='';b.value='';b.oninput();b.focus()},'lm-next');
   }
   for(const l of res)fila(l,'buscar');
  }else if(memoria.area){
   const sel=temas.find(x=>x.nombre===memoria.area);
   const grupo=sel?sel.grupo:guardadas;
   const nav=el('div','lm-catnav');lista.append(nav);
   boton(nav,'Todos los temas',()=>{const id=memoria.area;memoria.area='';dibujar();body.scrollTop=memoria.listaPos||0;
    [...lista.querySelectorAll('[data-area]')].find(v=>v.dataset.area===id)?.focus({preventScroll:true})},'lm-next');
   nav.append(el('h3','lm-label',memoria.area+' · '+grupo.length));
   for(const l of grupo)fila(l,'tema');
  }else{
   if(faltantes.length)seccion('Se conservan '+faltantes.length+' láminas de otra edición.');

   if(interrumpidas.length){
    seccion('Continuar en esta pestaña');
    for(const {l,e} of interrumpidas)fila(l,'pausa',e);
   }
   if(consulta)boton(lista,'Seguir escribiendo',cerrar,'lm-back');
   const sugeridas=consulta?sug:sug.filter(l=>!interrumpidas.some(x=>x.l.id===l.id));
   if(sugeridas.length){
    seccion(consulta||(independiente?'Para practicar':'En esta palabra'));
    for(const l of sugeridas)fila(l,'sugerencia');
   }
   const visibles=guardadas.filter(l=>!sugeridas.some(x=>x.id===l.id));
   if(visibles.length){
    seccion(independiente?'Completadas':'Guardadas en esta palabra');
    for(const l of visibles.slice(0,3))fila(l,'guardada');
    if(visibles.length>3)boton(lista,'Ver las '+guardadas.length+' guardadas',()=>grupoElegido('Guardadas'),'lm-next').dataset.area='Guardadas';
   }
   seccion('Por tema · '+catalogo.length+' láminas');
   const grid=el('div','lm-grid');lista.append(grid);
   for(const {nombre,grupo} of temas){
    const hecho=grupo.filter(l=>guard.has(l.id)).length;
    const card=boton(grid,'',()=>grupoElegido(nombre),'lm-area');
    card.dataset.area=nombre;
    const text=el('span','',nombre);
    text.append(el('small','',hecho?hecho+' de '+grupo.length+(hecho===1?' guardada':' guardadas'):grupo.length+(grupo.length===1?' lámina':' láminas')));
    card.append(muestra(grupo[0],miniatura),text);
   }
  }
  ajustar();
 }
 function grupoElegido(area){
  memoria.listaPos=body.scrollTop;memoria.area=area;dibujar();body.scrollTop=0;
  lista.querySelector('.lm-row')?.focus({preventScroll:true});
 }
 b.oninput=()=>{memoria.filtro=b.value;memoria.pos=0;memoria.origen='';body.scrollTop=0;dibujar()};
 body.onkeydown=e=>{
  if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
  const items=[...lista.querySelectorAll('.lm-row,.lm-area')],idx=items.indexOf(e.target);
  if(e.target===b&&e.key==='Enter'&&b.value.trim()){e.preventDefault();items[0]?.click();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key)||idx===-1&&e.target!==b)return;
  e.preventDefault();
  const next=idx+(e.key==='ArrowUp'?-1:1);
  (next<0?b:items[Math.min(next,items.length-1)])?.focus();
 };
 dibujar();
 const original=memoria.origen&&[...lista.querySelectorAll('.lm-row')].find(item=>item.dataset.fila===memoria.origen);
 body.scrollTop=memoria.pos||0;
 if(original){original.focus({preventScroll:true});original.scrollIntoView({block:'nearest'})}
 else if(sug.length||interrumpidas.length)lista.querySelector('.lm-row')?.focus({preventScroll:true});
 else if(innerWidth>=670)b.focus({preventScroll:true});
}
