// A posição é uma fração do percurso livre da barra. A câmera e os nós não
// participam da transformação, mesmo quando o usuário abre a Memória.
const barras={
 header:['body > header','Barra superior'],pages:['#pages','Navegação'],mini:['#mini','Minimapa'],
 tools:['.shelf.tools','Edição'],zoom:['.shelf.zoom','Zoom']
};
const limitar=(n,min,max)=>Math.max(min,Math.min(n,max));
const escala=n=>Number.isFinite(n)?limitar(n,.8,1.3):1;
const livre=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.y);
const percurso=(area,ret)=>[Math.max(0,area.width-ret.width),Math.max(0,area.height-ret.height)];

export function posicaoRelativa(area,ret,scale=1){
 const [w,h]=percurso(area,ret);
 return {x:w?limitar((ret.left-area.left)/w,0,1):.5,y:h?limitar((ret.top-area.top)/h,0,1):.5,scale:escala(scale)};
}

// Testa as bordas dos obstáculos antes de permitir uma sobreposição. Se faltar
// espaço, prioriza manter a barra acessível. Não grava o ajuste de outro dispositivo.
export function ajustarBarra(area,ret,posicao,ocupados=[]){
 const [w,h]=percurso(area,ret);
 const x0=area.left,y0=area.top;
 const x=livre(posicao)?x0+w*limitar(posicao.x,0,1):limitar(ret.left,x0,x0+w);
 const y=livre(posicao)?y0+h*limitar(posicao.y,0,1):limitar(ret.top,y0,y0+h);
 const xs=[x],ys=[y],m=6;
 for(const b of ocupados){
  xs.push(limitar(b.left-ret.width-m,x0,x0+w),limitar(b.left+b.width+m,x0,x0+w));
  ys.push(limitar(b.top-ret.height-m,y0,y0+h),limitar(b.top+b.height+m,y0,y0+h));
 }
 let menor=Infinity,distancia=Infinity,melhor;
 for(const left of xs)for(const top of ys){
  const d=(x-left)**2+(y-top)**2;
  if(!menor&&d>=distancia)continue;
  let soma=0;
  for(const b of ocupados){
   const dx=Math.min(left+ret.width,b.left+b.width+m)-Math.max(left,b.left-m);
   const dy=Math.min(top+ret.height,b.top+b.height+m)-Math.max(top,b.top-m);
   soma+=Math.max(0,dx)*Math.max(0,dy);
  }
  if(soma<menor||soma===menor&&d<distancia){
   menor=soma;distancia=d;melhor={left,top,width:ret.width,height:ret.height};
  }
 }
 return melhor;
}

const icone=path=>'<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
function criarAlca(chave,nome){
 const grupo=document.createElement('div');
 grupo.className='tm-alca';grupo.dataset.barra=chave;
 grupo.hidden=true;
 grupo.innerHTML='<button type="button" data-tm="mover">'+icone('M4 3h.1M4 10h.1M4 17h.1M10 3h.1M10 10h.1M10 17h.1M16 3h.1M16 10h.1M16 17h.1')+
  '<span>'+nome+'</span></button><button type="button" data-tm="tamanho" role="slider" aria-valuemin="80" aria-valuemax="130">'+icone('M4 16 16 4M4 10v6h6M10 4h6v6')+'</button>';
 const [mover,tamanho]=grupo.children;
 mover.title='Mover '+nome+' com o mouse ou as setas. Enter restaura a posição.';
 tamanho.title='Redimensionar '+nome+' arrastando ou com as setas. Enter restaura o tamanho.';
 mover.setAttribute('aria-label','Mover '+nome);
 tamanho.setAttribute('aria-label','Tamanho de '+nome);
 document.body.append(grupo);
 return grupo;
}

