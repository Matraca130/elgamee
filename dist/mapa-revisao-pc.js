import {prepararRevisaoPlano,prepararConsultaPlano} from './mapa-plan.js?v=gpt-1';
import {revisarItens,limitePlano} from './mapa-revisao-ia.js?v=gpt-1';
import {comPrazo} from './mapa-revisao-estado.js';

const site='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const pc='http://127.0.0.1:47831';
const inicio='atlas-revisao-pc-1';
const perguntaPC='atlas-consulta-pc-1';
const limiteResposta=1000000;
const indisponivel='Abra o Atlas pelo atalho no computador, mantenha o Terminal aberto e tente de novo no mesmo navegador.';
const falhas={
 conta:'Conecte seu ChatGPT na janela do computador. Depois volte ao site e tente novamente.',
 limite:'Você atingiu o limite do plano do ChatGPT. Confira o uso da sua conta e tente mais tarde.',
 demora:'O Atlas parou de responder. Confira o iniciador no computador e tente de novo.',
 cancelada:'Operação cancelada no computador.',
 dados:'Não foi possível validar os dados. Tente de novo.',
 consulta:'O ChatGPT não respondeu. Confira a conexão e o plano no computador.'
};
const quantidade=n=>Number.isSafeInteger(n)&&n>0&&n<=2000;
const texto=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max;
const invalido=()=>{throw Error(falhas.dados)};

// Só os campos de estudo atravessam a janela. O editor preserva os IDs da ficha.
function selecionar(itens){
 if(!Array.isArray(itens)||!quantidade(itens.length))invalido();
 let tamanho=0;
 return Array.from(itens,({campo,rotulo,caminho,texto:valor,limite},i)=>{
  if(!texto(campo,64)||!texto(rotulo,120)||!texto(caminho,64000)||!texto(valor,64000)||
     !Number.isSafeInteger(limite)||limite<0||limite>16000)invalido();
  tamanho+=caminho.length+valor.length;
  if(tamanho>4000000)invalido();
  return {id:String(i+1),campo,rotulo,caminho,texto:valor,limite};
 });
}
function conferir(itens,linhas){
 if(!Array.isArray(linhas)||linhas.length!==itens.length)invalido();
 return itens.map((item,i)=>{
  const {id,estado,motivo,correcao}=linhas[i]??{};
  if(id!==String(i+1)||!['correto','erro','duvida','pendente'].includes(estado)||!texto(motivo,64000))invalido();
  if(correcao!==null&&(estado!=='erro'||!texto(correcao,item.limite)||correcao===item.texto||
     /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uD800-\uDFFF]/u.test(correcao)))invalido();
  return {item,estado,motivo,correcao};
 });
}

// A configuração do plano e o modelo pertencem à janela do computador.
function selecionarPergunta({pregunta,contexto,anterior}={}){
 if(!texto(pregunta,2000)||typeof contexto!=='string'||contexto.length>64000||
    typeof anterior!=='string'||anterior.length>32000)invalido();
 return {pregunta,contexto,anterior};
}
// A permissão pertence apenas ao par de janelas e ao canal já confirmado.
// Nunca gravar o canal, a confirmação ou os dados do usuário no navegador.
const inatividade=30*60*1000;
let sessao,ocupado=false;
export function desconectarPC(){
 const atual=sessao;
 if(!atual)return;
 sessao=null;
 clearInterval(atual.vigiar);
 atual.pai.removeEventListener('pagehide',desconectarPC);
 atual.canal.close();
 if(!atual.janela.closed)atual.janela.close();
 atual.pai.dispatchEvent(new Event('atlas-pc'));
}
export function modeloPC(){
 if(sessao&&(sessao.janela.closed||Date.now()>=sessao.ate))desconectarPC();
 return sessao?.modelo||'';
}
function guardarSessao(dados){
 sessao={...dados,ate:Date.now()+inatividade,vigiar:setInterval(modeloPC,1000)};
 dados.canal.onmessage=desconectarPC;
 dados.pai.addEventListener('pagehide',desconectarPC,{once:true});
 dados.pai.dispatchEvent(new Event('atlas-pc'));
}
function retomar(pai){
 if(!modeloPC()||sessao.pai!==pai)return;
 const atual=sessao;
 sessao=null;
 clearInterval(atual.vigiar);
 pai.removeEventListener('pagehide',desconectarPC);
 return atual;
}
export async function consultarNoPC({pregunta,contexto='',anterior='',signal,estado,parcial}){
 if(ocupado)throw Error('Esperá a que termine la consulta en curso.');
 ocupado=true;
 try{return await usarPC({pedido:selecionarPergunta({pregunta,contexto,anterior}),signal,estado,parcial})}
 finally{ocupado=false}
}
export async function revisarNoPC(itens,{signal,estado,progresso}){
 return usarPC({lista:selecionar(itens),itens,signal,estado,progresso});
}

