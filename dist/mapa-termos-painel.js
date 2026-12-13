import {completarPista,escrituraMapa,ilustrarPista} from './mapa-digitar.js?v=laminas-1';
import {projetarPalavra} from './mapa-termos-lateral.js?v=puntos-1';
import {cantoTermos} from './mapa-termos-canto.js?v=laminas-1';
import {indiceTermos} from './mapa-termos.js?v=termos-1';
import {arteTermo} from './mapa-termos-arte.js?v=aulas-1';
import {abrirAula} from './mapa-aula.js?v=cursada-1';
import {reconhecerTermo,aulas,buscarAula,pasoInicial} from './mapa-aulas.js';
import {entradas} from './mapa-curso-indice.js';
import {interpretarEscritura} from './mapa-digitar-claves.js';

import {icon} from './mapa-icones.js';

const chave='atlas-mapa-termos-1';
const arte=t=>arteTermo(t.tipo,t.id);
const contar=t=>t.total?t.total+(t.total===1?' tópico':' tópicos'):'Exemplo';
const buscar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();

export function animacoesTermos({laminas,board,livro,no,podeEspiar,modal,escape,vista,repaso,contexto,pausar}){
 const indice=indiceTermos({ler:()=>localStorage.getItem(chave),gravar:s=>localStorage.setItem(chave,s)});
 const movimento=()=>board.classList.contains('fx-active');
 const reduzido=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const atualizar=()=>indice.carregar(livro().pages);
 atualizar();
 // El título de un mapa libre identifica la página, incluso si coincide con una clase.
 const tituloLibre=n=>n?.parent===null&&livro().pages.some(p=>p.libre&&p.nodes[0]===n);
 const consultar=(n,base=indice.rever(n),ficha=contexto())=>{
  if(tituloLibre(n))return;
  const t=completarPista(reconhecerTermo(n,base),n?.title||'',ficha);
  return laminas?.consultar(t,n)??t;
 };
 const expandir=t=>abrirAula(t,{animar:movimento(),repaso});
 function estudiarPista(t){
  if(t.elegirTema)return vivo.practicar(contexto(),t.elegirTema);
  // No abrir una clase que pertenece a otra especie por la imagen genérica.
  if(t.hallazgo&&t.aula){
   const ficha=entradas.get(t.hallazgo.tema);
   if(!aulas.find(a=>a.id===t.aula)?.fichas.includes(ficha.portada)){
    const aula=buscarAula(ficha.titulo);
    if(aula)t={...t,aula:aula.id,passo:pasoInicial(aula,t.hallazgo.clave+' '+ficha.titulo,t.tipo)};
   }
  }
  return vivo.abrir(()=>expandir(t));
 }
 const estudar=(n,tipo)=>['huevoTaenido','oncosfera','hidatide'].includes(tipo)?
  expandir({tipo,nome:n.title,aula:'hidatide'}):estudiarPista(consultar(n)||{tipo,nome:n.title});
 const simular=t=>vivo.abrir(()=>repaso(t.hallazgo.tema,t.hallazgo));
 const dibujar=(t,ancla)=>vivo.abrir(()=>laminas.resolver(t.lamina,
  document.getElementById('n-'+t.lamina.nodo)||ancla,vivo.opcionesDelTermino(t)));
 const alternativas=n=>vivo.opcionesDelTermino(consultar(n));
 const canto=cantoTermos({dibujar,board,indice,no,podeEspiar,vista,rever:consultar,expandir:estudiarPista,simular,ilustrarPista});
 const vivo=escrituraMapa({laminas,board,indice,canto,consultar,contexto,pausar,vista,expandir,repaso});
 let quadro,pendente,pagina=livro().current;
 function limpar(){
  cancelAnimationFrame(quadro);pendente=null;
  vivo.terminar();canto.limpar();pagina=livro().current;
 }
 function agendar(t,alvo,origem){
  if(!t||!indice.ativo()||indice.oculto(t.id))return;
  const id=livro().current,dialogo=alvo?.closest?.('#bio-ciclo[open]');
  pagina=id;
  cancelAnimationFrame(quadro);
  quadro=requestAnimationFrame(()=>{
   if(!vivo.visible()&&livro().current===id&&(!dialogo||dialogo.open))canto.mostrar(t,dialogo,origem);
  });
 }
 function escrever(n,anterior,alvo,adiar=false){
  if(!n||tituloLibre(n))return;
  const t=consultar(n,indice.confirmar(n,anterior));
  if(adiar&&t)pendente={t,pagina:livro().current,id:n.id};
  else agendar(t,alvo,{id:n.id});
 }
 function redesenhou(){
  if(pagina!==livro().current)limpar();
  if(!pendente)return;
  const salvo=pendente;pendente=null;
  if(livro().current===salvo.pagina)agendar(salvo.t,null,{id:salvo.id});
 }
 // Abrir una ilustración a pedido no suma usos ni reactiva las miniaturas automáticas.
 function ilustrar(n,tipo){
  const t=consultar(n);
  if(t&&indice.oculto(t.id))return '';
  if(tipo)return arteTermo(tipo);
  return t?arte(t):'';
 }
 function rever(n,alvo){
  if(n&&!pendente)agendar(consultar(n),alvo,{id:n.id});
 }
 function apagar(ramos){
  for(const n of ramos){
   const t=consultar(n);
   if(t&&!indice.oculto(t.id)){
    const {graph,view}=vista();
    // El término se anima al borrarlo, pero ya no tiene destino para adjuntar una lámina.
    agendar(t.lamina?{...t,lamina:undefined}:t,null,{anterior:projetarPalavra(graph.map.get(n.id),view)});break;
   }
  }
 }
 function abrir(inicial){
  canto.recolher();
  const itens=indice.carregar(livro().pages,true,livro().current);
  modal('Animações de palavras',`<div id="mt-revisao">
   <div class="mt-foco">
    <button type="button" id="mt-amostra" aria-label="Estudar animação"></button>
    <div class="mt-info">
     <small id="mt-contagem"></small><h3 id="mt-nome" aria-live="polite"></h3>
     <div class="mt-acoes">
      <button type="button" id="mt-estudar">Estudar</button>
      <button type="button" id="mt-repetir">${icon('play')}Repetir</button>
      <button type="button" id="mt-ocultar"></button>
     </div>
    </div>
   </div>
   <button id="mt-aulas" type="button">Todas as aulas e questões de parcial</button>
   <button id="mt-escribir" type="button" lang="es">Escribir y animar · 46 temas</button>
   <label class="mt-modo"><input type="checkbox" id="mt-auto"> Mostrar las miniaturas del mapa</label>
   <label class="mt-modo"><input type="checkbox" id="mt-vivo"> Animar mientras escribo</label>
   <button type="button" id="mt-seguir" aria-pressed="false">${icon('check')} Acompanhar a palavra</button>
   <small id="mt-aviso" role="status"></small>
   <p>Passe o mouse sobre uma palavra para ver a miniatura. Toque na miniatura para explorar a cena e responder. Arraste para fixar o lado e a altura. Palavras livres ganham um cartão na terceira vez que você as escreve.</p>
   ${itens.length>18?'<input type="search" id="mt-busca" placeholder="Buscar termo" aria-label="Buscar termo">':''}
   <div id="mt-lista"></div></div>`);
  const el=id=>document.getElementById('mt-'+id);
  const lista=el('lista'),auto=el('auto'),repetir=el('repetir'),ocultar=el('ocultar'),aviso=el('aviso');
  let atual=itens.find(t=>t.tipo===inicial)||itens[0],limite=36;
  function persistiu(ok){if(!ok)aviso.textContent='A preferência vale só para esta sessão.'}
  const seguir=el('seguir');
  seguir.setAttribute('aria-pressed',String(!canto.lateral.fixa()));
  seguir.onclick=()=>{
   persistiu(canto.lateral.restaurar());
   seguir.setAttribute('aria-pressed','true');
  };
  auto.checked=indice.ativo();
  el('escribir').onclick=()=>vivo.practicar();
  const alEscribir=el('vivo');alEscribir.checked=vivo.activo();alEscribir.disabled=!auto.checked;
  alEscribir.onchange=()=>persistiu(vivo.habilitar(alEscribir.checked));
  auto.onchange=()=>{persistiu(indice.alternar());alEscribir.disabled=!auto.checked;vivo.terminar();canto.atualizar()};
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
  el('amostra').onclick=el('estudar').onclick=()=>expandir(atual);
  el('aulas').onclick=()=>expandir('temas');
  repetir.onclick=()=>escolher(atual);
  ocultar.onclick=()=>{persistiu(indice.ocultar(atual.id));canto.atualizar();marcar()};
  listar();escolher(atual);
 }
 function reposicionar(){canto.lateral.reposicionar();vivo.medir()}
 return {alternativas,conPausa:vivo.abrir,practicar:vivo.practicar,digitar:vivo.digitar,terminar:vivo.terminar,reposicionar,atualizar,escrever,redesenhou,rever,ilustrar,apagar,abrir,limpar,expandir,estudar};
}
