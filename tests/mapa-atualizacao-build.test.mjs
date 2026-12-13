import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash,generateKeyPairSync,verify} from 'node:crypto';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {zipPlan} from '../dist/mapa-plan-zip.js';
import {paquetePlan} from '../scripts/atlas-plan-paquete.mjs';
import {validarAssinatura} from '../local/atlas-plan/atalho.mjs';
import sinCompilar from '../worker/index.js';

const sha=datos=>createHash('sha256').update(datos).digest('hex');
const asset=datos=>({base64:Buffer.from(datos).toString('base64')});
const assets={
 '/personajes-estudio/uno.webp':asset([0xff,0xfa,0x01,0x02]),
 '/mapa-mental.html':asset('<head></head><a class="brand" href="./">Sesión</a>'),
 '/mapa-chat.js':asset('export const texto="revisión";'),
 '/mapa-mental.css':asset('body{}'),
 ...Object.fromEntries(['/mis-mapas.json','/sesion.json','/atlas.mjs','/index.html','/mapa-vincular.js',
  '/mapa-vincular.html','/usuario.js','/mapa-no.mjs','/mapa-privado/otro.js'].map(p=>[p,asset('excluir')]))
};

// Mismo ensamblado que build.mjs en una ruta efímera y sin modificar globalThis.
async function compilar(t){
 const dir=await mkdtemp(join(tmpdir(),'atlas-worker-'));
 t.after(()=>rm(dir,{force:true,recursive:true}));
 const spec=await paquetePlan(assets);
 const source=await readFile(new URL('../worker/index.js',import.meta.url),'utf8');
 const file=join(dir,'worker.mjs');
 await writeFile(file,'const SITE_ASSETS = '+JSON.stringify(assets)+';\nconst ARCHIVO_PLAN = '+JSON.stringify(spec)+';\n'+source);
 const {default:worker}=await import(pathToFileURL(file).href);
 const fetch=(path,method='GET',signingKey)=>worker.fetch(new Request('https://atlas.test'+path,{
  method,headers:{'oai-authenticated-user-id':'privado'}}),
  {ATLAS_RELEASE_SIGNING_KEY:signingKey,get DB(){throw Error('Sin consultas a cuentas')}});
 return {fetch,spec};
}

test('el manifiesto y cada recurso público coinciden byte a byte con la edición del ZIP',async t=>{
 const inicio=Date.now();
 const {fetch,spec}=await compilar(t);
 const version=await (await fetch('/atlas/versao.json')).text();
 const json=await (await fetch('/atlas/mapa.json')).text();
 const mapa=JSON.parse(json);
 assert.deepEqual(Object.keys(mapa),['mapa-chat.js','mapa-mental.css','mapa-mental.html','personajes-estudio/uno.webp']);
 assert.equal(json,JSON.stringify(mapa));
 assert.match(Buffer.from(mapa['mapa-mental.html'],'base64').toString(),/atlas-plan-local.*https:\/\/lobulo-hepatico/);
 for(const [name,code] of Object.entries(mapa)){
  assert.equal(Buffer.from(code,'base64').toString('base64'),code);
  if(name!=='mapa-mental.html'){
   assert.equal(code,assets['/'+name].base64);
   assert.deepEqual(spec.partes[spec.web[name]],{ruta:'/'+name});
  }
 }
 const zip=Buffer.from(await (await fetch('/Atlas-Plan.zip')).arrayBuffer());
 assert.equal(zip.length,spec.length);
 assert.deepEqual(Buffer.from(zipPlan([],zip)),zip);
 const entries={};
 for(let i=0;zip.readUInt32LE(i)===0x04034b50;){
  const start=i+30+zip.readUInt16LE(i+26),end=start+zip.readUInt32LE(i+18);
  entries[zip.toString('utf8',i+30,start)]=zip.subarray(start,end);i=end;
 }
 assert.equal(entries['Atlas-Plan/versao.json'].toString(),version);
 assert.equal(JSON.stringify(spec.versao),version);
 for(const [name,code] of Object.entries(mapa))assert.equal(entries['Atlas-Plan/web/'+name].toString('base64'),code);
 for(const nombre of ['Atlas-Windows.cmd','Atlas-Mac.command','atalho.mjs','chave.mjs']){
  assert.ok(entries['Atlas-Plan/'+nombre]?.length);
 }
 const nativos=['atlas.mjs','atualizar.mjs','respuestas.mjs','sesion.mjs','vinculo.mjs'];
 const cliente=Object.fromEntries(nativos.map(name=>[name,entries['Atlas-Plan/'+name].toString('base64')]));
 assert.equal(await (await fetch('/atlas/cliente.json')).text(),JSON.stringify(cliente));
 const {publicado}=spec.versao;
 assert.ok(Number.isSafeInteger(publicado)&&publicado>=inicio&&publicado<=Date.now());
 assert.deepEqual(spec.versao,{formato:1,publicado,sha256:sha(json),tamanho:Buffer.byteLength(json),cliente:sha(JSON.stringify(cliente))});
});

test('las huellas separan los recursos web del cliente y son independientes del orden de los recursos',async()=>{
 const {versao:inicial}=await paquetePlan(assets);
 const otros=Object.fromEntries(Object.entries(assets).reverse());
 otros['/mis-mapas.json']=asset('otra cuenta');
 const {versao:igual}=await paquetePlan(otros);
 assert.deepEqual({...igual,publicado:0},{...inicial,publicado:0});
 otros['/mapa-chat.js']=asset('otro módulo');
 const {versao:nueva}=await paquetePlan(otros);
 assert.notEqual(nueva.sha256,inicial.sha256);
 assert.equal(nueva.cliente,inicial.cliente);
});

