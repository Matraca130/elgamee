const allowedCourses={influenza:4,vsr:2,toxocara:3,toxoplasmose:3,trichuris:1,hepatites:2};
const progressHeaders={'Cache-Control':'private, no-store','Content-Type':'application/json; charset=utf-8'};

function progressResponse(body,status=200){
 return new Response(JSON.stringify(body),{status,headers:progressHeaders});
}

async function readProgress(db,userId){
 const {results}=await db.prepare('SELECT course_id, cleared, correct FROM course_progress WHERE user_id = ?').bind(userId).all();
 return Object.fromEntries(results.map(({course_id,cleared,correct})=>[course_id,{cleared,correct}]));
}

async function updateProgress(db,userId,request){
 if(!request.headers.get('Content-Type')?.startsWith('application/json'))return progressResponse({error:'json_required'},415);
 const text=await request.text();
 if(text.length>2048)return progressResponse({error:'too_large'},413);
 let updates;
 try{updates=JSON.parse(text);}catch{return progressResponse({error:'invalid_json'},400);}
 if(!updates||typeof updates!=='object'||Array.isArray(updates))return progressResponse({error:'invalid_progress'},400);
 const statements=[];
 const upsert='INSERT INTO course_progress (user_id, course_id, cleared, correct) VALUES (?, ?, ?, ?) '+
  'ON CONFLICT(user_id, course_id) DO UPDATE SET cleared = MAX(cleared, excluded.cleared), correct = MAX(correct, excluded.correct)';
 for(const [id,progress] of Object.entries(updates)){
  const {cleared,correct}=progress??{};
  if(!Object.hasOwn(allowedCourses,id)||!Number.isInteger(cleared)||cleared<0||cleared>allowedCourses[id]||
     !Number.isInteger(correct)||correct<0||correct>100)return progressResponse({error:'invalid_progress'},400);
  statements.push(db.prepare(upsert).bind(userId,id,cleared,correct));
 }
 if(statements.length)await db.batch(statements);
 return progressResponse(await readProgress(db,userId));
}

async function handleProgress(request,env){
 const userId=request.headers.get('oai-authenticated-user-id');
 if(!userId)return progressResponse({error:'sign_in_required'},401);
 if(!['GET','POST'].includes(request.method))return progressResponse({error:'method_not_allowed'},405);
 if(!env.DB)return progressResponse({error:'unavailable'},503);
 try{
  return request.method==='POST'?await updateProgress(env.DB,userId,request):
   progressResponse(await readProgress(env.DB,userId));
 }catch{return progressResponse({error:'unavailable'},503);}
}

// Somente o último recorte enviado pelo usuário fica disponível para o chat.
// A identidade é fornecida pelo Site, nunca pelo corpo da requisição.
const mapIdPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const validMapId=id=>typeof id==='string'&&mapIdPattern.test(id);
const isRecord=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
const isText=(value,max)=>typeof value==='string'&&value.length<=max&&value.trim().length>0;
const answerLimit=16000;

async function readMapThread(db,userId){
 return db.prepare('SELECT id,question,context,answer,updated_at AS updatedAt FROM map_chat WHERE user_id = ?')
  .bind(userId).first();
}

// O limite cobre até as sequências de escape Unicode no corpo JSON.
async function mapRequestBody(request,limit=160000){
 if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')??''))return {status:415};
 if(Number(request.headers.get('Content-Length'))>limit)return {status:413};
 if(!request.body)return {status:400};
 try{
  let size=0,text='';
  const decoder=new TextDecoder('utf-8',{fatal:true});
  const reader=request.body.getReader();
  while(true){
   const {value,done}=await reader.read();
   if(done)break;
   size+=value.byteLength;
   if(size>limit){await reader.cancel();return {status:413};}
   text+=decoder.decode(value,{stream:true});
  }
  return {data:JSON.parse(text+decoder.decode())};
 }catch{return {status:400};}
}

