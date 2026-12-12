import {itensDaFicha} from './mapa-revisao-sessao.js';
import {revisarItens} from './mapa-revisao-ia.js';
import {conPlan,prepararRevisaoPlano,ofrecerPlan} from './mapa-plan.js?v=revisao-1';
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

export function abrirRevisao({sessao,livro,pagina,alterar,configurar,backup}){
 const dialog=elem('dialog',undefined,'rs-painel');
 dialog.setAttribute('aria-label','Revisão da sessão');
 const topo=elem('div',undefined,'rs-topo');
 const fechar=botao('×',()=>dialog.close(),'rs-fechar');
 fechar.setAttribute('aria-label','Fechar revisão');
 topo.append(elem('h2','Revisão da sessão'),fechar);
 const corpo=elem('div',undefined,'rs-corpo');
 const status=elem('div','','rs-status');
 status.setAttribute('role','status');
 const painel=elem('div',undefined,'rs-lista');
 const rodape=elem('div',undefined,'rs-rodape');
 corpo.append(status,painel);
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
  const partes=[plural(n('erro'),'erro','erros'),plural(n('correto'),'acerto','acertos')];
  if(n('duvida'))partes.push(n('duvida')+' a conferir');
  if(n('pendente'))partes.push(n('pendente')+' sem avaliação');
  if(aplicadas)partes.push(plural(aplicadas,'correção aplicada','correções aplicadas'));
  status.textContent=partes.join(' · ');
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
 function exibir(itens){
  painel.replaceChildren();resumo();marcar();
  painel.append(elem('p',(conPlan?'ChatGPT':'IA do navegador')+' · '+conteudo(itens)+'. A revisão pode errar. Confira cada proposta antes de dar OK.','rs-texto'));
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
  if(avaliacoes.some(a=>a.estado==='pendente'))painel.append(botao('Tentar de novo',()=>iniciar(escopo)));
  if(!conPlan)oferta();
  rodapePadrao();
 }
 function oferta(){
  const opcoes=elem('div',undefined,'ap-box rs-plano');
  ofrecerPlan(opcoes,{backup,detener:()=>{},local:!!document.querySelector('meta[name="atlas-progresso-local"]')});
  opcoes.querySelector('summary').textContent='Usar meu ChatGPT no computador';
  painel.append(opcoes);
 }
 async function iniciar(tipo,baixar=false){
  controller?.abort();
  controller=new AbortController();
  const {signal}=controller;
  escopo=tipo;avaliacoes=[];aplicadas=0;marcar();
  const itens=tipo==='sessao'?sessao.itens(livro()):itensDaFicha(pagina());
  topo.querySelector('h2').textContent=tipo==='sessao'?'Revisão da sessão':'Revisão da ficha';
  corpo.scrollTop=0;painel.replaceChildren();rodape.replaceChildren();
  if(!itens.length){
   status.textContent='Nenhuma edição nesta sessão';
   painel.append(elem('p','Edite uma palavra, uma anotação ou uma explicação. Você também pode revisar a ficha que já estava pronta.'));
   painel.append(botao('Revisar ficha inteira',()=>iniciar('ficha'),'primary'));
   if(!conPlan)oferta();
   return;
  }
  status.textContent='Revisando '+conteudo(itens)+'…';
  const barra=elem('progress');barra.max=itens.length;barra.value=0;
  barra.setAttribute('aria-label','Progresso da revisão');
  painel.append(barra,elem('p',conPlan?'Consultando o ChatGPT com seu plano. As sugestões só serão aplicadas com seu OK.':'Verificando a IA disponível neste navegador…','rs-texto'));
  rodape.append(botao('Cancelar revisão',()=>dialog.close()));
  try{
   let consultar;
   if(conPlan)consultar=await prepararRevisaoPlano(signal);
   else{
    const estado=await estadoIA();
    if(signal.aborted)return;
    if(estado==='unavailable'||estado==='downloadable'&&!baixar){
     status.textContent='Revisão ainda não realizada';
     painel.replaceChildren(elem('p',conteudo(itens)+' para conferir. Para usar o ChatGPT, abra a edição do computador e toque em Revisar sessão.'));
     if(estado==='downloadable')painel.append(botao('Ativar IA do navegador',()=>iniciar(tipo,true),'primary'));
     else painel.append(elem('p','A IA deste navegador não está disponível.','rs-texto'));
     oferta();painel.querySelector('details').open=true;
     const detalhes=elem('details');
     detalhes.append(elem('summary','Ver itens desta revisão'));
     for(const item of itens)detalhes.append(elem('p',item.caminho+(item.campo==='titulo'?'':' · '+item.texto)));
     painel.append(detalhes);
     rodapePadrao();return;
    }
    painel.querySelector('p').textContent='Usando a IA do navegador. As propostas ficam em vermelho até você decidir.';
    consultar=({pergunta,contexto,signal})=>responderIA({pregunta:pergunta,contexto,signal,revisao:true,descargar:baixar,
     progreso:p=>{if(!signal.aborted)status.textContent='Preparando IA do navegador · '+p+'%'}});
   }
   if(signal.aborted)return;
   const resultados=await avaliarSessao(itens,{consultar,signal,pequeno:!conPlan,
    progresso:(n,total)=>{if(!signal.aborted){barra.value=n;status.textContent='Revisando · '+n+' de '+total}}});
   if(signal.aborted||!dialog.open)return;
   avaliacoes=resultados;exibir(itens);
  }catch(e){
   if(signal.aborted||!dialog.open)return;
   status.textContent='Não foi possível concluir a revisão';
   painel.replaceChildren(elem('p',e instanceof TypeError?'Confira a conexão e tente novamente.':e.message));
   if(conPlan&&e.conectar)painel.append(botao('Conectar ChatGPT',()=>{dialog.close();configurar()},'primary'));
   else painel.append(botao('Tentar de novo',()=>iniciar(tipo),'primary'));
   if(!conPlan)oferta();
   rodapePadrao();
  }
 }
 void iniciar('sessao');
 return dialog;
}
