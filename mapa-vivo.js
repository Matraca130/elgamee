// Permissão do computador para mapas. A conta que responde às perguntas é independente.
const meta='atlas-viral-mapas-sync-v1';
const oficial='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/mapa-mental.html';
const api='/api/mapas/vinculo/';
const data=ms=>new Date(ms).toLocaleDateString('pt-BR');
const post=(url,body={})=>fetch(url,{method:'POST',cache:'no-store',credentials:'same-origin',redirect:'error',
 headers:{'Content-Type':'application/json','X-Atlas':'mapa'},body:JSON.stringify(body)});
if(globalThis.document?.querySelector?.('meta[name="atlas-plan-local"]')){
 globalThis.addEventListener?.('online',()=>post('/atualizacao/verificar').catch(()=>{}));
}
const metaPC=()=>globalThis.document?.querySelector?.('meta[name="atlas-edicao-pc"]');
const podeAtualizarAberto=()=>!!metaPC();
const podeAplicar=({estado,iniciador,aplicarNaAba})=>aplicarNaAba===true&&podeAtualizarAberto()&&
 ['pronta','atual'].includes(estado)&&['atual','pronto'].includes(iniciador)&&(estado==='pronta'||iniciador==='pronto');
const avisoAtalho='Atualização pronta. Clique no atalho Atlas Viral sem fechar o terminal. O mapa aguarda o fim da edição.';
// Pergunta ao iniciador local. O navegador não baixa nem executa módulos remotos.
export function observarEdicao(notificar){
 let aberta=Date.now(),ultima='',pendente=false;
 async function consultar(){
  if(pendente||document.hidden||document.querySelector('dialog[open]'))return;
  pendente=true;
  try{
   const res=await post('/atualizacao/estado');
   if(!res.ok)return;
   const info=await res.json(),{estado,iniciador,disponivel}=info;
   if(estado!=='pronta'&&iniciador!=='pronto')return;
   const id=String(disponivel||iniciador);
   if(ultima===id)return;
   ultima=id;
   if(podeAplicar(info))notificar('Atualização pronta. Em Salvamento e cópias, escolha Atualizar nesta aba.');
   else notificar(podeAtualizarAberto()?avisoAtalho:'Atualização pronta. Ao terminar, encerre o Atlas no Terminal com Ctrl+C e abra o mesmo atalho.');
  }catch{}finally{pendente=false}
 }
 async function voltar(){
  if(document.hidden)return;
  if(Date.now()-aberta>60000){
   aberta=Date.now();
   await post('/atualizacao/verificar').catch(()=>{});
  }
  await consultar();
 }
 const relogio=setInterval(consultar,60000);
 const inicio=setTimeout(consultar,15000);
 document.addEventListener('visibilitychange',voltar);
 return ()=>{
  clearInterval(relogio);clearTimeout(inicio);
  document.removeEventListener('visibilitychange',voltar);
 };
}
async function local(path){
 const res=await post('/sincronizar/'+path);
 if(!res.ok)throw Error();
 return res.json();
}
export function solicitarMapa(url,opcoes={}){
 return fetch(url,{...opcoes,redirect:'error',headers:{...opcoes.headers,'X-Atlas':'mapa'}});
}

// A base comum permite distinguir alterações posteriores à criação do ZIP.
// As assinaturas não autorizam o dispositivo nem contêm as credenciais do usuário.
export function comBase(livro){
 try{
  const info=JSON.parse(localStorage.getItem(meta));
  if(info?.userId&&Number.isSafeInteger(info.revision)&&info.base)return {...livro,baseAtlas:info};
 }catch{}
 return livro;
}
export function baseInicial(livro){
 const info=livro?.baseAtlas;
 if(info?.userId&&Number.isSafeInteger(info.revision)&&info.base&&typeof info.base==='object'){
  try{if(!localStorage.getItem(meta))localStorage.setItem(meta,JSON.stringify(info))}catch{}
 }
 return livro;
}

function vincular(){
 const form=document.createElement('form');
 form.method='post';form.action='/sincronizar/iniciar';
 document.body.append(form);
 form.submit();
 form.remove();
}

