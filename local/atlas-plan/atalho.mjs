// Base de confiança da edição de computador. O atalho permanece no ZIP extraído.
// Só os cinco módulos assinados do iniciador podem entrar na pasta de versões.
import {createHash,createPublicKey,verify} from 'node:crypto';
import {lstat,mkdir,mkdtemp,readFile,readdir,rename,rm,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {setTimeout as aguardar} from 'node:timers/promises';
import {chavePublica} from './chave.mjs';

const origem='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/atlas/';
const modulos=['atlas.mjs','atualizar.mjs','respuestas.mjs','sesion.mjs','vinculo.mjs'];
const limite=1024*1024;
const nomePasta=m=>'v-'+m.publicado+'-'+m.cliente;
const formatoPasta=/^v-\d{1,16}-[a-f0-9]{64}$/;
const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
const proprio=st=>!process.getuid||st.uid===process.getuid();
const recusar=()=>{throw Error('Versão do iniciador não verificada.')};
const copiar=a=>JSON.stringify(a);
const publica=createPublicKey({key:Buffer.from(chavePublica,'base64'),type:'spki',format:'der'});

export function validarAssinatura({versao:m,assinatura},chave=publica){
 if(!m||typeof assinatura!=='string'||!/^[A-Za-z0-9+/]{86}==$/.test(assinatura)||
    !Number.isSafeInteger(m.publicado)||m.publicado<=0||m.publicado>8640000000000000||
    !Number.isSafeInteger(m.formato)||!Number.isSafeInteger(m.tamanho)||m.tamanho<1||
    ![m.sha256,m.cliente].every(s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s))||
    !verify('sha256',Buffer.from(copiar(m)),{key:chave,dsaEncoding:'ieee-p1363'},Buffer.from(assinatura,'base64')))recusar();
 return m;
}

async function arquivo(path,max){
 const s=await lstat(path);
 if(!s.isFile()||s.nlink!==1||!proprio(s)||s.size>max)recusar();
 return readFile(path);
}

async function pasta(path){
 const s=await lstat(path);
 if(!s.isDirectory()||!proprio(s)||(process.platform!=='win32'&&(s.mode&0o022)))recusar();
}

