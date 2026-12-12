export function textoSeleccionado(text,start,end){
 return text.slice(start,end).replace(/\s+/g,' ')
  .replace(/^[\s.,;:¡!¿?«»“”"‘’']+|[\s.,;:¡!¿?«»“”"‘’']+$/gu,'');
}

export function posicionSeleccion(rect,button,viewport){
 const margen=8,separacion=10,centro=(rect.left+rect.right)/2;
 const limite=(v,max)=>Math.max(margen,Math.min(v,max-margen));
 const arriba=rect.top-button.height-separacion;
 return {left:limite(centro-button.width/2,viewport.width-button.width),
  top:limite(arriba>=margen?arriba:rect.bottom+separacion,viewport.height-button.height)};
}

// El texto de un textarea no expone rectángulos de selección al DOM. Medir
// el mismo texto sin mostrarlo, respetando los saltos de línea y el scroll.
function fragmento(field,contenedor){
 const box=field.getBoundingClientRect(),panel=contenedor.getBoundingClientRect();
 if(!box.width||!box.height)return;
 const style=getComputedStyle(field),mirror=document.createElement('div');
 mirror.setAttribute('aria-hidden','true');
 Object.assign(mirror.style,{position:'fixed',pointerEvents:'none',visibility:'hidden',
  top:box.top+field.clientTop-field.scrollTop+'px',left:box.left+field.clientLeft-field.scrollLeft+'px',
  width:field.clientWidth+'px',boxSizing:'border-box'});
 for(const k of ['font','lineHeight','letterSpacing','wordSpacing','padding','textAlign',
  'direction','textIndent','whiteSpace','wordBreak','overflowWrap','tabSize','textTransform'])mirror.style[k]=style[k];
 mirror.textContent=field.value;
 document.body.append(mirror);
 try{
  const range=document.createRange();
  range.setStart(mirror.firstChild,field.selectionStart);
  range.setEnd(mirror.firstChild,field.selectionEnd);
  const rects=[...range.getClientRects()].filter(r=>r.width>0&&
   r.bottom>Math.max(box.top,panel.top,0)&&r.top<Math.min(box.bottom,panel.bottom,innerHeight));
  if(rects.length)return {rects,rect:field.selectionDirection==='backward'?rects[0]:rects.at(-1)};
 }finally{mirror.remove()}
}

export function seleccionEnMapa({speech,board,page,agregar,boton,contenedor}){
 let seleccionando=false,actual,frame,arrastre,destino;
 const texto=()=>textoSeleccionado(speech.value,speech.selectionStart,speech.selectionEnd);
 const vigente=()=>actual&&actual.pagina===page()&&actual.valor===speech.value&&actual.texto===texto();
 const tema=el=>el?.closest?.('#board .node[data-id]:not(.draft)');
 function destacar(el){
  destino?.classList.remove('ex-destino');destino=el;el?.classList.add('ex-destino');
 }
 function ocultar(){
  cancelAnimationFrame(frame);actual=null;arrastre=null;destacar(null);
  boton.hidden=true;boton.classList.remove('ex-moving');board.classList.remove('ex-picking');
 }
 function mostrar(){
  if(arrastre||seleccionando)return;
  const palabra=texto();
  if(document.activeElement!==speech||!palabra||palabra.length>120||document.querySelector('dialog[open]'))return ocultar();
  const {rect,rects}=fragmento(speech,contenedor)||{};
  if(!rect)return ocultar();
  actual={pagina:page(),valor:speech.value,texto:palabra,rects};
  boton.hidden=false;
  const medida=boton.getBoundingClientRect();
  const pos=posicionSeleccion(rect,medida,{width:innerWidth,height:innerHeight});
  boton.style.left=pos.left+'px';boton.style.top=pos.top+'px';
  boton.classList.toggle('ex-abajo',pos.top>=rect.bottom);
  boton.style.setProperty('--punta',Math.max(15,Math.min(medida.width-15,(rect.left+rect.right)/2-pos.left))+'px');
  board.classList.add('ex-picking');
 }
 function programar(){
  cancelAnimationFrame(frame);frame=requestAnimationFrame(mostrar);
 }
 function confirmar(id){
  if(!vigente())return ocultar();
  const t=actual.texto;ocultar();agregar(t,id);
 }
 function iniciar(e){
  e.preventDefault();
  e.currentTarget.setPointerCapture(e.pointerId);
  arrastre={x:e.clientX,y:e.clientY,id:e.pointerId,movido:false,desdeTexto:e.currentTarget===speech};
 }
 speech.addEventListener('pointerdown',e=>{
  // Al arrastrar una selección ya hecha, copiarla sin mover el texto original.
  if(!e.button&&e.pointerType==='mouse'&&!e.shiftKey&&vigente()&&actual.rects.some(r=>
   e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top-2&&e.clientY<=r.bottom+2))return iniciar(e);
  ocultar();seleccionando=e.button===0;
 });
 window.addEventListener('pointerup',()=>{
  if(seleccionando){seleccionando=false;programar()}
 });
 window.addEventListener('pointercancel',()=>{seleccionando=false;ocultar()});
 for(const ev of ['select','selectionchange','keyup'])speech.addEventListener(ev,programar);
 speech.addEventListener('input',ocultar);
 speech.addEventListener('blur',ocultar);
 window.addEventListener('blur',()=>{seleccionando=false;ocultar()});
 const ajustar=()=>{if(actual)programar()};
 window.addEventListener('scroll',ajustar,true);
 window.addEventListener('resize',ajustar);
 new ResizeObserver(ajustar).observe(speech);
 // El clic normal usa el algoritmo. También se puede soltar el botón
 // directamente sobre un tema, sin iniciar el editor de esa etiqueta.
 boton.addEventListener('pointerdown',e=>{
  if(e.button||!vigente())return;
  iniciar(e);
 });
 window.addEventListener('pointermove',e=>{
  if(!arrastre||arrastre.id!==e.pointerId)return;
  if(!arrastre.movido&&Math.hypot(e.clientX-arrastre.x,e.clientY-arrastre.y)<6)return;
  arrastre.movido=true;boton.classList.add('ex-moving');
  boton.style.left=e.clientX+12+'px';boton.style.top=e.clientY+8+'px';
  destacar(tema(document.elementFromPoint(e.clientX,e.clientY)));
 });
 window.addEventListener('pointerup',e=>{
  if(arrastre?.id!==e.pointerId)return;
  const {movido,desdeTexto}=arrastre;arrastre=null;
  if(!movido){
   if(desdeTexto){ocultar();speech.setSelectionRange(speech.selectionEnd,speech.selectionEnd)}
   return;
  }
  const nodo=tema(document.elementFromPoint(e.clientX,e.clientY));
  if(nodo)confirmar(nodo.dataset.id);else ocultar();
 });
 boton.addEventListener('click',()=>{if(!boton.hidden)confirmar()});
 // Capturar antes de que el mapa interprete el clic como edición o arrastre.
 board.addEventListener('pointerdown',e=>{
  if(!actual||e.button||e.target.closest('button,.fold')||!tema(e.target))return;
  e.preventDefault();e.stopImmediatePropagation();
 },true);
 board.addEventListener('click',e=>{
  const nodo=tema(e.target);
  if(!actual||!nodo||e.target.closest('button,.fold'))return;
  e.preventDefault();e.stopImmediatePropagation();confirmar(nodo.dataset.id);
 },true);
 speech.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&actual){
   e.preventDefault();e.stopImmediatePropagation();ocultar();
   speech.setSelectionRange(speech.selectionEnd,speech.selectionEnd);
  }
 });
 return {ocultar,actualizar(){if(actual&&!vigente())ocultar();else ajustar()}};
}
