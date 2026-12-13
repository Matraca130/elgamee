// Canal de atualizações da edição para computador. Só recursos públicos do mapa
// entram no navegador. O servidor, o iniciador e as autorizações ficam separados.
import {createHash,randomUUID} from 'node:crypto';
import {lstat,open,readFile,rename,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {setTimeout as aguardar} from 'node:timers/promises';

const origem='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/atlas/';
const limite=24*1024*1024;
const formato=1;
const hashOk=h=>typeof h==='string'&&/^[0-9a-f]{64}$/.test(h);
const sha=b=>createHash('sha256').update(b).digest('hex');
const erro=()=>{throw new Error('Pacote do mapa inválido')};
export const recursoWeb=nome=>/^(?:mapa-mental\.html|mapa-[a-z0-9-]+\.(?:css|js)|personajes-estudio\.js|personajes-estudio\/[a-z0-9_-]+\.webp|(?:elenco-sprites|estudos-toxo-auli|influenza-broto-b)\.webp)$/i.test(nome);

function manifesto(dados){
 const m=JSON.parse(dados);
 if(!m||!Number.isSafeInteger(m.formato)||!Number.isSafeInteger(m.publicado)||m.publicado<=0||
    m.publicado>8640000000000000||!hashOk(m.sha256)||!hashOk(m.cliente)||
    !Number.isSafeInteger(m.tamanho)||m.tamanho<1||m.tamanho>limite)erro();
 const {formato,publicado,sha256,tamanho,cliente}=m;
 return {formato,publicado,sha256,tamanho,cliente};
}

function conferir(m,bytes){
 if(m.formato!==formato||bytes.length!==m.tamanho||sha(bytes)!==m.sha256)erro();
 const pacote=JSON.parse(bytes);
 const recursos=new Map();
 for(const [nome,b64] of Object.entries(pacote)){
  if(recursos.size>=2048||!recursoWeb(nome)||typeof b64!=='string'||!b64.length)erro();
  const dados=Buffer.from(b64,'base64');
  if(dados.toString('base64')!==b64)erro();
  recursos.set(nome,dados);
 }
 const html=recursos.get('mapa-mental.html')?.toString('utf8');
 if(!html?.includes('name="atlas-plan-local"')||!html.includes('name="atlas-progresso-local"')||
    !html.includes('./mapa-mental.js')||!html.includes('./mapa-mental.css'))erro();
 // Um módulo ausente não pode deixar o mapa em branco na próxima abertura.
 for(const [nome,arquivo] of recursos){
  if(!nome.endsWith('.js')&&!nome.endsWith('.html'))continue;
  const ref=nome.endsWith('.html')?/\b(?:src|href)=["']\.\/([^"'?]+)\b/g:
   /\b(?:from\s*|import\s*(?:\(\s*)?)["']\.\/([^"'?]+)\b/g;
  for(const [,dependencia] of arquivo.toString().matchAll(ref)){
   if(!recursos.has(dependencia))erro();
  }
 }
 return {m,recursos};
}

async function baixar(fetchImpl,nome,maximo){
 const res=await fetchImpl(origem+nome,{method:'GET',credentials:'omit',redirect:'error',
   cache:'no-store',signal:AbortSignal.timeout(20000)});
 if(!res.ok)throw new TypeError('Indisponível');
 if(!res.body||Number(res.headers.get('content-length'))>maximo||
   !/^application\/json\b/i.test(res.headers.get('content-type')||''))erro();
 let tamanho=0;
 const partes=[];
 for await(const parte of res.body){
  tamanho+=parte.length;
  if(tamanho>maximo)erro();
  partes.push(parte);
 }
 return Buffer.concat(partes,tamanho);
}

async function salvar(caminho,metadados,bytes){
 // Um único arquivo de dados e uma troca atômica. Nenhum caminho vem da rede.
 const tmp=caminho+'.'+randomUUID();
 const arquivo=await open(tmp,'wx',0o600);
 try{
  try{
   await arquivo.writeFile(Buffer.concat([Buffer.from(JSON.stringify(metadados)+'\n'),bytes]));
   await arquivo.sync();
  }finally{await arquivo.close()}
  await rename(tmp,caminho);
 }catch(e){
  await rm(tmp,{force:true}).catch(()=>{});
  throw e;
 }
}

async function cache(caminho,base,iniciador){
 const info=await lstat(caminho);
 if(!info.isFile()||info.nlink!==1||info.size>limite+4096||
   (process.getuid&&info.uid!==process.getuid()))erro();
 const dados=await readFile(caminho);
 const fim=dados.indexOf(10);
 if(fim<0||fim>4096)erro();
 const cabecalho=dados.subarray(0,fim);
 const m=iniciador?iniciador.validar(JSON.parse(cabecalho)):manifesto(cabecalho);
 if(m.publicado<=base.publicado)return null;
 return conferir(m,dados.subarray(fim+1));
}

// As verificações em segundo plano só preparam um pacote. A troca explícita
// pelo atalho é atômica e preserva os recursos das abas da edição anterior.
export async function atualizarMapa({dir,carpeta,iniciador,fetchImpl=fetch,espera=1600,esperaPacote=10000,intervalo=600000}){
 const base=manifesto(await readFile(join(dir,'versao.json')));
 if(base.formato!==formato)erro();
 const caminho=join(carpeta,'mapa-publicado-v1.cache');
 let proxima=await cache(caminho,base,iniciador).catch(()=>null) || {m:base,recursos:null};
 let ativa=proxima, andamento=null, situacao='atual', novoCliente=false;
 let primeira=iniciador?.primeira,baixando=false;
 const estado=()=>({
  ...(iniciador?{iniciador:iniciador.estado()}:{}),
  estado:andamento?'verificando':ativa!==proxima?'pronta':situacao,
  edicao:ativa.m.sha256.slice(0,12),preparada:ativa!==proxima?proxima.m.sha256.slice(0,12):null,
  atual:ativa.m.publicado,disponivel:ativa!==proxima?proxima.m.publicado:null,novoCliente
 });
 async function buscar(){
  let m,assinada;
  if(iniciador){
   const proximaConsulta=primeira||iniciador.consultar();
   primeira=null;
   assinada=await proximaConsulta;
   if(!assinada){
    const status=iniciador.estado();
    situacao=['offline','incompativel'].includes(status)?status:'erro';
    return;
   }
   m=iniciador.validar(assinada);
  }else m=manifesto(await baixar(fetchImpl,'versao.json',4096));
  if(m.publicado<proxima.m.publicado){situacao='erro';return}
  novoCliente=!iniciador&&m.cliente!==base.cliente;
  if(m.formato!==formato){situacao='incompativel';return}
  if(m.publicado===proxima.m.publicado&&m.sha256!==proxima.m.sha256)erro();
  if(m.sha256!==proxima.m.sha256){
   baixando=true;
   try{
    const bytes=await baixar(fetchImpl,'mapa.json',m.tamanho);
    const pacote=conferir(m,bytes);
    await salvar(caminho,assinada||m,bytes);
    proxima=pacote;
   }finally{baixando=false}
  }
  situacao='atual';
 }
 function verificar(){
  if(!andamento){
   andamento=buscar().catch(e=>{
    situacao=e instanceof TypeError||e.name==='TimeoutError'||e.name==='AbortError'?'offline':'erro';
   }).finally(()=>{andamento=null});
  }
  return andamento.then(estado);
 }
 // Mantém a abertura rápida sem internet. Se o manifesto já confirmou uma
 // edição diferente, dá tempo ao mesmo download para entrar nesta abertura.
 const inicial=verificar();
 await Promise.race([inicial,aguardar(espera,null,{ref:false})]);
 if(baixando)await Promise.race([inicial,aguardar(esperaPacote,null,{ref:false})]);
 ativa=proxima;
 const relogio=setInterval(verificar,intervalo);
 relogio.unref();
 async function ativar(){
  if(andamento)await andamento;
  ativa=proxima;
  return estado();
 }
 return {get recursos(){return ativa.recursos},get codigo(){return ativa.m.sha256},
  estado,verificar,ativar,fechar:()=>clearInterval(relogio)};
}
