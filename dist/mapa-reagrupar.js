import {clave} from './mapa-reagrupar-modelo.js';
import {icon} from './mapa-icones.js';

export function abrirGrupo({p,n,modal,box,escape,guardar}){
 const mapa=new Map(p.nodes.map(q=>[q.id,q]));
 const hijos=q=>p.nodes.filter(item=>item.parent===q.id);
 const tieneHijos=hijos(n).length>0;
 if(!tieneHijos&&!n.parent)return;
 const cambiar=tieneHijos&&n.parent;
 let padre,opciones,elegidos,destino;
 modal('Agrupar ramas',`<section id="grupos" lang="es">
   ${cambiar?`<div class="g-mode"><button type="button" data-mode="hijos">Sus ramas</button><button type="button" data-mode="tema">Este tema</button></div>`:''}
   <div class="row g-header"><strong id="g-parent"></strong><button type="button" id="g-all">Todas</button></div>
   <div id="g-list" role="group" aria-labelledby="g-parent"></div>
   <label for="g-name">¿De dónde van a salir?</label>
   <input id="g-name" maxlength="120" placeholder="Escribí un grupo nuevo o buscá un tema" autocomplete="off">
   <div id="g-choices" aria-label="Temas existentes"></div>
   <div id="g-preview" aria-live="polite"></div>
   <div id="g-error" role="alert"></div>
  </section>`,()=>{
   try{
    guardar([...elegidos],destino?{destino:destino.id}:{titulo:campo.value.trim()});
   }catch(err){error.textContent=err.message;return false}
  },'Agrupar');
 const $=selector=>box.querySelector(selector);
 const lista=$('#g-list'),todos=$('#g-all'),campo=$('#g-name'),botones=$('#g-choices');
 const aceptar=$('button[type=submit]'),error=$('#g-error'),vista=$('#g-preview');
 function iniciar(tema){
  padre=tema?mapa.get(n.parent):n;
  destino=null;campo.value='';elegidos=new Set(tema?[n.id]:[]);
  const etapas=new Set(padre.ciclo?.etapas.map(e=>e.id));
  opciones=hijos(padre).filter(q=>!etapas.has(q.id));
  for(const b of box.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(tema===(b.dataset.mode==='tema')));
  $('#g-parent').textContent='Ramas de '+padre.title;
  lista.innerHTML=opciones.map((q,i)=>`<label><input type="checkbox" value="${i}"><span>${escape(q.title)}</span></label>`).join('')+
   (etapas.size?'<small>Las etapas se ordenan en Ciclo.</small>':'');
  lista.scrollTop=0;
  actualizar();
 }
 function ruta(q){
  const partes=[];
  for(;q;q=mapa.get(q.parent))partes.unshift(q.title);
  return partes.join(' › ');
 }
 function actualizar(){
  error.textContent='';
  const texto=campo.value.trim(),busca=clave(texto);
  const iguales=busca?opciones.filter(q=>clave(q.title)===busca):[];
  if(!destino&&iguales.length===1&&!elegidos.has(iguales[0].id))destino=iguales[0];
  if(destino)elegidos.delete(destino.id);
  const ramas=opciones.filter(q=>elegidos.has(q.id));
  const libres=opciones.filter(q=>q!==destino);
  for(const input of lista.querySelectorAll('input')){
   const q=opciones[input.value];
   input.disabled=q===destino;input.checked=elegidos.has(q.id);
  }
  todos.hidden=libres.length<2;
  todos.textContent=ramas.length===libres.length?'Ninguna':'Todas';
  const omitidos=new Set(elegidos);
  for(const q of p.nodes)if(omitidos.has(q.parent))omitidos.add(q.id);
  const candidatos=destino?[destino]:p.nodes.filter(q=>q!==padre&&!omitidos.has(q.id)&&
    (busca?clave(q.title).includes(busca):q.parent===padre.id));
  botones.replaceChildren();
  for(const q of candidatos){
   const b=document.createElement('button');
   b.type='button';b.title=ruta(q);
   if(destino){
    b.innerHTML=icon('close');b.append('Cambiar destino');
   }else{
    b.innerHTML=icon('folder');b.append(q.parent===padre.id&&iguales.length<2?q.title:ruta(q));
    if(iguales.length>1&&iguales.includes(q))b.append(' · '+(iguales.indexOf(q)+1));
   }
   b.onclick=()=>{
    destino=destino?null:q;campo.value=destino?.title||'';
    actualizar();if(!destino)campo.focus();
   };
   botones.append(b);
  }
  const ambiguo=!destino&&iguales.length>0;
  aceptar.disabled=!ramas.length||!busca||ambiguo;
  aceptar.textContent=destino?'Mover aquí':busca?'Crear y agrupar':'Agrupar';
  vista.replaceChildren();
  if(!ramas.length){vista.textContent='Marcá las ramas que querés mover.';return}
  if(ambiguo){
   vista.textContent=iguales.length>1?'Hay varios temas con ese nombre. Elegí uno arriba.':'Desmarcá el destino de la lista de ramas que querés mover.';
   return;
  }
  if(!busca){vista.textContent='Elegí un tema o escribí el nombre de la nueva clasificación.';return}
  const cabecera=document.createElement('strong');
  cabecera.textContent=destino?ruta(destino):ruta(padre)+' › '+texto+' (nuevo)';
  vista.append(cabecera);
  for(const q of ramas){
   const item=document.createElement('div');item.textContent=q.title;vista.append(item);
  }
 }
 for(const b of box.querySelectorAll('[data-mode]'))b.onclick=()=>iniciar(b.dataset.mode==='tema');
 todos.onclick=()=>{
  const ids=opciones.filter(q=>q!==destino).map(q=>q.id);
  elegidos=new Set(elegidos.size===ids.length?[]:ids);
  actualizar();
 };
 lista.onchange=e=>{
  const id=opciones[e.target.value].id;
  if(e.target.checked)elegidos.add(id);else elegidos.delete(id);
  actualizar();
 };
 campo.oninput=()=>{destino=null;actualizar()};
 iniciar(!tieneHijos);
}