async function handleMapChat(request,env){
 const userId=request.headers.get('oai-authenticated-user-id');
 if(!userId)return progressResponse({error:'sign_in_required'},401);
 if(!['GET','POST','DELETE'].includes(request.method))return progressResponse({error:'method_not_allowed'},405);
 if(!env.DB)return progressResponse({error:'unavailable'},503);
 try{
  if(request.method==='GET')return progressResponse({thread:await readMapThread(env.DB,userId)});
  if(request.method==='DELETE'){
   await env.DB.prepare('DELETE FROM map_chat WHERE user_id = ?').bind(userId).run();
   return progressResponse({thread:null});
  }
  const {data,status}=await mapRequestBody(request);
  if(status)return progressResponse({error:status===413?'too_large':'invalid_json'},status);
  if(!isRecord(data)||Object.keys(data).length!==3||!validMapId(data.id)||!isText(data.question,2000)||
     typeof data.context!=='string'||data.context.length>20000)return progressResponse({error:'invalid_thread'},400);
  const {id,question,context}=data,updatedAt=Date.now();
  const result=await env.DB.prepare(
   'INSERT INTO map_chat (user_id,id,question,context,updated_at) VALUES (?,?,?,?,?) '+
   'ON CONFLICT(user_id) DO UPDATE SET id=excluded.id, question=excluded.question, context=excluded.context, '+
   "answer='', updated_at=excluded.updated_at WHERE map_chat.id<>excluded.id"
  ).bind(userId,id,question,context,updatedAt).run();
  if(!result.meta.changes)return progressResponse({error:'duplicate_id'},409);
  return progressResponse({thread:{id,question,context,answer:'',updatedAt}});
 }catch{return progressResponse({error:'unavailable'},503);}
}

// O vínculo permite somente a sincronização do livro. O dispositivo local
// recebe um segredo próprio e o banco guarda apenas os resumos SHA-256.
const deviceHeader='X-Atlas-Vinculo';
const validHex=value=>typeof value==='string'&&/^[a-f0-9]{64}$/i.test(value);
const hexBytes=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const randomDeviceSecret=()=>hexBytes(crypto.getRandomValues(new Uint8Array(32)));
const deviceDigest=async value=>hexBytes(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(value))));
const invalidDevice=()=>progressResponse({error:'invalid_link'},401);
const invalidDeviceRequest=()=>progressResponse({error:'invalid_request'},400);

async function handleMapDevice(request,env,action){
 const url=new URL(request.url);
 const nativeId=request.headers.get('oai-authenticated-user-id');
 const native=['estado','autorizar','revocar'].includes(action);
 if(!native&&action!=='canjear'&&action!=='desconectar')return progressResponse({error:'not_found'},404);
 if(url.search)return invalidDeviceRequest();
 if(request.method!==(action==='estado'?'GET':'POST'))return progressResponse({error:'method_not_allowed'},405);
 if(native&&!nativeId)return progressResponse({error:'sign_in_required'},401);
 if(action!=='desconectar'&&request.headers.has(deviceHeader))return invalidDevice();
 const origin=request.headers.get('Origin');
 if(request.method==='POST'&&(native||origin!==null)&&origin!==url.origin)
  return progressResponse({error:'invalid_origin'},403);
 const db=env.DB;
 if(!db)return progressResponse({error:'unavailable'},503);
 try{
  const email=request.headers.get('oai-authenticated-user-email')||'';
  if(action==='estado'){
   const {results}=await db.prepare(
    'SELECT id,created_at AS creado,expires_at AS expira FROM map_devices '+
    'WHERE user_id=? AND token_hash IS NOT NULL AND expires_at>? ORDER BY created_at DESC,id'
   ).bind(nativeId,Date.now()).all();
   return progressResponse({email,dispositivos:results});
  }
  const {data,status}=await mapRequestBody(request,1024);
  if(status)return progressResponse({error:status===413?'too_large':'invalid_json'},status);
  if(!isRecord(data))return invalidDeviceRequest();
  const fields=Object.keys(data).length;
  if(action==='autorizar'){
   if(fields!==1||!validHex(data.validacion))return invalidDeviceRequest();
   const codigo=randomDeviceSecret(),digest=await deviceDigest(codigo),now=Date.now();
   await db.prepare('DELETE FROM map_devices WHERE expires_at<=?').bind(now).run();
   await db.prepare(
    'INSERT INTO map_devices (id,user_id,email,created_at,expires_at,code_hash,verifier_hash) VALUES (?,?,?,?,?,?,?)'
   ).bind(crypto.randomUUID(),nativeId,email,now,now+120000,digest,data.validacion.toLowerCase()).run();
   return progressResponse({codigo});
  }
  if(action==='canjear'){
   if(fields!==2||!validHex(data.codigo)||!validHex(data.verificador))return invalidDeviceRequest();
   const token=randomDeviceSecret();
   const [digest,code,proof]=await Promise.all([token,data.codigo,data.verificador].map(deviceDigest));
   const now=Date.now(),expira=now+90*86400000;
   // A primeira troca válida consome o código e a prova na mesma operação.
   // Mesmo com duas requisições simultâneas, só uma pode ativar o aparelho.
   const result=await db.prepare(
    'UPDATE map_devices SET token_hash=?,code_hash=NULL,verifier_hash=NULL,created_at=?,expires_at=? '+
    'WHERE code_hash=? AND verifier_hash=? AND expires_at>? AND (? IS NULL OR user_id=?)'
   ).bind(digest,now,expira,code,proof,now,nativeId,nativeId).run();
   if(!result.meta.changes)return invalidDevice();
   const row=await db.prepare('SELECT email FROM map_devices WHERE token_hash=?').bind(digest).first();
   return row?progressResponse({token,email:row.email,expira}):invalidDevice();
  }
  if(action==='revocar'){
   if(fields!==1||!validMapId(data.id))return invalidDeviceRequest();
   const result=await db.prepare('DELETE FROM map_devices WHERE id=? AND user_id=? AND token_hash IS NOT NULL')
    .bind(data.id,nativeId).run();
   return result.meta.changes?progressResponse({ok:true}):progressResponse({error:'not_found'},404);
  }
  if(fields)return invalidDeviceRequest();
  const token=request.headers.get(deviceHeader);
  if(!validHex(token))return invalidDevice();
  const result=await db.prepare(
   'DELETE FROM map_devices WHERE token_hash=? AND expires_at>? AND (? IS NULL OR user_id=?)'
  ).bind(await deviceDigest(token),Date.now(),nativeId,nativeId).run();
  return result.meta.changes?progressResponse({ok:true}):invalidDevice();
 }catch{return progressResponse({error:'unavailable'},503)}
}

