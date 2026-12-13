import {icon} from './mapa-icones.js';
import {posicaoTutor,perguntaDoNo,resumoNo,previstoComoResposta,ramoDaPergunta} from './mapa-tutor-nos.js?v=compacto-1';
export {posicaoTutor};
import {cargarPreguntas,nombreTema,secciones} from './mapa-preguntas-indice.js';
import {registroPreguntas} from './mapa-preguntas-progreso.js';
import {conPlan,prepararConsultaPlano,sitioAtlas} from './mapa-plan.js?v=gpt-1';
import {hayDirecto,consultarDirecto} from './mapa-chat-direto.js';
import {tutorNoPC,tutorVinculadoPC,modeloPC} from './mapa-revisao-pc.js';
import {prioridadesTutor} from './mapa-tutor-prioridade.js';
import {observarNos} from './mapa-tutor-presenca.js?v=gestos-1';
import {editarComTutor} from './mapa-tutor-proposta.js';
import {querEditarMapa} from './mapa-tutor-pedido.js';
import {querExplicacao} from './mapa-tutor-resposta.js';
import {comPrazo} from './mapa-revisao-estado.js';
import {tituloPDF,lacunaPDF,temaTutor,lerMudanca,escolherPergunta,origemTutor,perguntaLivre,fonteTutor,consultaTutor,panoramaTutor,caminhoTutor} from './mapa-tutor-estudo.js';

