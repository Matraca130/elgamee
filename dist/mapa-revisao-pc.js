import {prepararRevisaoPlano} from './mapa-plan.js?v=gpt-1';
import {revisarItens,limitePlano} from './mapa-revisao-ia.js?v=gpt-1';
import {comPrazo} from './mapa-revisao-estado.js';

const site='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const pc='http://127.0.0.1:47831';
const inicio='atlas-revisao-pc-1';
const indisponivel='Abra o Atlas pelo atalho no computador, mantenha o Terminal aberto e tente de novo no mesmo navegador.';
const falhas={
 conta:'Conecte seu ChatGPT na janela do computador. Depois volte ao site e tente novamente.',
 limite:'Você atingiu o limite do plano do ChatGPT. Confira o uso da sua conta e tente mais tarde.',
 demora:'O Atlas parou de responder. Confira o iniciador no computador e tente de novo.',
 cancelada:'Revisão cancelada no computador.',
 dados:'Não foi possível validar esta revisão. Tente de novo.',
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

// O clique abre uma janela de primeiro nível. Não existe acesso entre origens a /plan.
export async function revisarNoPC(itens,{signal,estado,progresso}){
 signal.throwIfAborted();
 const pai=window;
 if(pai.location.origin!==site||pai.top!==pai)throw Error('Abra o site oficial do Atlas para usar o iniciador.');
 const lista=selecionar(itens);
 const janela=pai.open(pc+'/mapa-mental.html?revisaoPC=1','_blank','popup,width=460,height=470');
 if(!janela)throw Error('Permita pop-ups para abrir a confirmação no Atlas do computador.');
 let canal,prazo,fechar=true,enviado=false,modelo='';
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
  estado('Abrindo o Atlas no computador…');
  renovar(10000,indisponivel);
  return await new Promise((resolve,reject)=>{
   espera.signal.addEventListener('abort',()=>reject(espera.signal.reason),{once:true});
   pai.addEventListener('message',e=>{
    if(canal||e.origin!==pc||e.source!==janela||e.data?.tipo!==inicio||!texto(e.data.nonce,64))return;
    const {port1,port2}=new MessageChannel();
    canal=port1;
    renovar(35000);
    canal.onmessage=({data})=>{
     if(espera.signal.aborted)return;
     try{
      if(data?.falha){
       fechar=data.falha!=='conta';
       return encerrar(Object.hasOwn(falhas,data.falha)?falhas[data.falha]:falhas.consulta);
      }
      if(!modelo&&texto(data?.modelo,160)){
       modelo=data.modelo;
       estado('Confirme a revisão na janela do computador',modelo);
       renovar(125000);
      }else if(modelo&&!enviado&&texto(data?.confirmou,64)){
       enviado=true;
       renovar(190000);
       estado('Aguardando o ChatGPT…',modelo);
       canal.postMessage({confirmou:data.confirmou,itens:lista});
      }else if(enviado&&data?.resultados){
       resolve(conferir(itens,data.resultados));
      }else if(enviado&&Number.isSafeInteger(data?.n)&&data.n>=0&&data.n<=lista.length){
       renovar(190000);
       estado(data.recebendo?'Recebendo resposta…':'Aguardando o ChatGPT…',modelo);
       progresso(data.n,lista.length);
      }else invalido();
     }catch{encerrar(falhas.dados)}
    };
    janela.postMessage({tipo:inicio,nonce:e.data.nonce,total:lista.length},pc,[port2]);
   },{signal:espera.signal});
  });
 }finally{
  clearInterval(vigiar);clearTimeout(prazo);
  signal.removeEventListener('abort',cancelar);
  espera.abort();
  canal?.close();
  if(fechar&&!janela.closed)janela.close();
 }
}

export function receberNoPC(){
 const janela=window,pai=janela.opener;
 const css=document.createElement('link');
 css.rel='stylesheet';css.href='./mapa-revisao-pc.css';
 document.head.append(css);
 document.title='Revisão com ChatGPT · Atlas Viral';
 document.body.className='pc-revisao';
 const box=document.createElement('section');
 box.innerHTML='<small>Atlas Viral · Computador</small><h1>Revisão com ChatGPT</h1><strong></strong><p role="status"></p><button class="primary" hidden>Confirmar revisão</button><button>Cancelar</button>';
 document.body.replaceChildren(box);
 const [confirmar,cancelar]=box.querySelectorAll('button');
 const status=box.querySelector('p');
 const informar=valor=>{status.textContent=valor};
 informar('Conectando ao mapa do site…');
 cancelar.onclick=()=>janela.close();
 if(janela.location.origin!==pc||janela.top!==janela||!pai||!document.querySelector('meta[name="atlas-plan-local"]')){
  informar('Comece pelo botão de revisão no site oficial do Atlas.');return;
 }
 const nonce=crypto.randomUUID(),controle=new AbortController(),{signal}=controle;
 let canal,prazo;
 const sair=motivo=>{
  if(signal.aborted)return;
  clearTimeout(prazo);
  if(motivo)canal?.postMessage({falha:motivo});
  controle.abort();canal?.close();confirmar.hidden=true;
  cancelar.textContent='Fechar';
  if(motivo)informar(falhas[motivo]);
  if(motivo==='conta'){
   informar('Conecte sua conta e confirme o uso do plano. Depois repita a revisão no site.');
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
  if(canal||e.origin!==site||e.source!==pai||tipo!==inicio||chave!==nonce||
     !quantidade(total)||e.ports.length!==1)return;
  canal=e.ports[0];
  const recusar=()=>sair('dados');
  canal.onmessage=recusar;
  janela.opener=null;
  clearTimeout(prazo);
  informar('Verificando seu plano…');
  let plano;
  try{plano=await comPrazo(signal,s=>prepararRevisaoPlano(s),30000)}
  catch(erro){sair(limitePlano(erro)?'limite':erro.conectar||[401,403].includes(erro.status)?'conta':'consulta');return}
  if(signal.aborted)return;
  const modelo=plano.modelo;
  box.querySelector('strong').textContent=modelo;
  informar('Enviar '+total+(total===1?' item':' itens')+' do site oficial ao ChatGPT? Só os textos e os caminhos dos tópicos serão enviados. Esta revisão usa o limite do seu plano. Cada correção ainda exige seu OK no mapa.');
  canal.postMessage({modelo});
  prazo=setTimeout(()=>sair('cancelada'),120000);
  confirmar.hidden=false;
  confirmar.onclick=()=>{
   if(signal.aborted||confirmar.hidden)return;
   confirmar.hidden=true;
   clearTimeout(prazo);
   prazo=setTimeout(()=>sair('demora'),10000);
   informar('Recebendo os textos do mapa…');
   const confirmou=crypto.randomUUID();
   canal.onmessage=async({data})=>{
    canal.onmessage=recusar;
    clearTimeout(prazo);
    if(data?.confirmou!==confirmou||!Array.isArray(data.itens)||data.itens.length!==total)return sair('dados');
    try{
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
   canal.postMessage({confirmou});
  };
 },{signal});
 pai.postMessage({tipo:inicio,nonce},site);
}
