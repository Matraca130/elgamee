import test,{before} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {gerarPublicacao} from '../scripts/publicacao-atlas.mjs';

const root=fileURLToPath(new URL('../',import.meta.url));
const etagDe=bytes=>'"'+createHash('sha256').update(bytes).digest('hex').slice(0,20)+'"';
let assets,worker,dir;

// Mesmo ensamblado de scripts/build.mjs, em uma pasta temporária.
before(async()=>{
 dir=await mkdtemp(join(tmpdir(),'atlas-cache-'));
 const publicacao=await gerarPublicacao(join(root,'dist'));
 assets=publicacao.assets;
 const source=await readFile(join(root,'worker/index.js'),'utf8');
 const file=join(dir,'worker.mjs');
 await writeFile(file,'const SITE_ASSETS = '+JSON.stringify(assets)+';\nconst ARCHIVO_PLAN = '+JSON.stringify(publicacao.plan)+';\n'+source);
 ({default:worker}=await import(pathToFileURL(file).href));
});
test.after(()=>rm(dir,{recursive:true,force:true}));

const pedir=(path,{method='GET',headers={}}={})=>worker.fetch(new Request('https://atlas.test'+path,{method,headers}),{});

test('cada arquivo publicado leva o ETag dos seus bytes finais',async()=>{
 for(const [path,asset] of Object.entries(assets)){
  assert.match(asset.etag,/^"[0-9a-f]{20}"$/,path);
  assert.equal(asset.etag,etagDe(Buffer.from(asset.base64,'base64')),path);
 }
 // O HTML do mapa e o service worker mudam depois da leitura do disco.
 const html=Buffer.from(assets['/mapa-mental.html'].base64,'base64');
 assert.ok(html.toString().includes('name="atlas-edicao"'));
 assert.notEqual(assets['/mapa-mental.html'].etag,etagDe(await readFile(join(root,'dist/mapa-mental.html'))));
 assert.notEqual(assets['/mapa-sin-red.js'].etag,etagDe(await readFile(join(root,'dist/mapa-sin-red.js'))));
});

test('/jogo.js responde 200 com ETag e no-cache, e 304 sem corpo com If-None-Match',async()=>{
 const primeira=await pedir('/jogo.js');
 assert.equal(primeira.status,200);
 const etag=primeira.headers.get('ETag');
 assert.equal(etag,assets['/jogo.js'].etag);
 assert.equal(primeira.headers.get('Cache-Control'),'no-cache');
 assert.equal(primeira.headers.get('Access-Control-Allow-Origin'),'*');
 assert.equal(primeira.headers.get('Content-Type'),'text/javascript; charset=utf-8');
 assert.deepEqual(Buffer.from(await primeira.arrayBuffer()),await readFile(join(root,'dist/jogo.js')));

 const repetida=await pedir('/jogo.js',{headers:{'If-None-Match':etag}});
 assert.equal(repetida.status,304);
 assert.equal(await repetida.text(),'');
 assert.equal(repetida.headers.get('ETag'),etag);
 assert.equal(repetida.headers.get('Cache-Control'),'no-cache');
 assert.equal(repetida.headers.get('Access-Control-Allow-Origin'),'*');
 assert.equal(repetida.headers.get('Content-Type'),null);
});

test('If-None-Match aceita listas, validadores fracos e *, e recusa outro ETag',async()=>{
 const etag=assets['/jogo.js'].etag;
 for(const valor of ['"outro", '+etag,'W/'+etag,' W/"outro" ,W/'+etag+' ','*'])
  assert.equal((await pedir('/jogo.js',{headers:{'If-None-Match':valor}})).status,304,valor);
 for(const valor of ['"outro"',etag.slice(1,-1),assets['/index.html'].etag,''])
  assert.equal((await pedir('/jogo.js',{headers:{'If-None-Match':valor}})).status,200,valor);
});

test('HEAD devolve os cabeçalhos sem corpo, também na revalidação',async()=>{
 const head=await pedir('/index.html',{method:'HEAD'});
 assert.equal(head.status,200);
 assert.equal(head.headers.get('ETag'),assets['/index.html'].etag);
 assert.equal(head.headers.get('Cache-Control'),'no-cache');
 assert.equal(head.body,null);
 const raiz=await pedir('/',{method:'HEAD',headers:{'If-None-Match':assets['/index.html'].etag}});
 assert.equal(raiz.status,304);
 assert.equal(raiz.body,null);
});