async function painelAtualizacao(box){
 const secao=document.createElement('section');
 secao.innerHTML=`<div class="mv-aparelho">
   <span><strong>Atualização automática</strong><br><small></small></span>
   <button type="button">Verificar agora</button>
  </div>
  <p role="status"></p>
  <a hidden href="${new URL('/Atlas-Plan.zip',oficial).href}" download="Atlas-Plan.zip" rel="noreferrer">Baixar o ZIP do iniciador</a>`;
 box.append(secao);
 const versao=secao.querySelector('small'),botao=secao.querySelector('button');
 const aviso=secao.querySelector('p'),link=secao.querySelector('a'),dialogo=secao.closest('dialog');
 const mensagens={
  atual:'Mapa atualizado.',
  verificando:'Verificando atualizações…',
  pronta:'O mapa será atualizado na próxima vez que você abrir o Atlas.',
  offline:'Sem conexão. A última versão continua disponível.',
  erro:'Não foi possível verificar o mapa. Tente de novo.',
  incompativel:'A nova versão do mapa precisa de um iniciador mais recente.'
 };
 const mensagensInicio={
  atual:'Iniciador atualizado. Ao abrir, o Atlas instala automaticamente as versões com assinatura verificada.',
  verificando:'Verificando o iniciador…',
  pronto:'Assinatura verificada. O novo iniciador entra em uso na próxima abertura.',
  offline:'Sem conexão para verificar o iniciador. A versão em uso foi mantida.',
  erro:'Falha ao verificar o iniciador. O Atlas manteve a última versão válida.',
  recuperado:'O Atlas restaurou a última versão válida do iniciador.',
  incompativel:'Baixe o novo ZIP para atualizar o iniciador.'
 };
 let pronta=false;
 async function aplicar(){
  if(botao.disabled)return;
  botao.disabled=true;
  aviso.textContent='Verificando a assinatura e preparando a atualização…';
  try{
   const res=await post('/atualizacao/aplicar');
   if(!res.ok)throw Error();
   const {estado,codigo}=await res.json();
   if(estado==='offline'){aviso.textContent=mensagens.offline;return}
   if(estado!=='atual'||!/^[a-f0-9]{64}$/.test(codigo))throw Error();
   pronta=false;
   botao.textContent='Verificar agora';
   if(codigo===metaPC()?.content){aviso.textContent='Atlas atualizado.';return}
   // A retomada do mapa exige que o editor já esteja livre. Só feche o
   // painel que disparou a atualização, mesmo se o usuário tiver navegado.
   aviso.textContent='O mapa será atualizado quando você terminar a edição.';
   if(secao.isConnected&&dialogo?.open&&dialogo.contains(secao))dialogo.close();
  }catch{aviso.textContent='Não foi possível atualizar. O mapa continua aberto. Tente de novo.'}
  finally{botao.disabled=false}
 }
 async function verificar(manual=false){
  botao.disabled=true;
  link.hidden=true;
  aviso.textContent=mensagens.verificando;
  try{
   const res=await post(manual?'/atualizacao/verificar':'/atualizacao/estado');
   if(!res.ok)throw Error();
   const info=await res.json(),{estado,atual,edicao,preparada,novoCliente,iniciador}=info;
   if(!Object.hasOwn(mensagens,estado)||iniciador&&!Object.hasOwn(mensagensInicio,iniciador))throw Error();
   if(Number.isFinite(atual)&&atual>0){
    const codigo=valor=>typeof valor==='string'&&/^[a-f0-9]{12}$/.test(valor);
    versao.textContent=(codigo(edicao)?'Edição '+edicao:'Em uso')+' · '+
     new Date(atual).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})+
     (codigo(preparada)?' · Pronta para abrir '+preparada:'');
   }
   const antigo=!iniciador&&(novoCliente||estado==='incompativel');
   link.hidden=!(antigo||iniciador==='incompativel');
   const inicio=antigo?'Baixe o ZIP uma vez para ativar as atualizações automáticas do iniciador.':mensagensInicio[iniciador];
   if(iniciador==='offline'&&estado==='offline')aviso.textContent='Sem conexão. O mapa e o iniciador continuam disponíveis.';
   else if(iniciador==='pronto'&&estado==='pronta')aviso.textContent='Assinatura do iniciador verificada. O mapa e o iniciador serão atualizados na próxima abertura.';
   else aviso.textContent=[mensagens[estado],inicio].filter(Boolean).join(' ');
   pronta=podeAplicar(info);
   botao.textContent=pronta?'Atualizar nesta aba':'Verificar agora';
   if(pronta)aviso.textContent='A atualização aguarda o fim da digitação ou da resposta do tutor. O Atlas salva o mapa antes de trocar a edição.';
   else if(estado==='pronta'||iniciador==='pronto'){
    if(podeAtualizarAberto()&&['pronta','atual'].includes(estado)&&['atual','pronto'].includes(iniciador))
     aviso.textContent=avisoAtalho;
    else if(!podeAtualizarAberto())aviso.textContent+=' Ao terminar, pressione Ctrl+C no Terminal e abra novamente pelo mesmo atalho.';
   }
   if(estado==='verificando'||iniciador==='verificando'){
    setTimeout(()=>{if(secao.isConnected&&(!dialogo||dialogo.open))void verificar()},2000);
    return;
   }
  }catch{aviso.textContent=mensagens.erro}
  botao.disabled=false;
 }
 botao.onclick=()=>pronta?aplicar():verificar(true);
 await verificar();
}