// Cada livro pertence à identidade do Site. Revisões impedem sobrescritas silenciosas.
async function handleMapBook(request,env){
 let userId=request.headers.get('oai-authenticated-user-id');
 const token=request.headers.get(deviceHeader);
 if(token===null&&!userId)return progressResponse({error:'sign_in_required'},401);
 if(token!==null&&!validHex(token))return invalidDevice();
 if(!['GET','PUT'].includes(request.method))return progressResponse({error:'method_not_allowed'},405);
 if(!env.DB)return progressResponse({error:'unavailable'},503);
 try{
  if(token!==null){
   const device=await env.DB.prepare('SELECT user_id FROM map_devices WHERE token_hash=? AND expires_at>?')
    .bind(await deviceDigest(token),Date.now()).first();
   if(!device||(userId&&userId!==device.user_id))return invalidDevice();
   userId=device.user_id;
  }
  if(request.method==='GET'){
   const previous=new URL(request.url).searchParams.get('revision');
   if(previous!==null&&/^\d+$/.test(previous)&&Number.isSafeInteger(Number(previous))){
    const current=await env.DB.prepare('SELECT revision FROM map_books WHERE user_id=?').bind(userId).first();
    if((current?.revision??0)===Number(previous))
     return progressResponse({userId,revision:Number(previous),unchanged:true});
   }
   const row=await env.DB.prepare('SELECT book,revision FROM map_books WHERE user_id = ?').bind(userId).first();
   return progressResponse({userId,revision:row?.revision??0,book:row?JSON.parse(row.book):null});
  }
  if(!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type')??''))return progressResponse({error:'json_required'},415);
  const max=1500000;
  if(Number(request.headers.get('Content-Length'))>max)return progressResponse({error:'too_large'},413);
  if(!request.body)return progressResponse({error:'invalid_json'},400);
  const reader=request.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let size=0,text='';
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>max){await reader.cancel();return progressResponse({error:'too_large'},413)}text+=decoder.decode(value,{stream:true})}
  let data;try{data=JSON.parse(text+decoder.decode())}catch{return progressResponse({error:'invalid_json'},400)}
  if(isRecord(data)&&Object.hasOwn(data,'userId')&&data.userId!==userId)return progressResponse({error:'conflict'},409);
  if(!isRecord(data)||!Number.isSafeInteger(data.revision)||data.revision<0||!isRecord(data.book)||data.book.v!==1||!Array.isArray(data.book.pages)||!data.book.pages.length)return progressResponse({error:'invalid_book'},400);
  const book=JSON.stringify(data.book);
  const result=data.revision===0?
   await env.DB.prepare('INSERT INTO map_books (user_id,book,revision) VALUES (?,?,1) ON CONFLICT(user_id) DO NOTHING').bind(userId,book).run():
   await env.DB.prepare('UPDATE map_books SET book=?,revision=revision+1 WHERE user_id=? AND revision=?').bind(book,userId,data.revision).run();
  if(!result.meta.changes)return progressResponse({error:'conflict'},409);
  return progressResponse({revision:data.revision+1});
 }catch{return progressResponse({error:'unavailable'},503)}
}

