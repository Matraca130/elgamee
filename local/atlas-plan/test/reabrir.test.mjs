import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,generateKeyPairSync,sign} from 'node:crypto';
import {mkdtemp,readFile,writeFile,copyFile,mkdir,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {iniciarAtlas} from '../atlas.mjs';
import {validarAssinatura} from '../atalho.mjs';

const hash=s=>createHash('sha256').update(s).digest('hex');
const b64=s=>Buffer.from(s).toString('base64');
const modulos=['atlas.mjs','atualizar.mjs','respuestas.mjs','sesion.mjs','vinculo.mjs'];
async function edicao(numero,chave){
 const cliente=JSON.stringify(Object.fromEntries(await Promise.all(modulos.map(async nome=>{
  const texto=await readFile(new URL('../'+nome,import.meta.url),'utf8');
  // Marca observável do novo atendente, sem abrir uma segunda porta.
  return [nome,b64(nome==='atlas.mjs'?texto.replace('return json(res,{...state,aviso});',
    'return json(res,{...state,aviso,edicaoTeste:'+numero+'});'):texto)];
 }))));
 const mapa=JSON.stringify({
  'mapa-mental.html':b64('<head><meta name="atlas-plan-local"><meta name="atlas-progresso-local"><link href="./mapa-mental.css"></head><script src="./mapa-mental.js?v=1"></script>'),
  'mapa-mental.js':b64('export const n='+numero),'mapa-mental.css':b64('body{}')
 });
 const versao={formato:1,publicado:numero,sha256:hash(mapa),tamanho:Buffer.byteLength(mapa),cliente:hash(cliente)};
 const assinatura=sign('sha256',Buffer.from(JSON.stringify(versao)),{key:chave,dsaEncoding:'ieee-p1363'}).toString('base64');
 return {cliente,mapa,iniciador:{versao,assinatura},id:versao.sha256};
}

test('o segundo atalho troca o mapa e o atendente assinados, preserva a aba, o acesso e a resposta já iniciada',{timeout:18000},async t=>{
 const {privateKey,publicKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const dir=await mkdtemp(join(tmpdir(),'atlas-teste-'));
 const carpeta=join(dir,'privado');
 await mkdir(carpeta,{mode:0o700});
 await copyFile(new URL('../atalho.mjs',import.meta.url),join(dir,'atalho.mjs'));
 await writeFile(join(dir,'chave.mjs'),"export const chavePublica='"+b64(publicKey.export({type:'spki',format:'der'}))+"';");
 const [zip,antes,depois,outra]=await Promise.all([1,2,3,4].map(n=>edicao(n,privateKey)));
 await writeFile(join(dir,'versao.json'),JSON.stringify(zip.iniciador.versao));
 const local=globalThis.fetch,aberturas=[],requisicoes=[];
 let publicado=antes,retomar,atraso;
 t.mock.method(globalThis,'fetch',async(url,op)=>{
  assert.ok(url.startsWith('https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/atlas/'));
  assert.equal(op.credentials,'omit');
  if(!publicado)throw new TypeError('offline');
  const nome=url.split('/').at(-1).split('.')[0];
  requisicoes.push(nome);
  if(atraso)await atraso;
  assert.ok(Object.hasOwn(publicado,nome));
  if(nome==='iniciador')return Response.json(publicado[nome]);
  return new Response(publicado[nome],{headers:{'content-type':'application/json'}});
 });
 const iniciador={primeira:Promise.resolve(antes.iniciador),estado:()=>'atual',
  validar:p=>validarAssinatura(p,publicKey),consultar:async()=>publicado.iniciador};
 const vivo=await iniciarAtlas({dir,carpeta,port:0,iniciador,navegar:url=>aberturas.push(url),
  sesiones:async()=>({estado:()=>({active:'estudo',enabled:true}),acceso:()=>''}),
  vinculos:async()=>({estado:()=>({conectado:true})}),
  consulta:async({parcial})=>{parcial('já começou');return new Promise(resolve=>{retomar=resolve})}
 });
 const {server,origin,entrada}=vivo;
 const cancelar=new AbortController();
 t.after(async()=>{
  cancelar.abort();retomar?.('fim');
  await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
  await rm(dir,{recursive:true,force:true});
 });
 const get=(url,headers)=>local(origin+url,{headers,signal:cancelar.signal});
 const cookie=(await local(entrada,{redirect:'manual'})).headers.get('set-cookie').split(';')[0];
 const post=(path,data={})=>local(origin+path,{method:'POST',headers:{cookie,origin,'Content-Type':'application/json','X-Atlas':'mapa'},body:JSON.stringify(data)});
 const html=async()=>await (await get('/mapa-mental.html',{cookie})).text();
 const rota='/atualizacao/aberta?edicao='+antes.id;
 assert.equal((await get(rota)).status,403);
 assert.equal((await get(rota,{cookie,origin:'https://example.org'})).status,403);
 assert.equal((await get('/edicao/'+antes.id+'/MAPA-MENTAL.HTML',{cookie})).status,404);
 assert.match(await html(),new RegExp('atlas-edicao-pc" content="'+antes.id));
 const canal=await get(rota,{cookie});
 const leitor=canal.body.pipeThrough(new TextDecoderStream()).getReader();
 let resto='';
 async function evento(){
  while(!resto.includes('\n\n')){
   const {done,value}=await leitor.read();assert.equal(done,false);resto+=value;
  }
  const fim=resto.indexOf('\n\n'),msg=JSON.parse(resto.slice(6,fim));
  resto=resto.slice(fim+2);return msg;
 }
 async function clicar(){
  const segundo=await iniciarAtlas({dir,carpeta,port:server.address().port,navegar:()=>assert.fail('duplicou')});
  assert.ok(segundo.reabierto);
  assert.deepEqual(await evento(),{verificando:true});
  const m=await evento();
  assert.ok(m.atalho);
  assert.equal(aberturas.length,1);
  return m;
 }
 assert.deepEqual(await evento(),{codigo:antes.id});
 const dados={cuenta:'estudo',model:'teste',pregunta:'teste',contexto:'',anterior:''};
 const resposta=await post('/plan/responder',dados);
 assert.equal(resposta.status,200);
 publicado=depois;
 assert.deepEqual(await clicar(),{codigo:depois.id,estado:'atual',atalho:true});
 assert.ok((await html()).includes('/edicao/'+depois.id+'/mapa-mental.js?v=1'));
 for(const [id,n] of [[antes.id,2],[depois.id,3]]){
  assert.equal(await (await get('/edicao/'+id+'/mapa-mental.js',{cookie})).text(),'export const n='+n);
 }
 const estado=async()=>await (await post('/plan/estado')).json();
 assert.deepEqual(await estado(),{active:'estudo',enabled:true,aviso:'',edicaoTeste:3});
 assert.deepEqual(await (await post('/sincronizar/estado')).json(),{conectado:true});
 assert.equal((await post('/plan/responder',dados)).status,409);
 retomar('terminou');
 assert.match(await resposta.text(),/já começou[\s\S]*terminou/);
 requisicoes.length=0;
 assert.equal((await clicar()).codigo,depois.id);
 assert.deepEqual(requisicoes,['iniciador']);
 publicado={...outra,iniciador:{...outra.iniciador,assinatura:antes.iniciador.assinatura}};
 assert.equal((await clicar()).estado,'erro');
 publicado={...outra,mapa:outra.mapa+' '};
 assert.equal((await clicar()).estado,'erro');
 publicado=null;
 assert.deepEqual(await clicar(),{codigo:depois.id,estado:'offline',atalho:true});
 assert.equal((await estado()).edicaoTeste,3);
 assert.ok((await html()).includes(depois.id));
 publicado=outra;
 // Dois cliques durante uma verificação lenta usam a mesma solicitação.
 const trava=Promise.withResolvers();
 atraso=trava.promise;
 requisicoes.length=0;
 const clicarNovamente=()=>vivo.reabrir(()=>assert.fail('aba duplicada'));
 const trabalho=clicarNovamente();
 assert.equal(clicarNovamente(),trabalho);
 assert.deepEqual(await evento(),{verificando:true});
 assert.ok((await html()).includes(depois.id));
 trava.resolve();
 await trabalho;
 assert.deepEqual(requisicoes,['iniciador','mapa']);
 assert.equal((await evento()).codigo,outra.id);
 assert.equal((await estado()).edicaoTeste,4);
 assert.ok((await html()).includes(outra.id));
 assert.equal(await (await get('/edicao/'+antes.id+'/mapa-mental.js',{cookie})).text(),'export const n=2');
});
