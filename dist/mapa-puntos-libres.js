import {LIMITE,MAX_PALABRA,MAX_SIGNIFICADO,normalizarPuntos} from './mapa-puntos-libres-modelo.js';

const limitar=(n,max)=>Math.max(0,Math.min(n,max));
const espacio=(area,b)=>({w:Math.max(0,area.w-b.w),h:Math.max(0,area.h-b.h)});

// Sólo se miden los puntos y los controles flotantes, independientemente
// del tamaño del árbol. Probar sus bordes evita apilar dos puntos al rotar.
export function ubicarPunto(area,b,destino,ocupados,automatico=false){
 const {w,h}=espacio(area,b),gap=9;
 const xs=[limitar(destino.x,w),w,0],ys=[limitar(destino.y,h),0,h];
 for(const r of ocupados){
  xs.push(limitar(r.x-b.w-gap,w),limitar(r.x+r.w+gap,w));
  ys.push(limitar(r.y-b.h-gap,h),limitar(r.y+r.h+gap,h));
 }
 let mejor,costo=Infinity;
 for(const x of new Set(xs))for(const y of new Set(ys)){
  const distancia=(automatico?8:1)*Math.abs(x-destino.x)+Math.abs(y-destino.y);
  if(distancia>=costo)continue;
  let total=distancia;
  for(const r of ocupados){
   const dx=Math.min(x+b.w,r.x+r.w)-Math.max(x,r.x)+gap;
   const dy=Math.min(y+b.h,r.y+r.h)-Math.max(y,r.y)+gap;
   if(dx>0&&dy>0)total+=dx*dy*(r.centro?1:10000);
  }
  if(total<costo){mejor={x,y};costo=total}
  if(!costo)return mejor;
 }
 return mejor;
}