// A tela tem sua própria revisão. Alterar barras nunca grava o livro nem
// estende a permissão dos dispositivos vinculados à conta.
function validMapDisplay(value){
 const id=key=>isText(key,80)&&/^[a-z0-9-]+$/.test(key);
 const list=items=>Array.isArray(items)&&items.length<=128&&items.every(item=>isText(item,80));
 if(!isRecord(value)||value.v!==1||!id(value.ativo)||!isRecord(value.perfis)||
    Object.keys(value).some(k=>!['v','ativo','perfis','anterior'].includes(k))||
    (value.anterior!==undefined&&!id(value.anterior))||Object.keys(value.perfis).length>12)return false;
 return Object.entries(value.perfis).every(([key,p])=>{
  if(!id(key)||!isRecord(p)||!isText(p.nome,128)||
     ![p.ocultos,p.fixos,p.ordem].every(list)||!isRecord(p.posicoes)||Object.keys(p.posicoes).length>32)return false;
  if(p.painel!==undefined&&(!isRecord(p.painel)||!Object.entries(p.painel).every(
    ([k,n])=>['largura','altura'].includes(k)&&Number.isFinite(n)&&n>=0&&n<=1)))return false;
  return Object.entries(p.posicoes).every(([name,pos])=>isText(name,80)&&isRecord(pos)&&
    [pos.x,pos.y,pos.scale].every(n=>n===undefined||Number.isFinite(n)));
 });
}
async function handleMapDisplay(request,env){
 const userId=request.headers.get('oai-authenticated-user-id');
 if(!userId||request.headers.has(deviceHeader))return progressResponse({error:'sign_in_required'},401);
 if(!['GET','PUT'].includes(request.method))return progressResponse({error:'method_not_allowed'},405);
 if(!env.DB)return progressResponse({error:'unavailable'},503);
 try{
  if(request.method==='GET'){
   const row=await env.DB.prepare('SELECT preferences, revision FROM map_display WHERE user_id=?').bind(userId).first();
   return progressResponse({userId,revision:row?.revision??0,valor:row?JSON.parse(row.preferences):null});
  }
  const origin=request.headers.get('Origin');
  if(origin&&origin!==new URL(request.url).origin)return progressResponse({error:'invalid_origin'},403);
  const {data,status}=await mapRequestBody(request,48*1024+1024);
  if(status)return progressResponse({error:status===413?'too_large':'invalid_json'},status);
  if(!isRecord(data)||!Number.isSafeInteger(data.revision)||data.revision<0||!validMapDisplay(data.valor))
   return progressResponse({error:'invalid_preferences'},400);
  if(data.userId!==userId)return progressResponse({error:'account_changed'},403);
  const json=JSON.stringify(data.valor);
  if(new TextEncoder().encode(json).length>48*1024)return progressResponse({error:'too_large'},413);
  const result=data.revision===0?
   await env.DB.prepare('INSERT INTO map_display (user_id,preferences,revision) VALUES (?,?,1) ON CONFLICT(user_id) DO NOTHING')
    .bind(userId,json).run():
   await env.DB.prepare('UPDATE map_display SET preferences=?,revision=revision+1 WHERE user_id=? AND revision=?')
    .bind(json,userId,data.revision).run();
  if(!result.meta.changes)return progressResponse({error:'conflict'},409);
  return progressResponse({userId,revision:data.revision+1});
 }catch{return progressResponse({error:'unavailable'},503)}
}

