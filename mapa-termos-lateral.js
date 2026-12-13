import {posicionLamina} from './mapa-digitar-posicion.js?v=laminas-1';
import {posicaoMiniatura} from './mapa-termos-posicao.js?v=lateral-1';

const chave='atlas-miniatura-lateral-1';
const limitar=n=>Math.max(0,Math.min(n,1));
const fracao=(y,{topo,base})=>limitar((y-topo)/Math.max(1,base-topo-48));
function ler(){
 try{
  const p=JSON.parse(localStorage.getItem(chave));
  if(['esquerda','direita'].includes(p?.lado)&&Number.isFinite(p.fracao)){
   return {lado:p.lado,fracao:limitar(p.fracao)};
  }
 }catch{}
 return null;
}

// O mapa já conhece as dimensões de cada palavra. Só as barras flutuantes e
// o campo de escrita precisam de uma leitura de geometria fora do plano.
export function projetarPalavra(q,{x,y,z}){
 if(!q)return null;
 return {left:x+(q.x-q.w/2)*z,right:x+(q.x+q.w/2)*z,
  top:y+(q.y-q.h/2)*z,bottom:y+(q.y+q.h/2)*z};
}
const controles='#ba-botao,#puntos-libres>button,#map-title-editor,#selection,#atajos-nodo,#teclas-nodo,#multi-bar,#tramo-bar,#mini,.shelf.tools,.shelf.zoom,#edge-actions';
export function lateralTermo({board,caixa,botao,vista,recolher}){
 let fixa=ler(),ancora=null,pos=null,gesto=null,quadro=0,bloquear=false;
 const disponivel=()=>vista&&!caixa.hidden&&caixa.parentElement===board.parentElement;
 function salvar(valor){
  fixa=valor;
  try{
   if(valor)localStorage.setItem(chave,JSON.stringify(valor));else localStorage.removeItem(chave);
   return true;
  }catch{return false}
 }
 function area({w,h,top,bottom}=vista().area){
  const r=board.getBoundingClientRect(),vv=window.visualViewport;
  const fim=vv?Math.min(h,vv.offsetTop+vv.height-r.top):h;
  const topo=Math.min(Math.max(top,(vv?.offsetTop||0)-r.top+6),Math.max(0,fim-48));
  const base=Math.max(topo+48,Math.min(h-bottom,fim-8));
  return {largura:w,altura:h,topo,base,r};
 }
 function medir(){
  const {graph,view,area:limites}=vista();
  const dados=area(limites),{r,largura,altura}=dados;
  const obstaculos=[];
  let alvo=ancora?.anterior||null;
  for(const q of graph.visible){
   const c=projetarPalavra(q,view);
   if(c.right<0||c.bottom<0||c.left>largura||c.top>altura)continue;
   if(ancora?.id===q.n.id)alvo=c;
   else obstaculos.push(c);
  }
  for(const el of document.querySelectorAll(controles)){
   if(el.hidden)continue;
   const b=el.getBoundingClientRect();
   if(b.width&&b.height)obstaculos.push({left:b.left-r.left-5,top:b.top-r.top-5,right:b.right-r.left+5,bottom:b.bottom-r.top+5});
  }
  return {...dados,obstaculos,alvo};
 }
 function aplicar(p,d){
  pos=p;
  caixa.style.setProperty('--mt-x',p.x+'px');
  caixa.style.setProperty('--mt-y',p.y+'px');
  // Recuar a imagem maior em direção à borda em telas estreitas.
  const largura=Math.min(164,d.largura*.35);
  const borda=p.lado==='esquerda'?p.x:d.largura-p.x-52;
  const recuo=Math.min(0,d.largura*.39-largura-borda);
  caixa.style.setProperty('--mt-largura',largura+'px');
  caixa.style.setProperty('--mt-recuo',recuo+'px');
  caixa.dataset.lado=p.lado;
  caixa.classList.toggle('mt-fixa',!!fixa);
  caixa.classList.toggle('mt-acima',p.y+24>(d.topo+d.base)/2);
 }
 function colocar(){
  if(!disponivel()||gesto)return;
  const d=medir();
  const anclar=!fixa&&botao.dataset?.lamina&&d.alvo&&ancora?.id;
  const p=anclar&&posicionLamina({campo:d.alvo,limites:{left:6,right:d.largura-6,top:d.topo,bottom:d.base},
   obstaculos:d.obstaculos,...vista()});
  caixa.classList.toggle('mt-junto',!!p);
  if(p){
   caixa.style.setProperty('--mt-tam',p.tam+'px');
   caixa.dataset.tam=p.tam<42?'icono':'normal';
   aplicar({...p,lado:p.x<d.largura/2?'esquerda':'direita'},d);
   caixa.style.setProperty('--mt-recuo','0px');
   return;
  }
  aplicar(posicaoMiniatura({...d,fixa}),d);
 }
 function reposicionar(){
  if(!disponivel()||quadro||gesto)return;
  quadro=requestAnimationFrame(()=>{
   quadro=0;
   if(!board.matches('.dragging,.fx-interacting'))colocar();
  });
 }
 function mostrar(referencia){
  ancora=referencia;
  if(disponivel())colocar();
 }
 function cancelar(){
  if(!gesto)return;
  const {id}=gesto;
  gesto=null;
  caixa.classList.remove('mt-arrastando');
  if(botao.hasPointerCapture(id))botao.releasePointerCapture(id);
  colocar();
 }
 function iniciar(e){
  if(e.button!==0||e.isPrimary===false||gesto||!disponivel()||!pos)return;
  bloquear=false;
  gesto={id:e.pointerId,x:e.clientX,y:e.clientY,inicio:pos};
  botao.setPointerCapture(e.pointerId);
 }
 function mover(e){
  if(!gesto||gesto.id!==e.pointerId)return;
  const dx=e.clientX-gesto.x,dy=e.clientY-gesto.y;
  if(!gesto.dados&&Math.hypot(dx,dy)<5)return;
  if(!gesto.dados){
   recolher();
   caixa.classList.add('mt-arrastando');
   gesto.dados=medir();
  }
  const d=gesto.dados;
  const lado=e.clientX-d.r.left<d.largura/2?'esquerda':'direita';
  const proposta={lado,fracao:fracao(gesto.inicio.y+dy,d)};
  if(gesto.previa?.lado===lado&&gesto.previa.fracao===proposta.fracao)return;
  gesto.previa=proposta;
  aplicar(posicaoMiniatura({...d,fixa:proposta}),d);
 }
 botao.addEventListener('pointermove',mover);
 botao.addEventListener('pointerup',e=>{
  if(!gesto||e.pointerId!==gesto.id)return;
  mover(e);
  if(gesto.previa){bloquear=true;salvar(gesto.previa)}
  cancelar();
 });
 for(const evento of ['pointercancel','lostpointercapture'])botao.addEventListener(evento,e=>{
  if(gesto?.id===e.pointerId)cancelar();
 });
 function teclado(e){
  if(!disponivel()||!pos||!e.altKey||!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();e.stopPropagation();recolher();
  const lado=e.key==='ArrowLeft'?'esquerda':e.key==='ArrowRight'?'direita':pos.lado;
  const dy=e.key==='ArrowUp'?-18:e.key==='ArrowDown'?18:0;
  salvar({lado,fracao:fracao(pos.y+dy,area())});
  colocar();
 }
 function limpar(){
  cancelar();
  if(quadro)cancelAnimationFrame(quadro);
  quadro=0;ancora=null;pos=null;
 }
 if(vista){
  window.addEventListener('resize',reposicionar);
  window.visualViewport?.addEventListener('resize',reposicionar);
  window.visualViewport?.addEventListener('scroll',reposicionar);
  document.addEventListener('pointerup',reposicionar);
  document.addEventListener('input',e=>{if(e.target.id==='map-title-editor')reposicionar()});
 }
 return {mostrar,limpar,iniciar,teclado,reposicionar,cancelar,
  arrastando:()=>!!gesto?.dados,consumir:e=>{const sim=bloquear&&e.detail;bloquear=false;return sim},
  fixa:()=>!!fixa,restaurar(){const ok=salvar(null);colocar();return ok}};
}