export function iniciarMovimento({aoMudar}){
 const main=document.querySelector('main');
 const aviso=document.getElementById('aviso-cruce');
 const itens=Object.entries(barras).map(([chave,[seletor,nome]])=>({
  chave,el:document.querySelector(seletor),alca:criarAlca(chave,nome),dx:0,dy:0
 }));
 let estado={},editando=false,gesto=null,quadro=0;
 const preferencia=i=>gesto?.item===i?gesto.prev:estado[i.chave];
 function preparar(i){
  const p=preferencia(i);
  i.s=escala(p?.scale);
  // Nas duas faixas fixas, escalar os controles mantém o espaço do mapa.
  i.ancorada=!livre(p)&&(i.chave==='header'||i.chave==='pages');
  i.custom=livre(p)||i.s!==1;
  i.el.classList.toggle('tm-livre',livre(p));
  i.el.classList.toggle('tm-ajuste',i.custom);
  if(i.custom)i.el.style.setProperty('--tm-escala',i.s);
  else i.el.style.removeProperty('--tm-escala');
  if(!i.custom||i.ancorada){
   i.dx=i.dy=0;
   for(const k of ['--tm-x','--tm-y','--tm-aviso'])i.el.style.removeProperty(k);
  }
 }
 function dispor(){
  const tela={left:0,top:0,width:document.documentElement.clientWidth,height:document.documentElement.clientHeight};
  const area=main.getBoundingClientRect();
  const ocupados=[];
  for(const botao of document.querySelectorAll('#tela-abrir,#tela-concluir')){
   const r=botao.getBoundingClientRect();
   if(r.width&&r.height&&getComputedStyle(botao).visibility!=='hidden')ocupados.push(r);
  }
  const visiveis=[];
  for(const i of itens){
   const r=i.el.getBoundingClientRect();
   const visivel=r.width&&r.height&&getComputedStyle(i.el).visibility!=='hidden';
   i.alca.hidden=!editando||!visivel;
   if(!visivel)continue;
   i.area=i.chave==='header'?tela:area;
   i.base={left:r.left-i.dx,top:r.top-i.dy,width:r.width,height:r.height};
   visiveis.push(i);
   if(!i.custom||i.ancorada)ocupados.push(r);
  }
  for(const i of visiveis){
   const r=i.base;
   i.ret=r;
   if(!i.custom||i.ancorada)continue;
   const p=preferencia(i),arrastando=gesto?.item===i&&gesto.tipo==='mover'&&gesto.mudou;
   const alvo=arrastando?posicaoRelativa(i.area,{...r,...gesto.destino},i.s):p;
   i.ret=ajustarBarra(i.area,r,alvo,ocupados);
   ocupados.push(i.ret);
   i.dx=i.ret.left-r.left;i.dy=i.ret.top-r.top;
   i.el.style.setProperty('--tm-x',i.dx+'px');
   i.el.style.setProperty('--tm-y',i.dy+'px');
   if(i.chave==='zoom'&&aviso&&!aviso.hidden){
    const w=aviso.getBoundingClientRect().width;
    const esquerda=limitar(i.ret.width-w,area.left-i.ret.left+8,area.right-i.ret.left-w-8);
    i.el.style.setProperty('--tm-aviso',esquerda/i.s+'px');
    i.el.classList.toggle('tm-abaixo',i.ret.top<area.top+area.height/2);
   }
  }
  if(!editando)return;
  for(const i of visiveis){
   const {alca,ret}=i,slider=alca.lastElementChild;
   const valor=Math.round(i.s*100);
   slider.setAttribute('aria-valuenow',valor);
   slider.setAttribute('aria-valuetext',valor+'%');
   // As alças ficam fora das barras e não interceptam os controles do mapa.
   const w=alca.offsetWidth,h=alca.offsetHeight;
   const top=ret.top+ret.height/2>tela.height/2?ret.top-h-6:ret.top+ret.height+6;
   const left=ret.left+(ret.width-w)/2;
   const r=ajustarBarra(tela,{left,top,width:w,height:h},null,ocupados);
   ocupados.push(r);
   alca.style.left=r.left+'px';alca.style.top=r.top+'px';
  }
 }
 function agendar(){
  if(!quadro&&(editando||itens.some(i=>i.custom)))quadro=requestAnimationFrame(()=>{quadro=0;dispor()});
 }
 function salvar(i,p){
  estado={...estado,[i.chave]:p};preparar(i);dispor();aoMudar(i.chave,p);
 }
 function cancelar(){
  if(!gesto)return;
  const {item,alvo,id}=gesto;gesto=null;
  item.alca.classList.remove('tm-ativa');
  if(alvo.hasPointerCapture(id))alvo.releasePointerCapture(id);
  preparar(item);dispor();
 }
 function mover(e){
  if(gesto?.id!==e.pointerId)return;
  const g=gesto,dx=e.clientX-g.x,dy=e.clientY-g.y;
  if(!g.mudou&&Math.hypot(dx,dy)<3)return;
  g.mudou=true;
  if(g.tipo==='mover'){
   g.destino={left:g.ret.left+dx,top:g.ret.top+dy};
   g.prev=posicaoRelativa(g.item.area,{...g.ret,...g.destino},g.s);
  }else{
   const delta=Math.abs(dx)>=Math.abs(dy)?dx:-dy;
   g.prev={...g.prev,scale:escala(Math.round((g.s+delta/250)*100)/100)};
  }
  preparar(g.item);agendar();
 }
 function soltar(e){
  if(gesto?.id!==e.pointerId)return;
  mover(e);
  const {item,tipo,prev,mudou}=gesto;
  if(!mudou){cancelar();return}
  dispor();
  const p=tipo==='mover'?posicaoRelativa(item.area,item.ret,item.s):prev;
  gesto=null;item.alca.classList.remove('tm-ativa');salvar(item,p);
 }
 function tecla(i,e){
  e.stopPropagation();
  if(e.key==='Escape'&&gesto){e.preventDefault();cancelar();return}
  if(gesto||!editando)return;
  const tecla=e.key,tamanho=e.target.dataset.tm==='tamanho',p=estado[i.chave]||{};
  const passo=e.shiftKey?1:12;
  const delta={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[tecla];
  if(tecla==='Enter'||tecla===' '){
   e.preventDefault();salvar(i,tamanho?{...p,scale:1}:{scale:i.s});
  }else if(tamanho&&(tecla==='Home'||tecla==='End')){
   e.preventDefault();salvar(i,{...p,scale:tecla==='Home'?0.8:1.3});
  }else if(delta){
   e.preventDefault();
   const [dx,dy]=delta;
   if(tamanho)salvar(i,{...p,scale:escala((Math.round(i.s*100)+(dx-dy)*(e.shiftKey?1:5))/100)});
   else{
    const origem=livre(p)?ajustarBarra(i.area,i.ret,p):i.ret;
    const ret={...origem,left:origem.left+dx*passo,top:origem.top+dy*passo};
    salvar(i,posicaoRelativa(i.area,ret,i.s));
   }
  }
 }
 for(const i of itens){
  const a=i.alca;
  const realcar=()=>i.el.classList.toggle('tm-realce',a.matches(':hover,:focus-within'));
  for(const tipo of ['pointerenter','pointerleave','focusin','focusout'])a.addEventListener(tipo,realcar);
  a.addEventListener('pointerdown',e=>{
   const alvo=e.target.closest('[data-tm]');
   if(!alvo||!editando||gesto||e.button!==0||!e.isPrimary)return;
   e.stopPropagation();e.preventDefault();alvo.focus({preventScroll:true});alvo.setPointerCapture(e.pointerId);
   gesto={item:i,id:e.pointerId,x:e.clientX,y:e.clientY,tipo:alvo.dataset.tm,alvo,
    ret:i.ret,s:i.s,prev:estado[i.chave],mudou:false};
   a.classList.add('tm-ativa');
  });
  a.addEventListener('pointermove',mover);
  a.addEventListener('pointerup',soltar);
  for(const tipo of ['pointercancel','lostpointercapture'])a.addEventListener(tipo,e=>{if(e.pointerId===gesto?.id)cancelar()});
  a.addEventListener('keydown',e=>tecla(i,e));
  a.addEventListener('click',e=>e.stopPropagation());
 }
 const resize=new ResizeObserver(agendar);
 for(const el of [main,aviso,...itens.map(i=>i.el)])if(el)resize.observe(el);
 window.addEventListener('resize',agendar);
 window.addEventListener('blur',cancelar);
 return {atualizar(posicoes,ativo=false){
  cancelar();estado=posicoes||{};editando=ativo;
  for(const i of itens){
   preparar(i);i.el.classList.toggle('tm-editar',ativo);
   if(!ativo)i.el.classList.remove('tm-realce');
  }
  dispor();
 }};
}
