import {guardarError,quitarError,vincularCorreccion} from './mapa-errores.js';
import {clamp,find} from './mapa-modelo.js';
import {icon} from './mapa-icones.js';

// El borrador queda fuera del libro. La referencia se resuelve al confirmar,
// por si otra pestaña reemplazó la página mientras se elegía la respuesta.
export function inicioCorreccion(p,n){
 return {pagina:p.id,id:n.id,titulo:n.title,error:n.errorInicial?.title,vinculo:n.correccionId};
}
export function revisarOrigen(p,inicio){
 const n=p.id===inicio.pagina&&find(p,inicio.id);
 return n&&n.title===inicio.titulo&&n.errorInicial?.title===inicio.error&&n.correccionId===inicio.vinculo?n:null;
}

export function correccionEnMapa({board,page,guardar,modo,detalle,notify}){
 const form=document.createElement('form'),barra=document.createElement('div');
 form.id='corregir-palabra';barra.id='corregir-destino';
 for(const el of [form,barra]){el.hidden=true;el.lang='es';board.after(el)}
 form.setAttribute('aria-label','Corregir palabra');
 form.innerHTML='<div class="cor-entrada">'+
  '<input maxlength="120" autocomplete="off" aria-label="Palabra correcta" placeholder="Palabra correcta" enterkeyhint="done">'+
  '<button type="submit" title="Guardar corrección (Enter)" aria-label="Guardar corrección">'+icon('check')+'</button>'+
  '<button type="button" data-cor="cerrar" title="Cancelar (Esc)" aria-label="Cancelar">'+icon('close')+'</button></div>'+
  '<div class="cor-original"><b aria-hidden="true">×</b><span></span></div>'+
  '<div class="cor-acciones"><button type="button" data-cor="mapa">'+icon('link')+'Elegir del mapa</button>'+
  '<button type="button" data-cor="despues" title="Marcar para después">Después</button>'+
  '<button type="button" data-cor="quitar">Quitar marca</button>'+
  '<button type="button" data-cor="nota">Nota</button></div>';
 barra.className='shelf';
 barra.innerHTML='<div role="status">Elegí la palabra correcta para <strong></strong></div>'+
  '<button type="button" data-cor="volver">Volver</button>'+
  '<button type="button" data-cor="cerrar" title="Cancelar (Esc)" aria-label="Cancelar">'+icon('close')+'</button>';
 const input=form.querySelector('input'),original=form.querySelector('.cor-original span');
 const boton=k=>form.querySelector('[data-cor="'+k+'"]');
 let inicio=null;
 const origen=()=>inicio?.id;
 const el=()=>document.getElementById('n-'+origen());
 function cerrar(){
  if(!inicio)return;
  el()?.classList.remove('cor-origen');
  inicio=null;form.hidden=barra.hidden=true;
 }
 function cancelar(){
  cerrar();modo(false);board.focus({preventScroll:true});
 }
 function vigente(){
  const n=inicio&&revisarOrigen(page(),inicio);
  if(!n){cancelar();notify('La palabra cambió. Volvé a elegirla para corregirla.')}
  return n;
 }
 function ubicar(){
  if(!inicio)return;
  const nodo=el();
  if(!nodo||!revisarOrigen(page(),inicio)){
   cancelar();notify('El mapa cambió. Volvé a elegir la palabra.');return;
  }
  nodo.classList.add('cor-origen');
  if(form.hidden)return;
  const r=board.getBoundingClientRect(),vv=window.visualViewport;
  const rect=nodo.querySelector('.title-text').getBoundingClientRect();
  const top=Math.max(6,(vv?.offsetTop||0)-r.top+6);
  const bottom=Math.min(r.height,(vv?vv.offsetTop+vv.height:innerHeight)-r.top)-6;
  // La respuesta original queda a la altura de la palabra seleccionada.
  const x=rect.left+rect.width/2-r.left-form.offsetWidth/2;
  const y=rect.top+rect.height/2-r.top-original.offsetTop-original.offsetHeight/2;
  form.style.left=clamp(x,6,r.width-form.offsetWidth-6)+'px';
  form.style.top=clamp(y,top,bottom-form.offsetHeight)+'px';
 }
 function estado(){
  const texto=input.value.trim();
  form.querySelector('[type=submit]').disabled=!texto||texto===inicio.titulo||texto===inicio.error;
 }
 function escribir(){
  barra.hidden=true;form.hidden=false;
  estado();ubicar();
  if(inicio){input.focus({preventScroll:true});input.select()}
 }
 function abrir(n,seleccionar=false){
  cerrar();inicio=inicioCorreccion(page(),n);
  original.textContent=original.title=inicio.error||n.title;
  input.value=inicio.error&&inicio.error!==n.title?n.title:'';
  boton('despues').hidden=!!inicio.error;
  boton('quitar').hidden=!inicio.error;
  boton('nota').hidden=!(n.note?.trim()||n.errorInicial?.note);
  boton('mapa').disabled=page().nodes.length<2;
  boton('mapa').title=boton('mapa').disabled?'Primero agregá otra palabra':'Usar otra palabra como corrección y vincularla';
  if(seleccionar)buscar();else escribir();
 }
 function buscar(){
  barra.querySelector('strong').textContent='«'+original.textContent+'»';
  form.hidden=true;barra.hidden=false;
  modo(true);board.focus({preventScroll:true});
 }
 function aplicar(cambio){
  const n=vigente();
  if(!n)return;
  // Validar antes de salir del selector permite volver a intentar sin perder el origen.
  try{guardar(n,()=>{cambio(n);cancelar()})}
  catch(error){notify(error.message)}
 }
 function elegir(id){
  const destino=find(page(),id);
  if(!destino){notify('Elegí otra palabra del mapa.');return}
  aplicar(n=>vincularCorreccion(n,destino));
 }
 form.onsubmit=e=>{
  e.preventDefault();
  if(!inicio||form.hidden||form.querySelector('[type=submit]').disabled)return;
  aplicar(n=>guardarError(n,'title',input.value.trim()));
 };
 input.oninput=estado;
 form.onclick=e=>{
  const accion=e.target.closest('button')?.dataset.cor;
  if(!accion||!inicio)return;
  if(accion==='cerrar')return cancelar();
  if(accion==='despues')return aplicar(n=>guardarError(n,'title',n.title));
  if(accion==='quitar')return aplicar(n=>quitarError(n,'title'));
  const n=vigente();
  if(!n)return;
  if(accion==='nota'){
   const palabra=input.value.trim();
   cancelar();detalle(n,'note',palabra);return;
  }
  if(accion==='mapa')buscar();
 };
 barra.onclick=e=>{
  const accion=e.target.closest('button')?.dataset.cor;
  if(accion==='cerrar')cancelar();
  if(accion==='volver'&&vigente()){modo(false);escribir()}
 };
 form.onkeydown=e=>{
  e.stopPropagation();
  if(!e.isComposing&&e.key==='Escape'){e.preventDefault();cancelar()}
 };
 document.addEventListener('pointerdown',e=>{
  if(!inicio||form.contains(e.target)||barra.contains(e.target))return;
  if(!barra.hidden&&(board.contains(e.target)||e.target.closest('#mini,.zoom')))return;
  cancelar();
 },true);
 return {abrir,cancelar,ubicar,elegir,origen};
}