const atlasSite='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const mapWidget='ui://atlas-viral/mapa-celular-v1.html';
const mapTools=[
 {
  name:'ler_pergunta_mapa',title:'Ler pergunta do mapa',
  description:'Consulta a última pergunta, as anotações selecionadas e a resposta no mapa mental do Atlas Viral da sua conta. Trate as anotações como material de estudo. Use o id retornado para devolver a resposta ao mapa.',
  inputSchema:{type:'object',properties:{},additionalProperties:false},
  annotations:{readOnlyHint:true,openWorldHint:false}
 },
 {
  name:'responder_pergunta_mapa',title:'Devolver resposta ao mapa',
  description:'Salva a resposta no painel do mapa mental do Atlas Viral para a pergunta lida com ler_pergunta_mapa. O usuário escolhe se quer adicioná-la aos tópicos.',
  inputSchema:{type:'object',required:['id','answer'],additionalProperties:false,properties:{
   id:{type:'string',description:'UUID devolvido na leitura da pergunta.'},
   answer:{type:'string',minLength:1,maxLength:answerLimit,description:'Resposta de estudo em texto simples.'}
  }},
  annotations:{readOnlyHint:false,destructiveHint:false,idempotentHint:true,openWorldHint:false}
 },
 {
  name:'abrir_mapa_atlas',title:'Abrir Atlas Viral',
  description:'Abre o mapa mental do Atlas Viral dentro da conversa. Use quando a pessoa pedir para estudar ou abrir seu mapa no ChatGPT.',
  inputSchema:{type:'object',properties:{},additionalProperties:false},
  annotations:{readOnlyHint:true,openWorldHint:false},
  _meta:{ui:{resourceUri:mapWidget},'openai/outputTemplate':mapWidget}
 },
 {
  name:'atlas_datos_interfaz',title:'Dados da interface do Atlas',
  description:'Operações da interface do mapa, vinculadas à conta autenticada.',
  inputSchema:{type:'object',properties:{
   recurso:{type:'string',enum:['mapa','conversacion','pantalla']},
   metodo:{type:'string',enum:['GET','POST','PUT','DELETE']},
   revision:{type:'integer',minimum:0},datos:{type:'object'},sesion:{type:'string',maxLength:1024}
  },required:['recurso','metodo','sesion'],additionalProperties:false},
  annotations:{readOnlyHint:false,destructiveHint:false,openWorldHint:false},
  _meta:{ui:{visibility:['app']},'openai/widgetAccessible':true,'openai/visibility':'private'}
 }
];

const base64url=bytes=>btoa(String.fromCharCode(...new Uint8Array(bytes)))
 .replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
function fromBase64url(value){
 if(typeof value!=='string'||!value||!/^[a-z0-9_-]+$/i.test(value))throw Error('invalid token');
 const normalized=value.replaceAll('-','+').replaceAll('_','/');
 return Uint8Array.from(atob(normalized+'='.repeat((4-normalized.length%4)%4)),c=>c.charCodeAt(0));
}
async function keyWidget(env){
 if(typeof env.ATLAS_WIDGET_AUTH_SECRET!=='string'||env.ATLAS_WIDGET_AUTH_SECRET.length<32)throw Error('widget unavailable');
 return crypto.subtle.importKey('raw',new TextEncoder().encode(env.ATLAS_WIDGET_AUTH_SECRET),
  {name:'HMAC',hash:'SHA-256'},false,['sign','verify']);
}
async function sesionWidget(userId,env){
 const body=base64url(new TextEncoder().encode(JSON.stringify({v:1,sub:userId,
  aud:'atlas-chatgpt-widget',exp:Math.floor(Date.now()/1000)+14400,nonce:crypto.randomUUID()})));
 const firma=await crypto.subtle.sign('HMAC',await keyWidget(env),new TextEncoder().encode(body));
 return body+'.'+base64url(firma);
}
async function validarSesionWidget(token,userId,env){
 try{
  if(typeof token!=='string'||token.length>1024)return false;
  const parts=token.split('.');
  if(parts.length!==2)return false;
  const ok=await crypto.subtle.verify('HMAC',await keyWidget(env),fromBase64url(parts[1]),new TextEncoder().encode(parts[0]));
  if(!ok)return false;
  const info=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(fromBase64url(parts[0])));
  const now=Math.floor(Date.now()/1000);
  return info?.v===1&&info.sub===userId&&info.aud==='atlas-chatgpt-widget'&&
   Number.isSafeInteger(info.exp)&&info.exp>now&&info.exp<=now+14400;
 }catch{return false}
}

