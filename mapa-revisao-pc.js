import {instruccionesRepaso} from './mapa-tutor-correccion.js?v=objetivos-2';
import {instrucoesTutor,instruccionesMeta} from './mapa-tutor-estudo.js?v=lienzo-1';
import {prepararRevisaoPlano,prepararConsultaPlano} from './mapa-plan.js?v=gpt-1';
import {revisarItens,limitePlano} from './mapa-revisao-ia.js?v=gpt-1';
import {comPrazo} from './mapa-revisao-estado.js';

const site='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const pc='http://127.0.0.1:47831';
const inicio='atlas-revisao-pc-1';
const perguntaPC='atlas-consulta-pc-1';
const tutorPC='atlas-tutor-pc-1';
const limiteResposta=1000000;
const indisponivel='Abra o Atlas pelo atalho no computador, mantenha o Terminal aberto e tente de novo no mesmo navegador.';
const falhasTutor={
 conta:'Conectá tu cuenta de ChatGPT en la ventana de Atlas. Después volvé al sitio y probá otra vez.',
 limite:'Alcanzaste el límite de tu plan de ChatGPT. Revisá el uso de tu cuenta y probá más tarde.',
 demora:'Atlas tardó demasiado en responder. Verificá si sigue abierto en tu computadora y probá otra vez.',
 cancelada:'Se canceló la conexión con el Tutor en tu computadora.',
 dados:'No se pudieron validar los datos del Tutor. Probá otra vez.',
 consulta:'ChatGPT no respondió. Revisá la conexión y el plan en tu computadora.'
};
const falhasPC={
 conta:'Conecte seu ChatGPT na janela do computador. Depois volte ao site e tente novamente.',
 limite:'Você atingiu o limite do plano do ChatGPT. Confira o uso da sua conta e tente mais tarde.',
 demora:'O Atlas parou de responder. Confira o iniciador no computador e tente de novo.',
 cancelada:'Operação cancelada no computador.',
 dados:'Não foi possível validar os dados. Tente de novo.',
 consulta:'O ChatGPT não respondeu. Confira a conexão e o plano no computador.'
};
const quantidade=n=>Number.isSafeInteger(n)&&n>0&&n<=2000;
const texto=(s,max)=>typeof s==='string'&&s.trim()&&s.length<=max;
const invalido=()=>{throw Error(falhasPC.dados)};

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
export async function consultarNoPC({pregunta,contexto='',anterior='',signal,estado,parcial,mismaPestana=false}){
 if(ocupado)throw Error('Esperá a que termine la consulta en curso.');
 ocupado=true;
 try{return await usarPC({pedido:selecionarPergunta({pregunta,contexto,anterior}),signal,estado,parcial,mismaPestana})}
 finally{ocupado=false}
}
// O canal dura só enquanto as duas janelas e o tutor estão abertos.
// Nenhum texto sai na negociação. Cada turno tem seu próprio cancelamento.
export function tutorNoPC({signal,estado,pronto}){
 return usarPC({signal,estado,pronto});
}
// Um chat persistente já autorizado pode compartilhar o plano. A opção
// Tutor usa outra porta, cancelável sem interromper o chat do estudante.
export async function tutorVinculadoPC({signal,pronto}){
 signal.throwIfAborted();
 const modelo=modeloPC(),atual=sessao;
 if(!modelo||atual.pai!==window)throw Error(falhasTutor.conta);
 const {port1:canal,port2}=new MessageChannel();
 const fim=new AbortController();
 const encerrar=msg=>fim.abort(Error(msg));
 const terminar=()=>fim.abort(signal.reason);
 signal.addEventListener('abort',terminar,{once:true});
 let prazo;
 const renovar=ms=>{
  clearTimeout(prazo);
  if(sessao?.canal===atual.canal)sessao.ate=Date.now()+inatividade;
  prazo=setTimeout(()=>encerrar(falhasTutor.demora),ms);
 };
 const vigiar=setInterval(()=>{if(atual.janela.closed)encerrar(falhasTutor.cancelada)},500);
 try{
  await new Promise((_,reject)=>{
   fim.signal.addEventListener('abort',()=>reject(fim.signal.reason),{once:true});
   canal.onmessage=({data})=>{
    if(!data?.pronto)return encerrar(falhasTutor.consulta);
    renovar(inatividade);
    canal.onmessage=clienteTutor({canal,signal:fim.signal,encerrar,renovar,pronto,modelo});
   };
   renovar(6000);
   atual.canal.postMessage({confirmou:atual.chave,tutor:true},[port2]);
  });
 }finally{
  clearInterval(vigiar);clearTimeout(prazo);signal.removeEventListener('abort',terminar);
  canal.postMessage({fim:true});canal.close();
 }
}
export function revisaoVinculadaPC(){
 return Boolean(modeloPC()&&sessao.pai===window&&sessao.revisao);
}
export async function revisarNoPC(itens,{signal,estado,progresso,vinculado=revisaoVinculadaPC()}){
 // Um vínculo expirado nunca deve trocar de modo e abrir outra janela.
 if(vinculado&&!revisaoVinculadaPC())throw Error('A conexão terminou. Conecte esta aba novamente.');
 return usarPC({lista:selecionar(itens),itens,signal,estado,progresso,vinculo:vinculado?sessao:null});
}