export function tutorMapa({board,page,selecionado,vista,revelar,docs,conectado,abrirPDF,abrirBanco,configurar,confirmar,planejar,fixar,editar,escrever,permitido,notify}){
 const $=s=>document.querySelector(s),botao=$('#tutor-toggle'),editor=$('#map-title-editor');
 const caixa=document.createElement('aside');
 caixa.id='tutor-mapa';caixa.hidden=true;caixa.setAttribute('aria-label','Nó temporário do tutor');
 caixa.lang='pt-BR';
 caixa.innerHTML=`
  <div class="tu-status"><span role="status"></span><button class="tu-ia"></button></div>
  <div class="tu-roteiro" hidden>
   <button class="tu-anterior" aria-label="Ponto anterior">‹</button>
   <span></span><button class="tu-seguinte" aria-label="Próximo ponto">›</button>
  </div>
  <div class="tu-linha">
   <button class="tu-resumo" aria-expanded="false" aria-controls="tu-opcoes">${icon('spark')}<span aria-live="polite" dir="auto"></span></button>
   <button class="tu-mini" aria-label="Recolher pergunta" title="Recolher pergunta">${icon('close')}</button>
  </div>
  <div id="tu-acoes">
   <button class="tu-responder" title="Escrever sem criar um nó">Responder</button>
   <button class="tu-explicar" title="Pedir ao ChatGPT uma explicação direta">Não lembro</button>
   <button class="tu-mais" aria-label="Mais opções do tutor" aria-expanded="false" aria-controls="tu-opcoes" title="Editar mapa, pedir pista ou ver fontes">${icon('more')}</button>
  </div>
  <form class="tu-tentativa" hidden>
   <input aria-label="Responder sem criar nó" autocomplete="off" maxlength="650" placeholder="Resposta, dúvida ou edição…" required>
   <button type="submit" aria-label="Enviar ao ChatGPT">↑</button>
  </form>
  <div id="tu-opcoes" hidden>
   <button class="tu-editar" aria-haspopup="dialog">${icon('edit')} Editar mapa</button>
   <div class="tu-atalhos tu-alternativas">
    <button class="tu-novo" aria-label="Responder com um novo nó" title="Escrever uma resposta no ramo · Enter salva o nó">${icon('plus')}Nó</button>
    <button class="tu-apontar" title="Responder apontando para um nó existente" aria-pressed="false">Apontar</button>
    <button class="tu-pista">Pista</button>
   </div>
   <div class="tu-atalhos">
    <button class="tu-outra">${icon('cycle')}Outra</button>
    <button class="tu-fixar" aria-haspopup="dialog">${icon('plus')}Fixar no mapa</button>
   </div>
   <button class="tu-voltar" hidden>Rever pergunta</button>
   <button class="tu-inteira">Ler por inteiro</button>
   <button class="tu-origem" aria-haspopup="dialog"></button>
   <button class="tu-pdf">${icon('book')}<span></span></button>
   <button class="tu-tema" aria-label="Escolher assunto do tutor" title="Escolher assunto"></button>

  </div>
  <div class="tu-fonte" hidden><strong></strong><p dir="auto"></p><a target="_blank" rel="noopener noreferrer">Abrir página no PDF</a></div>`;
 const obter=s=>caixa.querySelector(s),el=k=>obter('.tu-'+k);
 const painel=obter('#tu-acoes'),opcoes=obter('#tu-opcoes'),fonte=el('fonte'),texto=el('resumo').querySelector('span');
 const fio=document.createElementNS('http://www.w3.org/2000/svg','svg');
 fio.id='tutor-fio';fio.setAttribute('aria-hidden','true');
 fio.innerHTML='<path/><circle r="3"/>';
 board.after(fio,caixa);
 const podePC=!conPlan&&window.location.origin===sitioAtlas&&window.top===window;
 const ajustes=$('#tu-ajustes'),menu=$('#tu-menu'),hover=$('#tu-hover'),geral=$('#tu-geral'),ordem=$('#tu-ordem');
 const campo=el('tentativa').querySelector('input');
 let edicao;
 let ativo=false,anterior,turno,aguarda,pedido,timer,quadro,plano,sessao;
 let roteiro=[],indice=-1,problema='',modelo='',autorizado=false,viaDireta=false;
 let temaManual='',recolhido=false,fixando=false,versao=0,observador;
 let apontando=false,forcado=false,aberto=false,alturaBalao=112,foco,esperaNo,anteriorEl,aguardaSelecao;
 const marcacao=(alvo)=>{
  if(anteriorEl===alvo)return;
  anteriorEl?.classList.remove('tu-alvo');
  anteriorEl=alvo;
  alvo?.classList.add('tu-alvo');
 };
 const usadas=new Set();
 const valido=t=>ativo&&t&&turno===t&&page().id===t.pagina&&page().nodes.some(n=>n.id===t.no.id&&n.title===t.titulo);
 const presenca=observarNos({board,botao:$('#tu-chamar'),automatico:()=>hover.checked,
  livre:()=>ativo&&!edicao&&permitido()&&menu.hidden&&editor.hidden&&!apontando&&!esperaNo&&el('tentativa').hidden&&!$('.ma-menu:not([hidden])'),
  chamar(id,agora){
   if(!ativo||!page().nodes.some(n=>n.id===id))return;
   if(agora)presenca.limpar();
   if(turno?.no.id===id){
    recolhido=false;forcado=true;posicionar();
    if(agora&&!pedido)perguntar(turno.pendenteIA||'inicio',true);
    return;
   }
   agendar(id,0,0,null,{direto:true});
  }});
 function mostrarMotor(msg){
  const local=turno?.q?'Banco':turno?.fonte?'PDF':'Local';
  const label=msg||problema||(pedido?'ChatGPT pensando…':sessao&&!plano?'Conectando…':
   plano?(turno?.rotulo==='ChatGPT'?'ChatGPT respondeu':'ChatGPT conectado'):'ChatGPT desconectado');
  edicao?.conexao(msg||problema);
  const status=el('status').querySelector('span');
  status.textContent=turno?.rotulo==='Pergunta'&&!pedido&&!plano&&!sessao&&!problema&&!msg?local+' · sem IA':label;
  status.title=modelo?label+' · '+modelo:label;
  caixa.classList.toggle('tu-pensando',!!pedido);
  caixa.classList.toggle('tu-online',!!plano);
  botao.title=ativo?'Desligar tutor · '+status.title:'Ativar o Tutor com ChatGPT';
  const conectar=conPlan||podePC?'Conectar':'Abrir Atlas';
  el('ia').hidden=!!plano&&!problema;
  el('ia').textContent=sessao?(plano?'Tentar':'Cancelar'):conectar;
  $('#tu-conexao').textContent=plano?'Desconectar ChatGPT':sessao?'Cancelar conexão':conectar+' · ChatGPT';
  $('#tu-conexao').title=status.title;
 }
 function pararPedido(){
  if(pedido&&turno&&!apontando){
   texto.textContent=turno.rotulo==='ChatGPT'?turno.exibido:resumoNo(turno.exibido);
  }
  pedido?.abort();pedido=null;caixa.classList.remove('tu-pensando');
 }
 function desconectar(){
  pararPedido();sessao?.abort();sessao=plano=null;viaDireta=false;problema=modelo='';mostrarMotor();
 }
 function limpar(){
  edicao?.desligar();clearTimeout(timer);aguarda?.abort();aguarda=null;pararPedido();
  versao++;turno=null;caixa.hidden=true;fio.style.display='none';
  clearTimeout(foco);marcacao(null);
  esperaNo=null;aguardaSelecao=null;apontando=false;forcado=false;aberto=false;
  board.classList.remove('tu-apontando');
  el('apontar').setAttribute('aria-pressed','false');
  el('apontar').textContent='Apontar';
  el('resumo').setAttribute('aria-expanded','false');
  el('mais').setAttribute('aria-expanded','false');
  painel.hidden=false;opcoes.hidden=fonte.hidden=el('tentativa').hidden=el('roteiro').hidden=true;
  campo.value='';
  caixa.classList.remove('tu-sinal','tu-escolha','tu-retorno');
  texto.textContent='';
  for(const item of ['origem','tema'])el(item).textContent='';
  fonte.querySelector('p').textContent='';fonte.querySelector('strong').textContent='';
  fonte.querySelector('a').removeAttribute('href');
 }
 function exibirMenu(sim){
  menu.hidden=!sim;ajustes.setAttribute('aria-expanded',String(sim));posicionar();
  if(!sim)return;
  presenca.limpar();
  const a=ajustes.getBoundingClientRect(),b=board.getBoundingClientRect();
  menu.style.top=(a.bottom-b.top+6)+'px';
  menu.style.left=Math.max(6,Math.min(a.right-b.left-menu.offsetWidth,b.width-menu.offsetWidth-6))+'px';
 }
 function ligar(on,gesto=false){
  ativo=on;
  limpar();presenca.limpar();desconectar();anterior=undefined;recolhido=false;temaManual='';usadas.clear();
  roteiro=[];indice=-1;ajustes.hidden=!on;exibirMenu(false);
  observador?.disconnect();
  botao.setAttribute('aria-pressed',String(on));
  if(!on){autorizado=false;notify('Tutor desligado.');return}
  observador??=new MutationObserver(atualizarFontes);
  observador.observe($('#source-choice'),{childList:true});
  // Um link externo jamais autoriza consultas automáticas.
  if(gesto&&(conPlan||podePC&&(hayDirecto()||modeloPC())))conectar();
  atualizar();
 }
 function escreverBalao(t,s,rotulo='Pergunta'){
  if(!valido(t))return;
  t.exibido=s;t.rotulo=rotulo;texto.scrollTop=0;
  if(rotulo==='Pergunta')t.perguntaVisivel=s;
  if(!apontando)texto.textContent=rotulo==='ChatGPT'?s:resumoNo(s);
  el('resumo').title=rotulo+' · '+t.titulo+' · Mais opções';
  el('voltar').hidden=!t.perguntaVisivel||s===t.perguntaVisivel;
  el('inteira').hidden=texto.textContent===s&&t.pergunta===s;
  el('inteira').textContent=texto.textContent!==s?'Ler por inteiro':t.lacuna?'Ver lacuna no trecho':'Ver enunciado';
  caixa.classList.toggle('tu-retorno',rotulo!=='Pergunta');
  posicionar();
 }
 // A pergunta e as duas respostas ficam estáveis sob o ponteiro. Só um
 // gesto explícito abre a escrita, as opções ou o trecho de uma fonte.
 function mostrarPainel(qual=''){
  aberto=!!qual;
  const mais=qual==='opcoes';
  painel.hidden=apontando||qual==='tentativa';
  opcoes.hidden=!mais&&!apontando;
  fonte.hidden=qual!=='fonte';
  el('tentativa').hidden=qual!=='tentativa';
  for(const nome of ['mais','resumo'])el(nome).setAttribute('aria-expanded',String(mais));
  caixa.scrollTop=0;
  posicionar();
 }
 function apontar(sim){
  if(!turno)return;
  apontando=sim;
  board.classList.toggle('tu-apontando',sim);
  caixa.classList.toggle('tu-escolha',sim);
  el('apontar').setAttribute('aria-pressed',String(sim));
  el('apontar').textContent=sim?'Cancelar':'Apontar';
  texto.textContent=sim?'Qual nó responde? Toque nele.':turno.rotulo==='ChatGPT'?turno.exibido:resumoNo(turno.exibido);
  if(sim){pararPedido();mostrarMotor()}
  mostrarPainel();
 }
 function recolher(){
  pararPedido();mostrarMotor();apontar(false);recolhido=true;forcado=false;
  board.focus({preventScroll:true});posicionar();
 }
 function desenharFio(a,x,y,w,h){
  const cx=(a.left+a.right)/2,cy=(a.top+a.bottom)/2;
  const lado=x>cx||x+w<cx;
  const fimX=lado?(x>cx?x:x+w):Math.max(x+17,Math.min(x+w-17,cx));
  const fimY=lado?Math.max(y+19,Math.min(y+h-19,cy)):(y>cy?y:y+h);
  const origemX=lado?(x>cx?a.right:a.left):cx,origemY=lado?cy:(y>cy?a.bottom:a.top);
  const meio=(origemX+fimX)/2;
  fio.firstElementChild.setAttribute('d',`M${origemX} ${origemY} C${meio} ${origemY} ${meio} ${fimY} ${fimX} ${fimY}`);
  fio.lastElementChild.setAttribute('cx',origemX);fio.lastElementChild.setAttribute('cy',origemY);
 }
 // O balão usa a escala da tela e só existe enquanto o nó estiver visível.
 function posicionar(){
  if(ativo)presenca.posicionar();
  if(!ativo||caixa.hidden||quadro)return;
  quadro=requestAnimationFrame(()=>{
   quadro=null;
   if(!ativo||caixa.hidden||!turno)return;
   const {graph,view,frame}=vista(),w=Math.min(frame.w,board.clientWidth),h=board.clientHeight;
   const ancora=graph.map.get(turno.ancora||turno.no.id),area=board.getBoundingClientRect();
   const topo=Math.max(7,frame.top),fim=Math.min(h-7,Math.max(topo+44,h-frame.bottom));
   const local=r=>({left:r.left-area.left,top:r.top-area.top,right:r.right-area.left,bottom:r.bottom-area.top});
   const a=ancora?.el?.isConnected?local(ancora.el.getBoundingClientRect()):null;
   const liberado=permitido()&&menu.hidden;
   if(!liberado&&apontando)apontar(false);
   const visivel=a&&a.left<w&&a.right>0&&a.top<fim&&a.bottom>topo&&liberado&&!board.classList.contains('dragging');
   marcacao(visivel?ancora.el:null);
   caixa.style.visibility=visivel?'visible':'hidden';fio.style.display=visivel?'block':'none';
   if(!visivel)return;
   const outros=[];
   for(const q of graph.visible){
    const b=q.box;if(!b||q===ancora)continue;
    const r={left:view.x+b.l*view.z-7,right:view.x+b.r*view.z+7,top:view.y+b.t*view.z-7,bottom:view.y+b.b*view.z+7};
    if(r.left<w&&r.right>0&&r.top<fim&&r.bottom>topo)outros.push(r);
   }
   const controles=[];
   for(const item of [editor,ancora.el.querySelector('.wire-shortcut'),$('#selection'),$('#atajos-nodo'),$('#mini'),$('#ba-botao'),$('#pl-nuevo'),$('#guia-pdf'),$('#teclas-nodo'),$('.shelf.tools'),$('.shelf.zoom'),$('#aviso-cruce'),$('#pages')]){
    if(!item||item.hidden||!item.offsetHeight)continue;
    const r=local(item.getBoundingClientRect());
    if(r.bottom>topo&&r.top<fim)controles.push(r);
   }
   const centro={left:w*.40,right:w*.60,top:frame.cy-84,bottom:frame.cy+84};
   const limites={left:7,right:w-7,top:topo,bottom:fim,centro,controles};
   const sinal=!apontando&&(recolhido||(!editor.hidden&&(editor.value.trim()||w<670)&&!aberto&&!esperaNo));
   const alvo={left:a.left-6,right:a.right+6,top:a.top-13,bottom:a.bottom+7};
   // A altura rolável inclui as opções quando abertas. Não usamos a
   // altura já limitada na rodada anterior, pois o mapa pode ter se movido.
   const base=Math.min(226,w-14);
   if(!caixa.classList.contains('tu-sinal'))alturaBalao=caixa.scrollHeight+2;
   const altura=Math.min(alturaBalao,fim-topo);
   const pos=posicaoTutor(alvo,sinal?32:base,sinal?32:altura,limites,outros,aberto||forcado||apontando);
   const mini=!!(sinal||pos.compacto);
   caixa.classList.toggle('tu-sinal',mini);
   if(mini)el('resumo').setAttribute('aria-label','Ver pergunta sobre '+turno.titulo);
   else el('resumo').removeAttribute('aria-label');
   caixa.style.maxHeight=(pos.altura||fim-topo)+'px';
   caixa.style.maxWidth=base+'px';
   caixa.style.left=pos.left+'px';caixa.style.top=pos.top+'px';
   desenharFio(a,pos.left,pos.top,caixa.offsetWidth,caixa.offsetHeight);
   presenca.posicionar();
  });
 }
 function apontou(n){
  if(!ativo||!apontando||!valido(turno))return false;
  if(n?.id===turno.no.id){texto.textContent='Escolha outro nó para responder.';return true}
  apontar(false);
  if(n)responderNo(n);
  return true;
 }
 function focar(id){
  if(!ativo||fixando||esperaNo||!el('tentativa').hidden)return;
  clearTimeout(foco);aguardaSelecao=null;
  if(apontando&&apontou(page().nodes.find(o=>o.id===id)))return;
  if(!id){if(turno){forcado=false;mostrarPainel()}return}
  if(id===turno?.no.id){recolhido=false;posicionar();return}
  const p=page().id;
  const escolher=()=>{
   if(!ativo||page().id!==p||selecionado()?.id!==id||!permitido()||document.querySelector('dialog[open]'))return;
   if(!editor.hidden){aguardaSelecao=escolher;return}
   aguardaSelecao=null;recolhido=false;agendar(id,0,0,null,{direto:true});
  };
  presenca.selecionar(vista().graph.map.get(id)?.el,370);
  foco=setTimeout(escolher,370);
 }
 function responderNo(n){
  const t=turno;
  if(!valido(t))return;
  const tentativa=[n.title,n.note].filter(Boolean).join(' — ').slice(0,650);
  const dados={...t,anterior:{tema:t.tema,no:t.titulo,pergunta:(t.perguntaVisivel||t.pergunta).slice(0,300)},
   ancora:null,no:n,titulo:n.title,respondido:true,falas:[...t.falas.slice(-5),{de:'Você',texto:tentativa}]};
  limpar();turno=dados;recolhido=false;forcado=true;
  caixa.hidden=false;caixa.style.visibility='hidden';
  if(geral.checked){
   indice=roteiro.findIndex(item=>item.id===n.id);
   mostrarRoteiro(page(),dados);
  }
  referencias(dados);escreverBalao(dados,t.perguntaVisivel||t.pergunta);mostrarMotor();
  dados.pendenteIA=querExplicacao(tentativa)?'explicar':'resposta';
  carregarFonte(dados);
 }
 function responderTexto(tentativa,explicar=false){
  const t=turno;if(!valido(t))return;
  const valor=tentativa.trim().slice(0,650);
  if(!valor)return;
  campo.value='';forcado=true;recolhido=false;mostrarPainel();
  if(!explicar&&querEditarMapa(valor)){abrirEdicao(valor);return}
  t.falas.push({de:'Você',texto:valor});t.respondido=true;
  perguntar(explicar||querExplicacao(valor)?'explicar':'resposta',true);
 }
 function carregarFonte(t){
  const busca=t.buscando=buscarFonte(t);
  busca.then(()=>{
   if(!valido(t)||t.buscando!==busca)return;
   t.buscando=false;
   mostrarMotor();
   if(!document.hidden&&!recolhido&&!pedido&&t.pendenteIA)perguntar(t.pendenteIA);
  });
 }
 function atualizar(){
  if(!ativo)return;
  const {estado,trocou,no}=lerMudanca(page(),anterior,selecionado()?.id);
  anterior=estado;
  if(trocou){temaManual='';usadas.clear();recolhido=false;presenca.limpar();roteiro=[];indice=-1}
  if(!no||fixando){
   if(turno)turno.no=page().nodes.find(n=>n.id===turno.no.id)||turno.no;
   posicionar();return;
  }
  recolhido=false;
  const continuacao=turno&&no.parent&&(no.parent===turno.no.id||no.parent===turno.no.parent)&&querExplicacao(no.title);
  if(!trocou&&valido(turno)&&previstoComoResposta(turno,no,continuacao||!!esperaNo&&esperaNo===no.parent)){
   responderNo(no);return;
  }
  const contexto=!trocou&&turno?.no.parent&&no.parent&&(turno.no.id===no.parent||turno.no.parent===no.parent||turno.no.id===no.id)?
   {tema:turno.tema,no:turno.titulo,pergunta:turno.pergunta.slice(0,300),troca:turno.falas.slice(-2).map(f=>[f.de,f.texto.slice(0,300)])}:null;
  agendar(no.id,trocou?80:680,0,contexto,{priorizar:trocou&&geral.checked});
 }
 function agendar(id,atraso=0,vez=0,contexto=null,op={}){
  limpar();
  const v=versao;
  const seguir=()=>{
   if(!ativo||versao!==v)return;
   // A edição seguinte pode já ter aberto um campo vazio com Enter ou Tab.
   if(document.hidden||(!editor.hidden&&editor.value.trim())||document.querySelector('dialog[open]')){
    timer=setTimeout(seguir,400);return;
   }
   const p=page(),no=p.nodes.find(n=>n.id===id)||p.nodes[0];
   mostrar(p,no,v,vez,contexto,op);
  };
  timer=setTimeout(seguir,atraso);
 }
 function atualizarFontes(){
  if(!ativo||!turno)return;
  const t=turno;
  pararPedido();
  t.pendenteIA=t.pendenteIA||(t.respondido?'resposta':'inicio');
  referencias(t);carregarFonte(t);
 }
 async function buscarFonte(t){
  aguarda?.abort();
  const controle=aguarda=new AbortController();
  const fontes=docs(t.tema?tituloPDF(t.tema):page().nodes[0].title);
  t.fonte=null;fonte.hidden=true;
  fonte.querySelector('p').textContent='';fonte.querySelector('a').removeAttribute('href');
  const b=el('pdf'),legenda=b.querySelector('span');
  b.disabled=true;legenda.textContent=fontes.length?'Buscando…':'Conectar PDF';
  try{
   const hit=await fonteTutor(fontes,page(),t.no,t.tema,t.q,controle.signal);
   if(!valido(t)||controle.signal.aborted)return;
   t.fonte=hit;
   if(!t.q&&!t.respondido){
    t.lacuna=lacunaPDF(hit,t.no,t.vez);
    t.pergunta=t.lacuna?.texto||perguntaLivre(t.no,t.vez);
    escreverBalao(t,perguntaDoNo(t));
   }
   legenda.textContent=hit?'PDF · p. '+hit.pagina:conectado()?'Sem trecho':'Conectar PDF';
   b.title=hit?hit.titulo+' · p. '+hit.pagina:conectado()?'Nenhum trecho do assunto. Ver fontes':'Conectar seus PDFs';
   posicionar();return true;
  }catch{if(!controle.signal.aborted)legenda.textContent='Ver PDFs'}
  finally{if(!controle.signal.aborted)b.disabled=false}
 }
 function referencias(t){
  const {tema,total,q,falhou}=t;
  el('tema').textContent=(tema?nombreTema(tema):'Tema livre')+(total?' · '+total:'');
  el('tema').title='Trocar assunto · '+el('tema').textContent;
  el('origem').textContent=q?origemTutor(q):falhou?'Tentar abrir o banco':'';
  el('origem').hidden=!q&&!falhou;
  el('origem').title=q?'Abrir a questão completa no banco':'Tentar novamente';
  el('pista').textContent='Pista';el('fixar').disabled=false;
 }
 function navegar(delta){
  if(!ativo||!geral.checked||!roteiro.length)return;
  const pos=indice<0?0:(indice+delta+roteiro.length)%roteiro.length;
  const item=roteiro[pos];
  if(item)agendar(item.id,0,0,null,{direto:true,navegar:true});
 }
 function mostrarRoteiro(p,t){
  const linha=el('roteiro'),item=roteiro[indice];
  linha.hidden=!geral.checked||!roteiro.length;
  if(linha.hidden)return;
  const caminho=caminhoTutor(p,t.no);
  const ancora=caminho.slice().reverse().find(n=>vista().graph.map.get(n.id)?.el?.isConnected);
  t.ancora=ancora?.id;
  const prefixo=t.ancora!==t.no.id?t.titulo+' · ':'';
  const msg=item?(indice+1)+'/'+roteiro.length+' · '+item.motivo:'Mapa · '+roteiro.length+' pontos';
  linha.querySelector('span').textContent=prefixo+msg;
  linha.title=caminho.map(n=>n.title).join(' › ')+' · '+msg;
  el('anterior').disabled=el('seguinte').disabled=roteiro.length<=1&&!!item;
 }
 async function mostrar(p,no,v,vez,contexto,op){
  let tema=temaManual==='-'?'':temaManual||temaTutor(p,no);
  let banco=[],falhou=false,local;
  if(tema||geral.checked)try{banco=await cargarPreguntas()}catch{falhou=true}
  if(!ativo||v!==versao||page().id!==p.id)return;
  try{local=window.localStorage}catch{}
  const marca=registroPreguntas(local).marca;
  const visivel=id=>vista().graph.map.get(id)?.el?.isConnected;
  if(geral.checked){
   if(!op.navegar||!roteiro.length)roteiro=prioridadesTutor({p,banco,marca,modo:ordem.value,visivel,tema:temaManual});
   if(op.priorizar&&roteiro.length)no=p.nodes.find(n=>n.id===roteiro[0].id)||no;
   indice=roteiro.findIndex(o=>o.id===no.id);
   tema=roteiro[indice]?.tema??tema;
  }else{roteiro=[];indice=-1}
  const params={p,no,tema,banco,usadas:vez?usadas:new Set(),marca};
  let opcao=escolherPergunta(params);
  const especifica=!vez&&roteiro[indice]?.questao;
  if(especifica)opcao={...escolherPergunta({...params,banco:[especifica]}),total:opcao.total};
  if(!opcao.q&&opcao.total){usadas.clear();opcao=escolherPergunta(params)}
  const {q}=opcao;
  if(!no.parent&&!selecionado()&&!op.direto&&!geral.checked&&!vez)no=ramoDaPergunta(p,opcao,visivel);
  if(q)usadas.add(q.id);
  const t=turno={...opcao,no,falhou,anterior:contexto?.tema===tema?contexto:undefined,pagina:p.id,titulo:no.title,tema,vez,
   pergunta:q?.pregunta||perguntaLivre(no,vez),falas:[],pistas:0,pendenteIA:'inicio',
   panorama:geral.checked?panoramaTutor(p,roteiro,ordem.value):undefined};
  recolhido=false;forcado=!!(op.direto||op.priorizar);
  referencias(t);mostrarRoteiro(p,t);
  if((op.navegar||op.priorizar)&&t.ancora)revelar(t.ancora);
  caixa.hidden=false;caixa.style.visibility='hidden';caixa.scrollTop=0;
  escreverBalao(t,perguntaDoNo(t));mostrarMotor();
  carregarFonte(t);
 }
 function fala(t,de,texto){
  if(!valido(t))return;
  t.falas.push({de,texto});
  escreverBalao(t,texto,de);
 }
 async function perguntar(acao,gesto=false){
  const t=turno;if(!valido(t)||apontando||esperaNo||edicao)return;
  pararPedido();t.pendenteIA=acao;
  if(!plano){
   if(acao!=='inicio'){
    escreverBalao(t,'Conecte o ChatGPT para responder a esta dúvida.','Conexão');
    if(gesto&&!sessao&&(conPlan||podePC))conectar();
   }
   if(gesto&&acao==='inicio'&&!sessao&&(conPlan||podePC))conectar();
   if(!sessao)mostrarMotor();return;
  }
  if(viaDireta&&!hayDirecto()){
   desconectar();problema='Conexão vencida';mostrarMotor();return;
  }
  const job=pedido=new AbortController(),consultar=plano;
  const atual=()=>valido(t)&&!job.signal.aborted&&pedido===job;
  problema='';mostrarMotor();
  try{
   const dados=consultaTutor(page(),t.no,t,acao);
   let iniciou=false;
   const resposta=await comPrazo(job.signal,(signal,renovar)=>consultar({...dados,acao,signal,parcial:parcial=>{
    if(!atual()||!parcial.trim())return;
    renovar();
    if(!iniciou){iniciou=true;mostrarMotor('ChatGPT escrevendo…')}
    texto.textContent=parcial.trim().slice(0,1200);
   }}),80000);
   if(!atual())return;
   const curto=resposta.trim().slice(0,1200);
   if(!curto)throw Error('ChatGPT não enviou texto.');
   if(acao==='inicio')t.perguntaVisivel=curto;
   t.pendenteIA=null;
   fala(t,'ChatGPT',curto);
  }catch(e){
   if(!atual())return;
   if(e.conectar||e.status===401||e.status===403||viaDireta&&!hayDirecto())desconectar();
   problema=e.limit||e.status===429?'Limite do plano atingido':e.name==='TimeoutError'?'ChatGPT demorou demais':'ChatGPT sem resposta';
   escreverBalao(t,e.message||'Tente conectar novamente.','Conexão');
  }finally{if(pedido===job){pedido=null;mostrarMotor()}else if(valido(t)&&!pedido)mostrarMotor()}
 }
 async function conectar(){
  if(!ativo)return;
  if(sessao){autorizado=false;desconectar();return}
  if(!conPlan&&!podePC){
   window.open(sitioAtlas+'/mapa-mental.html?tutor=1','_blank','noopener,noreferrer');return;
  }
  const direto=podePC&&hayDirecto(),vinculado=podePC&&!direto&&modeloPC();
  if((conPlan||direto||vinculado)&&!autorizado){
   autorizado=confirm('Ativar o tutor com seu plano do ChatGPT nesta aba? Ao editar, selecionar ou parar 1 s sobre um nó, o Atlas envia o ramo, a conversa, a questão e um trecho do PDF relacionado à OpenAI. O modo mapa inteiro inclui um resumo dos títulos. Ao pedir uma edição à IA, você envia também a estrutura da página. Toda mudança exige sua confirmação. As consultas usam os limites do plano até você desligar o tutor.');
   if(!autorizado)return;
  }
  viaDireta=direto;
  const atual=sessao=new AbortController();
  const pronto=(fn,nome)=>{
   if(!ativo||atual.signal.aborted)return;
   plano=fn;modelo=nome||fn.modelo||'';problema='';mostrarMotor();
   if(valido(turno)&&!turno.buscando&&!pedido&&!recolhido&&!document.hidden&&turno.pendenteIA)perguntar(turno.pendenteIA);
  };
  problema='';mostrarMotor();
  try{
   if(conPlan)pronto(await prepararConsultaPlano(atual.signal));
   else if(direto)pronto(({pergunta,contexto,acao,signal,parcial})=>consultarDirecto({pregunta:pergunta,contexto,acao,anterior:'',signal,parcial}));
   else if(vinculado)await tutorVinculadoPC({signal:atual.signal,pronto});
   else await tutorNoPC({signal:atual.signal,estado:msg=>{if(!atual.signal.aborted)mostrarMotor(msg)},pronto});
  }catch(e){
   if(atual.signal.aborted)return;
   desconectar();problema=e.message||'ChatGPT indisponível';mostrarMotor();
   if(valido(turno)&&turno.pendenteIA&&turno.pendenteIA!=='inicio')escreverBalao(turno,'Conecte o ChatGPT para retomar esta dúvida.','Conexão');
   if(conPlan&&e.conectar)configurar();
  }
 }
 function assunto(){
  if(!valido(turno))return;
  const t=turno,auto=temaTutor(page(),t.no);
  const lista=new Map();
  for(const [,ids] of secciones)for(const id of ids)lista.set(id,nombreTema(id));
  const opcoes=[['','Automático'+(auto?' · '+nombreTema(auto):'')],['-','Treino livre'],...[...lista].sort((a,b)=>a[1].localeCompare(b[1]))];
  confirmar('Assunto do tutor','<p>Esta escolha vale apenas para a página aberta nesta sessão.</p><label for="tu-assunto">Banco de questões</label><select id="tu-assunto"></select>',()=>{
   if(!valido(t))return;
   temaManual=$('#tu-assunto').value;usadas.clear();agendar(t.no.id);
  },'Usar assunto');
  const menu=$('#tu-assunto');
  for(const [id,nome] of opcoes)menu.add(new Option(nome,id));
  menu.value=temaManual;
 }
 function abrirEdicao(inicial=''){
  const t=turno;
  if(!valido(t)||!permitido()||edicao||fixando||apontando)return;
  presenca.limpar();pararPedido();mostrarMotor();mostrarPainel();
  edicao=editarComTutor({
   turno:t,page,inicial,conectar,
   disponivel:()=>({consultar:plano,aguardando:!!sessao&&!plano,local:conPlan||podePC}),
   falha(e){
    if(e.conectar||[401,403].includes(e.status)||viaDireta&&!hayDirecto()){
     desconectar();problema='Conexão vencida';mostrarMotor();
    }
   },
   aplicar(proposta){
    if(!valido(t)||!permitido())throw Error('O ramo mudou. Abra o tutor nele de novo.');
    fixando=true;
    let id;
    try{id=editar(proposta)}finally{fixando=false}
    notify('Mapa atualizado. Ctrl+Z desfaz o conjunto.');
    agendar(id,280,0,null,{direto:true});
   },
   fechar(){edicao=null;if(valido(t)&&!fixando)el('mais').focus({preventScroll:true})}
  });
 }
 el('editar').onclick=()=>abrirEdicao();
 function guardar(){
  const t=turno;
  if(!valido(t)||fixando)return;
  const pai=page().nodes.find(n=>n.id===t.no.id);
  const titulo=t.exibido&&t.exibido.length<=100?t.exibido:t.pergunta.length<=100?t.pergunta:'Revisar · '+(t.eixo?.[0]||pai.title);
  const linhas=[t.pergunta,...t.falas.map(f=>f.de+' — '+f.texto)];
  if(t.exibido!==t.pergunta&&!t.falas.some(f=>f.texto===t.exibido))linhas.push(t.exibido);
  if(t.q)linhas.push(origemTutor(t.q));
  const corpo=`<div role="status">
   <p id="tu-pai" class="origin"></p><p id="tu-novos" hidden></p><p id="tu-aviso" hidden></p>
  </div>
  <label for="tu-titulo">Título do nó</label><input type="text" id="tu-titulo" maxlength="120" required autocomplete="off" aria-describedby="tu-pai tu-novos tu-aviso">
  <label for="tu-nota">Anotação que ficará no mapa</label><textarea id="tu-nota" rows="6" maxlength="16000"></textarea>`;
  let aplicar;
  confirmar('Fixar no mapa',corpo,()=>{
   if(!valido(t)||!page().nodes.includes(pai)){notify('O ramo mudou. Tente novamente.');return}
   fixando=true;
   try{if(!aplicar())return false}finally{fixando=false}
   el('fixar').disabled=true;notify('Nó fixado. Use Ctrl+Z para desfazer.');
   agendar(pai.id,400,t.vez+1);
  },'Adicionar nó');
  $('#tu-titulo').value=titulo.slice(0,120);
  $('#tu-titulo').select();
  $('#tu-nota').value=linhas.join('\n\n').slice(0,16000);
  aplicar=previaFixacao($('#box'),(nome,nota)=>planejar(pai,nome,nota,t.eixo?.[0]||''),plano=>fixar(pai,plano));
 }
 el('novo').onclick=()=>{
  if(!valido(turno)||!permitido())return;
  if(apontando)apontar(false);
  const pai=turno.no;
  pararPedido();mostrarMotor();mostrarPainel();esperaNo=pai.id;forcado=false;
  escrever(pai);
 };
 el('apontar').onclick=()=>{if(valido(turno))apontar(!apontando)};
 el('pista').onclick=()=>{
  if(!valido(turno))return;
  forcado=true;mostrarPainel();
  if(turno.pistas>=2){turno.pistas=0;responderTexto('Pode explicar?',true)}
  else{turno.pistas++;perguntar('pista',true)}
  el('pista').textContent=turno.pistas>=2?'Explicar':turno.pistas?'Pista 2':'Pista';
 };
 el('anterior').onclick=()=>navegar(-1);
 el('seguinte').onclick=()=>navegar(1);
 el('responder').onclick=()=>{
  if(!valido(turno))return;
  mostrarPainel('tentativa');presenca.limpar();
  campo.focus({preventScroll:true});posicionar();
 };
 el('tentativa').onsubmit=e=>{e.preventDefault();responderTexto(campo.value)};
 el('explicar').onclick=()=>responderTexto('Não lembro.',true);
 el('outra').onclick=()=>{
  if(!valido(turno))return;
  if(turno.q)usadas.add(turno.q.id);
  agendar(turno.no.id,0,turno.vez+1);
 };
 el('origem').onclick=()=>{if(valido(turno))turno.q?abrirBanco(turno.tema,'',turno.q.id):agendar(turno.no.id)};
 el('tema').onclick=assunto;
 function detalhe(titulo,conteudo,link){
  mostrarPainel('fonte');
  fonte.querySelector('strong').textContent=titulo;
  fonte.querySelector('p').textContent=conteudo;
  const a=fonte.querySelector('a');a.hidden=!link;
  if(link)a.href=link;else a.removeAttribute('href');
  fonte.scrollTop=0;posicionar();
 }
 el('pdf').onclick=()=>{
  if(!valido(turno))return;
  const hit=turno.fonte;
  if(!hit){abrirPDF();return}
  detalhe(hit.titulo+' · p. '+hit.pagina+(hit.trechoOCR?' · OCR':''),hit.snippet,hit.link);
 };
 el('voltar').onclick=()=>{
  if(!valido(turno)||!turno.perguntaVisivel)return;
  mostrarPainel();escreverBalao(turno,turno.perguntaVisivel);
 };
 el('inteira').onclick=()=>{
  if(!valido(turno))return;
  if(texto.textContent!==turno.exibido)detalhe(turno.rotulo,turno.exibido);
  else detalhe(turno.q?origemTutor(turno.q):'Pergunta',turno.pergunta);
 };
 el('ia').onclick=()=>plano&&problema?perguntar(turno?.pendenteIA||'inicio',true):conectar();
 $('#tu-conexao').onclick=()=>{exibirMenu(false);conectar()};
 ajustes.onclick=()=>exibirMenu(menu.hidden);
 hover.onchange=()=>presenca.limpar();
 function alterarModo(){
  if(!ativo)return;
  const id=turno?.no.id||selecionado()?.id||page().nodes[0].id;
  agendar(id,0,0,null,{priorizar:geral.checked,direto:true});
 }
 ordem.onchange=()=>{geral.checked=true;alterarModo()};
 geral.onchange=alterarModo;
 menu.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==='Escape'){exibirMenu(false);ajustes.focus()}
 };
 document.addEventListener('pointerdown',e=>{
  if(!menu.hidden&&!menu.contains(e.target)&&!ajustes.contains(e.target))exibirMenu(false);
 },true);
 document.addEventListener('visibilitychange',()=>{
  if(!document.hidden&&valido(turno)&&!turno.buscando&&turno.pendenteIA&&plano&&!pedido&&!recolhido&&!problema)perguntar(turno.pendenteIA);
 });
 el('fixar').onclick=guardar;
 el('mais').onclick=el('resumo').onclick=()=>{
  if(apontando){apontar(false);return}
  const mini=caixa.classList.contains('tu-sinal');
  forcado=true;recolhido=false;
  mostrarPainel(!mini&&opcoes.hidden?'opcoes':'');
 };
 el('mini').onclick=recolher;
 caixa.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==='Escape'){
   e.preventDefault();
   if(!el('tentativa').hidden){
    campo.value='';mostrarPainel();el('responder').focus();
   }else if(apontando)apontar(false);
   else if(aberto){mostrarPainel();el('mais').focus()}
   else recolher();
  }
 };
 document.addEventListener('keydown',e=>{
  if(ativo&&apontando&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();apontar(false);board.focus({preventScroll:true});
  }
 },true);
 board.addEventListener('pointerdown',()=>{if(ativo&&turno&&!apontando){forcado=false;mostrarPainel()}});
 botao.onclick=()=>ligar(!ativo,true);
 botao.onkeydown=e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()};
 $('#source-choice').addEventListener('change',atualizarFontes);
 new ResizeObserver(posicionar).observe(caixa);
 editor.addEventListener('input',posicionar);
 editor.addEventListener('blur',()=>{posicionar();requestAnimationFrame(()=>{if(editor.hidden){esperaNo=null;aguardaSelecao?.()}})});
 editor.addEventListener('focus',posicionar);
 window.addEventListener('pagehide',()=>{if(ativo)ligar(false)});
 return {atualizar,posicionar,ligar,focar,apontou,consumiu:presenca.consumiu,observa:()=>ativo};
}

