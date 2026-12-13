const chave='atlas-bolinha-posicao-1';
const padrao={x:1,y:.62};
const fracao=n=>Math.max(0,Math.min(1,n));

function leitura(){
 try{
  const p=JSON.parse(localStorage.getItem(chave));
  if(Number.isFinite(p?.x)&&Number.isFinite(p?.y))return {x:fracao(p.x),y:fracao(p.y)};
 }catch{}
 return padrao;
}

// Guardar frações do espaço disponível mantém o botão acessível ao abrir
// a Memória, trocar de tela ou girar o tablet.
export function posicionarBolinha({botao,area,mudou}){
 let pos=leitura(),gesto=null,bloquear=false;
 function limites(){
  const r=area.getBoundingClientRect(),b=botao.getBoundingClientRect();
  const x=Math.max(0,r.left),y=Math.max(0,r.top);
  const w=Math.min(r.right,innerWidth)-x-b.width,h=Math.min(r.bottom,innerHeight)-y-b.height;
  if(!b.width||!b.height||w<0||h<0)return;
  const margem=Math.min(w/2,12);
  return {x:x+margem,y:y+Math.min(65,h/2),w:w-2*margem,h:Math.max(0,h-170),estreito:w<500};
 }
 // Em telas estreitas o lugar inicial fica à esquerda do zoom. Uma posição salva
 // ou escolhida por arraste continua prevalecendo ao girar o aparelho.
 const efetiva=(p,l)=>p===padrao&&l.estreito?{x:0,y:1}:p;
 function aplicar(p,l,avisar=true){
  if(!l)return;
  p=efetiva(p,l);
  botao.style.left=Math.round(l.x+p.x*l.w)+'px';
  botao.style.top=Math.round(l.y+p.y*l.h)+'px';
  if(avisar)mudou?.();
 }
 function atualizar(){aplicar(gesto?.previa||pos,limites())}
 function salvar(p){
  pos=p;
  try{localStorage.setItem(chave,JSON.stringify(pos))}catch{}
 }
 function deslocar(dx,dy,l){
  const p=efetiva(pos,l);
  return {x:l.w?fracao(p.x+dx/l.w):p.x,y:l.h?fracao(p.y+dy/l.h):p.y};
 }
 function cancelar(){
  if(!gesto)return;
  const {id,previa}=gesto;
  gesto=null;
  botao.classList.remove('arrastando');
  if(botao.hasPointerCapture(id))botao.releasePointerCapture(id);
  if(previa&&previa!==pos)atualizar();
 }
 function restaurar(){
  cancelar();pos=padrao;
  try{localStorage.removeItem(chave)}catch{}
  atualizar();
 }
 botao.style.touchAction='none';
 botao.addEventListener('pointerdown',e=>{
  if(gesto||e.button!==0||e.isPrimary===false)return;
  bloquear=false;
  gesto={id:e.pointerId,x:e.clientX,y:e.clientY};
  botao.setPointerCapture(e.pointerId);
 });
 function mover(e){
  if(gesto?.id!==e.pointerId)return;
  const dx=e.clientX-gesto.x,dy=e.clientY-gesto.y;
  if(!gesto.previa&&Math.hypot(dx,dy)<5)return;
  const l=limites();
  if(!l)return;
  const previa=deslocar(dx,dy,l);
  if(gesto.previa?.x===previa.x&&gesto.previa.y===previa.y)return;
  botao.classList.add('arrastando');
  gesto.previa=previa;
  aplicar(gesto.previa,l);
 }
 botao.addEventListener('pointermove',mover);
 botao.addEventListener('pointerup',e=>{
  if(gesto?.id!==e.pointerId)return;
  mover(e);
  if(gesto.previa){bloquear=true;salvar(gesto.previa)}
  cancelar();
 });
 for(const tipo of ['pointercancel','lostpointercapture'])botao.addEventListener(tipo,e=>{
  if(gesto?.id===e.pointerId)cancelar();
 });
 botao.addEventListener('click',e=>{
  if(!bloquear||!e.detail)return;
  bloquear=false;e.preventDefault();e.stopImmediatePropagation();
 },true);
 const setas={ArrowLeft:[-16,0],ArrowRight:[16,0],ArrowUp:[0,-16],ArrowDown:[0,16]};
 botao.addEventListener('keydown',e=>{
  if(!e.altKey||!Object.hasOwn(setas,e.key)||gesto)return;
  e.preventDefault();e.stopPropagation();
  const l=limites();
  if(l){salvar(deslocar(...setas[e.key],l));aplicar(pos,l)}
 });
 window.addEventListener('blur',cancelar);
 window.addEventListener('resize',atualizar);
 if(typeof ResizeObserver!=='undefined'){
  const observer=new ResizeObserver(atualizar);
  observer.observe(area);observer.observe(botao);
 }
 aplicar(pos,limites(),false);
 return {atualizar,restaurar};
}
