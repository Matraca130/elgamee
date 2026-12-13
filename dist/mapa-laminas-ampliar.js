// La lupa sólo recibe el dibujo que ya está en pantalla. No consulta las claves.
function copiar(original){
 const svg=original.cloneNode(true);
 // Mantener los rellenos, máscaras y símbolos SVG independientes del original.
 for(const nodo of svg.querySelectorAll('[id]'))nodo.id='lm-lupa-'+nodo.id;
 for(const nodo of svg.querySelectorAll('*')){
  for(const a of nodo.attributes){
   if(a.localName==='href'&&a.value.startsWith('#'))a.value='#lm-lupa-'+a.value.slice(1);
   else if(a.value.includes('url(#'))a.value=a.value.replaceAll('url(#','url(#lm-lupa-');
  }
 }
 svg.removeAttribute('aria-hidden');
 for(const zona of svg.querySelectorAll('[data-part]')){
  zona.setAttribute('tabindex',zona.getAttribute('aria-disabled')==='true'?'-1':'0');
 }
 return svg;
}

export function ampliarFigura({panel,escenario,titulo,volver,elegir}){
 const original=escenario.querySelector('svg.lm-dibujo');
 if(!original||!panel.open||document.getElementById('lm-detalle'))return;
 const d=document.createElement('dialog');
 d.id='lm-detalle';d.lang='es';d.setAttribute('aria-labelledby','lm-titulo-detalle');
 d.innerHTML=`<div class="ld-cabecera"><h2 id="lm-titulo-detalle"></h2>
  <button type="button" class="ld-cerrar" aria-label="Cerrar ampliación">×</button></div>
  <div class="ld-visor"></div>
  <div class="ld-pie">
   <div class="ld-zoom" role="group" aria-label="Tamaño del dibujo">
    <button type="button" class="ld-menos" aria-label="Reducir dibujo">−</button>
    <button type="button" class="ld-ajustar" aria-label="Restablecer tamaño" title="Restablecer tamaño">100 %</button>
    <button type="button" class="ld-mas" aria-label="Aumentar dibujo">+</button>
   </div>
   <span class="ld-ayuda"></span>
   <button type="button" class="ld-volver" autofocus>Volver al ejercicio</button>
  </div>`;
 const $=s=>d.querySelector(s),visor=$('.ld-visor'),svg=copiar(original);
 $('#lm-titulo-detalle').textContent=titulo;
 visor.append(svg);
 const zonas=svg.querySelector('[data-part]:not([aria-disabled="true"])');
 const {width:w,height:h}=svg.viewBox.baseVal;
 let x=w/2,y=h/2,z=1,escala=1,desplazado=false;
 const dedos=new Map();
 const limitar=(a,b,v)=>Math.max(a,Math.min(b,v));
 // El centro se acota según el área visible, incluso al rotar la pantalla.
 function pintar(){
  const ancho=visor.clientWidth,alto=visor.clientHeight;
  if(!ancho||!alto)return;
  escala=z*Math.min(ancho/w,alto/h);
  const dx=Math.min(w/2,ancho/(2*escala)),dy=Math.min(h/2,alto/(2*escala));
  x=limitar(dx,w-dx,x);y=limitar(dy,h-dy,y);
  svg.setAttribute('viewBox',[x-w/(2*z),y-h/(2*z),w/z,h/z].join(' '));
  $('.ld-menos').disabled=z<=1;
  $('.ld-mas').disabled=z>=4;
  $('.ld-ajustar').textContent=Math.round(z*100)+' %';
  visor.classList.toggle('ld-mover',z>1);
  const consejo=z>1?'Arrastrá para mover el dibujo.':zonas?'Tocá una zona para elegirla.':'Usá + para ver los detalles.';
  if($('.ld-ayuda').textContent!==consejo)$('.ld-ayuda').textContent=consejo;
 }
 // Conservar bajo los dedos el punto elegido al ampliar.
 function zoom(nivel,centro,anterior=centro){
  const nuevo=limitar(1,4,nivel);
  if(centro){
   const r=visor.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   x+=((anterior.x-cx)-(centro.x-cx)*z/nuevo)/escala;
   y+=((anterior.y-cy)-(centro.y-cy)*z/nuevo)/escala;
  }
  z=nuevo;pintar();
 }
 function gesto(){
  const [a,b]=dedos.values();
  return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,dist:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}:a;
 }
 visor.onpointerdown=e=>{
  if(e.button!==0||dedos.size>=2)return;
  desplazado=dedos.size>0;
  dedos.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});
  e.target.setPointerCapture(e.pointerId);
 };
 visor.onpointermove=e=>{
  const dedo=dedos.get(e.pointerId);
  if(!dedo)return;
  if(!desplazado&&Math.hypot(e.clientX-dedo.x0,e.clientY-dedo.y0)<6)return;
  desplazado=true;
  const antes=gesto();
  dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const ahora=gesto();
  visor.classList.add('ld-arrastre');
  zoom(ahora.dist?z*ahora.dist/antes.dist:z,ahora,antes);
 };
 visor.onlostpointercapture=visor.onpointercancel=visor.onpointerup=e=>{
  dedos.delete(e.pointerId);
  if(!dedos.size)visor.classList.remove('ld-arrastre');
 };
 visor.addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey)return;
  e.preventDefault();
  if(e.deltaY)zoom(z*Math.exp(-e.deltaY*(e.deltaMode===0 ? .002 : .06)),{x:e.clientX,y:e.clientY});
 },{passive:false});
 const obs=new ResizeObserver(pintar);
 function cerrar(indice){
  if(!d.open)return;
  d.close();
  if(panel.open){
   volver?.focus({preventScroll:true});
   if(Number.isInteger(indice))elegir(indice);
  }
 }
 const finalizar=()=>cerrar();
 d.addEventListener('close',()=>{
  obs.disconnect();panel.removeEventListener('close',finalizar);d.remove();
 },{once:true});
 panel.addEventListener('close',finalizar,{once:true});
 d.oncancel=e=>{e.preventDefault();cerrar()};
 $('.ld-cerrar').onclick=$('.ld-volver').onclick=finalizar;
 $('.ld-ajustar').onclick=()=>zoom(1);
 $('.ld-menos').onclick=()=>zoom(z-.25);
 $('.ld-mas').onclick=()=>zoom(z+.25);
 function seleccionar(nodo){
  if(nodo&&nodo.getAttribute('aria-disabled')!=='true')cerrar(Number(nodo.dataset.part));
 }
 d.onclick=e=>{
  e.stopPropagation();
  if(e.target===d){
   const r=d.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)cerrar();
  }else if(!desplazado||e.detail===0)seleccionar(e.target.closest('[data-part]'));
 };
 visor.addEventListener('focusin',e=>{
  if(z<=1||!e.target.matches(':focus-visible'))return;
  const a=e.target.getBoundingClientRect(),r=visor.getBoundingClientRect();
  if(a.left<r.left||a.right>r.right||a.top<r.top||a.bottom>r.bottom){
   x+=(a.left+a.right-r.left-r.right)/(2*escala);
   y+=(a.top+a.bottom-r.top-r.bottom)/(2*escala);pintar();
  }
 });
 d.onkeydown=e=>{
  e.stopPropagation();
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  const zona=e.target.closest('[data-part]');
  if(e.key==='Escape')cerrar();
  else if(zona&&['Enter',' '].includes(e.key))seleccionar(zona);
  else if(e.key==='0')zoom(1);
  else if(['+','=','-'].includes(e.key))zoom(z+(e.key==='-'?-.25:.25));
  else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
   x+=(Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft'))*55/escala;
   y+=(Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp'))*55/escala;
   pintar();
  }else return;
  e.preventDefault();
 };
 for(const ev of ['pointerdown','pointerup','dblclick','contextmenu','wheel'])d.addEventListener(ev,e=>e.stopPropagation());
 document.body.append(d);d.showModal();pintar();obs.observe(visor);
 return d;
}