// A prévia e a confirmação usam o mesmo plano. Se o usuário confirma enquanto
// ainda digita, exiba uma mudança de destino antes de gravar qualquer nó.
export function previaFixacao(dialogo,planejar,fixar){
 const campo=k=>dialogo.querySelector('#tu-'+k);
 const titulo=campo('titulo'),nota=campo('nota'),pai=campo('pai'),novos=campo('novos'),aviso=campo('aviso');
 let nome,texto,plano,espera,concluido=false;
 function avisar(msg){
  aviso.hidden=!msg;
  aviso.textContent=msg||'';
 }
 function atualizar(){
  clearTimeout(espera);
  nome=titulo.value.trim();texto=nota.value.trim();
  try{plano=nome?planejar(nome,texto):{error:'Digite um título para o nó.'}}
  catch{plano={error:'Não consegui localizar o ramo. Confira o mapa e tente novamente.'}}
  const ramos=plano.cabeceras||[];
  pai.hidden=!!plano.error;
  pai.textContent=plano.error?'':'O nó ficará em '+plano.destino+'.';
  novos.hidden=!ramos.length;
  novos.textContent=ramos.length?'Ramos a criar · '+ramos.join(' · '):'';
  avisar(plano.error);
 }
 titulo.oninput=nota.oninput=()=>{
  clearTimeout(espera);
  espera=setTimeout(atualizar,180);
 };
 dialogo.addEventListener('close',()=>clearTimeout(espera),{once:true});
 atualizar();
 return ()=>{
  if(concluido)return false;
  clearTimeout(espera);
  if(nome!==titulo.value.trim()||texto!==nota.value.trim()){
   const destino=pai.textContent,ramos=novos.textContent;
   atualizar();
   if(!plano.error&&(destino!==pai.textContent||ramos!==novos.textContent)){
    avisar('O destino ou os ramos mudaram. Confira a prévia antes de adicionar.');
    return false;
   }
  }
  if(plano.error)return false;
  try{concluido=fixar(plano)!==false}catch{concluido=false}
  if(!concluido){
   atualizar();
   if(!plano.error)avisar('O mapa mudou. Confira a nova prévia antes de adicionar.');
  }
  return concluido;
 };
}
