// Este servidor solo se ejecuta en el equipo que abre el mapa.
import {createServer} from 'node:http';
import {watch} from 'node:fs';
import {setTimeout as esperar} from 'node:timers/promises';
import {readFile,writeFile,rename,rm,lstat,unlink} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join,extname} from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {spawn} from 'node:child_process';
import {randomBytes,createDecipheriv,createECDH} from 'node:crypto';
import {once} from 'node:events';
import {atualizarMapa,recursoWeb} from './atualizar.mjs';
import {crearVinculo} from './vinculo.mjs';
import {crearSesion} from './sesion.mjs';
import {modelos,responder} from './respuestas.mjs';

const root=fileURLToPath(new URL('./',import.meta.url));
const privado=join(homedir(),'.atlas-viral','plan');
const oficial='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const vigencia=30*60*1000;
const random=()=>randomBytes(32).toString('hex');
const mime={'.css':'text/css','.js':'text/javascript','.html':'text/html','.webp':'image/webp'};
const json=(res,obj,code=200)=>{
 res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'});
 res.end(JSON.stringify(obj));
};
function redirect(res,where){
 res.writeHead(303,{location:where});res.end();
}
const seguras=new Set(['Aviso','ErrorPlan']);
function mensaje(e){
 if(e?.name==='AbortError'||e?.name==='TimeoutError')return 'La consulta se interrumpió. Intentá de nuevo.';
 return seguras.has(e?.constructor?.name)?e.message:'No se pudo completar la operación. Volvé a abrir Atlas.';
}
async function body(req,limit=512000){
 let size=0,parts=[];
 for await(const chunk of req){
  size+=chunk.length;
  if(size>limit)throw RangeError();
  parts.push(chunk);
 }
 return Buffer.concat(parts).toString('utf8');
}
async function archivo(path,dir,res,recursos,codigo){
 const name=path==='/'?'mapa-mental.html':path.slice(1);
 if(!recursoWeb(name))return json(res,{},404);
 let bytes=recursos?recursos.get(name):await readFile(join(dir,'web',name)).catch(()=>null);
 if(!bytes)return json(res,{},404);
 const ext=extname(name);
 // El formulario de acceso debe conservar Origin en el POST local.
 if(ext==='.html'){
  res.setHeader('Referrer-Policy','same-origin');
  // Cada aba continua importando os módulos da edição em que iniciou.
  // Os endpoints do plano e da sincronização mantêm a mesma origem.
  if(codigo)bytes=Buffer.from(bytes.toString('utf8')
   .replace(/((?:src|href)=["'])\.\/(?=mapa-[a-z0-9-]+\.(?:css|js)\b)/gi,'$1/edicao/'+codigo+'/')
   .replace('</head>','<meta name="atlas-edicao-pc" content="'+codigo+'"></head>'));
 }
 res.writeHead(200,{'Content-Type':mime[ext]+(ext==='.webp'?'':'; charset=utf-8')});
 res.end(bytes);
}

// O atalho instalado já seleciona e confere a assinatura dos cinco módulos.
// Reutilize o mesmo verificador para preparar o próximo atendente HTTP. O
// convite só existe neste processo, inclusive entre módulos importados de
// pastas de versões distintas. Não é enviado ao IPC nem ao navegador.
const selecao=Symbol.for('atlas.viral.selecionar-cliente.v1');
const cliente=opcoes=>({opcoes,atender:criarAtendimento,atualizar:atualizarMapa});
async function selecionarCliente(dir,carpeta){
 const {iniciarComAtualizacao}=await import(pathToFileURL(join(dir,'atalho.mjs')).href);
 const convite={dir,carpeta};
 if(globalThis[selecao])throw Error('Verificação em curso.');
 globalThis[selecao]=convite;
 try{
  const selecionado=await iniciarComAtualizacao({dir,carpeta,iniciar:cliente});
  if(!selecionado?.opcoes?.iniciador||typeof selecionado.atender!=='function')throw Error('Iniciador incompatível.');
  return selecionado;
 }finally{delete globalThis[selecao]}
}

export async function abrirAtlas({port=47831,dir=root,carpeta=privado,sesiones=crearSesion,vinculos=crearVinculo,verModelos=modelos,consulta=responder,
 primerInicio=process.platform==='win32'&&process.env.ATLAS_PRIMER_INICIO==='1',
 iniciador,atualizador=dir===root||iniciador?atualizarMapa:null}={}){
 let origin,atender,edicao,pendente;
 const entradas=new Set();
 // Uma aba que está carregando, autorizando ou recarregando ainda não
 // aparece no canal de eventos. Dê tempo a ela antes de chamar o navegador.
 let esperaAba,transicaoAte=0,autorizandoAte=0;
 function movimentoAba(fase){
  clearTimeout(esperaAba);esperaAba=null;
  if(fase==='saiu'){transicaoAte=Date.now()+3200;return}
  autorizandoAte=fase==='autorizando'?Date.now()+30000:0;
  transicaoAte=fase==='abrindo'?Date.now()+4000:0;
 }
 function abrirUmaVez(abrir){
  if(!server.listening||abas.size||esperaAba||Date.now()<autorizandoAte)return;
  const demora=transicaoAte-Date.now();
  if(demora<=0){abrir();return}
  esperaAba=setTimeout(()=>{esperaAba=null;abrirUmaVez(abrir)},demora);
  esperaAba.unref();
 }
 function nuevaEntrada(){
  if(edicao?.codigo)movimentoAba('abrindo');
  const path='/inicio/'+random();
  entradas.add(path);
  setTimeout(()=>entradas.delete(path),120000).unref();
  return origin+path;
 }
 const session='atlas_local='+random();
 const abas=new Map(),pacotes=new Map();
 function liberar(){
  const usados=new Set([edicao?.codigo,...abas.values(),...[...pacotes.keys()].slice(-2)]);
  for(const id of pacotes.keys())if(!usados.has(id))pacotes.delete(id);
 }
 const server=createServer((req,res)=>{
  if(!atender){json(res,{},503);return}
  atender(req,res).catch(e=>{
   if(!res.headersSent)json(res,{error:mensaje(e)},400);
   else res.end();
  });
 });
 server.listen(port,'127.0.0.1');
 await once(server,'listening');
 origin='http://127.0.0.1:'+server.address().port;
 const ctx={origin,dir,session,entradas,primerInicio,flash:'',streaming:null,pareja:null,catalogo:null,abas,pacotes,liberar,movimentoAba};
 if(iniciador)ctx.aplicarNaAba=()=>reabrir();
 function instalar(mapa,rotas){
  const anterior=edicao;
  atender=rotas;edicao=mapa;
  if(mapa?.codigo)pacotes.set(mapa.codigo,mapa.recursos);
  if(anterior&&anterior!==mapa)anterior.fechar();
  liberar();
 }
 try{
  ctx.auth=await sesiones({dir:carpeta,redirectUri:origin+'/auth/callback'});
  ctx.enlace=await vinculos({dir:carpeta});
  if(atualizador){
   try{
    edicao=await atualizador({dir,carpeta,iniciador});
   }catch{console.warn('Atlas vai usar o mapa incluído nesta pasta. Não foi possível verificar a versão.')}
  }
  instalar(edicao,criarAtendimento(ctx,edicao,verModelos,consulta));
  server.once('close',()=>{clearTimeout(esperaAba);edicao?.fechar()});
 }catch(e){server.close();throw e}

 async function atualizar(){
  if(!iniciador){
   if(edicao?.ativar){
    await edicao.verificar();
    await edicao.ativar();
    instalar(edicao,atender);
   }
   return;
  }
  // O outro processo pode ter instalado um cliente novo antes do aviso.
  // Releia o cache assinado em vez de confiar em dados vindos do atalho.
  let proximo=await selecionarCliente(dir,carpeta);
  await proximo.opcoes.iniciador.primeira;
  if(proximo.opcoes.iniciador.estado()==='pronto')proximo=await selecionarCliente(dir,carpeta);
  const mapa=await proximo.atualizar(proximo.opcoes);
  try{
   const estado=await mapa.ativar();
   if(!server.listening||!mapa.codigo||estado.atual<(edicao?.estado().atual||0))throw Error('Edição indisponível.');
   if(!['atual','offline'].includes(estado.estado)||!['atual','offline'].includes(estado.iniciador))
    throw Error('Publicação não confirmada.');
   if(estado.estado==='offline'&&edicao){mapa.fechar();return 'offline'}
   const rotas=proximo.atender(ctx,mapa);
   if(typeof rotas!=='function')throw Error('Iniciador incompatível.');
   instalar(mapa,rotas);
  }catch(e){mapa.fechar();throw e}
 }
 function reabrir(abrir){
  if(pendente)return pendente;
  const emitir=dados=>{
   for(const [aba] of abas)if(!aba.destroyed)aba.write('data: '+JSON.stringify(dados)+'\n\n');
  };
  if(abrir)emitir({verificando:true});
  pendente=atualizar().then(resultado=>resultado||edicao?.estado().estado||'atual',()=> 'erro').then(estado=>{
   if(!server.listening)return;
   const resultado={codigo:edicao?.codigo,estado,atalho:!!abrir};
   if(abas.size&&edicao?.codigo)emitir(resultado);
   else if(abrir)abrirUmaVez(abrir);
   return resultado;
  }).finally(()=>{pendente=null});
  return pendente;
 }
 return {server,origin,entrada:nuevaEntrada(),nuevaEntrada,reabrir};
}

// A troca afeta apenas requisições novas. A sessão do ChatGPT e o vínculo
// dos mapas permanecem em memória, assim como a consulta que já começou.
function criarAtendimento(ctx,edicao,verModelos=modelos,consulta=responder){
 const {origin,dir,session,entradas,auth,enlace}=ctx;
 // Esta autorización efímera solo sirve para preguntas y se limita a una
 // cuenta y un modelo. Las rutas /plan y /api siguen siendo de origen local.
 async function directo(req,res,deny){
  if(req.headers.origin!==oficial||req.headers.cookie)return deny();
  res.setHeader('Access-Control-Allow-Origin',oficial);
  res.setHeader('Vary','Origin');
  if(req.method!=='POST'||req.headers['content-type']!=='text/plain'||!ctx.pareja||ctx.pareja.hasta<=Date.now())return deny();
  const actual=ctx.pareja;
  let datos;
  try{
   const paquete=Buffer.from(await body(req,850000),'base64');
   if(paquete.length<29)return deny();
   const aes=createDecipheriv('aes-256-gcm',actual.key,paquete.subarray(0,12));
   aes.setAuthTag(paquete.subarray(-16));
   datos=JSON.parse(Buffer.concat([aes.update(paquete.subarray(12,-16)),aes.final()]).toString());
  }catch{return deny()}
  if(!datos||actual!==ctx.pareja||!Number.isSafeInteger(datos.n)||datos.n<=actual.n||actual.hasta<=Date.now())return deny();
  actual.n=datos.n;
  if(datos.fin===true){ctx.pareja=null;return json(res,{ok:true})}
  const state=await auth.estado();
  if(actual!==ctx.pareja||state.active!==actual.cuenta||!state.enabled||state.welcome)return deny();
  actual.hasta=Date.now()+vigencia;
  const {pregunta,contexto,anterior,acao}=datos;
  const revisao=datos.revisao===true;
  if(revisao&&(anterior!==''||acao!==undefined||datos.tutor===true))return deny();
  return responderMapa(res,{pregunta,contexto,anterior,acao,revisao,tutor:datos.tutor===true,cuenta:actual.cuenta,model:actual.model},actual);
 }

 async function autorizar(res,id){
  const url=new URL(await auth.iniciar(id));
  if(url.origin!=='https://auth.openai.com'||url.username||url.password)throw Error();
  if(edicao?.codigo)ctx.movimentoAba?.('autorizando');
  return redirect(res,url.href);
 }
 async function handle(req,res){
  res.setHeader('Cache-Control','private, no-store');
  res.setHeader('Referrer-Policy','no-referrer');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cross-Origin-Resource-Policy','same-origin');
  res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; frame-ancestors 'none'; object-src 'none'; base-uri 'none'");
  const deny=()=>json(res,{error:'Acceso local no autorizado. Abrí Atlas desde su carpeta.'},403);
  if('http://'+req.headers.host!==origin||!req.url.startsWith('/')||!auth)return deny();
  const url=new URL(req.url,origin),path=url.pathname;
  if(url.origin!==origin)return deny();
  if(path==='/chat-mapa')return directo(req,res,deny);
  if(req.method==='GET'&&entradas.delete(path)){
   res.setHeader('Set-Cookie',session+'; Path=/; HttpOnly; SameSite=Lax');
   // Solo el primer arranque del instalador inicia el consentimiento. Nunca
   // repetirlo tras cancelar, cerrar sesión o elegir una cuenta guardada.
   if(ctx.primerInicio){
    ctx.primerInicio=false;
    try{
     const estado=await auth.estado();
     if(!estado.active&&!estado.accounts.length)return await autorizar(res,'');
    }catch(e){ctx.flash=mensaje(e);return redirect(res,'/mapa-mental.html?plan=cuenta')}
   }
   return redirect(res,'/mapa-mental.html?plan=abrir');
  }
  if(!(req.headers.cookie||'').split(/;\s*/).includes(session))return deny();
  if(path==='/auth/callback'&&req.method==='GET'){
   try{ctx.pareja=ctx.catalogo=null;await auth.terminar(url.searchParams);ctx.streaming?.abort();ctx.flash=''}
   catch(e){ctx.flash=mensaje(e)}
   return redirect(res,'/mapa-mental.html?plan=cuenta');
  }
  if(path==='/sincronizar/volver'&&req.method==='GET'){
   if(url.searchParams.get('cancelar')==='1'){
    await enlace.cancelar();
    return redirect(res,'/mapa-mental.html?sincronizar=cancelado');
   }
   try{
    await enlace.terminar(url.searchParams);
    return redirect(res,'/mapa-mental.html?sincronizar=conectado');
   }catch{return redirect(res,'/mapa-mental.html?sincronizar=error')}
  }
  // El proceso local guarda el permiso para mapas. Las credenciales de la IA
  // y las cookies del navegador no forman parte de las solicitudes al sitio.
  if(path==='/api/mapas'&&['GET','PUT'].includes(req.method)){
   if(req.headers['x-atlas']!=='mapa'||(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return deny();
   if(req.headers.origin&&req.headers.origin!==origin)return deny();
   let datos;
   if(req.method==='PUT'){
    if(req.headers.origin!==origin||req.headers['content-type']?.split(';')[0]!=='application/json')return deny();
    try{datos=await body(req,1500000)}catch{return json(res,{error:'too_large'},413)}
   }
   const cancel=new AbortController();
   res.on('close',()=>cancel.abort());
   try{
    const remote=await enlace.mapas({method:req.method,revision:url.searchParams.get('revision')??undefined,body:datos,signal:cancel.signal});
    const content=await remote.json();
    return json(res,content,remote.status);
   }catch{return json(res,{error:'offline'},503)}
  }
  if(req.method==='GET'){
   if(path==='/atualizacao/aberta'&&edicao?.codigo){
    if(req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin')return deny();
    if(req.headers.origin&&req.headers.origin!==origin)return deny();
    const id=url.searchParams.get('edicao');
    if(!ctx.pacotes.has(id))return json(res,{},404);
    res.writeHead(200,{'Content-Type':'text/event-stream','X-Accel-Buffering':'no'});
    ctx.abas.set(res,id);
    ctx.movimentoAba?.('conectada');
    res.once('close',()=>{
     ctx.abas.delete(res);ctx.liberar();
     if(!ctx.abas.size)ctx.movimentoAba?.('saiu');
    });
    res.write('data: '+JSON.stringify({codigo:edicao.codigo})+'\n\n');
    return;
   }
   const recurso=path.match(/^\/edicao\/([a-f0-9]{64})(\/.+)$/);
   if(recurso){
    if(!ctx.pacotes.has(recurso[1])||recurso[2].toLowerCase().endsWith('.html')||recurso[2]==='/')return json(res,{},404);
    return archivo(recurso[2],dir,res,ctx.pacotes.get(recurso[1]));
   }
   if(edicao?.codigo&&(path==='/'||path==='/mapa-mental.html')&&!url.searchParams.has('revisaoPC'))
    ctx.movimentoAba?.('abrindo');
   return archivo(path,dir,res,edicao?.recursos,edicao?.codigo);
  }
  if(req.method!=='POST'||req.headers.origin!==origin||
   (req.headers['sec-fetch-site']&&req.headers['sec-fetch-site']!=='same-origin'))return deny();
  const type=req.headers['content-type']?.split(';')[0];
  if(path==='/sincronizar/iniciar'&&type==='application/x-www-form-urlencoded'){
   try{
    const destino=new URL(await enlace.iniciar());
    if(destino.origin!=='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site'||destino.pathname!=='/mapa-vincular.html')return deny();
    if(edicao?.codigo)ctx.movimentoAba?.('autorizando');
    return redirect(res,destino.href);
   }catch{return redirect(res,'/mapa-mental.html?sincronizar=error')}
  }
  if(path==='/plan/iniciar'&&type==='application/x-www-form-urlencoded'){
   try{
    const id=new URLSearchParams(await body(req)).get('cuenta')||'';
    ctx.pareja=ctx.catalogo=null;ctx.streaming?.abort();
    return await autorizar(res,id);
   }catch(e){ctx.flash=mensaje(e);return redirect(res,'/mapa-mental.html?plan=cuenta')}
  }
  if(type!=='application/json'||req.headers['x-atlas']!=='mapa')return deny();
  const data=JSON.parse(await body(req));
  if(!data||typeof data!=='object'||Array.isArray(data))return deny();
  if(path==='/atualizacao/estado'||path==='/atualizacao/verificar'){
   if(!edicao)return json(res,{estado:'erro'},503);
   const info=path.endsWith('/verificar')?await edicao.verificar():edicao.estado();
   return json(res,ctx.aplicarNaAba&&ctx.abas.size?{...info,aplicarNaAba:true}:info);
  }
  if(path==='/atualizacao/aplicar'){
   // A ação do painel exige uma aba conectada e nunca abre o navegador.
   if(!ctx.aplicarNaAba||!ctx.abas.size)return json(res,{estado:'erro'},409);
   return json(res,await ctx.aplicarNaAba());
  }
  if(path==='/sincronizar/estado')return json(res,await enlace.estado());
  if(path==='/sincronizar/desconectar')return json(res,await enlace.salir());
  const state=await auth.estado();
  if(path==='/plan/estado'){
   const aviso=ctx.flash;ctx.flash='';
   return json(res,{...state,aviso});
  }
  if(path==='/plan/copia'){
   const file=await readFile(join(dir,'mis-mapas.json'),'utf8').catch(()=>null);
   return json(res,{book:file?JSON.parse(file):null});
  }
  if(!state.active||data.cuenta!==state.active)return json(res,{error:'Revisá la cuenta de ChatGPT seleccionada.'},409);
  if(path==='/plan/salir'){ctx.pareja=ctx.catalogo=null;ctx.streaming?.abort();return json(res,await auth.salir())}
  if(path==='/plan/aceptar')return json(res,await auth.aceptar());
  if(!state.enabled||state.welcome)return json(res,{error:'Completá la autorización para usar tu plan de ChatGPT.'},403);
  if(path==='/plan/modelos'){
   // La lista no contiene credenciales. El permiso se valida en cada envío.
   if(!data.actualizar&&ctx.catalogo?.cuenta===state.active&&ctx.catalogo.hasta>Date.now())return json(res,{models:ctx.catalogo.models});
   const cancel=new AbortController();
   res.on('close',()=>cancel.abort());
   const signal=AbortSignal.any([cancel.signal,AbortSignal.timeout(180000)]);
   const token=await auth.acceso();
   const models=await verModelos({token,signal});
   if((await auth.estado()).active!==data.cuenta)return deny();
   ctx.catalogo=models.length?{cuenta:state.active,models,hasta:Date.now()+300000}:null;
   return json(res,{models});
  }
  if(path==='/plan/conectar-site'){
   if(ctx.catalogo?.cuenta!==state.active||!ctx.catalogo.models.some(m=>m.slug===data.model))return deny();
   if(typeof data.publica!=='string'||!/^04[0-9a-f]{128}$/.test(data.publica))return deny();
   const dh=createECDH('prime256v1');
   const publica=dh.generateKeys('hex');
   let key;
   try{key=dh.computeSecret(data.publica,'hex')}catch{return deny()}
   ctx.pareja={key,cuenta:state.active,model:data.model,n:0,hasta:Date.now()+vigencia};
   return json(res,{publica});
  }
  if(path!=='/plan/responder')return json(res,{},404);
  return responderMapa(res,data);
 }
 async function responderMapa(res,data,permiso){
  const cancel=new AbortController();
  res.on('close',()=>cancel.abort());
  const signal=AbortSignal.any([cancel.signal,AbortSignal.timeout(180000)]);
  const {pregunta,contexto,anterior,model,acao}=data;
  if(typeof pregunta!=='string'||!pregunta.trim()||pregunta.length>2000||typeof contexto!=='string'||contexto.length>64000||
   typeof anterior!=='string'||anterior.length>32000||typeof model!=='string'||!model||model.length>200){
   return json(res,{error:'Revisá el modelo o elegí una rama más corta para la consulta.'},400);
  }
  if(acao!==undefined){
   let pedido;
   try{pedido=JSON.parse(contexto)?.pedido}catch{}
   if(acao!=='editar'||data.tutor!==true||data.revisao===true||anterior||typeof pedido!=='string'||!pedido.trim()){
    return json(res,{error:'Indicá qué querés cambiar en el mapa.'},400);
   }
  }
  if(ctx.streaming)return json(res,{error:'Ya hay una respuesta en curso.'},409);
  ctx.streaming=cancel;
  try{
   const token=await auth.acceso();
   if((await auth.estado()).active!==data.cuenta||(permiso&&permiso!==ctx.pareja))return json(res,{},403);
   res.writeHead(200,{'Content-Type':'application/x-ndjson; charset=utf-8'});
   res.flushHeaders();
   const parcial=delta=>{if(!signal.aborted)res.write(JSON.stringify({delta})+'\n')};
   const texto=await consulta({token,model,pregunta,contexto,anterior,signal,parcial,acao,revisao:data.revisao===true,tutor:data.tutor===true});
   res.end(JSON.stringify({texto})+'\n');
  }catch(e){
   if(!res.headersSent)res.writeHead(200,{'Content-Type':'application/x-ndjson; charset=utf-8'});
   res.end(JSON.stringify({error:mensaje(e),limit:e.status===429})+'\n');
  }finally{if(ctx.streaming===cancel)ctx.streaming=null}
 }
 return handle;
}

// El segundo iniciador solo pide abrir el mapa. Nunca recibe una URL, la
// cookie ni los permisos de la cuenta. No se envía nada al puerto ocupado.
const aviso=(dir,port)=>join(dir,'reabrir-'+port+'.id');
const solicitud=(port,clave)=>'abrir-'+port+'-'+clave+'-';

async function escuchar(dir,server,abrir){
 const port=server.address().port,clave=random(),archivo=aviso(dir,port),tmp=archivo+'.'+random();
 const prefijo=solicitud(port,clave);
 // Cada petición es un archivo vacío, de nombre único. Solo una eliminación
 // puede tener éxito aunque Windows notifique varias veces el mismo cambio.
 const ipc=watch(dir,async(_,nombre)=>{
  if(!nombre?.startsWith(prefijo)||!/^[a-f0-9]{64}$/.test(nombre.slice(prefijo.length)))return;
  try{await unlink(join(dir,nombre))}catch{return}
  if(server.listening)try{await abrir()}catch{console.error('No pude volver a abrir Atlas.')}
 });
 ipc.on('error',()=>ipc.close());
 try{
  await writeFile(tmp,clave,{mode:0o600,flag:'wx'});
  await rename(tmp,archivo);
  server.once('close',()=>ipc.close());
 }catch(e){ipc.close();await rm(tmp,{force:true}).catch(()=>{});throw e}
}

async function solicitarApertura(dir,port){
 const archivo=aviso(dir,port);
 let pedido,tmp;
 try{
  const carpeta=await lstat(dir);
  if(!carpeta.isDirectory()||(process.getuid&&(carpeta.uid!==process.getuid()||(carpeta.mode&0o077))))return false;
  const info=await lstat(archivo);
  if(!info.isFile()||info.nlink!==1||info.size!==64||
     (process.getuid&&(info.uid!==process.getuid()||(info.mode&0o077))))return false;
  const clave=await readFile(archivo,'utf8');
  if(!/^[a-f0-9]{64}$/.test(clave))return false;
  pedido=join(dir,solicitud(port,clave)+random());
  tmp=pedido+'.tmp';
  await writeFile(tmp,'',{mode:0o600,flag:'wx'});
  await rename(tmp,pedido);
  for(let i=0;i<30;i++){
   await esperar(50);
   try{await lstat(pedido)}catch(e){return e.code==='ENOENT'}
  }
  return false;
 }catch{return false}
 finally{
  if(pedido)await Promise.all([tmp,pedido].map(file=>rm(file,{force:true}).catch(()=>{})));
 }
}

function navegador(entrada,fallar){
 const command=process.platform==='darwin'?'open':process.platform==='win32'?'rundll32.exe':'xdg-open';
 const args=process.platform==='win32'?['url.dll,FileProtocolHandler',entrada]:[entrada];
 const browser=spawn(command,args,{stdio:'ignore'});
 browser.once('error',fallar);
 browser.once('exit',code=>{if(code)fallar()});
}

export async function iniciarAtlas(opcoes={}){
 const {carpeta=privado,port=47831,navegar=navegador}=opcoes;
 const convite=globalThis[selecao];
 if(convite&&opcoes.iniciador&&convite.dir===opcoes.dir&&convite.carpeta===carpeta)return cliente(opcoes);
 let ligado;
 try{ligado=await abrirAtlas(opcoes)}
 catch(e){
  if(e.code==='EADDRINUSE'&&await solicitarApertura(carpeta,port))return {reabierto:true};
  throw e;
 }
 const {entrada,server,nuevaEntrada}=ligado;
 const fallo=()=>console.error('No pude abrir el navegador predeterminado.');
 try{
  await escuchar(carpeta,server,()=>ligado.reabrir(()=>navegar(nuevaEntrada(),fallo)))
   .catch(()=>console.warn('Para volver a abrir Atlas, primero cerrá esta ventana.'));
  navegar(entrada,()=>{fallo();server.close()});
  console.log('Atlas se abre en tu navegador. Dejá esta ventana abierta mientras estudiás. Ctrl+C cierra Atlas.');
  return ligado;
 }catch(e){server.close();throw e}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 try{
  const {iniciarComAtualizacao}=await import('./atalho.mjs');
  await iniciarComAtualizacao({dir:root,carpeta:privado,iniciar:iniciarAtlas});
 }catch(e){
  console.error(e.code==='EADDRINUSE'?'Atlas ya está abierto o el puerto está ocupado. Cerrá la instancia anterior y volvé a abrirlo.':mensaje(e));
  process.exitCode=1;
 }
}