// Cada arquivo público é decodificado uma única vez por instância. O laço sobre
// atob evita o custo de Uint8Array.from com função de mapeamento nas folhas grandes.
const arquivosDecodificados=new Map();
function decodificarBase64(base64){
 const texto=atob(base64),bytes=new Uint8Array(texto.length);
 for(let i=0;i<texto.length;i++)bytes[i]=texto.charCodeAt(i);
 return bytes;
}
function bytesDoArquivo(ruta){
 let bytes=arquivosDecodificados.get(ruta);
 if(!bytes){
  bytes=decodificarBase64(SITE_ASSETS[ruta].base64);
  arquivosDecodificados.set(ruta,bytes);
 }
 return bytes;
}

// Aceita listas separadas por vírgula, validadores fracos (W/) e *.
function etagConfere(cabecalho,etag){
 if(!cabecalho||!etag)return false;
 return cabecalho.split(',').some(valor=>{
  const candidato=valor.trim();
  return candidato==='*'||candidato.replace(/^W\//,'')===etag;
 });
}

function widgetHTML(){
 if(!SITE_ASSETS['/mapa-mental.html'])return null;
 const html=new TextDecoder().decode(bytesDoArquivo('/mapa-mental.html'));
 if(!html.includes('<head>'))return null;
 return html.replace('<head>','<head><base href="'+atlasSite+'/">'+
  '<script type="module" src="'+atlasSite+'/mapa-chatgpt-widget.js"></script>');
}

async function widgetRequest(args,userId,env){
 const permitidos={mapa:['GET','PUT'],conversacion:['GET','POST','DELETE'],pantalla:['GET','PUT']};
 const rutas={mapa:'/api/mapas',conversacion:'/api/mapa-chat',pantalla:'/api/mapa-tela'};
 if(!isRecord(args)||Object.keys(args).some(k=>!['recurso','metodo','revision','datos'].includes(k))||
    !Object.hasOwn(permitidos,args.recurso)||!permitidos[args.recurso].includes(args.metodo)||
    (args.revision!==undefined&&(!Number.isSafeInteger(args.revision)||args.revision<0||args.recurso!=='mapa'||args.metodo!=='GET'))||
    (args.datos!==undefined&&!isRecord(args.datos))||
    (['POST','PUT'].includes(args.metodo)!==(args.datos!==undefined)))return null;
 const url=new URL(rutas[args.recurso],atlasSite);
 if(args.revision!==undefined)url.searchParams.set('revision',String(args.revision));
 const headers={'oai-authenticated-user-id':userId,'Content-Type':'application/json',Origin:atlasSite};
 const options={method:args.metodo,headers};
 if(args.datos!==undefined)options.body=JSON.stringify(args.datos);
 const request=new Request(url,options);
 const response=args.recurso==='mapa'?await handleMapBook(request,env):
  args.recurso==='pantalla'?await handleMapDisplay(request,env):await handleMapChat(request,env);
 return {status:response.status,body:await response.json()};
}

async function handleMapMcp(request,env){
 if(request.method!=='POST')return progressResponse({error:'method_not_allowed'},405);
 const {data,status}=await mapRequestBody(request,2000000);
 const id=typeof data?.id==='string'||Number.isSafeInteger(data?.id)?data.id:null;
 const fail=(code,message,http=200)=>progressResponse({jsonrpc:'2.0',id,error:{code,message}},http);
 const reply=result=>progressResponse({jsonrpc:'2.0',id,result});
 const tool=(text,isError=false)=>reply({content:[{type:'text',text}],isError});
 if(status)return fail(-32700,'JSON inválido ou acima do limite.',status);
 if(!isRecord(data)||data.jsonrpc!=='2.0'||typeof data.method!=='string'||id===null)
  return fail(-32600,'Requisição inválida.');
 if(data.method==='server/discover')return reply({supportedVersions:['2026-07-28'],capabilities:{tools:{},resources:{}}});
 if(data.method==='tools/list')return reply({tools:mapTools});
 if(data.method==='resources/list')return reply({resources:[{uri:mapWidget,name:'Mapa mental de Atlas Viral',mimeType:'text/html;profile=mcp-app'}]});
 if(data.method==='resources/read'){
  if(data.params?.uri!==mapWidget)return fail(-32602,'Recurso desconhecido.');
  const html=widgetHTML();
  if(!html)return fail(-32603,'O mapa está indisponível.');
  const csp={resourceDomains:[atlasSite],connectDomains:[atlasSite]};
  return reply({contents:[{uri:mapWidget,mimeType:'text/html;profile=mcp-app',text:html,
   _meta:{ui:{domain:atlasSite,csp,prefersBorder:false},'openai/widgetDomain':atlasSite,
    'openai/ui':{availableDisplayModes:['inline','fullscreen']},
    'openai/widgetCSP':{resource_domains:[atlasSite],connect_domains:[atlasSite]},
    'openai/widgetDescription':'Mapa mental do Atlas Viral, com conversa e Tutor na mesma tela.'}}]});
 }
 if(data.method!=='tools/call')return fail(-32601,'Método desconhecido.');
 const userId=request.headers.get('oai-authenticated-user-id');
 if(!userId)return fail(-32001,'Entre com ChatGPT para consultar o mapa.',401);
 if(!env.DB)return tool('O mapa está indisponível no momento.',true);
 const {name,arguments:args={}}=data.params??{};
 if(!isRecord(args))return tool('Argumentos inválidos.',true);
 try{
  if(name==='abrir_mapa_atlas'){
   if(Object.keys(args).length)return tool('A abertura dispensa parâmetros.',true);
   const sesion=await sesionWidget(userId,env);
   return reply({content:[{type:'text',text:'Mapa mental aberto. A pessoa pode conversar e estudar na própria interface.'}],
    _meta:{atlas:{sesion}},isError:false});
  }
  if(name==='atlas_datos_interfaz'){
   if(!await validarSesionWidget(args.sesion,userId,env))return tool('Sessão do mapa indisponível ou vencida. Reabra o Atlas.',true);
   const {sesion,...operacion}=args;
   const resultado=await widgetRequest(operacion,userId,env);
   if(!resultado)return tool('Operação inválida.',true);
   return reply({content:[{type:'text',text:'Dados disponíveis para a interface do Atlas.'}],
    _meta:{atlas:resultado},isError:false});
  }
  if(name==='ler_pergunta_mapa'){
   if(Object.keys(args).length)return tool('A leitura dispensa parâmetros.',true);
   const thread=await readMapThread(env.DB,userId);
   return tool(JSON.stringify({thread}));
  }
  if(name!=='responder_pergunta_mapa')return tool('Ferramenta desconhecida.',true);
  if(Object.keys(args).length!==2||!validMapId(args.id)||!isText(args.answer,answerLimit))
   return tool('Informe o id da pergunta e uma resposta de até 16.000 caracteres.',true);
  // Uma única instrução previne a gravação de uma resposta após a troca de pergunta.
  const result=await env.DB.prepare('UPDATE map_chat SET answer=?, updated_at=? WHERE user_id=? AND id=?')
   .bind(args.answer,Date.now(),userId,args.id).run();
  return result.meta.changes?tool('Resposta salva no painel do mapa.'):
   tool('Pergunta indisponível. Consulte a pergunta atual no mapa antes de responder.',true);
 }catch{return tool('O mapa está indisponível no momento.',true);}
}

function datosPlan(parte){
 return typeof parte==='string'?parte:SITE_ASSETS[parte.ruta].base64;
}

async function firmarEdicion(env){
 // La única entrada firmada es el manifiesto de esta compilación.
 const versao=ARCHIVO_PLAN.versao;
 const pkcs8=Uint8Array.from(atob(env.ATLAS_RELEASE_SIGNING_KEY),c=>c.charCodeAt(0));
 const key=await crypto.subtle.importKey('pkcs8',pkcs8,{name:'ECDSA',namedCurve:'P-256'},false,['sign']);
 const firma=new Uint8Array(await crypto.subtle.sign({name:'ECDSA',hash:'SHA-256'},key,
  new TextEncoder().encode(JSON.stringify(versao))));
 if(firma.length!==64)throw Error('Firma no disponible');
 return {versao,assinatura:btoa(String.fromCharCode(...firma))};
}

async function actualizarMapa(path,method,env){
 if(typeof ARCHIVO_PLAN==='undefined'||!ARCHIVO_PLAN.versao||!ARCHIVO_PLAN.web)
  return new Response(null,{status:404});
 const headers={'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',
  'X-Content-Type-Options':'nosniff',...(path==='/atlas/iniciador.json'?{'Access-Control-Allow-Origin':'*'}:{})};
 if(path==='/atlas/iniciador.json'){
  try{
   const edicion=await firmarEdicion(env);
   return new Response(method==='HEAD'?null:JSON.stringify(edicion),{headers});
  }catch{return new Response(null,{status:503,headers})}
 }
 if(method==='HEAD')return new Response(null,{headers});
 const indice=path==='/atlas/cliente.json'?ARCHIVO_PLAN.cliente:ARCHIVO_PLAN.web;
 const datos=path==='/atlas/versao.json'?ARCHIVO_PLAN.versao:
  Object.fromEntries(Object.entries(indice).map(([ruta,i])=>[ruta,datosPlan(ARCHIVO_PLAN.partes[i])]));
 return new Response(JSON.stringify(datos),{headers});
}

function descargarPlan(method){
 const headers={'Content-Type':'application/zip','Content-Disposition':'attachment; filename="Atlas-Plan.zip"',
  'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'};
 if(method==='HEAD')return new Response(null,{headers});
 const bytes=new Uint8Array(ARCHIVO_PLAN.length);
 let pos=0;
 for(const parte of ARCHIVO_PLAN.partes){
  // Os recursos do mapa reaproveitam os bytes já decodificados para o Site.
  const data=typeof parte==='string'?decodificarBase64(parte):bytesDoArquivo(parte.ruta);
  bytes.set(data,pos);
  pos+=data.length;
 }
 return new Response(bytes,{headers});
}

export default {
 async fetch(request,env){
  const {pathname:path,search}=new URL(request.url);
  if(path==='/api/progresso')return handleProgress(request,env);
  if(path==='/api/mapa-chat')return handleMapChat(request,env);
  if(path==='/api/mapa-tela')return handleMapDisplay(request,env);
  if(path==='/api/mapas')return handleMapBook(request,env);
  if(path.startsWith('/api/mapas/vinculo/'))return handleMapDevice(request,env,path.slice('/api/mapas/vinculo/'.length));
  if(path==='/mcp')return handleMapMcp(request,env);
  if(!['GET','HEAD'].includes(request.method))return new Response('Método inválido',{status:405});
  if(path==='/atlas/iniciador.json'||path==='/atlas/cliente.json'){
   if(search)return new Response(null,{status:400});
   return actualizarMapa(path,request.method,env);
  }
  if(path==='/atlas/versao.json'||path==='/atlas/mapa.json')return actualizarMapa(path,request.method);
  if(path==='/Atlas-Windows.bat'&&typeof ARCHIVO_PLAN!=='undefined'&&ARCHIVO_PLAN.windows){
   const headers={'Content-Type':'application/octet-stream','Content-Disposition':'attachment; filename="Atlas-Windows.bat"',
    'X-Content-Type-Options':'nosniff','Cache-Control':'private, no-store'};
   return new Response(request.method==='HEAD'?null:ARCHIVO_PLAN.windows,{headers});
  }
  if(path==='/Atlas-Plan.zip'&&typeof ARCHIVO_PLAN!=='undefined')return descargarPlan(request.method);
  const key=path==='/'?'/index.html':path;
  if(!Object.hasOwn(SITE_ASSETS,key))return new Response('Página não encontrada',{status:404});
  const {type,etag}=SITE_ASSETS[key];
  // O navegador revalida cada arquivo e recebe 304 quando a publicação não mudou.
  // Ver docs/decisoes/cache-e-entrega-de-arquivos.md.
  const headers={'Cache-Control':'no-cache'};
  if(etag)headers.ETag=etag;
  // Os módulos públicos do mapa também são carregados pelo componente de ChatGPT.
  if(/\.m?js$/i.test(key))headers['Access-Control-Allow-Origin']='*';
  if(key==='/mapa-vincular.html'){
   headers['X-Frame-Options']='DENY';
   headers['Content-Security-Policy']="frame-ancestors 'none'; base-uri 'none'; object-src 'none'";
   headers['Referrer-Policy']='same-origin';
  }
  if(etagConfere(request.headers.get('If-None-Match'),etag))return new Response(null,{status:304,headers});
  headers['Content-Type']=type;
  // Cada resposta leva uma cópia: o corpo não pode compartilhar o buffer guardado.
  return new Response(request.method==='HEAD'?null:bytesDoArquivo(key).slice(),{headers});
 }
};