// Uma sessão válida aceita canais de revisão sem abrir a janela de confirmação avulsa.
async function usarPC({pedido,lista,itens,signal,estado=()=>{},progresso,parcial=()=>{},pronto,vinculo,mismaPestana}){
 signal.throwIfAborted();
 const pai=window;
 const falhas=pronto?falhasTutor:falhasPC;
 if(pai.location.origin!==site||pai.top!==pai)throw Error(pronto?'Abrí el sitio oficial de Atlas para conectar el Tutor.':'Abra o site oficial do Atlas para usar o iniciador.');
 const tipo=pronto?tutorPC:pedido?perguntaPC:inicio;
 const anterior=pedido&&retomar(pai);
 if(mismaPestana&&!anterior&&!vinculo)throw Error('La conexión se cerró. Conectá esta pestaña para continuar en el mapa.');
 const janela=vinculo?.janela||anterior?.janela||pai.open(pc+'/mapa-mental.html?revisaoPC=1'+(pronto?'&tutorPC=1':pedido?'&consultaPC=1':''),'_blank','popup,width=460,height=470');
 if(!janela)throw Error(pronto?'Permití las ventanas emergentes para confirmar el uso del Tutor en tu computadora.':'Permita pop-ups para abrir a confirmação no Atlas do computador.');
 let chave,manter=false,revisao=anterior?.revisao;
 let canal,prazo,fechar=true,enviado=false,modelo='',recebido='';
 const espera=new AbortController();
 const cancelar=()=>espera.abort(signal.reason);
 const encerrar=erro=>espera.abort(Error(erro));
 const renovar=(ms,motivo=falhas.demora)=>{
  clearTimeout(prazo);
  if(vinculo&&vinculo===sessao)vinculo.ate=Date.now()+inatividade;
  prazo=setTimeout(()=>encerrar(motivo),ms);
 };
 const vigiar=setInterval(()=>{if(janela.closed)encerrar(falhas.cancelada)},500);
 signal.addEventListener('abort',cancelar,{once:true});
 pai.addEventListener('pagehide',()=>{encerrar(falhas.cancelada);janela.close()},{signal:espera.signal});
 try{
  if(!anterior&&!vinculo)estado(pedido||pronto?'Abriendo Atlas en tu PC…':'Abrindo o Atlas no computador…');
  renovar(10000,pronto?'Abrí Atlas con el acceso directo en tu computadora, dejá abierta la terminal y probá otra vez en el mismo navegador.':indisponivel);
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
       estado(pronto?'Autorizá el Tutor en la ventana de tu computadora':pedido?'Elegí cómo conectar ChatGPT en la ventana local':'Confirme a revisão na janela do computador',modelo);
       renovar(125000);
      }else if(modelo&&!enviado&&texto(data?.confirmou,64)){
       if(pedido&&data.sesion===true){
        chave=data.confirmou;
        if(!anterior)revisao=data.revisao===true;
       }
       enviado=true;
       if(pronto){
        renovar(inatividade);
        canal.onmessage=clienteTutor({canal,signal:espera.signal,encerrar,renovar,pronto,modelo});
        return;
       }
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
       progresso?.(data.n,lista.length);
      }else invalido();
     }catch{encerrar(falhas.dados)}
    };
   if(vinculo){
    const {port1,port2}=new MessageChannel();
    canal=port1;modelo=vinculo.modelo;
    canal.onmessage=receber;
    estado('Preparando a revisão nesta aba…',modelo);
    vinculo.canal.postMessage({confirmou:vinculo.chave,revisao:true,total:lista.length},[port2]);
    return;
   }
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
    if(pronto&&e.data.tipo!==tipo)return encerrar('Volvé a abrir Atlas en tu computadora para actualizar el Tutor.');
    if(pedido&&e.data.tipo===inicio)return encerrar('Feche e reabra o Atlas no computador para atualizar e usar o chat no mapa.');
    if(e.data.tipo!==tipo)return;
    const {port1,port2}=new MessageChannel();
    canal=port1;
    renovar(35000);
    canal.onmessage=receber;
    janela.postMessage({tipo,nonce:e.data.nonce,total:pedido||pronto?1:lista.length,sesion:Boolean(pedido)},pc,[port2]);
   },{signal:espera.signal});
  });
 }finally{
  clearInterval(vigiar);clearTimeout(prazo);
  signal.removeEventListener('abort',cancelar);
  espera.abort();
  if(vinculo){
   canal?.postMessage({fim:true});canal?.close();
  }else if(manter&&!signal.aborted&&!janela.closed)guardarSessao({pai,janela,modelo,canal,chave,revisao});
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
 const params=new URLSearchParams(janela.location.search);
 const tutor=params.get('tutorPC')==='1';
 const pergunta=tutor||params.get('consultaPC')==='1';
 const protocolo=tutor?tutorPC:pergunta?perguntaPC:inicio;
 const falhas=tutor?falhasTutor:falhasPC;
 if(tutor)document.documentElement?.setAttribute('lang','es');
 const titulo=tutor?'Tutor del mapa':pergunta?'ChatGPT en el mapa':'Revisão com ChatGPT';
 const css=document.createElement('link');
 css.rel='stylesheet';css.href='./mapa-revisao-pc.css';
 document.head.append(css);
 document.title=titulo+' · Atlas Viral';
 document.body.className='pc-revisao';
 const box=document.createElement('section');
 box.innerHTML='<small>Atlas Viral · '+(tutor?'Computadora':'Computador')+'</small><h1>'+titulo+'</h1><strong></strong><p role="status"></p><button class="primary" hidden>Conectar esta pestaña</button><button class="primary" hidden>Confirmar revisão</button><button>Cancelar</button>';
 document.body.replaceChildren(box);
 const [conectar,confirmar,cancelar]=box.querySelectorAll('button');
 if(pergunta)confirmar.textContent=tutor?'Activar ChatGPT en esta sesión':'Enviar solo esta vez';
 const status=box.querySelector('p');
 const informar=valor=>{status.textContent=valor};
 informar(tutor?'Conectando con el mapa del sitio…':'Conectando ao mapa do site…');
 cancelar.onclick=()=>janela.close();
 if(janela.location.origin!==pc||janela.top!==janela||!pai||!document.querySelector('meta[name="atlas-plan-local"]')){
  informar(tutor?'Empezá desde el mapa del sitio oficial de Atlas.':'Comece pelo mapa do site oficial do Atlas.');return;
 }
 const nonce=crypto.randomUUID(),controle=new AbortController(),{signal}=controle;
 let canal,prazo;
 const sair=motivo=>{
  if(signal.aborted)return;
  clearTimeout(prazo);
  if(motivo)canal?.postMessage({falha:motivo});
  controle.abort();canal?.close();confirmar.hidden=true;
  if(conectar)conectar.hidden=true;
  cancelar.textContent=tutor?'Cerrar':'Fechar';
  if(motivo)informar(falhas[motivo]);
  if(motivo==='conta'){
   informar(tutor?'Conectá tu cuenta y confirmá el uso del plan. Después volvé a intentarlo en el sitio.':'Conecte sua conta e confirme o uso do plano. Depois tente de novo no site.');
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
  informar(tutor?'Verificando tu plan…':'Verificando seu plano…');
  let plano;
  try{plano=await comPrazo(signal,s=>pergunta?prepararConsultaPlano(s,{tutor}):prepararRevisaoPlano(s),30000)}
  catch(erro){sair(limitePlano(erro)?'limite':erro.conectar||[401,403].includes(erro.status)?'conta':'consulta');return}
  if(signal.aborted)return;
  const modelo=plano.modelo;
  box.querySelector('strong').textContent=modelo;
  informar(tutor?'Al editar o elegir un nodo o dejar el puntero encima 1 s, el Tutor envía a OpenAI la rama, la pregunta, la charla y hasta tres fragmentos pertinentes de los PDF vinculados. La guía incluye el título del siguiente nodo. El mapa completo suma los títulos prioritarios. Cuando pedís una edición, compartís la estructura de la página y confirmás los cambios antes de aplicarlos. Usa tu plan hasta que cierres la ventana, desactives el Tutor o pasen 30 minutos sin actividad.':pergunta?'Enviar a pergunta do site oficial ao ChatGPT usando seu plano? A consulta inclui as anotações escolhidas e um resumo do estudo salvo neste navegador. A resposta volta ao mapa do site.':
   'Enviar '+total+(total===1?' item':' itens')+' do site oficial ao ChatGPT? Só os textos e os caminhos dos tópicos serão enviados. Esta revisão usa o limite do seu plano. Cada correção ainda exige seu OK no mapa.');
  let continua=false;
  if(!tutor&&pergunta&&e.data.sesion===true&&conectar){
   informar('Cada envío usa tu plan e incluye la pregunta, los apuntes elegidos y un resumen del estudio guardado en este navegador. La Guía puede hacer consultas adicionales para buscar otros pasajes. Al pedir una revisión, se envían los textos y las rutas que seleccionaste. Conectá esta pestaña para seguir sin confirmar hasta cerrar la ventana o pasar 30 minutos sin actividad.');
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
   if(tutor){
    informar('Tutor activo. Volvé al mapa y dejá abierta esta ventana. Cerrala para desconectarte.');
    cancelar.textContent='Desconectar';
    servidorTutor({canal,signal,plano,sair});
    canal.postMessage({confirmou:crypto.randomUUID()});
    pai.focus?.();
    return;
   }
   prazo=setTimeout(()=>sair('demora'),10000);
   informar('Recebendo os textos do mapa…');
   const confirmou=crypto.randomUUID();
   let ate=Infinity,paralelo;
   const renovarChat=()=>{
    clearTimeout(prazo);ate=Date.now()+inatividade;
    prazo=setTimeout(()=>{sair('cancelada');janela.close()},inatividade);
   };
   const receber=async({data,ports})=>{
    canal.onmessage=recusar;
    clearTimeout(prazo);
    if(signal.aborted||Date.now()>=ate)return sair('cancelada');
    if(data?.confirmou!==confirmou)return sair('dados');
    try{
     if(pergunta&&continua&&data.revisao===true&&quantidade(data.total)&&ports?.length===1){
      // O chat e o tutor permanecem ligados quando a revisão termina ou é cancelada.
      abrirRevisaoVinculada({canal:ports[0],total:data.total,signal,plano,atividade:renovarChat});
      renovarChat();canal.onmessage=receber;return;
     }
     if(pergunta&&continua&&data.tutor===true&&ports?.length===1){
      paralelo?.();
      const porta=ports[0],aux=new AbortController();
      const fechar=motivo=>{
       if(aux.signal.aborted)return;
       if(motivo)porta.postMessage({falha:motivo});
       aux.abort();porta.close();
      };
      paralelo=()=>fechar('cancelada');
      signal.addEventListener('abort',paralelo,{once:true,signal:aux.signal});
      servidorTutor({canal:porta,signal:aux.signal,plano,sair:fechar,atividade:renovarChat});
      renovarChat();canal.onmessage=receber;porta.postMessage({pronto:true});return;
     }
     if(pergunta){
      informar('Esperando a ChatGPT…');
      await responderPergunta(plano,data.pedido,signal,canal);
      if(!continua||signal.aborted)return sair();
      informar('Conectado. Volvé al mapa y dejá abierta esta ventana. Podés desconectarte acá o desde el mapa.');
      renovarChat();canal.onmessage=receber;
      return;
     }
     if(!Array.isArray(data.itens)||data.itens.length!==total)return sair('dados');
     await responderRevisao({itens:data.itens,signal,plano,canal,informar});
     if(signal.aborted)return;
     informar('Confira as avaliações no mapa do site.');sair();
    }catch(erro){sair(limitePlano(erro)?'limite':erro.name==='TimeoutError'?'demora':'consulta')}
   };
   canal.onmessage=receber;
   canal.postMessage({confirmou,sesion:continua,revisao:continua});
  };
 },{signal});
 pai.postMessage({tipo:protocolo,nonce},site);
}