export async function painelComputador(box,{compacto=false,parar}={}){
 box.innerHTML=`<p class="mv-info" role="status">Verificando conexão com o site…</p>`;
 const mensagem=box.querySelector('p');
 try{
  const conta=await local('estado');
  if(!box.isConnected)return;
  const botao=document.createElement('button');
  botao.type='button';
  if(!conta.conectado){
   mensagem.textContent=compacto?'Mapas salvos neste computador.':'Conecte este computador para receber e enviar alterações automaticamente. Seus mapas locais serão reunidos com os da conta escolhida.';
   botao.className='mv-acao primary';
   botao.textContent='Sincronizar com o site';
   botao.onclick=vincular;
  }else{
   if(compacto){
    box.hidden=true;
    return;
   }
   mensagem.textContent='Computador vinculado a '+(conta.email||'sua conta do Atlas')+' até '+data(conta.expira)+'. Você pode trabalhar sem conexão. Os mapas serão atualizados quando a internet voltar.';
   botao.className='mv-sair';
   botao.textContent='Desconectar este computador';
   botao.onclick=async()=>{
    botao.disabled=true;
    try{
     const {revocado}=await local('desconectar');
     parar?.();
     mensagem.textContent=revocado?'Computador desconectado. Seus mapas continuam aqui.':
      'Conexão local removida. Confira os acessos no site quando estiver online.';
     botao.remove();
    }catch{
     mensagem.textContent='Não foi possível confirmar a desconexão. Verifique o acesso no site.';
     botao.disabled=false;
    }
   };
  }
  box.append(botao);
 }catch{mensagem.textContent='Abra o Atlas no computador para verificar a sincronização.'}
 if(!compacto&&box.isConnected)await painelAtualizacao(box);
}

export async function painelSite(box,estatico){
 if(estatico){
  box.innerHTML=`<p>A prévia do jogo salva os mapas neste navegador.</p><a href="${oficial}">Abrir o site com sincronização</a>`;
  return;
 }
 box.innerHTML=`<p role="status">Verificando sua conta…</p>`;
 const texto=box.querySelector('p');
 try{
  const res=await fetch(api+'estado',{cache:'no-store',redirect:'error'});
  if(res.status===401){
   texto.textContent='Seus mapas ficam neste navegador. Para sincronizar com outros dispositivos, entre com a mesma conta em cada um.';
   const a=document.createElement('a');
   a.target='_top';
   a.href='/signin-with-chatgpt?return_to=%2Fmapa-mental.html';
   a.textContent='Entrar com ChatGPT';
   box.append(a);return;
  }
  if(!res.ok)throw Error();
  const {email,dispositivos}=await res.json();
  texto.textContent=email?'Conta do site · '+email:'Conta conectada ao site';
  const orientacao=document.createElement('p');
  orientacao.textContent='Na edição para computador, escolha “Sincronizar com o site”. Depois, as mudanças aparecem nos dois mapas em poucos segundos.';
  box.append(orientacao);
  if(!dispositivos.length)return;
  const grupo=document.createElement('details');
  const resumo=document.createElement('summary');
  const atualizar=()=>{resumo.textContent='Computadores vinculados ('+grupo.querySelectorAll('button').length+')'};
  grupo.append(resumo);box.append(grupo);
  for(const item of dispositivos){
   const linha=document.createElement('div'),info=document.createElement('span'),botao=document.createElement('button');
   info.textContent='Conectado em '+new Date(item.creado).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})+' · até '+data(item.expira);
   botao.type='button';botao.textContent='Desconectar';botao.className='mv-sair';
   botao.onclick=async()=>{
    botao.disabled=true;
    try{
     const result=await post(api+'revocar',{id:item.id});
     if(!result.ok&&result.status!==404)throw Error();
     linha.remove();atualizar();orientacao.textContent='Acesso removido. As cópias dos mapas foram mantidas.';
    }catch{botao.disabled=false;orientacao.textContent='Não foi possível remover o acesso. Tente de novo.'}
   };
   linha.className='mv-aparelho';
   linha.append(info,botao);grupo.append(linha);
  }
  atualizar();
 }catch{texto.textContent='Não foi possível verificar os computadores vinculados. Seus mapas continuam disponíveis neste navegador.'}
}
