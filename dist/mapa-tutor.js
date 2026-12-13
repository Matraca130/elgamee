import {icon} from './mapa-icones.js';
import {posicaoTutor,perguntaDoNo,resumoNo,previstoComoResposta,retornoDoNo,ramoDaPergunta} from './mapa-tutor-nos.js';
export {posicaoTutor};
import {cargarPreguntas,nombreTema,secciones} from './mapa-preguntas-indice.js';
import {registroPreguntas} from './mapa-preguntas-progreso.js';
import {conPlan,prepararConsultaPlano,sitioAtlas} from './mapa-plan.js?v=gpt-1';
import {hayDirecto,consultarDirecto} from './mapa-chat-direto.js';
import {tutorNoPC} from './mapa-revisao-pc.js';
import {estadoIA,responderIA} from './mapa-chat-ia.js?v=revisao-1';
import {comPrazo} from './mapa-revisao-estado.js';
import {tituloPDF,lacunaPDF,temaTutor,lerMudanca,escolherPergunta,origemTutor,perguntaLivre,pistaTutor,fonteTutor,consultaTutor} from './mapa-tutor-estudo.js';

export function tutorMapa({board,page,selecionado,vista,docs,conectado,abrirPDF,abrirBanco,configurar,confirmar,planejar,fixar,escrever,permitido,notify}){
 const $=s=>document.querySelector(s),botao=$('#tutor-toggle'),editor=$('#map-title-editor');
 const caixa=document.createElement('aside');
 caixa.id='tutor-mapa';caixa.hidden=true;caixa.setAttribute('aria-label','Nó temporário do tutor');
 caixa.lang='pt-BR';
 caixa.innerHTML=`
  <div class="tu-linha">
   <button class="tu-resumo" aria-expanded="false" aria-controls="tu-acoes">${icon('spark')}<span aria-live="polite" dir="auto"></span></button>
   <button class="tu-mini" aria-label="Recolher pergunta" title="Recolher pergunta">${icon('close')}</button>
  </div>
  <div id="tu-acoes" hidden>
   <button class="tu-novo" aria-label="Responder com um novo nó" title="Escrever uma resposta no ramo · Enter salva o nó">${icon('plus')}Nó</button>
   <button class="tu-apontar" title="Responder apontando para um nó existente" aria-pressed="false">Apontar</button>
   <button class="tu-pista">Pista</button>
   <button class="tu-mais" aria-label="Mais opções do tutor" aria-expanded="false" aria-controls="tu-opcoes" title="Outra questão, fontes, fixar e IA">${icon('more')}</button>
  </div>
  <div id="tu-opcoes" hidden>
   <div class="tu-atalhos">
    <button class="tu-outra">${icon('cycle')}Outra</button>
    <button class="tu-fixar" aria-haspopup="dialog">${icon('plus')}Fixar no mapa</button>
   </div>
   <button class="tu-voltar" hidden>Rever pergunta</button>
   <button class="tu-inteira">Ler por inteiro</button>
   <button class="tu-origem" aria-haspopup="dialog"></button>
   <button class="tu-pdf">${icon('book')}<span></span></button>
   <button class="tu-tema" aria-label="Escolher assunto do tutor" title="Escolher assunto"></button>
   <div class="tu-status"><span role="status"></span><button class="tu-ia"></button></div>
  </div>
  <div class="tu-fonte" hidden><strong></strong><p dir="auto"></p><a target="_blank" rel="noopener noreferrer">Abrir página no PDF</a></div>`;
 const obter=s=>caixa.querySelector(s),el=k=>obter('.tu-'+k);
 const painel=obter('#tu-acoes'),opcoes=obter('#tu-opcoes'),fonte=el('fonte'),texto=el('resumo').querySelector('span');
 const fio=document.createElementNS('http://www.w3.org/2000/svg','svg');
 fio.id='tutor-fio';fio.setAttribute('aria-hidden','true');
 fio.innerHTML='<path/><circle r="3"/>';
 board.after(fio,caixa);
 const podePC=!conPlan&&window.location.origin===sitioAtlas&&window.top===window;
 let ativo=false,anterior,turno,aguarda,pedido,timer,quadro,plano,sessao,browser=false;
 let temaManual='',recolhido=false,fixando=false,versao=0,geracao=0,observador,localPronto;
 let apontando=false,forcado=false,aberto=false,manual=false,fecho,foco,esperaNo,anteriorEl,aguardaSelecao;
 const marcacao=(alvo)=>{
  if(anteriorEl===alvo)return;
  anteriorEl?.classList.remove('tu-alvo');
  anteriorEl=alvo;
  alvo?.classList.add('tu-alvo');
 };
 const usadas=new Set();
 const valido=t=>ativo&&t&&turno===t&&page().id===t.pagina&&page().nodes.some(n=>n.id===t.no.id&&n.title===t.titulo);
 const status=s=>{el('status').querySelector('span').textContent=s};
 const motor=()=>plano?'ChatGPT':browser?'IA do navegador':'Banco local';
 function mostrarMotor(texto){
  status(texto||motor());
  caixa.classList.toggle('tu-pensando',!!pedido);
  botao.title=ativo?'Desligar tutor · '+(texto||motor()):'Ativar tutor';
  el('ia').textContent=sessao?(plano?'Desconectar':'Cancelar'):conPlan||podePC?'Usar ChatGPT':'Opções de IA';
 }
 function pararPedido(){
  pedido?.abort();pedido=null;caixa.classList.remove('tu-pensando');
 }
 function desconectar(){
  pararPedido();sessao?.abort();sessao=plano=null;mostrarMotor();
 }
 function limpar(){
  clearTimeout(timer);aguarda?.abort();aguarda=null;pararPedido();
  versao++;turno=null;caixa.hidden=true;fio.style.display='none';
  clearTimeout(fecho);clearTimeout(foco);marcacao(null);
  esperaNo=null;aguardaSelecao=null;apontando=false;forcado=false;aberto=false;manual=false;
  board.classList.remove('tu-apontando');
  el('apontar').setAttribute('aria-pressed','false');
  el('apontar').textContent='Apontar';
  el('resumo').setAttribute('aria-expanded','false');
  el('mais').setAttribute('aria-expanded','false');
  painel.hidden=opcoes.hidden=fonte.hidden=true;
  caixa.classList.remove('tu-sinal','tu-escolha','tu-retorno');
  texto.textContent='';
  for(const item of ['origem','tema'])el(item).textContent='';
  fonte.querySelector('p').textContent='';fonte.querySelector('strong').textContent='';
  fonte.querySelector('a').removeAttribute('href');
 }
 function ligar(on){
  ativo=on;const g=++geracao;
  limpar();desconectar();anterior=undefined;browser=false;recolhido=false;temaManual='';usadas.clear();
  observador?.disconnect();
  botao.setAttribute('aria-pressed',String(on));
  botao.title=on?'Desligar tutor':'Ativar tutor';
  if(!on){notify('Tutor desligado.');return}
  observador??=new MutationObserver(atualizarFontes);
  observador.observe($('#source-choice'),{childList:true});
  localPronto=estadoIA().then(x=>{
   if(g!==geracao||!ativo)return;
   browser=x==='available';
   if(!sessao&&!pedido)mostrarMotor();
  });
  atualizar();
 }
 function escreverBalao(t,s,rotulo='Pergunta'){
  if(!valido(t))return;
  t.exibido=s;t.rotulo=rotulo;
  if(rotulo==='Pergunta')t.perguntaVisivel=s;
  if(!apontando)texto.textContent=resumoNo(s);
  el('resumo').title=rotulo+' · '+t.titulo+' · Toque para interagir';
  el('voltar').hidden=!t.perguntaVisivel||s===t.perguntaVisivel;
  el('inteira').hidden=texto.textContent===s&&t.pergunta===s;
  el('inteira').textContent=texto.textContent!==s?'Ler por inteiro':t.lacuna?'Ver lacuna no trecho':'Ver enunciado';
  caixa.classList.toggle('tu-retorno',rotulo!=='Pergunta');
  posicionar();
 }
 function opcoesVisiveis(sim){
  opcoes.hidden=!sim;fonte.hidden=true;
  el('mais').setAttribute('aria-expanded',String(sim));
  posicionar();
 }
 function acoes(sim,fixo=false){
  if(apontando)return;
  clearTimeout(fecho);
  aberto=sim;manual=fixo&&sim;
  painel.hidden=!sim;
  if(!sim){forcado=false;opcoesVisiveis(false)}
  el('resumo').setAttribute('aria-expanded',String(sim));
  posicionar();
 }
 function apontar(sim){
  if(!turno)return;
  apontando=sim;
  board.classList.toggle('tu-apontando',sim);
  caixa.classList.toggle('tu-escolha',sim);
  el('apontar').setAttribute('aria-pressed',String(sim));
  el('apontar').textContent=sim?'Cancelar':'Apontar';
  texto.textContent=sim?'Qual nó responde? Toque nele.':resumoNo(turno.exibido);
  if(sim){pararPedido();mostrarMotor();manual=true;opcoesVisiveis(false)}
  else acoes(false);
 }
 function recolher(){
  apontar(false);recolhido=true;forcado=false;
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
  if(!ativo||caixa.hidden||quadro)return;
  quadro=requestAnimationFrame(()=>{
   quadro=null;
   if(!ativo||caixa.hidden||!turno)return;
   const {graph,view,frame}=vista(),w=Math.min(frame.w,board.clientWidth),h=board.clientHeight;
   const ancora=graph.map.get(turno.no.id),area=board.getBoundingClientRect();
   const topo=Math.max(7,frame.top),fim=Math.max(topo+44,h-Math.min(frame.bottom,Math.round(h*.19)));
   const local=r=>({left:r.left-area.left,top:r.top-area.top,right:r.right-area.left,bottom:r.bottom-area.top});
   const a=ancora?.el?.isConnected?local(ancora.el.getBoundingClientRect()):null;
   const liberado=permitido();
   if(!liberado&&apontando)apontar(false);
   const visivel=a&&a.left<w&&a.right>0&&a.top<fim&&a.bottom>topo&&liberado&&!board.classList.contains('dragging');
   marcacao(visivel?ancora.el:null);
   caixa.style.visibility=visivel?'visible':'hidden';fio.style.display=visivel?'block':'none';
   if(!visivel)return;
   const outros=[];
   for(const q of graph.visible){
    const b=q.box;if(!b||q===ancora)continue;
    outros.push({left:view.x+b.l*view.z-7,right:view.x+b.r*view.z+7,top:view.y+b.t*view.z-7,bottom:view.y+b.b*view.z+7});
   }
   for(const item of [editor,$('#selection'),$('#atajos-nodo'),$('#mini'),$('#ba-botao'),$('#pl-nuevo'),$('#guia-pdf'),$('#teclas-nodo')]){
    if(!item||item.hidden||!item.offsetHeight)continue;
    const r=local(item.getBoundingClientRect());outros.push(r,r,r);
   }
   const centro={left:w*.40,right:w*.60,top:frame.cy-84,bottom:frame.cy+84};
   const limites={left:7,right:w-7,top:topo,bottom:fim,centro};
   const sinal=!apontando&&(recolhido||(!editor.hidden&&(editor.value.trim()||w<670)&&!aberto&&!esperaNo));
   const alvo={left:a.left-6,right:a.right+6,top:a.top-13,bottom:a.bottom+7};
   // Meça a versão aberta só se preciso. O botão de retorno nunca se solta
   // da palavra, mesmo com um mapa muito cheio ou no modo de edição.
   const media=matchMedia('(pointer:coarse)').matches;
   const base=Math.min(226,w-14);
   const natural=caixa.classList.contains('tu-sinal')?76:caixa.offsetHeight;
   const altura=Math.max(38,Math.min(natural+(!aberto&&!sinal?(media?46:37):0),fim-topo));
   const pos=posicaoTutor(alvo,sinal?32:base,sinal?32:altura,limites,outros,aberto||forcado||apontando);
   const mini=!!(sinal||pos.compacto);
   caixa.classList.toggle('tu-sinal',mini);
   if(mini)el('resumo').setAttribute('aria-label','Ver pergunta sobre '+turno.titulo);
   else el('resumo').removeAttribute('aria-label');
   caixa.style.maxHeight=(fim-topo)+'px';
   caixa.style.left=pos.left+'px';caixa.style.top=pos.top+'px';
   desenharFio(a,pos.left,pos.top,caixa.offsetWidth,caixa.offsetHeight);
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
  if(!ativo||fixando)return;
  clearTimeout(foco);aguardaSelecao=null;
  if(apontando&&apontou(page().nodes.find(o=>o.id===id)))return;
  if(!id){if(turno)acoes(false);return}
  if(id===turno?.no.id){recolhido=false;posicionar();return}
  const p=page().id;
  const escolher=()=>{
   if(!ativo||page().id!==p||selecionado()?.id!==id||!permitido()||document.querySelector('dialog[open]'))return;
   if(!editor.hidden){aguardaSelecao=escolher;return}
   aguardaSelecao=null;recolhido=false;agendar(id,0,0,null,true);
  };
  foco=setTimeout(escolher,370);
 }
 function responderNo(n){
  const t=turno;
  if(!valido(t))return;
  const dados={...t,escopo:t.titulo,anterior:{tema:t.tema,no:t.titulo,pergunta:(t.perguntaVisivel||t.pergunta).slice(0,300)},no:n,titulo:n.title,respondido:true,
   falas:[...t.falas.slice(-5),{de:'Você',texto:[n.title,n.note].filter(Boolean).join(' — ').slice(0,650)}]};
  limpar();turno=dados;recolhido=false;
  caixa.hidden=false;caixa.style.visibility='hidden';
  referencias(dados);
  escreverBalao(dados,retornoDoNo(dados,n),'Para pensar');
  mostrarMotor();
  buscarFonte(dados).then(ok=>{
   if(ok&&valido(dados)&&!document.hidden&&!recolhido&&dados.falas.at(-1)?.de==='Você')perguntar('resposta');
  });
 }
 function atualizar(){
  if(!ativo)return;
  const {estado,trocou,no}=lerMudanca(page(),anterior,selecionado()?.id);
  anterior=estado;
  if(trocou){temaManual='';usadas.clear();recolhido=false}
  if(!no||fixando){
   if(turno)turno.no=page().nodes.find(n=>n.id===turno.no.id)||turno.no;
   posicionar();return;
  }
  recolhido=false;
  if(!trocou&&valido(turno)&&previstoComoResposta(turno,no,!!esperaNo&&esperaNo===no.parent)){
   responderNo(no);return;
  }
  const contexto=!trocou&&turno?.no.parent&&no.parent&&(turno.no.id===no.parent||turno.no.parent===no.parent||turno.no.id===no.id)?
   {tema:turno.tema,no:turno.titulo,pergunta:turno.pergunta.slice(0,300),troca:turno.falas.slice(-2).map(f=>[f.de,f.texto.slice(0,300)])}:null;
  agendar(no.id,trocou?100:1050,0,contexto);
 }
 function agendar(id,atraso=0,vez=0,contexto=null,leitura=false){
  limpar();
  const v=versao;
  const seguir=()=>{
   if(!ativo||versao!==v)return;
   // A edição seguinte pode já ter aberto um campo vazio com Enter ou Tab.
   if(document.hidden||(!editor.hidden&&editor.value.trim())||document.querySelector('dialog[open]')){
    timer=setTimeout(seguir,400);return;
   }
   const p=page(),no=p.nodes.find(n=>n.id===id)||p.nodes[0];
   mostrar(p,no,v,vez,contexto,leitura);
  };
  timer=setTimeout(seguir,atraso);
 }
 function atualizarFontes(){
  if(!ativo||!turno)return;
  const t=turno;
  pararPedido();
  t.falas=[];t.anterior=undefined;t.pistas=0;t.respondido=false;
  referencias(t);escreverBalao(t,perguntaDoNo(t));
  buscarFonte(t).then(ok=>{if(ok&&valido(t)&&!t.falas.length&&!document.hidden&&!recolhido)perguntar('inicio')});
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
 async function mostrar(p,no,v,vez,contexto,leitura){
  const tema=temaManual==='-'?'':temaManual||temaTutor(p,no);
  let banco=[],falhou=false,local;
  if(tema)try{banco=await cargarPreguntas()}catch{falhou=true}
  if(!ativo||v!==versao||page().id!==p.id)return;
  try{local=window.localStorage}catch{}
  const params={p,no,tema,banco,usadas,marca:registroPreguntas(local).marca};
  let opcao=escolherPergunta(params);
  if(!opcao.q&&opcao.total){usadas.clear();opcao=escolherPergunta(params)}
  const {q}=opcao;
  if(!no.parent&&!selecionado()&&!leitura&&!vez){
   const {graph}=vista();
   no=ramoDaPergunta(p,opcao,id=>graph.map.get(id)?.el?.isConnected);
  }
  if(q&&!leitura)usadas.add(q.id);
  const t=turno={...opcao,no,falhou,anterior:contexto?.tema===tema?contexto:undefined,pagina:p.id,titulo:no.title,tema,vez,pergunta:q?.pregunta||perguntaLivre(no,vez),falas:[],pistas:0};
  referencias(t);caixa.hidden=false;caixa.style.visibility='hidden';caixa.scrollTop=0;
  escreverBalao(t,perguntaDoNo(t));mostrarMotor();
  const atual=await buscarFonte(t);
  await localPronto;
  if(atual&&!leitura&&valido(t)&&!t.falas.length&&!document.hidden&&!recolhido)perguntar('inicio');
 }
 function fala(t,de,texto){
  if(!valido(t))return;
  t.falas.push({de,texto});
  escreverBalao(t,texto,de);
 }
 async function perguntar(acao){
  const t=turno;if(!valido(t)||apontando||esperaNo)return;
  pararPedido();
  const ajuda=()=>{
   if(acao==='pista')fala(t,'Pista',pistaTutor(t,t.pistas-1));
   if(acao==='resposta'&&t.respondido)fala(t,'Para pensar',retornoDoNo(t,t.no));
  };
  if(!plano&&!browser){ajuda();return}
  const job=pedido=new AbortController(),modo=motor();
  mostrarMotor(modo+'…');
  try{
   const dados=consultaTutor(page(),t.no,t,acao);
   const texto=await comPrazo(job.signal,signal=>plano?plano({...dados,acao,signal}):
    responderIA({pregunta:dados.pergunta,contexto:dados.contexto,signal}),80000);
   if(!valido(t)||job.signal.aborted)return;
   const curto=texto.trim().slice(0,800);
   if(!curto)throw Error();
   // A consigna e a fonte permanecem imutáveis. O texto gerado fica identificado à parte.
   if(acao==='inicio')t.perguntaVisivel=curto;
   fala(t,modo,curto);
   mostrarMotor();
  }catch(e){
   if(!valido(t)||job.signal.aborted)return;
   if(plano)desconectar();else browser=false;
   ajuda();mostrarMotor(modo+' indisponível · Banco local');
  }finally{if(pedido===job){pedido=null;caixa.classList.remove('tu-pensando')}}
 }
 async function conectar(){
  if(sessao){desconectar();return}
  if(!conPlan&&!podePC){configurar();return}
  const direto=podePC&&hayDirecto();
  if((conPlan||direto)&&!confirm('Usar o ChatGPT enquanto o Tutor estiver ligado nesta aba? A cada pausa depois de editar, o Atlas envia à OpenAI o tema, o ramo editado, a questão, a conversa e um trecho do PDF relacionado, se houver. As consultas usam os limites do seu plano.'))return;
  const atual=sessao=new AbortController();
  const pronto=fn=>{
   if(!ativo||atual.signal.aborted)return;
   plano=fn;mostrarMotor();
   if(valido(turno))perguntar('inicio');
  };
  mostrarMotor('Conectando…');
  try{
   if(conPlan)pronto(await prepararConsultaPlano(atual.signal));
   else if(direto)pronto(({pergunta,contexto,signal})=>consultarDirecto({pregunta:pergunta,contexto,anterior:'',signal,parcial:()=>{}}));
   else await tutorNoPC({signal:atual.signal,estado:msg=>{if(!atual.signal.aborted)mostrarMotor(msg)},pronto});
  }catch(e){
   if(atual.signal.aborted)return;
   desconectar();mostrarMotor(e.message||'ChatGPT indisponível');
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
  pararPedido();mostrarMotor();acoes(false);esperaNo=pai.id;forcado=false;
  escrever(pai);
 };
 el('apontar').onclick=()=>{if(valido(turno))apontar(!apontando)};
 el('pista').onclick=()=>{
  if(!valido(turno))return;
  acoes(true,true);opcoesVisiveis(false);
  const gabarito=turno.q?.respuesta||turno.lacuna?.palavra;
  if(turno.pistas>=2&&gabarito){
   pararPedido();mostrarMotor();fala(turno,turno.lacuna?'Termo do PDF':'Gabarito do banco',gabarito);turno.pistas=0;
  }else{
   turno.pistas++;perguntar('pista');
  }
  el('pista').textContent=turno.pistas>=2&&gabarito?'Gabarito':turno.pistas?'Pista 2':'Pista';
 };
 el('outra').onclick=()=>{
  if(!valido(turno))return;
  if(turno.q)usadas.add(turno.q.id);
  agendar(turno.no.id,0,turno.vez+1);
 };
 el('origem').onclick=()=>{if(valido(turno))turno.q?abrirBanco(turno.tema,'',turno.q.id):agendar(turno.no.id)};
 el('tema').onclick=assunto;
 function detalhe(titulo,conteudo,link){
  opcoesVisiveis(false);
  fonte.hidden=false;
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
  opcoesVisiveis(false);escreverBalao(turno,turno.perguntaVisivel);
 };
 el('inteira').onclick=()=>{
  if(!valido(turno))return;
  if(texto.textContent!==turno.exibido)detalhe(turno.rotulo,turno.exibido);
  else detalhe(turno.q?origemTutor(turno.q):'Pergunta',turno.pergunta);
 };
 el('ia').onclick=conectar;
 el('fixar').onclick=guardar;
 el('mais').onclick=()=>{acoes(true,true);opcoesVisiveis(opcoes.hidden)};
 el('resumo').onclick=()=>{
  if(apontando){apontar(false);return}
  if(manual){acoes(false);return}
  forcado=true;recolhido=false;acoes(true,true);
 };
 el('mini').onclick=recolher;
 caixa.onpointerenter=e=>{
  clearTimeout(fecho);
  if(e.pointerType==='mouse'&&!aberto&&!caixa.classList.contains('tu-sinal')&&editor.hidden)acoes(true);
 };
 caixa.onpointerleave=()=>{
  if(!manual&&!apontando&&!caixa.contains(document.activeElement))fecho=setTimeout(()=>acoes(false),230);
 };
 caixa.addEventListener('focusout',e=>{
  if(!caixa.contains(e.relatedTarget)&&!apontando&&!manual)acoes(false);
 });
 caixa.onkeydown=e=>{
  e.stopPropagation();
  if(e.key==='Escape'){e.preventDefault();if(apontando)apontar(false);else recolher()}
 };
 document.addEventListener('keydown',e=>{
  if(ativo&&apontando&&e.key==='Escape'){
   e.preventDefault();e.stopPropagation();apontar(false);board.focus({preventScroll:true});
  }
 },true);
 board.addEventListener('pointerdown',()=>{if(ativo&&turno&&!apontando){forcado=false;acoes(false)}});
 botao.onclick=()=>ligar(!ativo);
 botao.onkeydown=e=>{if(e.key===' '||e.key==='Enter')e.stopPropagation()};
 $('#source-choice').addEventListener('change',atualizarFontes);
 new ResizeObserver(posicionar).observe(caixa);
 editor.addEventListener('input',posicionar);
 editor.addEventListener('blur',()=>{posicionar();requestAnimationFrame(()=>{if(editor.hidden){esperaNo=null;aguardaSelecao?.()}})});
 editor.addEventListener('focus',posicionar);
 window.addEventListener('pagehide',()=>{if(ativo)ligar(false)});
 return {atualizar,posicionar,ligar,focar,apontou};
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
