// Sólo se guardan los ID mientras está activa la herramienta. Las cajas
// se miden al iniciar el gesto, con el zoom y el desplazamiento ya aplicados.
export function dentroDelMarco(cajas,inicio,fin,previos){
 const ids=new Set(previos);
 const l=Math.min(inicio.x,fin.x),r=Math.max(inicio.x,fin.x);
 const t=Math.min(inicio.y,fin.y),b=Math.max(inicio.y,fin.y);
 for(const {id,left,right,top,bottom} of cajas){
  if(left<r&&right>l&&top<b&&bottom>t)ids.add(id);
 }
 return ids;
}

export function seleccionMultiple({board,grafo,barra,marco,cancelar}){
 const total=barra.querySelector('output'),boton=barra.querySelector('[data-do="delete"]');
 let ids=new Set(),arrastre=null;
 function mostrar(siguientes){
  cancelar();
  for(const q of grafo().visible){
   const id=q.n.id;
   if(ids.has(id)===siguientes.has(id))continue;
   q.el.classList.toggle('multi-elegida',siguientes.has(id));
   if(siguientes.has(id))q.el.setAttribute('aria-pressed','true');
   else q.el.removeAttribute('aria-pressed');
  }
  ids=siguientes;
  total.textContent=ids.size===0?'Clique nas palavras ou arraste':ids.size===1?'1 selecionada':ids.size+' selecionadas';
  boton.disabled=!ids.size;
  barra.querySelector('[data-do="tramo-multi"]').hidden=ids.size!==2;
 }
 function alternar(n){
  if(!n?.parent)return;
  const nuevos=new Set(ids);
  if(!nuevos.delete(n.id))nuevos.add(n.id);
  mostrar(nuevos);
 }
 function modo(activo){
  marco.hidden=true;arrastre=null;
  barra.hidden=!activo;
  board.classList.toggle('multi',activo);
  mostrar(new Set());
 }
 function mover(inicio,fin){
  if(!arrastre){
   const r=board.getBoundingClientRect();
   const cajas=grafo().visible.filter(q=>q.n.parent).map(q=>{
    const c=(q.el.querySelector('.title-text')||q.el).getBoundingClientRect();
    return {id:q.n.id,left:c.left-r.left,right:c.right-r.left,top:c.top-r.top,bottom:c.bottom-r.top};
   });
   arrastre={cajas,previos:ids};
  }
  marco.hidden=false;
  Object.assign(marco.style,{left:Math.min(inicio.x,fin.x)+'px',top:Math.min(inicio.y,fin.y)+'px',
   width:Math.abs(inicio.x-fin.x)+'px',height:Math.abs(inicio.y-fin.y)+'px'});
  mostrar(dentroDelMarco(arrastre.cajas,inicio,fin,arrastre.previos));
 }
 function soltar(inicio,fin){
  if(!arrastre)return;
  if(fin)mover(inicio,fin);else mostrar(arrastre.previos);
  arrastre=null;marco.hidden=true;
 }
 return {modo,alternar,mover,soltar,seleccion:p=>p.nodes.filter(n=>ids.has(n.id))};
}
