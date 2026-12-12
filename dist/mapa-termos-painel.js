import {cantoTermos} from './mapa-termos-canto.js?v=sistema-1';
import {indiceTermos} from './mapa-termos.js?v=termos-1';
import {arteTermo} from './mapa-termos-arte.js?v=sistema-1';
import {icon} from './mapa-icones.js';

const chave='atlas-mapa-termos-1';
const arte=t=>arteTermo(t.tipo,t.id);
const contar=t=>t.total?t.total+(t.total===1?' tópico':' tópicos'):'Exemplo';
const buscar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();

export function animacoesTermos({board,livro,no,podeEspiar,modal,escape}){
 const indice=indiceTermos({ler:()=>localStorage.getItem(chave),gravar:s=>localStorage.setItem(chave,s)});
 const movimento=()=>board.classList.contains('fx-active');
 const reduzido=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const atualizar=()=>indice.carregar(livro().pages);
 atualizar();
 const canto=cantoTermos({board,indice,no,podeEspiar});
 let quadro,pendente,pagina=livro().current;
 function limpar(){
  cancelAnimationFrame(quadro);pendente=null;
  canto.limpar();pagina=livro().current;
 }
 function agendar(t,alvo){
  if(!t||!indice.ativo()||indice.oculto(t.id))return;
  const id=livro().current,dialogo=alvo?.closest?.('#bio-ciclo[open]');
  pagina=id;
  cancelAnimationFrame(quadro);
  quadro=requestAnimationFrame(()=>{
   if(livro().current===id&&(!dialogo||dialogo.open))canto.mostrar(t,dialogo);
  });
 }
 function escrever(n,anterior,alvo,adiar=false){
  if(!n)return;
  const t=indice.confirmar(n,anterior);
  if(adiar&&t)pendente={t,pagina:livro().current};
  else agendar(t,alvo);
 }
 function redesenhou(){
  if(pagina!==livro().current)limpar();
  if(!pendente)return;
  const salvo=pendente;pendente=null;
  if(livro().current===salvo.pagina)agendar(salvo.t);
 }
 // Abrir una ilustración a pedido no suma usos ni reactiva las miniaturas automáticas.
 function ilustrar(n,tipo){
  const t=indice.rever(n);
  if(t&&indice.oculto(t.id))return '';
  if(tipo)return arteTermo(tipo);
  return t?arte(t):'';
 }
 function rever(n,alvo){
  if(n&&!pendente)agendar(indice.rever(n),alvo);
 }
 function apagar(ramos){
  for(const n of ramos){
   const t=indice.rever(n);
   if(t&&!indice.oculto(t.id)){agendar(t);break}
  }
 }
 function abrir(inicial){
  canto.recolher();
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
   <label class="mt-modo"><input type="checkbox" id="mt-auto"> Manter a miniatura no canto do mapa</label>
   <small id="mt-aviso" role="status"></small>
   <p>Passe o mouse sobre uma palavra para vê-la no canto. Passe sobre a miniatura ou toque nela para ampliar. Novos termos ganham animações na terceira vez que você os escreve.</p>
   ${itens.length>18?'<input type="search" id="mt-busca" placeholder="Buscar termo" aria-label="Buscar termo">':''}
   <div id="mt-lista"></div></div>`);
  const el=id=>document.getElementById('mt-'+id);
  const lista=el('lista'),auto=el('auto'),repetir=el('repetir'),ocultar=el('ocultar'),aviso=el('aviso');
  let atual=itens.find(t=>t.tipo===inicial)||itens[0],limite=36;
  function persistiu(ok){if(!ok)aviso.textContent='A preferência vale só para esta sessão.'}
  auto.checked=indice.ativo();
  auto.onchange=()=>{persistiu(indice.alternar());canto.atualizar()};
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
  ocultar.onclick=()=>{persistiu(indice.ocultar(atual.id));canto.atualizar();marcar()};
  listar();escolher(atual);
 }
 return {atualizar,escrever,redesenhou,rever,ilustrar,apagar,abrir,limpar};
}