async function responderRevisao({itens,signal,plano,canal,informar,atividade}){
 let feitos=0,ultimo=0;
 const progresso=n=>{
  feitos=n;atividade?.();informar?.(n+' de '+itens.length+' · Revisando com ChatGPT…');
  canal.postMessage({n});
 };
 const consultar=({pergunta,contexto})=>comPrazo(signal,(s,renovar)=>
  plano({pergunta,contexto,revisar:true,signal:s,parcial:()=>{
   renovar();
   if(Date.now()-ultimo>1000){ultimo=Date.now();atividade?.();canal.postMessage({n:feitos,recebendo:true})}
  }}));
 const avaliacoes=await revisarItens(selecionar(itens),{consultar,signal,progresso});
 if(!signal.aborted)canal.postMessage({resultados:avaliacoes.map(({item,estado,motivo,correcao})=>({id:item.id,estado,motivo,correcao}))});
}

// A porta auxiliar aceita uma única lista, após o clique de revisão no mapa.
// A conta e o modelo são os mesmos do canal de chat já confirmado.
function abrirRevisaoVinculada({canal,total,signal,plano,atividade}){
 const controle=new AbortController(),confirmou=crypto.randomUUID();
 const fechar=falha=>{
  if(controle.signal.aborted)return;
  clearTimeout(prazo);
  if(falha)canal.postMessage({falha});
  controle.abort();canal.close();
 };
 const prazo=setTimeout(()=>fechar('demora'),10000);
 signal.addEventListener('abort',()=>fechar('cancelada'),{once:true,signal:controle.signal});
 canal.onmessage=async({data})=>{
  if(data?.fim)return fechar();
  if(data?.confirmou!==confirmou||!Array.isArray(data.itens)||data.itens.length!==total)return fechar('dados');
  clearTimeout(prazo);
  canal.onmessage=()=>fechar();
  try{
   await responderRevisao({itens:data.itens,signal:controle.signal,plano,canal,atividade});
   fechar();
  }catch(e){fechar(limitePlano(e)?'limite':e.name==='TimeoutError'?'demora':'consulta')}
 };
 canal.postMessage({confirmou});
}

