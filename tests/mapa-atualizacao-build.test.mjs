import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {zipPlan} from '../dist/mapa-plan-zip.js';
import {paquetePlan} from '../scripts/atlas-plan-paquete.mjs';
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
 const fetch=(path,method='GET')=>worker.fetch(new Request('https://atlas.test'+path,{
  method,headers:{'oai-authenticated-user-id':'privado'}}),{get DB(){throw Error('Sin consultas a cuentas')}});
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
 const nativos=['Abrir-Atlas.cmd','Abrir-Atlas.command','atlas.mjs','atualizar.mjs','respuestas.mjs','sesion.mjs','vinculo.mjs'];
 const cliente=Object.fromEntries(nativos.map(name=>[name,entries['Atlas-Plan/'+name].toString('base64')]));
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
 for(const path of ['/atlas/versao.json','/atlas/mapa.json']){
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
});
