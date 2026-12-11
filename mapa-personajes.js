import {icon} from './mapa-icones.js';
import {personajes,listar,progreso} from './mapa-estudio.js';

export function avanceCentral(p){
 const {hechos,total,estado}=progreso(p);
 const completo=estado==='completo';
 const texto=completo?'Completado':hechos+' de '+total+' temas';
 return '<div class="avance-ficha'+(completo?' lista':'')+'" lang="es"><span aria-live="polite">'+(completo?icon('check'):'')+texto+'</span>'+
  (total&&!completo?'<button class="marcar-ficha" type="button" title="Marcar todos los temas como completados">Completar todo</button>':'')+'</div>';
}
export function botonTema(n,titulo){
 const accion=(n.completo?'Reabrir ':'Completar ')+titulo;
 return '<button type="button" class="marcar-tema" lang="es" title="'+accion+'" aria-label="'+accion+'" aria-pressed="'+!!n.completo+'">'+icon('check')+'</button>';
}
export function catalogo({paginas,elegir}){
 const dialog=document.createElement('dialog');
 dialog.id='catalogo-estudio';dialog.lang='es';dialog.setAttribute('aria-labelledby','ce-titulo');
 dialog.innerHTML=`
  <div class="ce-top">
   <div class="ce-head">
    <h2 id="ce-titulo">Personajes</h2>
    <div class="ce-total"><span></span><progress aria-label="Personajes completados"></progress></div>
    <button class="ce-cerrar" aria-label="Cerrar" type="button">${icon('close')}</button>
   </div>
   <div class="ce-controles">
    <label>${icon('search')}<input type="search" aria-label="Buscar personaje" placeholder="Buscar por nombre o sigla" autocomplete="off"></label>
    <select aria-label="Progreso" class="ce-estado"><option value="">Todo el progreso</option><option value="pendiente">Sin empezar</option><option value="curso">En curso</option><option value="completo">Completados</option></select>
   </div>
   <div class="ce-grupos" role="group" aria-label="Grupos"></div>
  </div>
  <div class="ce-scroll">
   <div class="ce-grid"></div>
   <div class="ce-vacio" hidden><p>No hay personajes con esos filtros.</p><button>Ver todos</button></div>
  </div>`;
 document.body.append(dialog);
 const $=q=>dialog.querySelector(q),grid=$('.ce-grid'),scroller=$('.ce-scroll'),input=$('input'),estado=$('select');
 let grupo='',pos=0;
 const grupos=['',...new Set([...personajes.values()].map(f=>f.grupo))].map(nombre=>{
  const btn=document.createElement('button');btn.textContent=nombre||'Todos';
  btn.onclick=()=>{grupo=nombre;dibujar()};
  $('.ce-grupos').append(btn);return {btn,nombre};
 });
 function dibujar(conservar=false){
  if(!dialog.open)return;
  const scroll=conservar?scroller.scrollTop:0;
  const {resultados,completos,total}=listar(paginas(),grupo,estado.value,input.value);
  $('.ce-total span').textContent=completos+' de '+total+' completados';
  $('progress').max=total;$('progress').value=completos;
  for(const g of grupos)g.btn.setAttribute('aria-pressed',String(grupo===g.nombre));
  $('.ce-vacio').hidden=resultados.length>0;
  const foco=dialog.querySelector(':focus')?.dataset.ficha;
  // Solo datos del catálogo estático. Ningún título editable se inyecta en las tarjetas.
  grid.innerHTML=resultados.map(({f,estado,hechos,total})=>{
   const status=estado==='completo'?icon('check')+'Completado':estado==='curso'?'En curso · '+hechos+'/'+total:'Sin empezar';
   return `<button class="ce-ficha ${estado}" type="button" data-ficha="${f.id}">
     <img alt="" loading="lazy" width="108" height="108" src="./${f.imagen}">
     <strong>${f.nombre}</strong><span>${f.forma}</span>
     <small>${status}</small>
    </button>`;
  }).join('');
  if(foco)grid.querySelector('[data-ficha="'+foco+'"]')?.focus({preventScroll:true});
  scroller.scrollTop=scroll;
 }
 $('.ce-cerrar').onclick=()=>dialog.close();
 $('.ce-vacio button').onclick=()=>{grupo=input.value=estado.value='';dibujar()};
 input.oninput=estado.onchange=()=>dibujar();
 grid.onclick=e=>{
  const btn=e.target.closest('[data-ficha]');if(!btn)return;
  pos=scroller.scrollTop;dialog.close();elegir(btn.dataset.ficha);
 };
 dialog.addEventListener('cancel',()=>pos=scroller.scrollTop);
 dialog.addEventListener('click',e=>{
  if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}
 });
 return {
  abrir(){
   dialog.showModal();dibujar();scroller.scrollTop=pos;
   if(matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true});
  },
  actualizar(){dibujar(true)}
 };
}