function clienteTutor({canal,signal,encerrar,renovar,pronto,modelo}){
 let pendente;
 signal.addEventListener('abort',()=>pendente?.fim(signal.reason),{once:true});
 pronto(({contexto,acao,signal:s,parcial=()=>{}})=>new Promise((resolve,reject)=>{
  signal.throwIfAborted();s.throwIfAborted();
  pendente?.cancelar();
  const id=crypto.randomUUID();
  const fim=(erro,texto)=>{
   if(pendente?.id!==id)return;
   pendente=null;s.removeEventListener('abort',cancelar);
   if(!signal.aborted)renovar(inatividade);
   if(erro)reject(erro);else resolve(texto);
  };
  const cancelar=()=>{
   canal.postMessage({cancelar:id});
   fim(s.reason||new DOMException('Cancelado','AbortError'));
  };
  pendente={id,fim,cancelar,parcial,recebido:''};
  s.addEventListener('abort',cancelar,{once:true});
  renovar(90000);canal.postMessage({id,acao,contexto});
 }),modelo);
 return ({data})=>{
  if(data?.falha)return encerrar(falhasTutor[data.falha]||falhasTutor.consulta);
  if(!pendente||data?.id!==pendente.id)return;
  if(typeof data.delta==='string'){
   if(!data.delta||pendente.recebido.length+data.delta.length>limiteResposta)return encerrar(falhasTutor.dados);
   pendente.recebido+=data.delta;renovar(90000);pendente.parcial(pendente.recebido);return;
  }
  if(!texto(data.resposta,limiteResposta))return encerrar(falhasTutor.dados);
  pendente.fim(null,data.resposta);
 };
}

