import assert from 'node:assert/strict';
import test from 'node:test';
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomBytes} from 'node:crypto';
import {readFileSync} from 'node:fs';
import worker from '../worker/index.js';

const origin='https://atlas.test';
const hex=()=>randomBytes(32).toString('hex');
const hash=s=>createHash('sha256').update(s,'utf8').digest('hex');
const payload={revision:0,book:{v:1,pages:[{id:'a'}]}};
function setup(t){
 const sqlite=new DatabaseSync(':memory:');
 t.after(()=>sqlite.close());
 const read=file=>readFileSync(new URL('../drizzle/'+file,import.meta.url),'utf8');
 for(const {tag} of JSON.parse(read('meta/_journal.json')).entries){
  for(const sql of read(tag+'.sql').split('--> statement-breakpoint'))sqlite.exec(sql);
 }
 const queries=[];
 const DB={
  prepare(sql){
   queries.push(sql);
   const statement=sqlite.prepare(sql);
   return {bind(...args){return {
    run:()=>({meta:statement.run(...args)}),
    first:()=>statement.get(...args)??null,
    all:()=>({results:statement.all(...args)})
   }}};
  }
 };
 async function call(action,{user,token,body,method,from=user?origin:null,type='application/json',route}={}){
  const headers={'Content-Type':type};
  if(user){
   headers['oai-authenticated-user-id']=user;
   headers['oai-authenticated-user-email']=user+'@example.test';
  }
  if(token!==undefined)headers['X-Atlas-Vinculo']=token;
  if(from!==null)headers.Origin=from;
  const path=route||'/api/mapas'+(action&&action[0]!=='?'?'/vinculo/':'')+action;
  const response=await worker.fetch(new Request(origin+path,{
   method:method??(body===undefined?'GET':'POST'),headers,
   body:body===undefined?undefined:JSON.stringify(body)
  }),{DB});
  assert.equal(response.headers.get('Cache-Control'),'private, no-store');
  return {status:response.status,data:await response.json()};
 }
 async function authorize(user='A'){
  const verificador=hex();
  const r=await call('autorizar',{user,body:{validacion:hash(verificador)}});
  assert.equal(r.status,200);
  assert.deepEqual(Object.keys(r.data),['codigo']);
  assert.match(r.data.codigo,/^[0-9a-f]{64}$/);
  return {codigo:r.data.codigo,verificador};
 }
 async function pair(user='A'){
  const result=await call('canjear',{body:await authorize(user)});
  assert.equal(result.status,200);
  return result.data;
 }
 return {call,authorize,pair,sqlite,queries};
}

test('un código con prueba se puede canjear una sola vez, incluso con dos solicitudes simultáneas',async t=>{
 const {call,authorize,sqlite}=setup(t);
 const body=await authorize();
 const row=()=>sqlite.prepare('SELECT * FROM map_devices').get();
 assert.equal(row().code_hash,hash(body.codigo));
 assert.equal(row().verifier_hash,hash(body.verificador));
 assert.equal(row().expires_at-row().created_at,120000);
 assert.deepEqual((await call('estado',{user:'A'})).data.dispositivos,[]);
 assert.equal((await call('canjear',{body:{...body,verificador:hex()}})).status,401);
 assert.equal((await call('canjear',{user:'B',body})).status,401);
 const results=await Promise.all([call('canjear',{body}),call('canjear',{body})]);
 assert.deepEqual(results.map(r=>r.status).sort(),[200,401]);
 const {token,email,expira}=results.find(r=>r.status===200).data;
 assert.match(token,/^[0-9a-f]{64}$/);
 assert.equal(email,'A@example.test');
 assert.equal(row().code_hash,null);
 assert.equal(row().verifier_hash,null);
 assert.equal(row().token_hash,hash(token));
 assert.equal(expira-row().created_at,90*86400000);
 assert.equal((await call('canjear',{body})).status,401);
 assert.deepEqual((await call('estado',{user:'A'})).data,{email,dispositivos:[{id:row().id,creado:row().created_at,expira}]});
 assert.deepEqual((await call('estado',{user:'B'})).data.dispositivos,[]);
});