async function buscar(fetchImpl,nome,max){
 const res=await fetchImpl(origem+nome,{credentials:'omit',redirect:'error',cache:'no-store',
   method:'GET',signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw new TypeError('Sem conexão com o canal do Atlas.');
 if(!/^application\/json\b/i.test(res.headers.get('content-type')||'')||!res.body||
    Number(res.headers.get('content-length'))>max)recusar();
 const partes=[];
 let tamanho=0;
 for await(const dados of res.body){
  tamanho+=dados.length;
  if(tamanho>max)recusar();
  partes.push(dados);
 }
 return Buffer.concat(partes,tamanho);
}

async function lerEdicao(cache,nome,validar){
 if(!formatoPasta.test(nome))recusar();
 const path=join(cache,nome);
 await pasta(path);
 const pacote=JSON.parse(await arquivo(join(path,'manifesto.json'),4096));
 const m=validar(pacote);
 if(m.formato!==1||nomePasta(m)!==nome)recusar();
 const ficheiros=await readdir(path);
 const rejeitada=ficheiros.includes('falhou');
 if(ficheiros.length!==modulos.length+1+Number(rejeitada))recusar();
 const codigos={};
 for(const chave of modulos){
  codigos[chave]=(await arquivo(join(path,chave),limite)).toString('base64');
 }
 if(sha(copiar(codigos))!==m.cliente)recusar();
 return {path,m,rejeitada};
}

async function instalar(cache,pacote,bytes,validar){
 const m=validar(pacote);
 if(m.formato!==1||sha(bytes)!==m.cliente)recusar();
 const codigos=JSON.parse(bytes);
 if(copiar(Object.keys(codigos))!==copiar(modulos))recusar();
 const path=join(cache,nomePasta(m));
 const tmp=await mkdtemp(join(cache,'preparo-'));
 try{
  const gravar=(nome,dados)=>writeFile(join(tmp,nome),dados,{mode:0o600,flag:'wx'});
  await gravar('manifesto.json',copiar(pacote));
  for(const nome of modulos){
   const conteudo=Buffer.from(codigos[nome],'base64');
   if(!conteudo.length||conteudo.toString('base64')!==codigos[nome])recusar();
   await gravar(nome,conteudo);
  }
  await rename(tmp,path);
 }catch(e){
  await rm(tmp,{recursive:true,force:true}).catch(()=>{});
  throw e;
 }
 return lerEdicao(cache,nomePasta(m),validar);
}

// O primeiro início confere a publicação antes de selecionar o servidor.
// Depois disso, qualquer novidade fica preparada para a próxima abertura.
export async function iniciarComAtualizacao({dir,carpeta,iniciar,fetchImpl=fetch,chave=publica,espera=1600}){
 const validar=p=>validarAssinatura(p,chave);
 const base=JSON.parse(await readFile(join(dir,'versao.json')));
 const cache=join(carpeta,'iniciador-v1');
 await mkdir(cache,{recursive:true,mode:0o700});
 await pasta(carpeta);await pasta(cache);
 let recuperado=false,estado='atual',consulta,ativa;
 const instaladas=[];
 for(const nome of (await readdir(cache)).filter(n=>formatoPasta.test(n))){
  try{
   const edicao=await lerEdicao(cache,nome,validar);
   if(edicao.m.publicado>base.publicado)instaladas.push(edicao);
  }catch{recuperado=true}
 }
 instaladas.sort((a,b)=>b.m.publicado-a.m.publicado);
 const original={m:base,path:dir};
 let ultima=instaladas[0]||original;
 const candidatas=instaladas.filter(e=>!e.rejeitada);
 const estadoAtual=()=>consulta?'verificando':recuperado||ultima.rejeitada?'recuperado':
  ativa&&ultima.m.cliente!==ativa.m.cliente?'pronto':estado;
 async function verificar(){
  const aviso=JSON.parse(await buscar(fetchImpl,'iniciador.json',4096));
  const m=validar(aviso);
  if(m.formato!==1){estado='incompativel';throw Error('Formato incompatível')}
  if(m.publicado<ultima.m.publicado||
     (m.publicado===ultima.m.publicado&&m.cliente!==ultima.m.cliente))recusar();
  if(m.cliente!==ultima.m.cliente){
   const dados=await buscar(fetchImpl,'cliente.json',limite);
   ultima=await instalar(cache,aviso,dados,validar);
   candidatas.unshift(ultima);
   if(!ativa)recuperado=false;
  }
  estado='atual';
  return aviso;
 }
 function consultar(){
  if(!consulta){
   estado='atual';
   consulta=verificar().catch(e=>{
    if(estado!=='incompativel')estado=e instanceof TypeError||['TimeoutError','AbortError'].includes(e.name)?'offline':'erro';
    return null;
   }).finally(()=>{consulta=null});
  }
  return consulta;
 }
 const primeira=consultar();
 await Promise.race([primeira,aguardar(espera,null,{ref:false})]);
 const canal={consultar,validar,estado:estadoAtual,primeira};
 // Não substituir módulos de um servidor que já está em execução.
 for(const candidata of [...candidatas,original]){
  ativa=candidata;
  try{
   let executar=iniciar;
   if(ativa!==original){
    const conferida=await lerEdicao(cache,nomePasta(ativa.m),validar);
    if(conferida.rejeitada)recusar();
    executar=(await import(pathToFileURL(join(conferida.path,'atlas.mjs')).href)).iniciarAtlas;
    if(typeof executar!=='function')recusar();
   }
   const ligado=await executar({dir,carpeta,iniciador:canal});
   // Manter a anterior e a cópia do ZIP além da versão em uso.
   const manter=new Set([ativa,ultima,candidatas.find(e=>e.m.publicado<ativa.m.publicado&&!e.rejeitada)]);
   for(const antiga of instaladas){
    if(!manter.has(antiga))await rm(antiga.path,{recursive:true,force:true}).catch(()=>{});
   }
   return ligado;
  }catch(e){
   if(ativa===original||e.code==='EADDRINUSE')throw e;
   recuperado=true;
   ativa.rejeitada=true;
   await writeFile(join(ativa.path,'falhou'),'',{flag:'wx',mode:0o600}).catch(()=>{});
   console.warn('O novo iniciador não abriu. Voltando à versão anterior do Atlas.');
  }
 }
}
