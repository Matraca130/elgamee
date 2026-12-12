// A tela e as anotações usam chaves, requisições e revisões independentes.
const API='/api/mapa-tela', BASE='atlas-viral-tela-v1', ATIVA=BASE+':ativa';
const chave=id=>id?BASE+':conta:'+id:BASE+':local';
const iguais=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const revisao=n=>Number.isSafeInteger(n)&&n>=0;
const vazio=()=>({revision:0,valor:null,pendente:false});
const apenasLocal=()=>!!globalThis.document?.querySelector?.('meta[name="atlas-progresso-local"],meta[name="atlas-plan-local"]')||
 /(^|\.)github\.io$/i.test(globalThis.location?.hostname)||globalThis.location?.protocol==='file:';

export function iniciarSyncTela({normalizar,aplicar,status,pausado=()=>false,fetchImpl=globalThis.fetch,
 local=apenasLocal(),armazenamento=()=>globalThis.localStorage}){
 const win=globalThis.window,doc=globalThis.document;
 let timer,ocupado=false,repetir=false,parado=false,conflito=null,gravado=true;
 let conta='',copia=null,ultimo='';
 try{if(!local)conta=armazenamento().getItem(ATIVA)||''}catch{gravado=false}
 function carregar(id){
  try{
   copia=armazenamento().getItem(chave(id));
   const s=JSON.parse(copia);
   if(s?.valor&&revisao(s.revision))return {valor:normalizar(s.valor),revision:s.revision,pendente:!!s.pendente};
  }catch{gravado=false}
  return vazio();
 }
 let tela=carregar(conta);
 const ler=()=>tela.valor?normalizar(tela.valor):null;
 function guardar(edicao=false){
  try{
   const storage=armazenamento();
   // Uma resposta de rede atrasada não pode apagar a edição local mais
   // recente de outra aba fechada antes de enviá-la.
   if(!edicao&&storage.getItem(chave(conta))!==copia)return;
   const json=JSON.stringify(tela);
   storage.setItem(chave(conta),json);
   copia=json;
   if(!local)storage.setItem(ATIVA,conta);
   gravado=true;
  }catch{gravado=false}
 }
 function informar(texto){
  if(conflito)texto='Há outra versão da tela na conta. Qual você quer manter?';
  if(texto!==ultimo){ultimo=texto;status(texto,!!conflito)}
 }
 function localmente(motivo=''){
  informar(gravado?'Neste navegador'+motivo:'Sem armazenamento local · Sincronização não confirmada');
 }
 function confirmado(){
  informar(gravado?'Tela sincronizada':'Salvo na conta · Sem cópia local');
 }
 function agendar(ms){
  clearTimeout(timer);
  if(parado||local||conflito||(!tela.pendente&&doc?.visibilityState==='hidden'))return;
  timer=setTimeout(atualizar,ms);
  timer.unref?.();
 }
 function salvar(valor){
  tela={valor:normalizar(valor),revision:tela.revision,pendente:!local};
  guardar(true);
  if(local||!gravado)localmente();
  else informar('Sincronizando…');
  agendar(350);
 }
 function receber(proxima){
  const mudou=!iguais(tela.valor,proxima.valor);
  tela=proxima;
  guardar();
  if(mudou)aplicar(normalizar(tela.valor));
 }
 function trocarConta(id){
  if(conta===id)return;
  // Uma edição feita antes do primeiro login pode ser enviada à conta,
  // mas uma edição da conta anterior nunca atravessa a troca de usuário.
  const anterior=conta;
  conta=id;
  const existente=carregar(conta);
  if(!anterior&&tela.pendente&&tela.valor&&!existente.pendente){
   guardar();
   if(gravado)try{armazenamento().removeItem(chave(''))}catch{}
  }else receber(existente);
 }
 function resolver(origem){
  if(!conflito||!['local','conta'].includes(origem))return;
  const outra=conflito;
  conflito=null;
  if(origem==='conta'){
   receber(outra);
   confirmado();
   agendar(15000);
  }else{
   tela.revision=outra.revision;
   salvar(tela.valor);
  }
 }
 async function atualizar(){
  if(parado)return;
  if(local){localmente();return}
  if(conflito)return;
  if(ocupado){repetir=true;return}
  if(pausado()&&!tela.pendente){agendar(1500);return}
  clearTimeout(timer);
  ocupado=true;
  const opts={credentials:'same-origin',cache:'no-store'};
  let intervalo=15000;
  try{
   const res=await fetchImpl(API,opts);
   if(parado)return;
   if(res.status===401){
    if(conta&&pausado()){intervalo=1500;return}
    trocarConta('');
    localmente(' · Entre para sincronizar');
    return;
   }
   if(!res.ok)throw Error();
   const data=await res.json();
   if(parado)return;
   if(!data.userId||typeof data.userId!=='string'||!revisao(data.revision)||
      (data.revision===0?data.valor!==null:data.valor?.v!==1))throw Error();
   // Um gesto pode ter começado após o GET. Adie apenas as trocas de tela.
   if(pausado()&&(!tela.pendente||data.userId!==conta)){intervalo=1500;return}
   trocarConta(data.userId);
   // Uma aba pode confirmar uma nova revisão enquanto esta consulta viaja.
   if(data.revision<tela.revision)throw Error();
   const outra={valor:data.valor?normalizar(data.valor):null,revision:data.revision,pendente:false};
   if(!tela.pendente||iguais(tela.valor,outra.valor)){
    if(tela.pendente||tela.revision!==outra.revision||!iguais(tela.valor,outra.valor))receber(outra);
    confirmado();
    return;
   }
   if(tela.revision!==outra.revision){
    conflito=outra;
    informar();
    return;
   }
   const {revision,valor}=tela;
   const put=await fetchImpl(API,{...opts,method:'PUT',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({userId:conta,revision,valor})});
   if(parado)return;
   if(put.status===409){intervalo=100;return}
   if(put.status===413){localmente(' · Tela grande demais para sincronizar');return}
   if(!put.ok)throw Error();
   const salvo=await put.json();
   if(parado)return;
   if(salvo.userId!==conta||salvo.revision!==revision+1)throw Error();
   // A confirmação se refere ao que foi enviado, não a possíveis edições posteriores.
   tela.revision=salvo.revision;
   tela.pendente=!iguais(tela.valor,valor);
   guardar();
   if(tela.pendente)intervalo=100;
   else confirmado();
  }catch{
   if(!parado)localmente(' · Sincronização pendente');
  }finally{
   ocupado=false;
   agendar(repetir?0:intervalo);
   repetir=false;
  }
 }
 function outraAba(event){
  if(event.key!==chave(conta)||!event.newValue||tela.pendente||conflito)return;
  if(!local&&pausado()){agendar(1500);return}
  const nova=carregar(conta);
  if(!nova.valor||nova.revision<tela.revision)return;
  const mudou=!iguais(tela.valor,nova.valor);
  tela=nova;
  if(mudou)aplicar(ler());
  if(tela.pendente)agendar(1000);
 }
 function acordar(){if(doc?.visibilityState!=='hidden')agendar(0)}
 function parar(){
  parado=true;
  clearTimeout(timer);
  win?.removeEventListener('storage',outraAba);
  win?.removeEventListener('online',acordar);
  win?.removeEventListener('focus',acordar);
  doc?.removeEventListener('visibilitychange',acordar);
 }
 win?.addEventListener('storage',outraAba);
 if(!local){
  win?.addEventListener('online',acordar);
  win?.addEventListener('focus',acordar);
  doc?.addEventListener('visibilitychange',acordar);
  agendar(0);
 }else queueMicrotask(()=>{if(!parado)localmente()});
 return {ler,salvar,resolver,atualizar,parar};
}
