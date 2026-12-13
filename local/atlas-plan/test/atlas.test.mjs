import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, readFile, rm} from 'node:fs/promises';
import {createServer} from 'node:net';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {once} from 'node:events';
import {abrirAtlas,iniciarAtlas} from '../atlas.mjs';

const secreto='solo-en-el-proceso-de-prueba';
const catalogo=[{slug:'modelo', label:'Modelo de prueba'}];
const pedido={cuenta:'A', model:'modelo', pregunta:'¿Qué anoté?', contexto:'Rama elegida', anterior:''};
const textos=res=>res.text().then(body=>body.trim().split('\n').map(line=>JSON.parse(line)));

async function preparar(t, opciones={}){
  const dir=await mkdtemp(join(tmpdir(),'atlas-loopback-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const carpeta=join(dir,'privado');
  await mkdir(carpeta);
  await mkdir(join(dir,'web','personajes-estudio'),{recursive:true});
  for(const [path,contenido] of Object.entries({
    'web/mapa-mental.html':'Mi mapa','web/mapa-chat.js':'// Módulo del mapa',
    'web/mapa-chat.css':'body{}','web/personajes-estudio/prueba.webp':'arte',
    'web/otro.js':secreto,'privado/sesion.json':secreto,'web/sesion.json':secreto,
    'mis-mapas.json':'{"v":1,"pages":[]}'
  }))await writeFile(join(dir,path),contenido);

  const estado={accounts:[{id:'A',label:'Primera'},{id:'B',label:'Segunda'}],
    active:'A',enabled:true,welcome:false,...opciones.estado};
  const llamadas={tokens:[],modelos:[],preguntas:[],inicio:[]};
  let cuenta;
  const sesiones=async params=>{
    llamadas.params=params;
    return {
      estado:()=>structuredClone(estado),
      iniciar:id=>{
        llamadas.inicio.push(id);
        cuenta=id;
        return 'https://auth.openai.com/api/accounts/authorize?state=demo';
      },
      terminar:params=>{
        if(params.get('code')!=='ejemplo')throw Error(secreto);
        Object.assign(estado,{active:cuenta,enabled:true,welcome:true});
      },
      aceptar:()=>{estado.welcome=false;return estado},
      salir:()=>{estado.active=null;estado.enabled=false;return {revoked:true}},
      acceso:()=>{
        llamadas.tokens.push(estado.active);
        return secreto+'-'+estado.active;
      }
    };
  };
  const verModelos=async ({token})=>{llamadas.modelos.push(token);return catalogo};
  const consulta=async args=>{
    llamadas.preguntas.push(args);
    if(opciones.consulta)return opciones.consulta(args);
    args.parcial('Tu ');
    args.parcial('respuesta 🌱');
    return 'Tu respuesta 🌱';
  };
  const {server,origin,entrada}=await abrirAtlas({dir,carpeta,port:0,sesiones,verModelos,consulta});
  t.after(async()=>{
    const cerrado=once(server,'close');
    server.close();
    server.closeAllConnections();
    await cerrado;
  });
  assert.equal(server.address().address,'127.0.0.1');
  assert.equal(origin,'http://127.0.0.1:'+server.address().port);
  assert.deepEqual(llamadas.params,{dir:carpeta,redirectUri:origin+'/auth/callback'});
  const abrir=()=>fetch(entrada,{redirect:'manual'});
  const entradaRes=await abrir();
  assert.equal(entradaRes.status,303);
  assert.match(entradaRes.headers.get('location'),/^\/mapa-mental\.html\?plan=abrir$/);
  const setCookie=entradaRes.headers.get('set-cookie');
  assert.match(setCookie,/HttpOnly/i);
  assert.match(setCookie,/SameSite=Lax/i);
  const cookie=setCookie.split(';')[0];
  const get=(path,headers={})=>fetch(origin+path,{headers:{cookie,...headers},redirect:'manual'});
  const post=(ruta,data={},headers={})=>fetch(origin+'/plan/'+ruta,{
    method:'POST',redirect:'manual',headers:{cookie,origin,'Content-Type':'application/json','X-Atlas':'mapa',...headers},
    body:typeof data==='string'?data:JSON.stringify(data)
  });
  return {origin,get,post,abrir,llamadas,estado};
}

test('el enlace inicial sirve una vez y la sesión local solo publica recursos del mapa',async t=>{
  const {origin,abrir,get,post}=await preparar(t);
  assert.equal((await abrir()).status,403);
  assert.equal((await fetch(origin+'/mapa-mental.html')).status,403);
  for(const [path,expected] of [['/','Mi mapa'],['/mapa-chat.js?v=1','// Módulo del mapa'],
    ['/mapa-chat.css','body{}'],['/personajes-estudio/prueba.webp','arte']]){
    const res=await get(path);
    assert.equal(res.status,200);
    assert.match(res.headers.get('cache-control'),/no-store/);
    assert.equal(res.headers.get('referrer-policy'),path==='/'?'same-origin':'no-referrer');
    assert.equal(res.headers.get('cross-origin-resource-policy'),'same-origin');
    assert.match(res.headers.get('content-security-policy'),/frame-ancestors 'none'/);
    assert.equal(await res.text(),expected);
  }
  for(const path of ['/otro.js','/privado/sesion.json','/sesion.json','/mis-mapas.json','/atlas.mjs','/plan/estado']){
    const res=await get(path);
    assert.equal(res.status,404);
    assert.ok(!(await res.text()).includes(secreto));
  }
  assert.deepEqual(await (await post('copia')).json(),{book:{v:1,pages:[]}});
});

test('el mapa rechaza otros orígenes, solicitudes sin autorización y formatos imprevistos',async t=>{
  const {origin,post,llamadas}=await preparar(t);
  for(const headers of [{origin:'https://example.org'},{origin:''},{'Sec-Fetch-Site':'cross-site'},
    {cookie:''},{'X-Atlas':''},{'Content-Type':'text/plain'}]){
    const res=await post('responder',pedido,headers);
    assert.equal(res.status,403);
    assert.ok(!res.headers.has('access-control-allow-origin'));
  }
  const preflight=await fetch(origin+'/plan/responder',{method:'OPTIONS',headers:{Origin:'https://example.org'}});
  assert.equal(preflight.status,403);
  assert.ok(!preflight.headers.has('access-control-allow-origin'));
  assert.equal((await post('responder','{')).status,400);
  assert.equal((await post('responder',[])).status,403);
  assert.equal((await post('responder',{...pedido,pregunta:' '})).status,400);
  assert.equal((await post('responder',{...pedido,contexto:'x'.repeat(64001)})).status,400);
  assert.equal(llamadas.tokens.length,0);
});

test('el perfil de Tutor solo se aplica al turno seleccionado en el plan local',async t=>{
  const {post,llamadas}=await preparar(t);
  for(const tutor of [true,undefined,'true']){
    await textos(await post('responder',{...pedido,tutor}));
  }
  assert.deepEqual(llamadas.preguntas.map(p=>p.tutor),[true,false,false]);
});

test('o tutor só solicita proposta com pedido explícito, sem misturar revisão e chat',async t=>{
 const {post,llamadas}=await preparar(t);
 const edicao={...pedido,tutor:true,acao:'editar',contexto:JSON.stringify({pedido:'Organize o ramo atual'})};
 for(const dados of [{tutor:false},{acao:'aplicar'},{contexto:'{}'},{contexto:'texto'},{contexto:'{"pedido":" "}'},
  {anterior:'outra conversa'},{revisao:true}]){
  assert.equal((await post('responder',{...edicao,...dados})).status,400);
 }
 assert.equal(llamadas.tokens.length,0);
 await textos(await post('responder',edicao));
 await textos(await post('responder',pedido));
 assert.equal(llamadas.preguntas[0].acao,'editar');
 assert.equal(llamadas.preguntas[0].contexto,edicao.contexto);
 assert.equal(llamadas.preguntas[1].acao,undefined);
});

test('el plan exige una cuenta autorizada, un aviso aceptado y el mismo perfil en cada consulta',async t=>{
  const {estado,get,post,llamadas}=await preparar(t,{estado:{enabled:false}});
  for(const ruta of ['modelos','responder'])assert.equal((await post(ruta,pedido)).status,403);
  const inicio=await post('iniciar','cuenta=B',{'Content-Type':'application/x-www-form-urlencoded'});
  assert.equal(inicio.status,303);
  assert.equal(new URL(inicio.headers.get('location')).origin,'https://auth.openai.com');
  assert.deepEqual(llamadas.inicio,['B']);
  assert.equal(estado.active,'A');
  const vuelta=await get('/auth/callback?code=ejemplo&state=demo');
  assert.equal(vuelta.status,303);
  assert.equal(vuelta.headers.get('referrer-policy'),'no-referrer');
  assert.equal(vuelta.headers.get('location'),'/mapa-mental.html?plan=cuenta');
  assert.equal(estado.active,'B');
  assert.equal((await post('aceptar',{cuenta:'A'})).status,409);
  const nuevo={...pedido,cuenta:'B'};
  assert.equal((await post('responder',nuevo)).status,403);
  assert.equal((await post('modelos',nuevo)).status,403);
  assert.equal((await post('aceptar',nuevo)).status,200);
  assert.equal((await post('responder',pedido)).status,409);
  assert.equal(llamadas.tokens.length,0);
  assert.deepEqual(await (await post('modelos',nuevo)).json(),{models:catalogo});
  assert.deepEqual(llamadas.modelos,[secreto+'-B']);
  const res=await post('responder',nuevo);
  assert.match(res.headers.get('content-type'),/application\/x-ndjson/);
  assert.deepEqual(await textos(res),[{delta:'Tu '},{delta:'respuesta 🌱'},{texto:'Tu respuesta 🌱'}]);
  const [entrada]=llamadas.preguntas;
  assert.equal(entrada.token,secreto+'-B');
  for(const key of ['pregunta','model','anterior','contexto'])assert.equal(entrada[key],pedido[key]);
  assert.ok(!(await (await post('estado')).text()).includes(secreto));
  assert.deepEqual(await (await post('salir',nuevo)).json(),{revoked:true});
  assert.equal((await post('responder',nuevo)).status,409);
  assert.equal(llamadas.preguntas.length,1);
});

test('un segundo inicio pide a la instancia original otra entrada de un solo uso para la misma sesión',async t=>{
  const carpeta=await mkdtemp(join(tmpdir(),'atlas ipc-'));
  const abas=[],otra=[];
  const opciones={dir:carpeta,carpeta,port:0,navegar:url=>abas.push(url),
    sesiones:async()=>({estado:()=>({active:'A',enabled:true,welcome:false,accounts:[{id:'A'}]})})};
  const {server,origin,entrada}=await iniciarAtlas(opciones);
  t.after(async()=>{
    const cerrado=once(server,'close');
    server.close();server.closeAllConnections();
    await cerrado;
    await rm(carpeta,{recursive:true,force:true});
  });
  const port=server.address().port;
  const iniciarOtra=()=>iniciarAtlas({...opciones,port,navegar:url=>otra.push(url)});
  const abrir=url=>fetch(url,{redirect:'manual'});
  assert.deepEqual(abas,[entrada]);
  const primera=await abrir(entrada);
  assert.equal(primera.status,303);
  const cookie=primera.headers.get('set-cookie');
  assert.ok(cookie);
  const metadata=join(carpeta,'reabrir-'+port+'.id');
  const clave=await readFile(metadata,'utf8');
  assert.match(clave,/^[0-9a-f]{64}$/);
  assert.ok(!entrada.includes(clave)&&!cookie.includes(clave));
  assert.deepEqual(await iniciarOtra(),{reabierto:true});
  assert.equal(abas.length,2);
  assert.notEqual(abas[1],entrada);
  assert.equal(new URL(abas[1]).origin,origin);
  const segunda=await abrir(abas[1]);
  assert.equal(segunda.status,303);
  assert.equal(segunda.headers.get('set-cookie'),cookie);
  assert.equal((await abrir(entrada)).status,403);
  assert.equal((await abrir(abas[1])).status,403);
  assert.equal((await abrir(origin+'/inicio/'+clave)).status,403);
  assert.equal((await abrir(origin+'/mapa-mental.html')).status,403);
  // Aunque se conozca el nombre del canal, hace falta la señal completa.
  await writeFile(metadata,clave.slice(0,-1)+(clave.endsWith('0')?'1':'0'));
  await assert.rejects(iniciarOtra(),{code:'EADDRINUSE'});
  assert.equal(abas.length,2);
  assert.deepEqual(otra,[]);
});

test('una señal obsoleta y un puerto ajeno nunca abren el navegador ni reciben conexiones de Atlas',async t=>{
  const carpeta=await mkdtemp(join(tmpdir(),'atlas ocupado-'));
  const abas=[];
  let conexiones=0;
  const ajeno=createServer(socket=>{conexiones++;socket.destroy()});
  ajeno.listen(0,'127.0.0.1');
  await once(ajeno,'listening');
  t.after(async()=>{ajeno.close();await rm(carpeta,{recursive:true,force:true})});
  const port=ajeno.address().port;
  const iniciar=()=>iniciarAtlas({dir:carpeta,carpeta,port,navegar:url=>abas.push(url)});
  await assert.rejects(iniciar(),{code:'EADDRINUSE'});
  await writeFile(join(carpeta,'reabrir-'+port+'.id'),'a'.repeat(64),{mode:0o600});
  await assert.rejects(iniciar(),{code:'EADDRINUSE'});
  assert.equal(conexiones,0);
  assert.deepEqual(abas,[]);
});

test('una denegación o un fallo de transmisión no exponen datos privados ni confirman resultados parciales',async t=>{
  const {post,get}=await preparar(t,{consulta:({parcial,token})=>{
    parcial('borrador');
    throw Object.assign(Error(token),{status:429});
  }});
  const redirect=await get('/auth/callback?error=access_denied&state=demo');
  assert.equal(redirect.status,303);
  const estado=await (await post('estado')).json();
  assert.ok(estado.aviso&&!estado.aviso.includes(secreto));
  assert.equal((await (await post('estado')).json()).aviso,'');
  const eventos=await textos(await post('responder',pedido));
  assert.deepEqual(eventos[0],{delta:'borrador'});
  assert.equal(eventos.length,2);
  assert.equal(eventos[1].limit,true);
  assert.ok(eventos[1].error&&!eventos[1].error.includes(secreto));
  assert.ok(!Object.hasOwn(eventos[1],'texto'));
});

test('limita a una consulta simultánea y desconectar el perfil detiene la respuesta',async t=>{
  const {post,llamadas}=await preparar(t,{consulta:async ({signal,parcial})=>{
    parcial('inicio');
    await once(signal,'abort');
    signal.throwIfAborted();
  }});
  const res=await post('responder',pedido);
  assert.equal((await post('responder',pedido)).status,409);
  assert.equal((await post('salir',pedido)).status,200);
  const eventos=await textos(res);
  assert.equal(llamadas.preguntas.length,1);
  assert.equal(eventos[0].delta,'inicio');
  assert.ok(eventos[1].error);
  assert.ok(!Object.hasOwn(eventos[1],'texto'));
});

test('el instalador pide permiso una vez y respeta una cuenta guardada o desconectada',async t=>{
 for(const estado of [
  {accounts:[],active:null},{accounts:[{id:'A'}],active:null},{accounts:[{id:'A'}],active:'A'}
 ]){
  let inicios=0;
  const {server,entrada,nuevaEntrada}=await abrirAtlas({primerInicio:true,port:0,atualizador:null,
   vinculos:async()=>({}),sesiones:async()=>({
    estado:()=>estado,iniciar:()=>{inicios++;return 'https://auth.openai.com/api/accounts/authorize?state=demo'}
   })});
  t.after(()=>{server.close();server.closeAllConnections()});
  const res=await fetch(entrada,{redirect:'manual'});
  assert.equal(res.status,303);
  assert.match(res.headers.get('set-cookie'),/HttpOnly/);
  assert.equal(res.headers.get('location'),estado.accounts.length?'/mapa-mental.html?plan=abrir':
   'https://auth.openai.com/api/accounts/authorize?state=demo');
  const segunda=await fetch(nuevaEntrada(),{redirect:'manual'});
  assert.equal(segunda.headers.get('location'),'/mapa-mental.html?plan=abrir');
  assert.equal(inicios,estado.accounts.length?0:1);
 }
});

test('la lista de modelos se reutiliza solo para la cuenta vigente y permite recarga manual',async t=>{
 const {post,llamadas,estado}=await preparar(t);
 for(let i=0;i<3;i++)assert.equal((await post('modelos',pedido)).status,200);
 assert.equal(llamadas.modelos.length,1);
 await post('modelos',{...pedido,actualizar:true});
 assert.equal(llamadas.modelos.length,2);
 estado.active='B';
 assert.equal((await post('modelos',pedido)).status,409);
 await post('modelos',{cuenta:'B'});
 assert.equal(llamadas.modelos.length,3);
});

test('chat, edición y revisión directa comparten pestaña sin exponer la cuenta ni aceptar repeticiones',async t=>{
 const {iniciarDirecto,recibirDirecto,consultarDirecto,cerrarDirecto,hayDirecto}=await import('../../../dist/mapa-chat-direto.js');
 const site='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
 const {post,origin,llamadas}=await preparar(t);
 const win=new EventTarget();win.top=win;
 const memoria=new Map();
 const sessionStorage={getItem:k=>memoria.get(k),setItem:(k,v)=>memoria.set(k,v),removeItem:k=>memoria.delete(k)};
 let ida;
 const location={origin:site,pathname:'/mapa-mental.html',search:'',assign(url){ida=new URL(url)}};
 for(const [k,v] of Object.entries({window:win,location,sessionStorage,history:{replaceState(){location.hash=''}}})){
  const prev=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>prev?Object.defineProperty(globalThis,k,prev):delete globalThis[k]);
 }
 await iniciarDirecto();
 assert.equal(ida.origin,'http://127.0.0.1:47831');
 const publica=ida.hash.split('=')[1];
 assert.equal((await post('conectar-site',{...pedido,publica})).status,403);
 await post('modelos',pedido);
 const enlace=await (await post('conectar-site',{...pedido,publica})).json();
 assert.deepEqual(Object.keys(enlace),['publica']);
 location.hash='#atlas-retorno='+enlace.publica;
 assert.deepEqual(await recibirDirecto(),{listo:true});
 assert.equal(memoria.size,0);
 assert.equal(location.hash,'');
 const real=globalThis.fetch;
 let body;
 const enviar=(origen,datos)=>real(origin+'/chat-mapa',{method:'POST',headers:{Origin:origen,'Content-Type':'text/plain'},body:datos});
 const fin=Promise.withResolvers();
 t.mock.method(globalThis,'fetch',async(url,opts)=>{
  assert.equal(url,'http://127.0.0.1:47831/chat-mapa');
  assert.equal(opts.credentials,'omit');
  body=opts.body;
  assert.ok(!body.includes(pedido.contexto));
  const res=await enviar(site,body);
  assert.equal(res.headers.get('Access-Control-Allow-Origin'),site);
  if(!hayDirecto())fin.resolve();
  return res;
 });
 const partes=[];
 for(let i=0;i<2;i++){
  const edicion=i?{acao:'editar',contexto:'{"pedido":"Agrupe estes nós"}',anterior:'outro chat'}:{};
  const respuesta=await consultarDirecto({...pedido,tutor:i===1,...edicion,signal:AbortSignal.timeout(3000),parcial:s=>partes.push(s)});
  assert.equal(respuesta,'Tu respuesta 🌱');
 }
 assert.equal(partes[0],'Tu ');
 assert.equal(llamadas.preguntas.length,2);
 assert.equal(llamadas.modelos.length,1);
 assert.equal(llamadas.preguntas[0].model,'modelo');
 assert.deepEqual(llamadas.preguntas.map(p=>p.tutor),[false,true]);
 assert.equal(llamadas.preguntas[0].contexto,pedido.contexto);
 assert.equal(llamadas.preguntas[0].acao,undefined);
 assert.equal(llamadas.preguntas[1].acao,'editar');
 assert.equal(llamadas.preguntas[1].anterior,'');
 assert.equal(JSON.parse(llamadas.preguntas[1].contexto).pedido,'Agrupe estes nós');
 assert.ok(!body.includes('Agrupe'));
 assert.equal((await enviar(site,body)).status,403);
 assert.equal((await enviar(site,body.slice(4))).status,403);
 const ajeno=await enviar(site+'.example',body);
 assert.equal(ajeno.status,403);
 assert.equal(ajeno.headers.get('Access-Control-Allow-Origin'),null);
 // La revisión no hereda la orden de edición ni el historial de la pregunta.
 assert.equal(await consultarDirecto({...pedido,revisao:true,tutor:true,acao:'editar',anterior:'otra consulta',
  contexto:'{"itens":[]}',signal:AbortSignal.timeout(3000),parcial(){}}),'Tu respuesta 🌱');
 const revision=llamadas.preguntas.at(-1);
 assert.equal(revision.revisao,true);
 assert.equal(revision.tutor,false);
 assert.equal(revision.acao,undefined);
 assert.equal(revision.anterior,'');
 assert.equal(revision.model,'modelo');
 assert.equal(llamadas.modelos.length,1);
 assert.equal((await enviar(site,body)).status,403);
 cerrarDirecto();await fin.promise;
 assert.equal(hayDirecto(),false);
 assert.equal(llamadas.preguntas.length,3);
});
