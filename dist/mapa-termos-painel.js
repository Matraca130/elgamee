import {indiceTermos} from './mapa-termos.js?v=termos-1';
import {arteTermo} from './mapa-termos-arte.js?v=termos-1';
import {icon} from './mapa-icones.js';

const chave='atlas-mapa-termos-1';
const arte=t=>arteTermo(t.tipo,t.id);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const contar=t=>t.total?t.total+(t.total===1?' tópico':' tópicos'):'Exemplo';
const buscar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();

// Tentar acima, abaixo e dos dois lados. O editor da próxima palavra e o
// teclado podem já estar na tela quando a animação anterior começar.
export function posicaoTermo(r,w,h,limites,obstaculos){
 const {left,top,right,bottom}=limites;
 const x=(r.left+r.right-w)/2,y=(r.top+r.bottom-h)/2;
 const pontos=[[x,r.top-h-10],[x,r.bottom+10],[r.right+10,y],[r.left-w-10,y],
  [r.right+8,r.top-h-8],[r.left-w-8,r.top-h-8],[r.right+8,r.bottom+8],[r.left-w-8,r.bottom+8]];
 let melhor,custo=Infinity;
 const caixas=[r,...obstaculos];
 for(const [px,py] of pontos){
  const a=clamp(px,left,right-w),b=clamp(py,top,bottom-h);
  let area=0;
  for(const o of caixas){
   area+=Math.max(0,Math.min(a+w,o.right)-Math.max(a,o.left))*Math.max(0,Math.min(b+h,o.bottom)-Math.max(b,o.top));
  }
  if(area<custo){melhor={left:a,top:b};custo=area}
  if(!area)break;
 }
 return melhor;
}
// A geometria já foi medida no mapa. Não ler o layout do DOM para cada nó.
export function vizinhosTermo(nos,view,origem,r,w,h){
 const area=[],x=origem.left+view.x,y=origem.top+view.y,z=view.z;
 for(const q of nos){
  const left=x+(q.x-q.w/2)*z,right=left+q.w*z;
  if(left>=r.right+w+12||right<=r.left-w-12)continue;
  const top=y+(q.y-q.h/2)*z,bottom=top+q.h*z;
  if(top<r.bottom+h+12&&bottom>r.top-h-12)area.push({left,right,top,bottom});
 }
 return area;
}
export function animacoesTermos({board,livro,elemento,modal,escape,vista}){
 const indice=indiceTermos({ler:()=>localStorage.getItem(chave),gravar:s=>localStorage.setItem(chave,s)});
 const movimento=()=>board.classList.contains('fx-active');
 const reduzido=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const atualizar=()=>indice.carregar(livro().pages);
 atualizar();
 let efeito,tempo,quadro,pendente;
 function limpar(){
  clearTimeout(tempo);cancelAnimationFrame(quadro);efeito?.remove();efeito=null;
 }
 // Uma miniatura tem posição fixa na tela. Interromper ao mover a vista
 // evita que ela fique sobre outra palavra, longe do termo de origem.
 new MutationObserver(()=>{
  if(board.classList.contains('fx-hidden')||board.classList.contains('dragging')||
   board.classList.contains('fx-interacting')||(!movimento()&&!reduzido()))limpar();
 }).observe(board,{attributes:true,attributeFilter:['class']});
 function mostrar(t,r,host){
  if(document.hidden||board.classList.contains('dragging')||board.classList.contains('fx-interacting'))return;
  if(!r||!r.width||!r.height||!host?.isConnected||!indice.ativo()||indice.oculto(t.id))return;
  if(!movimento()&&!reduzido())return;
  const vv=window.visualViewport,esquerda=vv?.offsetLeft||0,topo=vv?.offsetTop||0;
  const janela={left:esquerda+8,top:topo+8,right:esquerda+(vv?.width||innerWidth)-8,bottom:topo+(vv?.height||innerHeight)-8};
  if(r.bottom<janela.top||r.top>janela.bottom||r.right<janela.left||r.left>janela.right)return;
  const obstaculos=[...document.querySelectorAll('#map-title-editor:not([hidden]),#selection:not([hidden]),#tramo-bar:not([hidden]),#teclas-nodo:not([hidden]),#ba-botao')]
   .map(el=>el.getBoundingClientRect()).filter(b=>b.width);
  limpar();
  efeito=document.createElement('div');
  efeito.className='mt-efeito'+(movimento()?'':' mt-estatico');
  efeito.setAttribute('aria-hidden','true');
  efeito.innerHTML=arte(t);
  host.append(efeito);
  const w=efeito.offsetWidth,h=efeito.offsetHeight;
  // Incluir apenas os vizinhos que podem encobrir a miniatura.
  if(host===document.body){
   const {nos,view}=vista(),origem=board.getBoundingClientRect();
   obstaculos.push(...vizinhosTermo(nos,view,origem,r,w,h));
  }
  const ponto=posicaoTermo(r,w,h,janela,obstaculos);
  efeito.style.left=ponto.left+'px';efeito.style.top=ponto.top+'px';
  tempo=setTimeout(limpar,2050);
 }
 function agendar(t,id,alvo){
  if(!t||!indice.ativo()||indice.oculto(t.id))return;
  const pagina=livro().current;
  cancelAnimationFrame(quadro);
  quadro=requestAnimationFrame(()=>{
   if(livro().current!==pagina)return;
   const el=alvo?.isConnected?alvo:elemento(id);
   if(el)mostrar(t,el.getBoundingClientRect(),el.closest('dialog[open]')||document.body);
  });
 }
 function escrever(n,anterior,alvo,adiar=false){
  if(!n)return;
  const t=indice.confirmar(n,anterior);
  if(adiar&&t)pendente={t,id:n.id,pagina:livro().current};
  else agendar(t,n.id,alvo);
 }
 function redesenhou(){
  if(!pendente)return;
  const {t,id,pagina}=pendente;
  pendente=null;
  if(livro().current===pagina)agendar(t,id);
 }
 function rever(n,alvo){
  if(n&&!pendente)agendar(indice.rever(n),n.id,alvo);
 }
 function apagar(ramos){
  for(const n of ramos){
   const t=indice.rever(n),el=elemento(n.id);
   if(t&&el&&!indice.oculto(t.id)){
    // A palavra desaparece no commit, mas as vizinhas já terão se movido no próximo quadro.
    const r=el.getBoundingClientRect();
    limpar();
    quadro=requestAnimationFrame(()=>mostrar(t,r,document.body));
    break;
   }
  }
 }
 function abrir(inicial){
  limpar();
  const itens=indice.carregar(livro().pages,true,livro().current);
  modal('Animações de palavras',`<div id="mt-revisao">
   <div class="mt-foco">
    <div id="mt-amostra" aria-hidden="true"></div>
    <div class="mt-info">
     <small id="mt-contagem"></small><h3 id="mt-nome" aria-live="polite"></h3>
     <div class="mt-acoes">
      <button type="button" id="mt-repetir">${icon('play')}Repetir</button>
      <button type="button" id="mt-ocultar"></button>
     </div>
    </div>
   </div>
   <label class="mt-modo"><input type="checkbox" id="mt-auto"> Mostrar no mapa ao escrever, tocar ou apagar</label>
   <small id="mt-aviso" role="status"></small>
   <p>Toque para rever. Outros termos ganham uma animação a partir da terceira vez que você os escreve. Ocultar mantém a palavra no mapa.</p>
   ${itens.length>18?'<input type="search" id="mt-busca" placeholder="Buscar termo" aria-label="Buscar termo">':''}
   <div id="mt-lista"></div></div>`);
  const el=id=>document.getElementById('mt-'+id);
  const lista=el('lista'),auto=el('auto'),repetir=el('repetir'),ocultar=el('ocultar'),aviso=el('aviso');
  let atual=itens.find(t=>t.tipo===inicial)||itens[0],limite=36;
  function persistiu(ok){if(!ok)aviso.textContent='A preferência vale só para esta sessão.'}
  auto.checked=indice.ativo();
  auto.onchange=()=>persistiu(indice.alternar());
  if(!movimento()){
   aviso.textContent=reduzido()?'Movimento reduzido no dispositivo. A imagem fica parada.':'As animações estão pausadas em Efeitos.';
   el('revisao').classList.add('mt-estatico');
   repetir.hidden=true;
  }
  function marcar(){
   const off=indice.oculto(atual.id);
   ocultar.textContent=off?'Restaurar':'Ocultar';
   el('contagem').textContent=contar(atual)+(off?' · Oculta':'');
   for(const b of lista.querySelectorAll('button[data-termo]')){
    const t=itens[b.dataset.termo],oculta=indice.oculto(t.id);
    b.setAttribute('aria-pressed',String(t===atual));
    b.querySelector('small').textContent=oculta?'Oculta':t.total||'';
   }
  }
  function escolher(t){
   atual=t;el('amostra').innerHTML=arte(t);
   el('nome').textContent=t.nome;
   marcar();
  }
  function listar(){
   const filtro=buscar(el('busca')?.value||'');
   let titulo='',total=0,html='';
   itens.forEach((t,i)=>{
    if(filtro&&!buscar(t.nome).includes(filtro)&&!t.variantes?.some(v=>v.includes(filtro)))return;
    if(++total>limite)return;
    const novo=t.aqui?'Neste mapa':t.total?'Em outros mapas':'Exemplos';
    if(titulo!==novo){titulo=novo;html+='<h4>'+titulo+'</h4>'}
    html+='<button type="button" class="mt-estatico" data-termo="'+i+'"><span>'+arte(t)+'</span><b>'+escape(t.nome)+'</b><small></small></button>';
   });
   if(total>limite)html+='<button type="button" id="mt-mais">Mostrar mais</button>';
   lista.innerHTML=html||'<p>Nenhum termo encontrado.</p>';
   marcar();
  }
  lista.onclick=e=>{
   const botao=e.target.closest('button');
   if(!botao)return;
   if(botao.id==='mt-mais'){
    const anterior=limite;limite+=36;listar();
    lista.querySelectorAll('[data-termo]')[anterior]?.focus({preventScroll:true});
    return;
   }
   escolher(itens[botao.dataset.termo]);
  };
  if(el('busca'))el('busca').oninput=()=>{limite=36;listar()};
  repetir.onclick=()=>escolher(atual);
  ocultar.onclick=()=>{persistiu(indice.ocultar(atual.id));marcar()};
  listar();escolher(atual);
 }
 return {atualizar,escrever,redesenhou,rever,apagar,abrir,limpar};
}
