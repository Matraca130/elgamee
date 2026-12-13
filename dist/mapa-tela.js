import {icon} from './mapa-icones.js';
import {grupos,nomes,barra,normalizar,atual,listar,mostrar,fixar,reordenar} from './mapa-tela-modelo.js?v=acoes-1';
import {iniciarMovimento} from './mapa-tela-mover.js';
import {iniciarSyncTela} from './mapa-tela-sync.js';

const desenho=path=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>';
const ajustar=desenho('M3 6h4m4 0h10M3 12h10m4 0h4M3 18h6m4 0h8M7 4h4v4H7zM13 10h4v4h-4zM9 16h4v4H9z');
const pin=desenho('M9 4h10l-2 3v5l3 3H8l3-3V7zM14 15v6');
const mover=desenho('M12 2v20M2 12h20M9 5l3-3 3 3M9 19l3 3 3-3M5 9l-3 3 3 3M19 9l3 3-3 3');
const pega=desenho('M9 6h.1M15 6h.1M9 12h.1M15 12h.1M9 18h.1M15 18h.1');
const escapar=texto=>texto.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const botao=(id,rotulo,imagem)=>'<button id="tela-'+id+'" title="'+rotulo+'" aria-label="'+rotulo+'">'+imagem+'</button>';

export function iniciarTela({barra:atalhos,configurarPainel,preservar}){
 const raiz=document.createElement('div');
 raiz.id='tela-controles';
 raiz.innerHTML=`
  <div id="tela-canto">
   <button id="tela-sair" hidden>${icon('undo')}Sair do foco</button>
   ${botao('abrir','Personalizar tela',ajustar)}
   <button id="tela-concluir" hidden>${icon('check')} Concluir</button>
  </div>
  <section id="tela-painel" role="dialog" aria-labelledby="tela-titulo" hidden>
   <div class="tl-linha tl-topo">
    <h2 id="tela-titulo">Personalizar tela</h2>
    ${botao('lado','Mudar o painel de lado',icon('split'))}
    ${botao('fechar','Fechar',icon('close'))}
   </div>
   <div id="tela-conteudo">
    <div class="tl-linha tl-sub"><strong>Perfil</strong>
      <button id="tela-copiar">${icon('plus')} Novo perfil</button>
      ${botao('renomear','Renomear perfil',icon('edit'))}
      ${botao('excluir','Excluir perfil',icon('trash'))}
    </div>
    <div id="tela-perfis" role="group" aria-label="Perfis de tela"></div>
    <form id="tela-form" hidden>
     <label for="tela-nome">Nome do perfil</label>
     <div class="tl-linha"><input type="text" id="tela-nome" required maxlength="30" autocomplete="off"><button class="primary">Salvar</button>
     <button type="button" id="tela-cancelar" aria-label="Cancelar">${icon('close')}</button></div>
    </form>
    <div id="tela-confirmar" hidden><span></span><div class="tl-linha"><button id="tela-nao">Cancelar</button><button class="primary" id="tela-sim">Confirmar</button></div></div>
    <div id="tela-ajustes">
     <div class="tl-linha tl-barra">
      <label><select id="tela-grupo" aria-label="Barra para personalizar">
       ${grupos.map(([id,nome])=>'<option value="'+id+'">'+nome+'</option>').join('')}
       <option value="escondidas">Ferramentas ocultas</option>
      </select>${desenho('m6 9 6 6 6-6')}</label>
      <button id="tela-todas"></button>
     </div>
     <p id="tela-dica"></p>
     <div id="tela-lista"></div>
     <div class="tl-linha tl-tamanho">
      <label for="tela-escala">Tamanho</label>
      <input id="tela-escala" type="range" min="80" max="130" step="1">
      <output for="tela-escala"></output>
      ${botao('origem','Voltar ao tamanho e à posição originais',icon('undo'))}
     </div>
    </div>
    <p id="tela-info" hidden>O foco oculta as barras. Você pode manter a bolinha de atalhos à vista.</p>
   </div>
   <div class="tl-rodape">
    <div class="ba-ajuste"><label><input type="checkbox" id="ba-exibir" checked>Bolinha de atalhos</label>
     <button type="button" id="ba-repor" aria-label="Repor posição da bolinha">Repor posição</button></div>
    <div class="tl-linha"><button id="tela-restaurar">${icon('history')} Restaurar</button>
     <button id="tela-mover" class="primary">${mover} Mover barras</button></div>
    <div id="tela-estado" role="status"></div>
    <div class="tl-linha" id="tela-conflito" hidden><button data-versao="local">Usar esta tela</button><button data-versao="conta">Usar a da conta</button></div>
   </div>
  </section>`;
 document.body.append(raiz);
 const el=id=>raiz.querySelector('#tela-'+id);
 const abrir=el('abrir'),painel=el('painel'),lista=el('lista'),grupo=el('grupo'),escala=el('escala');
 const nome=el('nome'),form=el('form'),confirmacao=el('confirmar');
 abrir.setAttribute('aria-controls',painel.id);
 abrir.setAttribute('aria-expanded','false');
 let movendo=false,anterior='padrao',arraste=null;
 const controles=new Map();
 for(const [id,,seletor,itens] of grupos){
  const container=document.querySelector(seletor);
  for(const [key,,q] of itens){
   const alvo=container.querySelector(':scope > '+(q||'[data-do="'+key+'"]'));
   if(alvo)controles.set(key,alvo);
  }
 }
 const movimento=iniciarMovimento({aoMudar:(id,pos)=>{
  alterar(p=>{p.posicoes[id]=pos},false);
 }});
 const sync=iniciarSyncTela({normalizar,pausado:()=>movendo||!!arraste||!form.hidden||!confirmacao.hidden,aplicar:valor=>{
  estado=normalizar(valor);anterior=estado.anterior||anterior;
  cancelar();posicionar(false);aplicar();
 },status:(msg,conflito)=>{
  el('estado').textContent=msg;
  el('conflito').hidden=!conflito;
  abrir.classList.toggle('tl-aviso',!!conflito);
 }});
 let estado=sync.ler()||normalizar(null);
 anterior=estado.anterior||anterior;
 const perfil=()=>atual(estado);
 const itensAtuais=()=>grupos.find(g=>g[0]===grupo.value)?.[3];
 const antigos=atalhos.integrar({
  foco:on=>escolher(on?'foco':anterior),
  atalho:id=>{
   if(estado.ativo==='foco')escolher(anterior);
   alterar(p=>{
    const oculto=p.ocultos.includes(id);
    mostrar(p,[id],oculto);
    if(oculto)p.ordem=[id,...p.ordem.filter(k=>k!==id)];
   });
  }
 });
 const atalhosLista=grupos.find(g=>g[0]==='view')[3];
 if(antigos&&!sync.ler()){
  const p=perfil();
  mostrar(p,atalhosLista.map(([k])=>k).filter(k=>k!=='atalhos'),false);
  mostrar(p,antigos,true);p.ordem=antigos;
  estado.perfis.padrao=p;
 }
 function aplicar(){
  const p=perfil(),foco=estado.ativo==='foco';
  const topo=foco?atual({...estado,ativo:anterior}):p;
  preservar(()=>{
   const vazios={};
   for(const [id,,seletor,itens] of grupos){
    const container=document.querySelector(seletor);
    const prefs=['header','pages','view'].includes(id)?topo:p;
    const ordenados=listar(prefs,itens);
    const livre=!prefs.ordem.some(k=>itens.some(([i])=>i===k))&&!itens.some(([i])=>prefs.fixos.includes(i));
    container.classList.toggle('tl-ordenada',!livre);
    const visiveis=ordenados.filter(([k])=>!prefs.ocultos.includes(k));
    for(const [i,[key]] of ordenados.entries()){
     const alvo=controles.get(key);
     if(!alvo)continue;
     alvo.classList.toggle('tl-oculto',prefs.ocultos.includes(key));
     alvo.classList.toggle('tl-fixo',prefs.fixos.includes(key));
     alvo.style.order=livre?'':String(i+1);
    }
    vazios[id]=!visiveis.length;
    if(id!=='mini'&&id!=='pages')container.classList.toggle('tl-vazia',vazios[id]);
    container.classList.toggle('tl-parcial',id!=='mini'&&itens.length!==visiveis.length);
   }
   document.querySelector('#pages').classList.toggle('tl-vazia',vazios.pages&&vazios.view);
   document.body.classList.toggle('tl-sem-topo',vazios.header);
   document.body.classList.toggle('tl-foco',foco);
   el('sair').hidden=!foco;
   const mini=document.getElementById('bar-mini');
   mini.hidden=foco;
   mini.setAttribute('aria-pressed',String(!p.ocultos.includes('mini')));
   configurarPainel(topo.painel,dimensoes=>alterar(pref=>{pref.painel=dimensoes},false));
   atalhos.configurar(listar(topo,atalhosLista).map(([id])=>id).filter(id=>!topo.ocultos.includes(id)),foco);
   movimento.atualizar(p.posicoes,movendo);
  },foco);
  if(!painel.hidden)desenhar();
 }
 function salvar(){
  estado=normalizar(estado);
  sync.salvar(estado);
  aplicar();
 }
 function alterar(fn,redesenhar=true){
  if(estado.ativo==='foco')return;
  const p=perfil();
  fn(p);estado.perfis[estado.ativo]=p;
  if(redesenhar)salvar();
  else{estado=normalizar(estado);sync.salvar(estado)}
 }
 function escolher(id){
  cancelar();
  if(id==='foco'&&estado.ativo!=='foco')estado.anterior=anterior=estado.ativo;
  estado.ativo=id;
  salvar();
  if(id==='foco')fechar();
 }
 function desenhar(){
  const p=perfil(),ativo=estado.ativo,foco=ativo==='foco';
  const escolhas={...nomes};
  for(const [k,v] of Object.entries(estado.perfis))escolhas[k]=v.nome;
  const selecionado=document.activeElement?.dataset?.perfil;
  el('perfis').innerHTML=Object.entries(escolhas).map(([id,label])=>
   '<button data-perfil="'+id+'" aria-pressed="'+(ativo===id)+'" title="'+escapar(label)+'"><span>'+escapar(label)+'</span></button>'
  ).join('');
  if(selecionado)el('perfis').querySelector('[data-perfil="'+selecionado+'"]')?.focus({preventScroll:true});
  el('copiar').hidden=Object.keys(escolhas).length>=12;
  el('renomear').hidden=el('excluir').hidden=Object.hasOwn(nomes,ativo);
  el('ajustes').hidden=el('mover').hidden=el('restaurar').hidden=foco;
  el('info').hidden=!foco;
  if(foco)return;
  const itens=itensAtuais();
  const ocultas=!itens;
  const linhas=ocultas?grupos.flatMap(g=>g[3]).filter(([id])=>p.ocultos.includes(id)):listar(p,itens);
  const algum=linhas.some(([k])=>!p.ocultos.includes(k));
  el('todas').textContent=algum?'Ocultar tudo':'Mostrar tudo';
  el('todas').disabled=!linhas.length;
  el('dica').textContent=ocultas?'Toque no olho para recuperar uma ferramenta.':linhas.length>1?'Arraste para ordenar. O alfinete fixa no início.':'O minimapa se adapta ao espaço disponível.';
  if(grupo.value==='view')el('dica').textContent='Se faltar espaço, os atalhos ficam em Mais. O alfinete dá prioridade.';
  grupo.lastElementChild.textContent='Ocultas ('+p.ocultos.length+')';
  const focoAnterior=lista.contains(document.activeElement)?document.activeElement:null;
  const idFoco=focoAnterior?.closest('[data-chave]')?.dataset.chave;
  lista.innerHTML=linhas.map(([id,label])=>{
   const ver=!p.ocultos.includes(id),fixo=p.fixos.includes(id);
   const acao=(ver?'Ocultar ':'Mostrar ')+label;
   const marcar=(fixo?'Desafixar ':'Fixar no início da barra · ')+label;
   return '<div class="tl-item" data-chave="'+id+'" data-visivel="'+ver+'">'+
    (!ocultas&&linhas.length>1?'<button class="tl-pega" aria-label="Mover '+label+' com as setas" title="Arraste ou use as setas para mover">'+pega+'</button>':'')+
    '<button class="tl-rotulo" aria-label="'+acao+'" aria-pressed="'+ver+'">'+label+'</button>'+
    (id!=='mini'?'<button class="tl-pin" aria-label="'+marcar+'" title="'+marcar+'" aria-pressed="'+fixo+'">'+pin+'</button>':'')+
    '<button class="tl-olho" aria-pressed="'+ver+'" title="'+acao+'" aria-label="'+acao+'">'+icon(ver?'eye':'hidden')+'</button></div>';
  }).join('')||'<p>Todas as ferramentas estão visíveis.</p>';
  if(idFoco)lista.querySelector('[data-chave="'+idFoco+'"] .'+focoAnterior.className)?.focus({preventScroll:true});
  escala.parentElement.hidden=ocultas;
  escala.value=Math.round((p.posicoes[barra(grupo.value)]?.scale??1)*100);
  tamanho();
 }
 function tamanho(){
  escala.nextElementSibling.value=escala.value+'%';
  escala.setAttribute('aria-valuetext',escala.value+'%');
 }
 function cancelar(){
  form.hidden=confirmacao.hidden=true;
  nome.setCustomValidity('');
  arraste=null;
 }
 function fechar(focar=true){
  cancelar();painel.hidden=true;
  abrir.setAttribute('aria-expanded','false');
  if(focar)abrir.focus({preventScroll:true});
 }
 function exibir(){
  painel.hidden=false;abrir.setAttribute('aria-expanded','true');
  desenhar();sync.atualizar();el('fechar').focus({preventScroll:true});
 }
 function posicionar(ativo){
  movendo=ativo;
  document.body.classList.toggle('tl-movendo',ativo);
  el('concluir').hidden=!ativo;
  abrir.hidden=ativo;
  if(ativo)fechar(false);
  movimento.atualizar(perfil().posicoes,ativo);
 }
 document.getElementById('bar-mini').onclick=()=>alterar(p=>mostrar(p,['mini'],p.ocultos.includes('mini')));
 abrir.onclick=()=>painel.hidden?exibir():fechar();
 el('sair').onclick=()=>escolher(anterior);
 el('fechar').onclick=()=>fechar();
 el('lado').onclick=()=>painel.classList.toggle('tl-esquerda');
 el('mover').onclick=()=>{posicionar(true);el('concluir').focus({preventScroll:true})};
 el('concluir').onclick=()=>{posicionar(false);abrir.focus({preventScroll:true})};
 el('conflito').onclick=e=>{if(e.target.dataset.versao)sync.resolver(e.target.dataset.versao)};
 el('perfis').onclick=e=>{
  const b=e.target.closest('[data-perfil]');
  if(b)escolher(b.dataset.perfil);
 };
 function pedirNome(novo){
  cancelar();form.hidden=false;form.dataset.acao=novo?'novo':'renomear';
  nome.value=novo?'':perfil().nome;
  nome.placeholder='Ex. Revisão oral';
  nome.focus();nome.select();
 }
 el('copiar').onclick=()=>pedirNome(true);
 el('renomear').onclick=()=>pedirNome(false);
 nome.oninput=()=>nome.setCustomValidity('');
 el('cancelar').onclick=cancelar;
 form.onsubmit=e=>{
  e.preventDefault();
  const novo=form.dataset.acao==='novo',valor=nome.value.trim();
  const nomesUsados=[...el('perfis').children].filter(b=>novo||b.dataset.perfil!==estado.ativo);
  if(!valor||nomesUsados.some(b=>b.title.toLowerCase()===valor.toLowerCase())){
   nome.setCustomValidity('Escolha um nome diferente para o perfil.');nome.reportValidity();return;
  }
  const id=novo?'p-'+Date.now().toString(36):estado.ativo;
  estado.perfis[id]={...perfil(),nome:valor};escolher(id);
 };
 function confirmar(texto,acao){
  cancelar();confirmacao.hidden=false;confirmacao.querySelector('span').textContent=texto;
  el('nao').focus();el('sim').onclick=()=>{cancelar();acao()};
 }
 el('nao').onclick=cancelar;
 el('excluir').onclick=()=>confirmar('Excluir o perfil “'+perfil().nome+'”?',()=>{
  delete estado.perfis[estado.ativo];escolher('padrao');
 });
 el('restaurar').onclick=()=>confirmar('Restaurar as barras de “'+perfil().nome+'”? Os outros perfis serão mantidos.',()=>{
  const id=estado.ativo;
  if(Object.hasOwn(nomes,id))delete estado.perfis[id];
  else estado.perfis[id]={...atual(normalizar(null)),nome:perfil().nome};
  salvar();
 });
 grupo.onchange=()=>{lista.scrollTop=0;desenhar()};
 el('todas').onclick=()=>{
  const ids=itensAtuais()?.map(([id])=>id)??[...perfil().ocultos];
  alterar(p=>mostrar(p,ids,ids.every(id=>p.ocultos.includes(id))));
 };
 el('origem').onclick=()=>alterar(p=>delete p.posicoes[barra(grupo.value)]);
 escala.oninput=()=>{
  const id=barra(grupo.value);
  alterar(p=>{p.posicoes[id]={...p.posicoes[id],scale:Number(escala.value)/100}},false);
  tamanho();movimento.atualizar(perfil().posicoes,false);
 };
 lista.onclick=e=>{
  const b=e.target.closest('button'),id=b?.closest('[data-chave]')?.dataset.chave;
  if(!id||b.matches('.tl-pega'))return;
  alterar(p=>b.matches('.tl-pin')?fixar(p,id):mostrar(p,[id],p.ocultos.includes(id)));
 };
 lista.onkeydown=e=>{
  if(!e.target.matches('.tl-pega')||!['ArrowUp','ArrowDown'].includes(e.key))return;
  e.preventDefault();
  const item=e.target.parentElement;
  const proximo=e.key==='ArrowUp'?item.previousElementSibling:item.nextElementSibling;
  if(proximo)alterar(p=>reordenar(p,itensAtuais(),item.dataset.chave,proximo.dataset.chave));
 };
 lista.onpointerdown=e=>{
  const pega=e.target.closest('.tl-pega');
  if(!pega||e.button!==0||arraste)return;
  pega.setPointerCapture(e.pointerId);
  arraste={id:e.pointerId,item:pega.parentElement};
  arraste.item.classList.add('tl-arrastando');
 };
 lista.onpointermove=e=>{
  if(arraste?.id!==e.pointerId)return;
  const area=lista.getBoundingClientRect();
  if(e.clientY<area.top+20)lista.scrollTop-=10;
  if(e.clientY>area.bottom-20)lista.scrollTop+=10;
  arraste.alvo?.classList.remove('tl-soltar');
  arraste.alvo=document.elementFromPoint(e.clientX,e.clientY)?.closest('#tela-lista [data-chave]');
  if(arraste.alvo!==arraste.item)arraste.alvo?.classList.add('tl-soltar');
 };
 lista.onlostpointercapture=lista.onpointercancel=lista.onpointerup=e=>{
  if(arraste?.id!==e.pointerId)return;
  const {item,alvo}=arraste;arraste=null;
  item.classList.remove('tl-arrastando');alvo?.classList.remove('tl-soltar');
  if(e.type==='pointerup'&&alvo&&alvo!==item)alterar(p=>reordenar(p,itensAtuais(),item.dataset.chave,alvo.dataset.chave));
 };
 document.addEventListener('pointerdown',e=>{
  if(!painel.hidden&&!raiz.contains(e.target))fechar(false);
 },true);
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&(!painel.hidden||movendo)){
   e.preventDefault();e.stopImmediatePropagation();
   if(movendo)el('concluir').click();
   else if(!form.hidden||!confirmacao.hidden)cancelar();
   else fechar();
  }else if(estado.ativo==='foco'&&e.key==='Escape'&&!e.target.closest('input,textarea,dialog,[contenteditable=true]')&&!document.querySelector('dialog[open]')){
   e.preventDefault();e.stopImmediatePropagation();escolher(anterior);
  }
 },true);
 raiz.addEventListener('keydown',e=>e.stopPropagation());
 aplicar();
}