// O clique abre uma janela de primeiro nível. Não existe acesso entre origens a /plan.
async function usarPC({pedido,lista,itens,signal,estado=()=>{},progresso,parcial=()=>{}}){
 signal.throwIfAborted();
 const pai=window;
 if(pai.location.origin!==site||pai.top!==pai)throw Error('Abra o site oficial do Atlas para usar o iniciador.');
 const tipo=pedido?perguntaPC:inicio;
 const anterior=pedido&&retomar(pai);
 const janela=anterior?.janela||pai.open(pc+'/mapa-mental.html?revisaoPC=1'+(pedido?'&consultaPC=1':''),'_blank','popup,width=460,height=470');
 if(!janela)throw Error('Permita pop-ups para abrir a confirmação no Atlas do computador.');
 let chave,manter=false;
 let canal,prazo,fechar=true,enviado=false,modelo='',recebido='';
 const espera=new AbortController();
 const cancelar=()=>espera.abort(signal.reason);
 const encerrar=erro=>espera.abort(Error(erro));
 const renovar=(ms,motivo=falhas.demora)=>{
  clearTimeout(prazo);
  prazo=setTimeout(()=>encerrar(motivo),ms);
 };
 const vigiar=setInterval(()=>{if(janela.closed)encerrar(falhas.cancelada)},500);
 signal.addEventListener('abort',cancelar,{once:true});
 pai.addEventListener('pagehide',()=>{encerrar(falhas.cancelada);janela.close()},{signal:espera.signal});
 try{
  if(!anterior)estado(pedido?'Abriendo Atlas en tu PC…':'Abrindo o Atlas no computador…');
  renovar(10000,indisponivel);
  return await new Promise((resolve,reject)=>{
   espera.signal.addEventListener('abort',()=>reject(espera.signal.reason),{once:true});
   const receber=({data})=>{
     if(espera.signal.aborted)return;
     try{
      if(data?.falha){
       fechar=data.falha!=='conta';
       return encerrar(Object.hasOwn(falhas,data.falha)?falhas[data.falha]:falhas.consulta);
      }
      if(!modelo&&texto(data?.modelo,160)){
       modelo=data.modelo;
       estado(pedido?'Elegí cómo conectar ChatGPT en la ventana local':'Confirme a revisão na janela do computador',modelo);
       renovar(125000);
      }else if(modelo&&!enviado&&texto(data?.confirmou,64)){
       if(pedido&&data.sesion===true)chave=data.confirmou;
       enviado=true;
       renovar(190000);
       estado(pedido?'Esperando a ChatGPT…':'Aguardando o ChatGPT…',modelo);
       canal.postMessage(pedido?{confirmou:data.confirmou,pedido}:{confirmou:data.confirmou,itens:lista});
      }else if(enviado&&pedido){
       if(texto(data?.resposta,limiteResposta)){
        manter=Boolean(chave);
        return resolve(data.resposta);
       }
       if(typeof data?.delta!=='string'||!data.delta||recebido.length+data.delta.length>limiteResposta)invalido();
       renovar(190000);
       if(!recebido)estado('Recibiendo respuesta…',modelo);
       recebido+=data.delta;
       parcial(recebido,modelo);
      }else if(enviado&&data?.resultados){
       resolve(conferir(itens,data.resultados));
      }else if(enviado&&Number.isSafeInteger(data?.n)&&data.n>=0&&data.n<=lista.length){
       renovar(190000);
       estado(data.recebendo?'Recebendo resposta…':'Aguardando o ChatGPT…',modelo);
       progresso(data.n,lista.length);
      }else invalido();
     }catch{encerrar(falhas.dados)}
    };
   if(anterior){
    canal=anterior.canal;
    modelo=anterior.modelo;
    canal.onmessage=receber;
    receber({data:{confirmou:anterior.chave,sesion:true}});
    return;
   }
   pai.addEventListener('message',e=>{
    if(canal||e.origin!==pc||e.source!==janela||!texto(e.data?.nonce,64))return;
    // O iniciador anterior entende apenas a revisão. Não lhe envie a pergunta.
    if(pedido&&e.data.tipo===inicio)return encerrar('Feche e reabra o Atlas no computador para atualizar e usar o chat no mapa.');
    if(e.data.tipo!==tipo)return;
    const {port1,port2}=new MessageChannel();
    canal=port1;
    renovar(35000);
    canal.onmessage=receber;
    janela.postMessage({tipo,nonce:e.data.nonce,total:pedido?1:lista.length,sesion:Boolean(pedido)},pc,[port2]);
   },{signal:espera.signal});
  });
 }finally{
  clearInterval(vigiar);clearTimeout(prazo);
  signal.removeEventListener('abort',cancelar);
  espera.abort();
  if(manter&&!signal.aborted&&!janela.closed)guardarSessao({pai,janela,modelo,canal,chave});
  else{
   canal?.close();
   if(fechar&&!janela.closed)janela.close();
  }
 }
}