test('el vínculo solo abre el libro propio y una revisión vigente no lee el contenido',async t=>{
 const {call,pair,queries}=setup(t);
 const {token}=await pair();
 assert.deepEqual((await call('?revision=0',{token})).data,{userId:'A',revision:0,unchanged:true});
 assert.equal((await call('',{token,method:'PUT',body:{...payload,userId:'B'}})).status,409);
 assert.equal((await call('',{user:'B',method:'PUT',body:{...payload,userId:'A'}})).status,409);
 assert.deepEqual((await call('',{token,method:'PUT',body:{...payload,userId:'A'}})).data,{revision:1});
 assert.deepEqual((await call('?revision=0',{token})).data,{userId:'A',revision:1,book:payload.book});
 queries.length=0;
 assert.deepEqual((await call('?revision=1',{token})).data,{userId:'A',revision:1,unchanged:true});
 assert.deepEqual(queries.filter(q=>q.includes('map_books')),['SELECT revision FROM map_books WHERE user_id=?']);
 assert.deepEqual((await call('?revision=1',{user:'A'})).data,{userId:'A',revision:1,unchanged:true});
 assert.deepEqual((await call('',{user:'A',token})).data.book,payload.book);
 assert.equal((await call('',{token,method:'PUT',body:payload})).status,409);
 assert.equal((await call('',{token,user:'B'})).status,401);
 assert.equal((await call('',{token,user:'B',method:'PUT',body:payload})).status,401);
 assert.equal((await call('',{user:'B'})).data.book,null);
 for(const bad of ['',hex(),'short']){
  assert.equal((await call('',{token:bad,user:'A'})).status,401);
 }
 for(const route of ['/api/progresso','/api/mapa-chat']){
  assert.equal((await call('',{route,token})).status,401);
 }
 assert.equal((await call('?token='+token)).status,401);
});

test('revocar, desconectar y vencer solo invalidan el dispositivo correspondiente',async t=>{
 const {call,pair,authorize,sqlite}=setup(t);
 const body=await authorize();
 sqlite.exec('UPDATE map_devices SET expires_at=0');
 assert.equal((await call('canjear',{body})).status,401);
 const first=await pair(),second=await pair();
 const {id}=sqlite.prepare('SELECT id FROM map_devices WHERE token_hash=?').get(hash(first.token));
 assert.equal((await call('revocar',{user:'B',body:{id}})).status,404);
 assert.equal((await call('desconectar',{user:'B',token:first.token,body:{}})).status,401);
 assert.equal((await call('',{token:first.token})).status,200);
 assert.deepEqual(await call('revocar',{user:'A',body:{id}}),{status:200,data:{ok:true}});
 assert.equal((await call('',{token:first.token})).status,401);
 assert.equal((await call('',{token:second.token})).status,200);
 assert.deepEqual(await call('desconectar',{token:second.token,body:{}}),{status:200,data:{ok:true}});
 assert.equal((await call('',{token:second.token})).status,401);
 const {token}=await pair();
 sqlite.exec('UPDATE map_devices SET expires_at=0');
 assert.equal((await call('',{token,user:'A'})).status,401);
 assert.deepEqual((await call('estado',{user:'A'})).data.dispositivos,[]);
});

test('solo la sesión nativa y el origen exacto permiten administrar dispositivos',async t=>{
 const {call,pair}=setup(t);
 const {token}=await pair();
 for(const [action,body] of [['autorizar',{validacion:hex()}],['revocar',{id:crypto.randomUUID()}]]){
  assert.equal((await call(action,{body})).status,401);
  assert.equal((await call(action,{body,token})).status,401);
  assert.equal((await call(action,{body,token,user:'A'})).status,401);
  for(const from of [null,'null','https://atlas.test.example','http://atlas.test']){
   assert.equal((await call(action,{user:'A',body,from})).status,403);
  }
 }
 assert.equal((await call('estado',{token})).status,401);
 assert.equal((await call('estado',{token,user:'A'})).status,401);
 assert.equal((await call('desconectar',{body:{},user:'A'})).status,401);
 assert.equal((await call('autorizar',{user:'A',body:{validacion:hex()},type:'text/plain'})).status,415);
 assert.equal((await call('canjear',{body:{codigo:hex(),verificador:hex(),user:'B'}})).status,400);
 assert.equal((await call('autorizar',{user:'A',body:{validacion:'f'.repeat(1025)}})).status,413);
 assert.equal((await call('autorizar',{user:'A',body:{validacion:'z'.repeat(64)}})).status,400);
 assert.equal((await call('estado',{user:'A',body:{}})).status,405);
});

test('la confirmación de vínculo impide marcos externos y conserva el origen del POST',async t=>{
 const prev=globalThis.SITE_ASSETS;
 t.after(()=>{if(prev===undefined)delete globalThis.SITE_ASSETS;else globalThis.SITE_ASSETS=prev});
 const asset={base64:'',type:'text/html'};
 globalThis.SITE_ASSETS={'/mapa-vincular.html':asset,'/mapa-mental.html':asset};
 for(const method of ['GET','HEAD']){
  const {headers}=await worker.fetch(new Request(origin+'/mapa-vincular.html?state=example',{method}),{});
  assert.equal(headers.get('X-Frame-Options'),'DENY');
  assert.equal(headers.get('Content-Security-Policy'),"frame-ancestors 'none'; base-uri 'none'; object-src 'none'");
  assert.equal(headers.get('Referrer-Policy'),'same-origin');
 }
 const {headers}=await worker.fetch(new Request(origin+'/mapa-mental.html'),{});
 assert.equal(headers.get('Referrer-Policy'),null);
 assert.equal(headers.get('X-Frame-Options'),null);
});