test('rotas inexistentes, APIs, MCP e downloads mantêm seus cabeçalhos',async()=>{
 const ausente=await pedir('/nao-existe.js',{headers:{'If-None-Match':'*'}});
 assert.equal(ausente.status,404);
 assert.equal(await ausente.text(),'Página não encontrada');
 assert.equal(ausente.headers.get('ETag'),null);

 const progresso=await pedir('/api/progresso');
 assert.equal(progresso.status,401);
 assert.equal(progresso.headers.get('Cache-Control'),'private, no-store');
 assert.equal(progresso.headers.get('ETag'),null);

 const versao=await pedir('/atlas/versao.json');
 assert.equal(versao.headers.get('Cache-Control'),'no-store');
 assert.equal(versao.headers.get('ETag'),null);

 for(const path of ['/Atlas-Plan.zip','/Atlas-Windows.bat']){
  const resposta=await pedir(path,{method:'HEAD'});
  assert.equal(resposta.headers.get('Cache-Control'),'private, no-store',path);
  assert.equal(resposta.headers.get('ETag'),null,path);
 }
});

test('mapa-vincular.html conserva as proteções no 200 e no 304',async()=>{
 const etag=assets['/mapa-vincular.html'].etag;
 for(const resposta of [await pedir('/mapa-vincular.html'),await pedir('/mapa-vincular.html',{headers:{'If-None-Match':etag}})]){
  assert.equal(resposta.headers.get('X-Frame-Options'),'DENY');
  assert.equal(resposta.headers.get('Content-Security-Policy'),"frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
  assert.equal(resposta.headers.get('Referrer-Policy'),'same-origin');
  assert.equal(resposta.headers.get('ETag'),etag);
 }
});

test('o Worker decodifica cada arquivo uma única vez e entrega os mesmos bytes',async t=>{
 const original=globalThis.atob;
 let chamadas=0;
 globalThis.atob=texto=>{chamadas++;return original(texto)};
 t.after(()=>{globalThis.atob=original});
 const esperado=await readFile(join(root,'dist/figuras-viradas.webp'));
 const primeira=Buffer.from(await (await pedir('/figuras-viradas.webp')).arrayBuffer());
 const segunda=Buffer.from(await (await pedir('/figuras-viradas.webp')).arrayBuffer());
 assert.equal(chamadas,1);
 assert.deepEqual(primeira,esperado);
 assert.deepEqual(segunda,esperado);
 // Alterar a cópia entregue não afeta as próximas respostas.
 const terceira=new Uint8Array(await (await pedir('/figuras-viradas.webp')).arrayBuffer());
 terceira.fill(0);
 assert.deepEqual(Buffer.from(await (await pedir('/figuras-viradas.webp')).arrayBuffer()),esperado);
});

test('o ZIP do plano e o mapa do ChatGPT continuam idênticos com a decodificação única',async()=>{
 const zip=Buffer.from(await (await pedir('/Atlas-Plan.zip')).arrayBuffer());
 const instalador=await (await pedir('/Atlas-Windows.bat')).text();
 assert.ok(instalador.includes(createHash('sha256').update(zip).digest('hex')));
 const novamente=Buffer.from(await (await pedir('/Atlas-Plan.zip')).arrayBuffer());
 assert.deepEqual(novamente,zip);

 const resposta=await worker.fetch(new Request('https://atlas.test/mcp',{method:'POST',headers:{'Content-Type':'application/json'},
  body:JSON.stringify({jsonrpc:'2.0',id:1,method:'resources/read',params:{uri:'ui://atlas-viral/mapa-celular-v1.html'}})}),{});
 const html=(await resposta.json()).result.contents[0].text;
 const pagina=Buffer.from(assets['/mapa-mental.html'].base64,'base64').toString('utf8');
 assert.equal(html.replace(/<head><base href="[^"]+\/"><script type="module" src="[^"]+"><\/script>/,'<head>'),pagina);
});