async function responderPergunta(plano,pedido,signal,canal){
 const {pregunta,contexto,anterior}=selecionarPergunta(pedido);
 let enviados=0;
 const resposta=await comPrazo(signal,(s,renovar)=>plano({pergunta:pregunta,contexto,anterior,signal:s,parcial:trecho=>{
  renovar();
  if(!s.aborted&&trecho.length>enviados){
   canal.postMessage({delta:trecho.slice(enviados)});
   enviados=trecho.length;
  }
 }}));
 if(!signal.aborted)canal.postMessage({resposta});
}

export function receberNoPC(){
 const janela=window,pai=janela.opener;
 const pergunta=new URLSearchParams(janela.location.search).get('consultaPC')==='1';
 const protocolo=pergunta?perguntaPC:inicio;
 const titulo=pergunta?'ChatGPT en el mapa':'Revisão com ChatGPT';
 const css=document.createElement('link');
 css.rel='stylesheet';css.href='./mapa-revisao-pc.css';
 document.head.append(css);
 document.title=titulo+' · Atlas Viral';
 document.body.className='pc-revisao';
 const box=document.createElement('section');
 box.innerHTML='<small>Atlas Viral · Computador</small><h1>'+titulo+'</h1><strong></strong><p role="status"></p><button class="primary" hidden>Conectar esta pestaña</button><button class="primary" hidden>Confirmar revisão</button><button>Cancelar</button>';
 document.body.replaceChildren(box);
 const [conectar,confirmar,cancelar]=box.querySelectorAll('button');
 if(pergunta)confirmar.textContent='Enviar solo esta vez';
 const status=box.querySelector('p');
 const informar=valor=>{status.textContent=valor};
 informar('Conectando ao mapa do site…');
 cancelar.onclick=()=>janela.close();
 if(janela.location.origin!==pc||janela.top!==janela||!pai||!document.querySelector('meta[name="atlas-plan-local"]')){
  informar('Comece pelo mapa do site oficial do Atlas.');return;
 }
 const nonce=crypto.randomUUID(),controle=new AbortController(),{signal}=controle;
 let canal,prazo;
 const sair=motivo=>{
  if(signal.aborted)return;
  clearTimeout(prazo);
  if(motivo)canal?.postMessage({falha:motivo});
  controle.abort();canal?.close();confirmar.hidden=true;
  if(conectar)conectar.hidden=true;
  cancelar.textContent='Fechar';
  if(motivo)informar(falhas[motivo]);
  if(motivo==='conta'){
   informar('Conecte sua conta e confirme o uso do plano. Depois tente de novo no site.');
   confirmar.textContent='Conectar ChatGPT';
   confirmar.hidden=false;
   confirmar.onclick=()=>janela.location.replace('/mapa-mental.html?plan=cuenta');
  }
 };
 prazo=setTimeout(()=>sair('demora'),10000);
 const vigiar=setInterval(()=>{if(pai.closed)sair('cancelada')},1000);
 signal.addEventListener('abort',()=>clearInterval(vigiar),{once:true});
 cancelar.onclick=()=>{sair('cancelada');janela.close()};
 janela.addEventListener('pagehide',()=>sair('cancelada'),{once:true,signal});
 janela.addEventListener('message',async e=>{
  const {tipo,nonce:chave,total}=e.data??{};
  if(canal||e.origin!==site||e.source!==pai||tipo!==protocolo||chave!==nonce||
     (pergunta?total!==1:!quantidade(total))||e.ports.length!==1)return;
  canal=e.ports[0];
  const recusar=()=>sair('dados');
  canal.onmessage=recusar;
  janela.opener=null;
  clearTimeout(prazo);
  informar('Verificando seu plano…');
  let plano;
  try{plano=await comPrazo(signal,s=>pergunta?prepararConsultaPlano(s):prepararRevisaoPlano(s),30000)}
  catch(erro){sair(limitePlano(erro)?'limite':erro.conectar||[401,403].includes(erro.status)?'conta':'consulta');return}
  if(signal.aborted)return;
  const modelo=plano.modelo;
  box.querySelector('strong').textContent=modelo;
  informar(pergunta?'Enviar a pergunta do site oficial ao ChatGPT usando seu plano? A consulta inclui as anotações escolhidas e a última troca, se houver. A resposta volta ao mapa do site.':
   'Enviar '+total+(total===1?' item':' itens')+' do site oficial ao ChatGPT? Só os textos e os caminhos dos tópicos serão enviados. Esta revisão usa o limite do seu plano. Cada correção ainda exige seu OK no mapa.');
  let continua=false;
  if(pergunta&&e.data.sesion===true&&conectar){
   informar('Cada envío usa tu plan e incluye la pregunta, los apuntes elegidos y el último intercambio. Conectá esta pestaña para seguir sin confirmar hasta cerrar la ventana o pasar 30 minutos sin actividad.');
   confirmar.className='';
   conectar.hidden=false;
   conectar.onclick=()=>{
    if(signal.aborted||confirmar.hidden)return;
    continua=true;
    confirmar.onclick();
   };
  }
  canal.postMessage({modelo});
  prazo=setTimeout(()=>sair('cancelada'),120000);
  confirmar.hidden=false;
  confirmar.onclick=()=>{
   if(signal.aborted||confirmar.hidden)return;
   confirmar.hidden=true;
   if(conectar)conectar.hidden=true;
   if(continua){
    cancelar.textContent='Desconectar';
    pai.focus?.();
   }
   clearTimeout(prazo);
   prazo=setTimeout(()=>sair('demora'),10000);
   informar('Recebendo os textos do mapa…');
   const confirmou=crypto.randomUUID();
   let ate=Infinity;
   const receber=async({data})=>{
    canal.onmessage=recusar;
    clearTimeout(prazo);
    if(signal.aborted||Date.now()>=ate)return sair('cancelada');
    if(data?.confirmou!==confirmou)return sair('dados');
    try{
     if(pergunta){
      informar('Esperando a ChatGPT…');
      await responderPergunta(plano,data.pedido,signal,canal);
      if(!continua||signal.aborted)return sair();
      informar('Conectado. Volvé al mapa y dejá abierta esta ventana. Podés desconectarte acá o desde el mapa.');
      ate=Date.now()+inatividade;
      prazo=setTimeout(()=>{sair('cancelada');janela.close()},inatividade);
      canal.onmessage=receber;
      return;
     }
     if(!Array.isArray(data.itens)||data.itens.length!==total)return sair('dados');
     let feitos=0,ultimo=0;
     const progresso=n=>{feitos=n;informar(n+' de '+total+' · Revisando com ChatGPT…');canal.postMessage({n})};
     const consultar=({pergunta,contexto})=>comPrazo(signal,(s,renovar)=>
      plano({pergunta,contexto,signal:s,parcial:()=>{
       renovar();
       if(Date.now()-ultimo>1000){ultimo=Date.now();canal.postMessage({n:feitos,recebendo:true})}
      }}));
     const avaliacoes=await revisarItens(selecionar(data.itens),{consultar,signal,progresso});
     if(signal.aborted)return;
     canal.postMessage({resultados:avaliacoes.map(({item,estado,motivo,correcao})=>({id:item.id,estado,motivo,correcao}))});
     informar('Confira as avaliações no mapa do site.');sair();
    }catch(erro){sair(limitePlano(erro)?'limite':erro.name==='TimeoutError'?'demora':'consulta')}
   };
   canal.onmessage=receber;
   canal.postMessage({confirmou,sesion:continua});
  };
 },{signal});
 pai.postMessage({tipo:protocolo,nonce},site);
}
