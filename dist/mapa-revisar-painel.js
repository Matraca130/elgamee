import {revisarNoPC,revisaoVinculadaPC} from './mapa-revisao-pc.js';
import {hayDirecto,consultarDirecto} from './mapa-chat-direto.js';
import {consultarConversa} from './mapa-revisao-chatgpt.js';
import {itensDaFicha} from './mapa-revisao-sessao.js';
import {revisarItens} from './mapa-revisao-ia.js?v=gpt-1';
import {resultadoRevisao,falhaRevisao,comPrazo} from './mapa-revisao-estado.js';
import {icon} from './mapa-icones.js';
import {conPlan,prepararRevisaoPlano,ofrecerPlan} from './mapa-plan.js?v=gpt-1';
import {estadoIA,responderIA} from './mapa-chat-ia.js?v=revisao-1';

// Nenhum dado retornado pelo modelo é interpretado como HTML ou como comando.
function elem(tag,texto,classe){
 const el=document.createElement(tag);
 if(classe)el.className=classe;
 if(texto!==undefined)el.textContent=texto;
 return el;
}
function botao(texto,acao,classe){
 const b=elem('button',texto,classe);
 b.type='button';b.onclick=acao;
 return b;
}
const plural=(n,um,varios)=>n+' '+(n===1?um:varios);
const descricao={correto:'Correto',erro:'Erro identificado',duvida:'Conferir',pendente:'Sem avaliação'};

// Mostre apenas o trecho que mudou, com contexto suficiente para conferir a troca.
// O texto integral da proposta fica disponível antes da autorização.
export function diferenca(a,b){
 const x=Array.from(a),y=Array.from(b);
 let inicio=0,fim=0;
 while(inicio<x.length&&inicio<y.length&&x[inicio]===y[inicio])inicio++;
 while(fim<x.length-inicio&&fim<y.length-inicio&&x.at(-fim-1)===y.at(-fim-1))fim++;
 const palavra=s=>/[\p{L}\p{N}]/u.test(s||'');
 while(inicio>0&&palavra(x[inicio-1])&&(palavra(x[inicio])||palavra(y[inicio])))inicio--;
 while(fim>0&&palavra(x[x.length-fim])&&(palavra(x[x.length-fim-1])||palavra(y[y.length-fim-1])))fim--;
 return {antes:(inicio>58?'…':'')+x.slice(Math.max(0,inicio-58),inicio).join(''),
  de:x.slice(inicio,x.length-fim).join(''),para:y.slice(inicio,y.length-fim).join(''),
  depois:x.slice(x.length-fim,x.length-fim+58).join('')+(fim>58?'…':''),
  curto:inicio>58||fim>58};
}
function comparar(pai,original,novo){
 const d=diferenca(original,novo);
 for(const [nome,miolo,tipo] of [['Você escreveu',d.de,'del'],['Sugestão',d.para,'ins']]){
  const texto=elem('div',undefined,'rs-trecho');
  texto.append(elem('small',nome),d.antes,elem(tipo,miolo||'∅'),d.depois);
  pai.append(texto);
 }
 if(d.curto){
  const mais=elem('details');
  mais.append(elem('summary','Ver os dois textos completos'),elem('p',original,'rs-original'),elem('p',novo,'rs-completo'));
  pai.append(mais);
 }
}

// A chave curta evita enviar os identificadores internos do livro ao modelo.
export async function avaliarSessao(itens,opcoes){
 const lista=itens.map((item,i)=>({...item,id:String(i+1),pagina:undefined,no:undefined}));
 const avaliados=await revisarItens(lista,opcoes);
 return avaliados.map((resultado,i)=>({...resultado,item:itens[i]}));
}