export function puntosLibres({page,uid,guardar,notify}){
 const buscar=id=>document.getElementById(id);
 const capa=buscar('puntos-libres'),nuevo=buscar('pl-nuevo'),ayuda=buscar('pl-detalle');
 const editor=buscar('pl-editor'),form=editor.querySelector('form');
 const palabra=buscar('pl-palabra'),significado=buscar('pl-significado');
 const eliminar=buscar('pl-eliminar'),volver=buscar('pl-volver'),guardarBtn=buscar('pl-guardar');
 palabra.maxLength=MAX_PALABRA;significado.maxLength=MAX_SIGNIFICADO;
 const lista=()=>page().puntosLibres||[];
 const elementos=new Map();
 let pagina,edicion,gesto,actualizacion;
 const tamano=el=>({w:el.offsetWidth,h:el.offsetHeight});
 const caja=el=>({...tamano(el),x:el.offsetLeft,y:el.offsetTop});
 function colocar(el,pos){
  el.style.left=Math.round(pos.x)+'px';
  el.style.top=Math.round(pos.y)+'px';
 }
 function obstaculos(centro){
  const base=capa.getBoundingClientRect(),reservas=[];
  for(const el of document.querySelectorAll('#ba-botao,main>.mt-canto,#mini'+(centro?',#nodes .center':''))){
   const r=el.getBoundingClientRect();
   if(r.width&&r.height)reservas.push({x:r.left-base.left,y:r.top-base.top,w:r.width,h:r.height,centro:el.classList.contains('center')});
  }
  return reservas;
 }
 function distribuir(){
  if(!elementos.size||gesto)return;
  const area=tamano(capa),usados=obstaculos(true);
  // Una posición elegida a mano tiene prioridad sobre la columna automática.
  const orden=lista().slice().sort((a,b)=>Number(b.x!=null)-Number(a.x!=null));
  for(const p of orden){
   const el=elementos.get(p.id);
   if(!el)continue;
   const b=tamano(el),{w,h}=espacio(area,b),auto=p.x==null;
   const preferida=auto?{x:w,y:0}:{x:w*p.x,y:h*p.y};
   const pos=ubicarPunto(area,b,preferida,auto?usados:usados.filter(r=>!r.centro),auto);
   colocar(el,pos);usados.push({...pos,...b});
  }
 }
 function programar(){
  cancelAnimationFrame(actualizacion);
  actualizacion=requestAnimationFrame(()=>{
   distribuir();
   if(editor.open&&edicion)alLado(editor,elementos.get(edicion.p?.id)||nuevo);
  });
 }
 function ocultar(){ayuda.hidden=true}
 function alLado(panel,boton){
  // El botón de alta pertenece al menú de navegación, que se cierra al abrir el editor.
  const r=(boton===nuevo&&buscar('bar-more')||boton).getBoundingClientRect(),w=panel.offsetWidth,h=panel.offsetHeight;
  const izquierda=r.left-w-12,derecha=r.right+12;
  const x=izquierda>=8?izquierda:derecha+w<=innerWidth-8?derecha:r.right-w;
  const y=izquierda<8&&derecha+w>innerWidth-8?(r.bottom+h+14<innerHeight?r.bottom+8:r.top-h-8):r.top;
  colocar(panel,{x:8+limitar(x-8,innerWidth-w-16),y:8+limitar(y-8,innerHeight-h-16)});
 }
 function mostrar(el){
  if(gesto||editor.open)return;
  const p=lista().find(p=>p.id===el.dataset.punto);
  if(!p)return;
  ayuda.querySelector('strong').textContent=p.palabra||'Punto libre';
  ayuda.querySelector('span').textContent=p.significado||'Tocá para agregar un significado.';
  ayuda.hidden=false;alLado(ayuda,el);
 }
 function registrar(puntos){
  const limpios=normalizarPuntos(puntos);
  guardar(()=>{
   if(limpios.length)page().puntosLibres=limpios;
   else delete page().puntosLibres;
  });
  actualizar();
 }
 function editar(p){
  if(gesto||editor.open)return;
  ocultar();
  if(!p&&lista().length>=LIMITE){notify('Ya tenés 5 puntos libres. Eliminá uno para agregar otro.');return}
  edicion={pagina:page(),p};
  buscar('pl-titulo').textContent=p?'Editar punto libre':'Nuevo punto libre';
  palabra.value=p?.palabra||'';
  significado.value=p?.significado||'';
  eliminar.hidden=!p;volver.hidden=p?.x==null;
  eliminar.textContent='Eliminar';
  validar();editor.showModal();
  alLado(editor,p?elementos.get(p.id):nuevo);
  (p&&!p.palabra?significado:palabra).focus({preventScroll:true});
 }
 function validar(){
  guardarBtn.disabled=!(palabra.value.trim()||significado.value.trim());
  eliminar.textContent='Eliminar';
 }
 // La estrella nace sobre el icono para acompañar un arrastre inmediato.
 // Al borrar sólo quedan la posición y el color, sin copiar el texto.
 function pulsar(el,salida=false){
  if(!el||document.hidden||!buscar('board').matches('.fx-active.fx-cosmos:not(.fx-hidden)')||
     matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const icono=el.querySelector('i'),luz=document.createElement('b');
  let semilla=0;
  for(const c of el.dataset.punto)semilla=(31*semilla+c.charCodeAt(0))>>>0;
  luz.className='pl-pulsar';
  luz.setAttribute('aria-hidden','true');
  luz.style.setProperty('--pl-giro',((semilla%2?1:-1)*(36+semilla%48))+'deg');
  luz.style.setProperty('--pl-ritmo',((salida?320:510)+semilla%120)+'ms');
  if(salida){
   const base=capa.getBoundingClientRect(),r=icono.getBoundingClientRect();
   colocar(luz,{x:r.left+r.width/2-base.left,y:r.top+r.height/2-base.top});
   luz.style.color=el.style.getPropertyValue('--pl-color');
   capa.append(luz);
  }else icono.append(luz);
  // Si se oculta antes del primer cuadro el navegador no emite animationend.
  const fin=setTimeout(()=>luz.remove(),680);
  luz.onanimationend=()=>{clearTimeout(fin);luz.remove()};
  luz.addEventListener('animationcancel',luz.onanimationend);
 }
 function terminar(accion){
  const {pagina:origen,p}=edicion;
  if(origen!==page()||(p&&!lista().includes(p))||(!p&&lista().length>=LIMITE)){
   editor.close();notify('El mapa cambió. Volvé a abrir el punto.');return;
  }
  let puntos=lista().slice();
  if(accion==='eliminar')puntos=puntos.filter(item=>item!==p);
  else{
   const dato={...p,id:p?.id||uid(),palabra:palabra.value.trim(),significado:significado.value.trim()};
   if(!dato.palabra&&!dato.significado)return;
   if(accion==='volver'){delete dato.x;delete dato.y}
   if(p)puntos[puntos.indexOf(p)]=dato;
   else puntos.push(dato);
  }
  editor.close();
  if(accion==='eliminar')pulsar(elementos.get(p.id),true);
  registrar(puntos);ocultar();
  if(!p&&accion==='guardar')pulsar(elementos.get(puntos.at(-1).id));
 }
 nuevo.onclick=()=>editar();
 buscar('pl-cerrar').onclick=()=>editor.close();
 form.oninput=validar;
 form.onsubmit=e=>{e.preventDefault();terminar('guardar')};
 form.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&(e.ctrlKey||e.metaKey)){e.preventDefault();form.requestSubmit()}
 };
 eliminar.onclick=()=>{
  if(eliminar.textContent==='Eliminar'){eliminar.textContent='Confirmar';return}
  terminar('eliminar');
 };
 volver.onclick=()=>terminar('volver');
 editor.onclose=()=>{if(!editor.open)edicion=null;ocultar()};
 function mover(el,pos){
  const area=tamano(capa),b=tamano(el),{w,h}=espacio(area,b);
  const usados=obstaculos(false);
  for(const otro of elementos.values())if(otro!==el)usados.push(caja(otro));
  const {x,y}=ubicarPunto(area,b,pos,usados);
  registrar(lista().map(p=>p.id===el.dataset.punto?{...p,x:w?x/w:0,y:h?y/h:0}:p));
 }
 function soltar(confirmar=false){
  if(!gesto)return;
  const {el,id,previa,origen}=gesto;
  gesto=null;
  if(el.hasPointerCapture(id))el.releasePointerCapture(id);
  el.classList.remove('pl-moviendo');
  if(confirmar&&previa&&origen===page())mover(el,previa);
  else distribuir();
 }
 function arrastrar(e){
  if(gesto?.id!==e.pointerId)return;
  const g=gesto,dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.previa&&Math.hypot(dx,dy)<5)return;
  g.el.classList.add('pl-moviendo');
  g.previa={x:limitar(g.inicio.x+dx,g.w),y:limitar(g.inicio.y+dy,g.h)};
  colocar(g.el,g.previa);
 }
 function crear(p){
  const el=document.createElement('button');
  el.type='button';el.className='pl-punto';el.dataset.punto=p.id;
  el.setAttribute('aria-haspopup','dialog');
  el.setAttribute('aria-keyshortcuts','Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown');
  el.innerHTML='<i aria-hidden="true"></i><span></span>';
  let arrastrado=false;
  el.onpointerenter=e=>{if(e.pointerType==='mouse')mostrar(el)};
  el.onpointerleave=el.onblur=ocultar;
  el.onfocus=()=>{if(el.matches(':focus-visible'))mostrar(el)};
  el.onpointerdown=e=>{
   if(gesto||e.button!==0||!e.isPrimary)return;
   ocultar();arrastrado=false;
   const inicio=caja(el);
   gesto={el,id:e.pointerId,x:e.clientX,y:e.clientY,inicio,origen:page(),...espacio(tamano(capa),inicio)};
   el.setPointerCapture(e.pointerId);
  };
  el.onpointermove=arrastrar;
  el.onpointerup=e=>{
   if(gesto?.id!==e.pointerId)return;
   arrastrar(e);arrastrado=!!gesto.previa;soltar(true);
  };
  el.onlostpointercapture=el.onpointercancel=e=>{if(gesto?.id===e.pointerId)soltar()};
  el.onclick=e=>{
   if(arrastrado&&e.detail)return;
   const actual=lista().find(item=>item.id===el.dataset.punto);
   if(actual)editar(actual);
  };
  el.onkeydown=e=>{
   if(e.key==='Escape'){ocultar();soltar();return}
   const paso={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]}[e.key];
   if(!e.altKey||!paso||gesto)return;
   e.preventDefault();ocultar();
   mover(el,{x:el.offsetLeft+paso[0],y:el.offsetTop+paso[1]});
  };
  capa.append(el);elementos.set(p.id,el);
  return el;
 }
 function actualizar(){
  const puntos=lista();
  if(pagina!==page()){
   soltar();ocultar();
   for(const luz of capa.querySelectorAll('.pl-pulsar'))luz.remove();
   if(editor.open)editor.close();
   pagina=page();
  }
  for(const [id,el] of elementos)if(!puntos.some(p=>p.id===id)){el.remove();elementos.delete(id)}
  nuevo.querySelector('b').textContent=puntos.length+'/'+LIMITE;
  nuevo.setAttribute('aria-label','Punto libre '+puntos.length+'/'+LIMITE);
  nuevo.setAttribute('aria-disabled',String(puntos.length>=LIMITE));
  nuevo.title=puntos.length>=LIMITE?'Límite de 5 puntos libres por mapa':'Agregar un punto sin conectarlo al centro';
  puntos.forEach((p,i)=>{
   const el=elementos.get(p.id)||crear(p);
   el.style.setProperty('--pl-color',['#76f4dd','#c6afff','#ffd38a','#8acbff','#ff9ebd'][i]);
   el.style.setProperty('--pl-inicio',(-i*1.13)+'s');
   el.querySelector('span').textContent=p.palabra;
   el.setAttribute('aria-label',(p.palabra||'Punto libre '+(i+1))+' · Ver o editar significado');
   el.setAttribute('aria-description',(p.significado?p.significado+'. ':'')+'Arrastrá o usá Alt y las flechas para mover.');
  });
  programar();
 }
 capa.addEventListener('keydown',e=>{
  if(!e.ctrlKey&&!e.metaKey)e.stopPropagation();
 });
 window.addEventListener('blur',()=>{ocultar();soltar()});
 const cambios=new ResizeObserver(()=>{ocultar();programar()});
 cambios.observe(capa);cambios.observe(editor);
 const cabecera=document.querySelector('body>header');
 new ResizeObserver(()=>capa.style.setProperty('--pl-cabecera',cabecera.offsetHeight+'px')).observe(cabecera);
 buscar('ba-botao').addEventListener('lostpointercapture',programar);
 window.addEventListener('resize',programar);
 return {actualizar,moviendo:()=>!!gesto,editando:()=>editor.open};
}
