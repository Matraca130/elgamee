const selector='#nodes .node:not(.draft)';

// Recortar el segmento a la caja visible de cada palabra. El instante de
// entrada da el orden real aunque un movimiento cruce varias de una vez.
function entrada(a,b,caja,area,el){
 let inicio=0,fin=1;
 const dx=b.clientX-a.clientX,dy=b.clientY-a.clientY;
 function limitar(x,d,min,max){
  if(min>=max)return false;
  if(!d)return x>=min&&x<=max;
  const t1=(min-x)/d,t2=(max-x)/d;
  inicio=Math.max(inicio,Math.min(t1,t2));
  fin=Math.min(fin,Math.max(t1,t2));
  return inicio<=fin;
 }
 if(!limitar(a.clientX,dx,Math.max(caja.left,area.left),Math.min(caja.right,area.right))||
    !limitar(a.clientY,dy,Math.max(caja.top,area.top),Math.min(caja.bottom,area.bottom)))return;
 // La captura devuelve el tablero como target, incluso detrás de una barra.
 const t=(inicio+fin)/2;
 const visible=el.ownerDocument.elementFromPoint(a.clientX+dx*t,a.clientY+dy*t);
 if(visible?.closest(selector)===el)return inicio;
}

export function arrastreSecuencia({board,activo,agregar,click}){
 let gesto=null;
 function cancelar(){
  if(!gesto)return;
  const {id}=gesto;
  gesto=null;
  if(board.hasPointerCapture(id))board.releasePointerCapture(id);
 }
 board.addEventListener('pointerdown',e=>{
  const modo=activo();
  if(!modo||e.button!==0)return;
  const el=e.target.closest(selector);
  if(gesto){
   // Al apoyar otro dedo, el gesto previo ya no cuenta como un toque.
   cancelar();
   if(el){e.preventDefault();e.stopImmediatePropagation()}
   return;
  }
  if(!el||e.isPrimary===false)return;
  e.preventDefault();e.stopImmediatePropagation();
  const origen=el.dataset.id,carpeta=!!e.target.closest('.gv-pasta');
  // Sólo la numeración de la secuencia activa cuenta como selección.
  // Leerla antes de agregar evita quitar en pointerup lo recién guardado.
  const marcado=el.dataset.trPaso!=null;
  board.focus({preventScroll:true});
  board.setPointerCapture(e.pointerId);
  gesto={id:e.pointerId,modo,origen,carpeta,marcado,anterior:e,vistos:new Set([origen]),pendiente:modo==='auto'||marcado};
  if(!gesto.pendiente)agregar([origen]);
 },true);
 function avanzar(e){
  const {vistos,origen,carpeta,anterior}=gesto,nuevos=[];
  const puntos=[...(e.getCoalescedEvents?.()??[]),e];
  if(gesto.pendiente){
   // Un pequeño temblor al tocar no debe convertir el toque en un arrastre.
   const umbral=anterior.pointerType==='touch'?8:5;
   if(!puntos.some(p=>Math.hypot(p.clientX-anterior.clientX,p.clientY-anterior.clientY)>=umbral)){
    if(e.type==='pointerup')click?.(origen,carpeta);
    return;
   }
   gesto.pendiente=false;
   if(!gesto.marcado)nuevos.push(origen);
  }
  // El guardado puede redibujar todos los nodos entre dos eventos.
  const area=board.getBoundingClientRect(),cajas=[];
  for(const el of board.querySelectorAll(selector)){
   if(!el.hidden&&!vistos.has(el.dataset.id))cajas.push({el,caja:el.getBoundingClientRect()});
  }
  for(const punto of puntos){
   const a=gesto.anterior;
   if(a.clientX===punto.clientX&&a.clientY===punto.clientY)continue;
   const cruces=[];
   for(const {el,caja} of cajas){
    const id=el.dataset.id;
    if(vistos.has(id))continue;
    const t=entrada(a,punto,caja,area,el);
    if(t!==undefined){vistos.add(id);cruces.push({id,t})}
   }
   cruces.sort((a,b)=>a.t-b.t);
   for(const {id} of cruces)nuevos.push(id);
   gesto.anterior=punto;
  }
  if(nuevos.length)agregar(nuevos);
 }
 function seguir(e){
  if(gesto?.id!==e.pointerId||e.type==='lostpointercapture'&&e.target!==board)return;
  e.stopImmediatePropagation();
  if(activo()!==gesto.modo||e.type==='pointercancel'||e.type==='lostpointercapture')return cancelar();
  try{avanzar(e)}finally{if(e.type==='pointerup')cancelar()}
 }
 for(const tipo of ['pointermove','pointerup','pointercancel','lostpointercapture'])board.addEventListener(tipo,seguir,true);
 board.ownerDocument?.defaultView?.addEventListener('blur',cancelar);
 return {cancelar,ocupado:()=>!!gesto};
}