export function abrirRevisao({sessao,livro,pagina,alterar,configurar,backup,escopoInicial}){
 const dialog=elem('dialog',undefined,'rs-painel');
 dialog.setAttribute('aria-labelledby','rs-titulo');
 const topo=elem('div',undefined,'rs-topo');
 const fechar=botao('×',()=>dialog.close(),'rs-fechar');
 fechar.setAttribute('aria-label','Fechar revisão');
 const titulo=elem('h2');
 titulo.id='rs-titulo';
 topo.append(titulo,fechar);
 const corpo=elem('div',undefined,'rs-corpo');
 const origem=elem('span','ChatGPT');
 const estatico=!!document.querySelector('meta[name="atlas-progresso-local"]');
 const pc=location.origin==='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site'&&window.top===window;
 const status=elem('div',undefined,'rs-status');
 const cabecalho=elem('div',undefined,'rs-origem');
 const tempo=elem('span');
 tempo.setAttribute('role','timer');
 cabecalho.append(origem,tempo);
 const aviso=elem('div',undefined,'rs-aviso-ia');
 aviso.setAttribute('role','status');
 aviso.setAttribute('aria-atomic','true');
 const sinal=elem('i'),texto=elem('strong'),detalhe=elem('div',undefined,'rs-detalhe');
 aviso.append(sinal,texto,detalhe);
 status.append(cabecalho,aviso);
 const abrir=document.getElementById('rs-abrir');
 function mostrar(tipo,titulo,explicacao=''){
  if(status.dataset.tipo!==tipo){
   status.dataset.tipo=tipo;
   sinal.innerHTML=icon(({ativo:'cycle',sucesso:'check',parcial:'pause',falha:'close',neutro:'note',ativar:'download'})[tipo]);
  }
  if(texto.textContent!==titulo)texto.textContent=titulo;
  if(detalhe.textContent!==explicacao)detalhe.textContent=explicacao;
  if(tipo!=='ativo')tempo.textContent='';
  const problema=['falha','parcial','ativar'].includes(tipo);
  abrir.toggleAttribute('data-alerta',problema);
  abrir.title='Revisar sessão'+(problema?' · '+titulo:'');
  abrir.setAttribute('aria-label',abrir.title);
 }
 const totais=elem('div',undefined,'rs-totais');
 totais.setAttribute('role','status');
 const painel=elem('div',undefined,'rs-lista');
 const rodape=elem('div',undefined,'rs-rodape');
 corpo.append(status,totais,painel);
 dialog.append(topo,corpo,rodape);
 document.body.append(dialog);
 dialog.showModal();
 let controller,avaliacoes=[],escopo='sessao',aplicadas=0;
 function marcar(){
  document.querySelectorAll('#nodes .rs-aviso').forEach(n=>n.classList.remove('rs-aviso'));
  if(!dialog.open)return;
  for(const a of avaliacoes){
   if(a.estado!=='erro'||a.decisao||a.item.pagina!==pagina().id)continue;
   document.getElementById('n-'+a.item.no)?.classList.add('rs-aviso');
  }
 }
 const observer=new MutationObserver(marcar);
 observer.observe(document.getElementById('nodes'),{childList:true});
 dialog.onclose=()=>{
  controller?.abort();observer.disconnect();marcar();dialog.remove();
 };
 dialog.oncancel=()=>controller?.abort();
 function resumo(){
  const n=e=>avaliacoes.filter(a=>a.estado===e).length;
  if(n('pendente')===avaliacoes.length){totais.textContent='';return}
  const partes=[plural(n('erro'),'erro','erros'),plural(n('correto'),'acerto','acertos')];
  if(n('duvida'))partes.push(n('duvida')+' a conferir');
  if(n('pendente'))partes.push(n('pendente')+' sem avaliação');
  if(aplicadas)partes.push(plural(aplicadas,'correção aplicada','correções aplicadas'));
  totais.textContent=partes.join(' · ');
 }
 function cartao(a){
  const {item,estado,motivo,correcao}=a;
  const el=elem('article',undefined,'rs-item rs-'+estado);
  const etiqueta=elem('strong',descricao[estado],'rs-etiqueta');
  el.append(etiqueta,elem('div',item.rotulo+' · '+item.caminho,'rs-caminho'));
  if(correcao)comparar(el,item.texto,correcao);
  else if(item.campo!=='titulo')el.append(elem('div',item.texto,'rs-original'));
  el.append(elem('p',motivo,'rs-motivo'));
  if(estado==='erro'&&correcao){
   const acoes=elem('div',undefined,'rs-acoes');
   const decidir=aceita=>{
    if(a.decisao||!dialog.open||controller?.signal.aborted||!avaliacoes.includes(a))return;
    a.decisao='resolvido';
    try{
     if(aceita){alterar(item,correcao);aplicadas++}
     etiqueta.textContent=aceita?'Correção aplicada':'Original mantido';
     if(!aceita)el.querySelectorAll('.rs-trecho,details').forEach(x=>x.remove());
     el.className='rs-item rs-resolvido';
     acoes.replaceChildren(elem('small',aceita?'Você pode desfazer pelo mapa.':'Nenhuma mudança.'));
    }catch{
     etiqueta.textContent='Item desatualizado';
     acoes.replaceChildren(elem('small','O conteúdo mudou. Revise novamente antes de corrigir.'));
    }
    resumo();marcar();
   };
   const ok=botao('OK',()=>decidir(true),'primary');
   ok.title='Aplicar somente esta correção';
   acoes.append(botao('Manter original',()=>decidir(false)),ok);
   el.append(acoes);
  }else if(estado==='erro'){
   el.append(elem('small','Confira este ponto no mapa. A IA não propôs uma troca de texto segura.'));
  }
  return el;
 }
 function rodapePadrao(){
  const opcao=escopo==='sessao'?'Revisar ficha inteira':'Revisar sessão';
  const reset=botao('Nova sessão',()=>{
   rodape.replaceChildren(elem('span','Zerar apenas a lista desta sessão? Seus mapas serão mantidos.'),
    botao('Cancelar',rodapePadrao),botao('Começar nova sessão',()=>{
     sessao.reiniciar(livro());iniciar('sessao');
    },'primary'));
  });
  rodape.replaceChildren(botao(opcao,()=>iniciar(escopo==='sessao'?'ficha':'sessao')),reset);
 }
 function conteudo(itens){
  const fichas=new Set(itens.map(i=>i.pagina)).size;
  return plural(itens.length,'item','itens')+' em '+plural(fichas,'ficha','fichas');
 }
 function exibir(){
  painel.replaceChildren();resumo();marcar();
  const {tipo,titulo,detalhe}=resultadoRevisao(avaliacoes);
  mostrar(tipo,titulo,detalhe);
  if(tipo!=='sucesso')painel.append(botao('Tentar de novo',()=>iniciar(escopo),'primary'));
  if(tipo!=='falha')painel.append(elem('p','A IA pode errar. Confira cada proposta antes de dar OK.','rs-texto'));
  for(const estado of ['erro','duvida','pendente','correto']){
   const grupo=avaliacoes.filter(a=>a.estado===estado);
   if(!grupo.length)continue;
   const destino=estado==='correto'?elem('details',undefined,'rs-acertos'):painel;
   if(destino!==painel){
    destino.append(elem('summary','Ver o que acertei ('+grupo.length+')'));
    painel.append(destino);
   }
   for(const resultado of grupo)destino.append(cartao(resultado));
  }
  rodapePadrao();
 }
 function oferta(){
  const opcoes=elem('div',undefined,'ap-box rs-plano');
  ofrecerPlan(opcoes,{backup,detener:()=>{},local:!!document.querySelector('meta[name="atlas-progresso-local"]')});
  opcoes.querySelector('summary').textContent='Como instalar o Atlas no computador';
  painel.append(opcoes);
 }
 function conectar(){
  dialog.close();
  configurar({revisao:escopo});
 }
 function escolher(itens){
  if(!itens.length){
   const sessaoVazia=escopo==='sessao';
   mostrar('neutro',sessaoVazia?'Nenhuma edição nesta sessão':'Ficha sem texto',
    sessaoVazia?'Revise a ficha atual ou edite uma palavra para começar.':'Adicione uma palavra ou uma anotação para revisar.');
   painel.append(botao(sessaoVazia?'Revisar ficha inteira':'Revisar sessão',()=>iniciar(sessaoVazia?'ficha':'sessao'),'primary'));
   return;
  }
  mostrar('neutro','Revisar com seu ChatGPT',conteudo(itens)+'. Nenhum texto enviado ainda.');
  const lista=elem('details',undefined,'rs-prever');
  lista.append(elem('summary','Conferir o que será enviado'));
  lista.ontoggle=()=>{
   if(lista.open&&lista.childElementCount===1)for(const item of itens)
    lista.append(elem('p',item.caminho+(item.campo==='titulo'?'':' · '+item.texto)));
  };
  // A sincronização pode mudar o livro entre a prévia e o clique.
  const usar=modo=>iniciar(escopo,modo,false,itens);
  painel.append(lista);
  const outras=elem('details',undefined,'rs-outras');
  outras.append(elem('summary','Outras opções'));
  if(pc){
   const modo=hayDirecto()?'direto':revisaoVinculadaPC()?'vinculado':null;
   if(modo)painel.append(botao('Revisar com o ChatGPT conectado',()=>usar(modo),'primary'),
    elem('p','Ao revisar, você envia os textos e os caminhos acima ao ChatGPT pelo seu plano. Só o seu OK aplica uma correção.','rs-ajuda'));
   else painel.append(botao('Conectar o ChatGPT nesta aba',conectar,'primary'),
    elem('p','Com o Atlas aberto no computador, conecte esta aba. Você decide quando enviar a revisão.','rs-ajuda'));
   outras.append(botao('Confirmar revisão em outra janela do Atlas',()=>usar('pc')));
  }
  const opcoes=pc?outras:painel;
  opcoes.append(botao(pc?'Revisar pela conversa no ChatGPT':'Revisar com ChatGPT',()=>usar(estatico?'manual':'conversa'),pc?'rs-repetir':'primary'));
  opcoes.append(elem('p',estatico?'Envie o texto no ChatGPT e cole a resposta aqui.':
   'Envie a mensagem na sua conversa do ChatGPT. O complemento Lóbulo hepático substitui a última consulta salva e traz a resposta para cá.','rs-ajuda'));
  if(!estatico)outras.append(botao('Copiar para o ChatGPT sem complemento',()=>usar('manual')));
  outras.append(botao('Usar a IA do navegador',()=>usar('navegador')));
  painel.append(outras);
  oferta();
  rodapePadrao();
 }
 async function iniciar(tipo,modo=conPlan?'plano':'escolher',baixar=false,previa){
  controller?.abort();
  controller=new AbortController();
  const {signal}=controller;
  escopo=tipo;avaliacoes=[];aplicadas=0;marcar();
  const itens=previa??(tipo==='sessao'?sessao.itens(livro()):itensDaFicha(pagina()));
  const vazio=tipo==='sessao'?'Nenhuma edição nesta sessão.':'Nenhum texto nesta ficha.';
  titulo.textContent=tipo==='sessao'?'Revisão da sessão':'Revisão da ficha';
  corpo.scrollTop=0;painel.replaceChildren();rodape.replaceChildren();totais.textContent='';
  const conversa=modo==='conversa'||modo==='manual';
  const direto=modo==='direto',vinculado=modo==='vinculado';
  const peloPC=modo==='pc'||vinculado;
  origem.textContent=modo==='navegador'?'IA do navegador':direto?'ChatGPT · Nesta aba':conPlan||peloPC?'ChatGPT · Computador':conversa?'ChatGPT · Conversa':'ChatGPT';
  if(!conPlan&&(modo==='escolher'||!itens.length)){escolher(itens);return}
  const barra=elem('progress');
  barra.max=itens.length||1;
  barra.setAttribute('aria-label','Itens avaliados');
  painel.append(barra);
  rodape.append(botao('Cancelar revisão',()=>conPlan?dialog.close():iniciar(tipo)));
  const inicio=Date.now();
  let atividade=inicio,fase='',avaliados=0;
  function atualizar(){
   if(signal.aborted||!dialog.open)return;
   const agora=Date.now(),pausa=Math.floor((agora-atividade)/1000);
   const espera=pausa>=20&&!fase.startsWith('Confirme');
   const dados=itens.length?avaliados+' de '+itens.length+(itens.length===1?' item avaliado':' itens avaliados'):'';
   mostrar('ativo',espera?'A IA está demorando':fase,espera?'Sem atividade há pelo menos 20 segundos. Você pode aguardar ou cancelar.':dados);
   tempo.textContent=Math.floor((agora-inicio)/1000)+' s';
  }
  function progresso(etapa){
   const mudou=fase!==etapa;
   fase=etapa;atividade=Date.now();
   if(mudou)atualizar();
  }
  const contar=n=>{avaliados=n;barra.value=n;if(!conversa)atualizar()};
  const finalizar=resultados=>{
   if(signal.aborted||!dialog.open)return;
   corpo.scrollTop=0;avaliacoes=resultados;exibir();
  };
  const relogio=conversa?null:setInterval(atualizar,1000);
  try{
   if(conversa){
    const area=elem('div');
    painel.append(area);
    let manual=modo==='manual';
    const consultar=pedido=>consultarConversa(pedido,{area,manual,avisar:mostrar,usarManual:()=>{manual=true}});
    finalizar(await avaliarSessao(itens,{consultar,signal,conversa:true,progresso:contar}));
    return;
   }
   const indicarModelo=modelo=>{if(modelo)origem.textContent='ChatGPT · '+modelo};
   if(peloPC){
    const estado=(msg,modelo)=>{indicarModelo(modelo);progresso(msg)};
    finalizar(await revisarNoPC(itens,{signal,estado,progresso:contar,vinculado}));
    return;
   }
   progresso(conPlan||direto?'Verificando o ChatGPT…':'Verificando disponibilidade…');
   let plano,estado;
   if(conPlan){
    plano=await comPrazo(signal,s=>prepararRevisaoPlano(s),30000);
    if(signal.aborted||!dialog.open)return;
    indicarModelo(plano.modelo);
   }else if(direto){
    plano=({pergunta,contexto,signal,parcial})=>consultarDirecto({pregunta:pergunta,contexto,revisao:true,signal,parcial});
   }else{
    estado=await comPrazo(signal,()=>estadoIA(),30000);
    if(signal.aborted||!dialog.open)return;
    if(estado==='unavailable'||estado==='downloadable'&&!baixar){
     const ativar=estado==='downloadable';
     mostrar(ativar?'ativar':'falha',ativar?'Ativação necessária':'IA indisponível neste navegador',
      (itens.length?'Revisão não iniciada. ':'')+(ativar?'Baixe o modelo para revisar aqui. A primeira instalação pode ocupar vários GB.':'Volte às opções para usar o ChatGPT.'));
     painel.replaceChildren(elem('p',itens.length?conteudo(itens)+' sem avaliação.':vazio,'rs-texto'));
     if(ativar)painel.append(botao('Ativar IA do navegador',()=>iniciar(tipo,modo,true,itens),'rs-repetir'));
     painel.append(botao('Voltar ao ChatGPT',()=>iniciar(tipo),'primary'));
     rodapePadrao();return;
    }
   }
   if(signal.aborted||!dialog.open)return;
   if(!itens.length){
    const condicao=conPlan?'ChatGPT conectado':estado==='downloading'?'Download em andamento':'IA disponível';
    mostrar('neutro',condicao,vazio+' Nenhum texto foi enviado à IA.');
    painel.replaceChildren(elem('p','Edite uma palavra, uma anotação ou uma explicação. Você também pode revisar a ficha atual.'));
    painel.append(botao(tipo==='sessao'?'Revisar ficha inteira':'Revisar sessão',()=>iniciar(tipo==='sessao'?'ficha':'sessao'),'primary'));
    if(!conPlan)oferta();
    rodape.replaceChildren();return;
   }
   painel.append(elem('p',conteudo(itens)+'. Só o seu OK aplica uma correção.','rs-texto'));
   const consultar=({pergunta,contexto})=>comPrazo(signal,(s,renovar)=>{
    progresso('Aguardando resposta…');
    const indicar=etapa=>{
     if(s.aborted)return;
     renovar();progresso(etapa);
    };
    const parcial=()=>indicar('Recebendo resposta…');
    if(plano)return plano({pergunta,contexto,signal:s,parcial});
    return responderIA({pregunta:pergunta,contexto,signal:s,revisao:true,descargar:baixar,parcial,
     progreso:p=>indicar(p<100?'Baixando a IA · '+p+'%':'Preparando a IA…')});
   });
   finalizar(await avaliarSessao(itens,{consultar,signal,pequeno:!plano,progresso:contar}));
  }catch(e){
   if(signal.aborted||!dialog.open)return;
   const falha=peloPC||direto||conversa?
    {tipo:'falha',titulo:peloPC?'Revisão pelo computador interrompida':'Revisão interrompida',detalhe:e.message}:
    falhaRevisao(e,conPlan);
   mostrar(falha.tipo,falha.titulo,falha.detalhe);
   painel.replaceChildren(elem('p',itens.length?conteudo(itens)+' sem avaliação.':vazio,'rs-texto'));
   if(direto&&!hayDirecto()||vinculado&&!revisaoVinculadaPC())painel.append(botao('Reconectar esta aba',conectar,'primary'));
   else if(falha.conectar)painel.append(botao('Conectar ChatGPT',conectar,'primary'));
   else painel.append(botao('Tentar de novo',()=>iniciar(tipo,modo,baixar,itens),'primary'));
   if(!conPlan)painel.append(botao('Voltar às opções de revisão',()=>iniciar(tipo),'rs-link'));
   if(modo==='pc')oferta();
   rodapePadrao();
  }finally{clearInterval(relogio)}
 }
 void iniciar(escopoInicial==='ficha'?'ficha':'sessao');
 return dialog;
}
