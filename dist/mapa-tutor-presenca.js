// Um único relógio para todo o mapa. Mudar entre ícone e título não o reinicia.
export function permanenciaTutor(acionar,permitir){
 let timer,atual;
 function sair(){
  clearTimeout(timer);timer=atual=null;
 }
 function entrar(no){
  if(no===atual)return;
  sair();
  if(!no||!permitir(no))return;
  atual=no;
  timer=setTimeout(()=>{
   timer=null;
   if(no===atual&&permitir(no))acionar(no);
  },1000);
 }
 return {entrar,sair};
}

export function observarNos({board,botao,livre,automatico,chamar}){
 let alvo,fecho;
 const permitido=no=>livre()&&no?.isConnected&&board.contains(no)&&!document.hidden&&
  !board.classList.contains('dragging')&&!document.querySelector('dialog[open]');
 const relogio=permanenciaTutor(no=>chamar(no.dataset.id,false),no=>automatico()&&permitido(no));
 function limpar(){
  relogio.sair();clearTimeout(fecho);alvo=null;botao.hidden=true;
 }
 function posicionar(){
  if(!alvo)return;
  if(!permitido(alvo)){limpar();return}
  const r=alvo.getBoundingClientRect(),a=board.getBoundingClientRect();
  if(r.right<a.left||r.left>a.right||r.bottom<a.top||r.top>a.bottom){limpar();return}
  // O canto direito superior já é o atalho da conexão pontilhada.
  const esquerda=r.left-a.left>=33;
  const x=esquerda?r.left-a.left-29:r.right-a.left+1;
  const elo=esquerda?null:alvo.querySelector('.wire-shortcut')?.getBoundingClientRect();
  const y=elo?Math.max(r.top-15,elo.bottom+3):r.top-15;
  botao.style.left=Math.max(4,Math.min(a.width-30,x))+'px';
  botao.style.top=Math.max(5,Math.min(a.height-31,y-a.top))+'px';
 }
 const achar=e=>e?.closest?.('.node[data-id]:not(.draft)');
 board.addEventListener('pointerover',e=>{
  if(e.pointerType==='touch'||e.buttons||!livre())return;
  const no=achar(e.target);
  if(!no||achar(e.relatedTarget)===no||!permitido(no))return;
  clearTimeout(fecho);
  alvo=no;botao.hidden=false;
  botao.setAttribute('aria-label','Chamar o tutor em '+(no.querySelector('.title-text')?.textContent||'este nó'));
  posicionar();relogio.entrar(no);
 });
 board.addEventListener('pointerout',e=>{
  if(!alvo||achar(e.target)!==alvo||achar(e.relatedTarget)===alvo)return;
  relogio.sair();clearTimeout(fecho);
  if(!botao.contains(e.relatedTarget))fecho=setTimeout(limpar,230);
 });
 botao.onpointerenter=()=>{clearTimeout(fecho);relogio.sair()};
 botao.onpointerleave=()=>{fecho=setTimeout(limpar,150)};
 botao.onclick=()=>{
  const no=alvo;limpar();
  if(permitido(no))chamar(no.dataset.id,true);
 };
 botao.onkeydown=e=>e.stopPropagation();
 board.addEventListener('pointerdown',limpar,true);
 board.addEventListener('pointercancel',limpar);
 board.addEventListener('wheel',limpar,{passive:true});
 window.addEventListener('blur',limpar);
 document.addEventListener('visibilitychange',limpar);
 return {limpar,posicionar};
}
