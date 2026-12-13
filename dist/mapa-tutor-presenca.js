const espera=1000;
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
  },espera);
 }
 return {entrar,sair};
}

export function observarNos({board,botao,livre,automatico,chamar}){
 let alvo,fecho,tique,pressao,selecionando=false,ultimoClique;
 const consumidos=new WeakSet();
 const permitido=no=>livre()&&no?.isConnected&&board.contains(no)&&!document.hidden&&
  !board.classList.contains('dragging')&&!document.querySelector('dialog[open]');
 const relogio=permanenciaTutor(no=>{
  if(pressao)pressao.chamou=true;
  reconhecer();
  chamar(no.dataset.id,false);
 },no=>automatico()&&permitido(no));

 function pararContagem(){
  relogio.sair();clearTimeout(tique);clearTimeout(fecho);selecionando=false;
  if(!alvo)return;
  alvo.classList.remove('tu-mirando','tu-reconhecido');
  delete botao.dataset.tuTempo;delete botao.dataset.tuPronto;
  botao.removeAttribute('aria-description');
 }
 function limpar(){
  pararContagem();alvo=null;botao.hidden=true;
  // Se a chamada já ocorreu, a soltura continua reservada ao tutor.
  if(!pressao?.chamou)pressao=null;
 }
 function reconhecer(){
  pararContagem();
  if(!permitido(alvo)){limpar();return}
  alvo.classList.add('tu-reconhecido');
  botao.dataset.tuPronto='';
  botao.dataset.tuTempo='Tutor ✓';
  botao.setAttribute('aria-description','Nodo reconocido por el tutor');
  fecho=setTimeout(limpar,450);
 }
 function posicionar(){
  if(!alvo)return;
  if(!permitido(alvo)){limpar();return}
  const r=alvo.getBoundingClientRect(),a=board.getBoundingClientRect();
  if(r.right<a.left||r.left>a.right||r.bottom<a.top||r.top>a.bottom){limpar();return}
  if(!automatico()&&!selecionando){
   // O canto direito superior já é o atalho da conexão pontilhada.
   const esquerda=r.left-a.left>=38;
   const x=esquerda?r.left-a.left-34:r.right-a.left+1;
   const elo=esquerda?null:alvo.querySelector('.wire-shortcut')?.getBoundingClientRect();
   const y=elo?Math.max(r.top-15,elo.bottom+3):r.top-15;
   botao.style.left=Math.max(4,Math.min(a.width-36,x))+'px';
   botao.style.top=Math.max(5,Math.min(a.height-37,y-a.top))+'px';
   return;
  }
  // Deixe as pontas da palavra livres para a seta, a memória e os atalhos.
  const d=botao.offsetWidth,largura=d+100;
  const x=Math.max(7,Math.min(a.width-largura-7,(r.left+r.right-largura)/2-a.left));
  const acima=r.top-a.top-d-18,abaixo=r.bottom-a.top+10;
  const topo=document.querySelector('#pages')?.offsetHeight||0;
  const obstaculos=['#selection','#tutor-mapa','#atajos-nodo','#tu-menu','#tu-abrir'].map(s=>document.querySelector(s))
   .filter(el=>el&&!el.hidden&&el.offsetHeight).map(el=>el.getBoundingClientRect());
  const conflita=y=>obstaculos.some(b=>b.left<a.left+x+largura&&b.right>a.left+x&&
   b.top<a.top+y+d+5&&b.bottom>a.top+y-5);
  const y=(acima<topo||conflita(acima))&&abaixo+d+8<a.height&&!conflita(abaixo)?abaixo:acima;
  botao.style.left=x+'px';
  botao.style.top=Math.max(7,Math.min(a.height-d-7,y))+'px';
 }
 // A animação roda no CSS. Só atualizamos o texto a cada décimo e sempre
 // medimos o tempo restante no relógio monotônico, mesmo num mapa pesado.
 function exibir(no,duracao,porSelecao=false){
  limpar();
  if(!permitido(no))return;
  alvo=no;selecionando=porSelecao;botao.hidden=false;
  botao.setAttribute('aria-label','Consultar al tutor sobre '+(no.querySelector('.title-text')?.textContent||'este nodo'));
  posicionar();
  if(!alvo||!duracao)return;
  const fim=performance.now()+duracao;
  no.classList.add('tu-mirando');
  botao.style.setProperty('--tu-duracao',duracao+'ms');
  botao.setAttribute('aria-description',porSelecao?'Abriendo el tutor':'Esperá un segundo o activá el tutor ahora');
  if(!porSelecao)relogio.entrar(no);
  function contar(){
   if(!permitido(no)||!porSelecao&&!automatico()){limpar();return}
   const falta=fim-performance.now(),decimos=Math.ceil(falta/100);
   if(decimos<=0){if(porSelecao)reconhecer();return}
   botao.dataset.tuTempo='Tutor · '+(decimos/10).toFixed(1).replace('.',',')+' s';
   tique=setTimeout(contar,Math.max(1,Math.ceil(falta-(decimos-1)*100)));
  }
  contar();
 }
 const achar=e=>!e?.closest?.('button,a,input,.fold,.memory-point,.gv-pasta,.gv-marca,[data-error-field]')&&
  e?.closest?.('.node[data-id]:not(.draft)');
 // Al recolocarse el globo, otro nodo puede quedar bajo el puntero
 // inmóvil. Esperar un movimiento intencional antes de iniciar otro turno.
 function trasClic(e){
  if(e.pointerType!=='mouse'&&e.pointerType!=='pen')return;
  limpar();ultimoClique={x:e.clientX,y:e.clientY};
 }
 function inmovil(e){
  if(!ultimoClique)return false;
  if(Math.hypot(e.clientX-ultimoClique.x,e.clientY-ultimoClique.y)<5)return true;
  ultimoClique=null;
  return false;
 }
 board.addEventListener('pointerover',e=>{
  if(inmovil(e))return;
  if(e.pointerType==='touch'||pressao||e.buttons||!livre())return;
  const no=achar(e.target);
  if(!no||achar(e.relatedTarget)===no||no===alvo&&(selecionando||botao.dataset.tuPronto!=null))return;
  exibir(no,automatico()?espera:0);
 });
 board.addEventListener('pointerout',e=>{
  if(!alvo||pressao||selecionando||achar(e.target)!==alvo||achar(e.relatedTarget)===alvo)return;
  pararContagem();
  if(!botao.contains(e.relatedTarget))fecho=setTimeout(limpar,230);
 });
 botao.onpointerenter=()=>{if(!selecionando)pararContagem()};
 botao.onpointerleave=()=>{if(!selecionando)fecho=setTimeout(limpar,180)};
 botao.onclick=()=>{
  const no=alvo;limpar();
  if(permitido(no))chamar(no.dataset.id,true);
 };
 botao.onkeydown=e=>e.stopPropagation();

 // O mapa captura o ponteiro no próprio quadro. A mudança de alvo causada
 // pela captura não interrompe um toque parado. O arraste começa em 5 px.
 board.addEventListener('pointerdown',e=>{
  ultimoClique=null;pressao=null;
  const no=livre()&&!e.button&&e.isPrimary!==false&&!e.shiftKey&&!e.ctrlKey&&!e.metaKey&&achar(e.target);
  if(!no||!automatico()){limpar();return}
  // Pressionar depois de pairar mantém o tempo já cumprido.
  if(no!==alvo||selecionando||!no.classList.contains('tu-mirando'))exibir(no,espera);
  if(alvo)pressao={id:e.pointerId,x:e.clientX,y:e.clientY};
 },true);
 board.addEventListener('pointermove',e=>{
  if(ultimoClique&&!inmovil(e)&&!e.buttons&&!pressao&&e.pointerType!=='touch'&&livre()){
   const no=achar(e.target);
   if(no)exibir(no,automatico()?espera:0);
  }
  if(alvo&&pressao?.id===e.pointerId&&Math.hypot(e.clientX-pressao.x,e.clientY-pressao.y)>=5)limpar();
 },true);
 board.addEventListener('pointerup',e=>{
  if(pressao?.id!==e.pointerId)return;
  if(pressao.chamou)consumidos.add(e);else limpar();
  pressao=null;
 },true);
 const cancelar=()=>{pressao=null;limpar()};
 board.addEventListener('pointercancel',cancelar);
 board.addEventListener('lostpointercapture',e=>{
  if(e.target===board&&e.pointerId===pressao?.id)cancelar();
 });
 board.addEventListener('wheel',cancelar,{passive:true});
 window.addEventListener('blur',cancelar);
 window.addEventListener('keydown',e=>{if(e.key==='Escape'&&alvo)limpar()});
 document.addEventListener('visibilitychange',cancelar);
 return {limpar,posicionar,trasClic,consumiu:e=>consumidos.has(e),selecionar:(no,ms)=>exibir(no,ms,true)};
}
