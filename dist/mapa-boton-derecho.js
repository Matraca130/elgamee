// contextmenu puede llegar al presionar o al soltar, según el navegador.
// Sólo pointerup decide si fue un clic o una selección rectangular.
export function botonDerecho({board,disponible,empezar,mover,soltar,clic}){
 let gesto=null;
 const controles='button,input,textarea,select,[contenteditable=true],a';
 const punto=(e,g)=>({x:e.clientX-g.left,y:e.clientY-g.top});
 function cancelar(){
  const g=gesto;
  if(!g)return;
  gesto=null;
  if(board.hasPointerCapture(g.id))board.releasePointerCapture(g.id);
  if(g.marco)soltar(g.desde,null);
 }
 board.addEventListener('contextmenu',e=>{
  if(gesto||!e.target.closest(controles))e.preventDefault();
 });
 board.addEventListener('pointerdown',e=>{
  if(e.button!==2||e.pointerType==='touch'||e.target.closest(controles)||gesto||!disponible())return;
  e.preventDefault();
  const {left,top}=board.getBoundingClientRect();
  const desde=punto(e,{left,top});
  gesto={left,top,desde,id:e.pointerId,nodo:e.target.closest('.node')?.dataset.id,marco:false};
  board.setPointerCapture(e.pointerId);
 });
 function actualizar(g,e){
  const fin=punto(e,g);
  if(!g.marco&&Math.hypot(fin.x-g.desde.x,fin.y-g.desde.y)>=5){
   g.marco=true;empezar();
  }
  if(g.marco)mover(g.desde,fin);
  return fin;
 }
 board.addEventListener('pointermove',e=>{
  if(gesto?.id===e.pointerId)actualizar(gesto,e);
 });
 board.addEventListener('pointerup',e=>{
  const g=gesto;
  if(!g||g.id!==e.pointerId)return;
  const fin=actualizar(g,e);
  gesto=null;
  if(g.marco)soltar(g.desde,fin,e);
  else clic(g.nodo,e);
 });
 for(const tipo of ['lostpointercapture','pointercancel'])board.addEventListener(tipo,e=>{
  if(gesto?.id===e.pointerId)cancelar();
 });
 window.addEventListener('blur',cancelar);
 return {ocupado:()=>!!gesto,cancelar};
}