test('actualizaciones públicas de solo lectura sin caché ni consultas a cuentas',async t=>{
 const {fetch}=await compilar(t);
 for(const path of ['/atlas/versao.json','/atlas/mapa.json','/atlas/cliente.json']){
  for(const method of ['GET','HEAD']){
   const res=await fetch(path,method);
   assert.equal(res.status,200);
   assert.equal(res.headers.get('Cache-Control'),'no-store');
   assert.match(res.headers.get('Content-Type'),/^application\/json/);
   if(method==='HEAD')assert.equal(res.body,null);
   else assert.ok((await res.text()).length>0);
  }
  assert.equal((await fetch(path,'POST')).status,405);
  assert.equal((await sinCompilar.fetch(new Request('https://atlas.test'+path),{})).status,404);
 }
 assert.equal((await fetch('/atlas/atlas.mjs')).status,404);
 assert.equal((await fetch('/atlas/cliente.json?path=chave.mjs')).status,400);
});

test('solo se firma el manifiesto compilado con P-256, sin publicar la clave',async t=>{
 const {fetch}=await compilar(t);
 const {publicKey,privateKey}=generateKeyPairSync('ec',{namedCurve:'prime256v1'});
 const clave=privateKey.export({type:'pkcs8',format:'der'}).toString('base64');
 const ruta='/atlas/iniciador.json';
 const version=await (await fetch('/atlas/versao.json')).text();
 const res=await fetch(ruta,'GET',clave);
 assert.equal(res.status,200);
 assert.equal(res.headers.get('Cache-Control'),'no-store');
 assert.match(res.headers.get('Content-Type'),/^application\/json/);
 const {versao,assinatura,...otras}=await res.json();
 assert.deepEqual(otras,{});
 assert.deepEqual(validarAssinatura({versao,assinatura},publicKey),versao);
 assert.equal(JSON.stringify(versao),version);
 assert.equal(versao.cliente,sha(await (await fetch('/atlas/cliente.json')).text()));
 const firma=Buffer.from(assinatura,'base64');
 assert.equal(firma.length,64);
 assert.equal(firma.toString('base64'),assinatura);
 const valido=s=>verify('sha256',Buffer.from(s),{key:publicKey,dsaEncoding:'ieee-p1363'},firma);
 assert.ok(valido(version));
 assert.ok(!valido(JSON.stringify({...versao,cliente:'f'.repeat(64)})));
 const cabecera=await fetch(ruta,'HEAD',clave);
 assert.equal(cabecera.status,200);
 assert.equal(cabecera.body,null);
 assert.equal((await fetch(ruta,'POST',clave)).status,405);
 assert.equal((await fetch(ruta+'?versao=otra','GET',clave)).status,400);
 for(const invalida of [undefined,'no-válida','YQ==']){
  const fallo=await fetch(ruta,'GET',invalida);
  assert.equal(fallo.status,503);
  assert.equal(fallo.headers.get('Cache-Control'),'no-store');
  assert.equal(await fallo.text(),'');
 }
});

test('el instalador de Windows valida el ZIP de esta compilación antes de abrirlo',async t=>{
 const {fetch}=await compilar(t);
 const zip=Buffer.from(await (await fetch('/Atlas-Plan.zip')).arrayBuffer());
 const path='/Atlas-Windows.bat',res=await fetch(path);
 assert.equal(res.status,200);
 assert.equal(res.headers.get('Content-Disposition'),'attachment; filename="Atlas-Windows.bat"');
 assert.match(res.headers.get('Cache-Control'),/no-store/);
 assert.equal(res.headers.get('Content-Type'),'application/octet-stream');
 assert.equal((await fetch(path,'HEAD')).body,null);
 assert.equal((await fetch(path,'POST')).status,405);
 const bat=await res.text();
 assert.match(bat,/^@echo off\r\n/);
 assert.doesNotMatch(bat,/[^\x20-\x7e\r\n]|(?<!\r)\n|__ZIP|ExecutionPolicy|Bypass|Unblock-File|RunAs|Invoke-Expression|mis-mapas|sesion.json|\.command/i);
 assert.ok(bat.includes('set "ATLAS_HASH='+sha(zip)+'"'));
 let indice=-1;
 for(const paso of ['if exist "%ATLAS_START%" goto :abrir','Invoke-WebRequest -Uri $url -UseBasicParsing -MaximumRedirection 0',
  'Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -ne $env:ATLAS_HASH','::ExtractToDirectory($zip,$temp)',
  '::Move($temp,$dest)','CreateShortcut($link)','set "ATLAS_PRIMER_INICIO=1"','\r\n:abrir\r\n','\r\n"%ATLAS_START%"']){
  const i=bat.indexOf(paso);
  assert.ok(i>indice,paso);
  indice=i;
 }
 const lineas=bat.split('-Command ^\r\n')[1].split('\r\nif not "%errorlevel%"')[0].split('\r\n');
 assert.ok(lineas.join('').length<7400);
 for(const linea of lineas.slice(0,-1))assert.match(linea,/^ +"[^"%]*" \^$/);
 assert.match(lineas.at(-1),/^ +"[^"%]*"$/);
});