// O aplicativo escolhe o modelo e as instruções. A origem pública só fornece
// os dados da sessão e a etapa, sem acesso à conta nem ao livro. Uma proposta
// de edição volta como texto e só o mapa de origem pode validá-la e aplicá-la.
function servidorTutor({canal,signal,plano,sair,atividade}){
 let tarefa,timer;
 const renovar=()=>{clearTimeout(timer);timer=setTimeout(()=>sair('cancelada'),inatividade)};
 renovar();
 signal.addEventListener('abort',()=>{clearTimeout(timer);tarefa?.controle.abort()},{once:true});
 canal.onmessage=async({data})=>{
  if(signal.aborted)return;
  if(data?.fim===true&&atividade)return sair();
  if(data?.cancelar){
   if(data.cancelar===tarefa?.id){tarefa.controle.abort();tarefa=null}
   return;
  }
  const {id,acao,contexto}=data||{};
  if(tarefa||!texto(id,64)||!['inicio','pista','resposta','explicar','editar'].includes(acao)||
     !texto(contexto,acao==='editar'?64000:16000))return sair('dados');
  renovar();atividade?.();
  const controle=new AbortController();
  tarefa={id,controle};
  try{
   let enviados=0;
   // Solo se elige entre instrucciones locales, nunca se ejecuta texto recibido.
   let datos;
   try{datos=JSON.parse(contexto)}catch{}
   const pergunta=instruccionesMeta(acao,datos)||instruccionesRepaso(acao,datos?.repaso?.modo)||instrucoesTutor(acao,datos?.calendario?.pais==='Argentina');
   const resposta=await comPrazo(controle.signal,(s,renovar)=>plano({pergunta,contexto,acao,tutor:true,signal:s,parcial:trecho=>{
    if(s.aborted||trecho.length<=enviados)return;
    renovar();canal.postMessage({id,delta:trecho.slice(enviados)});enviados=trecho.length;
   }}),75000);
   if(!controle.signal.aborted)canal.postMessage({id,resposta});
  }catch(e){
   if(!controle.signal.aborted)sair(limitePlano(e)?'limite':'consulta');
  }finally{if(tarefa?.controle===controle)tarefa=null}
 };
}
