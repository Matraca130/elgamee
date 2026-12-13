// A edição exibida só muda após uma solicitação do atalho, em um ponto
// seguro. A área de transferência é local, exclusiva da aba e de uso único.
const chave='atlas-retorno-atalho-v1';
const codigoValido=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s);
const texto=new TextEncoder();
async function assinatura(livro){
 const hash=await crypto.subtle.digest('SHA-256',texto.encode(livro));
 return [...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
// Desfazer pode conter dezenas de versões de um mapa. Nunca descartar
// parte do histórico ou substituir o livro para caber no armazenamento.
async function codificar(dados){
 const s=JSON.stringify(dados);
 if(s.length<64000||typeof CompressionStream!=='function')return s;
 const fluxo=new Blob([s]).stream().pipeThrough(new CompressionStream('gzip'));
 const bytes=new Uint8Array(await new Response(fluxo).arrayBuffer());
 let binario='';
 for(let i=0;i<bytes.length;i+=8192)binario+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return 'gz:'+btoa(binario);
}
async function ler(s){
 if(!s.startsWith('gz:'))return JSON.parse(s);
 const bytes=Uint8Array.from(atob(s.slice(3)),c=>c.charCodeAt(0));
 const fluxo=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 return JSON.parse(await new Response(fluxo).text());
}
export function edicaoAberta(){
 const codigo=document.querySelector('meta[name="atlas-edicao-pc"]')?.content;
 return codigoValido(codigo)?codigo:null;
}
// O vínculo com o computador faz uma ida e volta na mesma aba. Esta cópia
// nunca vai no endereço, no pedido de autorização nem no livro sincronizado.
const chaveConexao='atlas-voltar-da-conexao-v1';
export async function guardarConexao(estado,livro){
 const antes=livro();
 if(!antes)throw Error('Mapa sem salvar');
 const s=await codificar({codigo:'conexao',estado,base:await assinatura(antes),ate:Date.now()+300000});
 if(antes!==livro())throw Error('O mapa mudou');
 sessionStorage.setItem(chaveConexao,s);
 if(sessionStorage.getItem(chaveConexao)!==s)throw Error('Não foi possível preservar a aba');
}
export function retomarConexao(livro){
 return retomar(chaveConexao,'conexao',livro);
}
export async function retomarAtalho(codigo,livro){
 if(codigoValido(codigo))return retomar(chave,codigo,livro);
}
async function retomar(nome,codigo,livro){
 try{
  const s=sessionStorage.getItem(nome);
  if(!s)return;
  sessionStorage.removeItem(nome);
  const x=await ler(s);
  if(x.codigo!==codigo||!Number.isFinite(x.ate)||x.ate<Date.now()||
    !livro||x.base!==await assinatura(livro))return;
  const r=x.estado;
  if(!r||typeof r.pagina!=='string'||!Array.isArray(r.desfazer)||!Array.isArray(r.refazer)||
   ![r.vista?.x,r.vista?.y,r.vista?.z].every(Number.isFinite)||r.vista.z<=0)return;
  return r;
 }catch{}
}
export function observarAtalho({codigo,ocupado,salvar,capturar,livro,notificar}){
 if(!codigoValido(codigo)||typeof EventSource!=='function')return ()=>{};
 let canal,alvo,espera,ultimaAcao=0,versao=0,avisado='',encerrado=false,preparando=false;
 const tocar=()=>{ultimaAcao=Date.now();versao++};
 function agendar(ms){
  clearTimeout(espera);
  if(!encerrado&&alvo)espera=setTimeout(aplicar,ms);
 }
 function informar(mensagem){
  if(avisado!==mensagem){notificar(mensagem);avisado=mensagem}
 }
 async function aplicar(){
  if(!alvo||encerrado||preparando||!canal)return;
  if(document.hidden)return;
  const motivo=ocupado();
  if(motivo||Date.now()-ultimaAcao<850){
   if(motivo)informar(typeof motivo==='string'?motivo:'Atualização pronta. Vou esperar você terminar esta edição.');
   agendar(600);return;
  }
  preparando=true;
  try{
   const proxima=alvo;
   if(!salvar())throw Error();
   const antes=livro(),gesto=versao;
   if(!antes)throw Error();
   const estado=capturar();
   const s=await codificar({codigo:proxima,ate:Date.now()+120000,estado,base:await assinatura(antes)});
   if(encerrado||!alvo||!canal)return;
   if(document.hidden||gesto!==versao||ocupado()||proxima!==alvo||livro()!==antes){
    agendar(600);return;
   }
   sessionStorage.setItem(chave,s);
   if(sessionStorage.getItem(chave)!==s)throw Error();
   location.reload();
   parar();
  }catch{
   alvo=null;
   try{sessionStorage.removeItem(chave)}catch{}
   notificar('Mantive esta aba aberta. Confira o salvamento antes de usar o atalho outra vez.');
  }finally{preparando=false}
 }
 function receber(e){
  let m;try{m=JSON.parse(e.data)}catch{return}
  if(encerrado||!m)return;
  if(m.verificando){
   notificar('Verificando se há uma nova edição do Atlas…');return;
  }
  if(!codigoValido(m.codigo))return;
  if(m.atalho)window.focus?.();
  if(m.codigo===codigo){
   alvo=null;
   if(m.atalho)notificar(m.estado==='atual'?'Atlas atualizado. Você já está na última edição.':
    m.estado==='offline'?'Sem conexão. Mantive sua edição aberta.':'Não consegui verificar a atualização. Mantive sua edição.');
   return;
  }
  if(m.codigo!==alvo)avisado='';
  alvo=m.codigo;agendar(100);
 }
 function conectar(){
  if(encerrado||canal)return;
  canal=new EventSource('/atualizacao/aberta?edicao='+codigo);
  canal.onmessage=receber;
 }
 function suspender(){
  versao++;canal?.close();canal=null;clearTimeout(espera);
 }
 function voltar(){if(!document.hidden)agendar(150)}
 const eventos=['input','keydown','pointerdown','wheel','compositionstart','compositionend'];
 function parar(){
  encerrado=true;suspender();
  for(const evento of eventos)document.removeEventListener(evento,tocar,true);
  document.removeEventListener('visibilitychange',voltar);
  window.removeEventListener('pagehide',suspender);
  window.removeEventListener('pageshow',conectar);
 }
 for(const evento of eventos)document.addEventListener(evento,tocar,{capture:true,passive:true});
 document.addEventListener('visibilitychange',voltar);
 window.addEventListener('pagehide',suspender);
 window.addEventListener('pageshow',conectar);
 conectar();
 return parar;
}
