import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../worker/index.js';
import {mergeBooks} from '../dist/mapa-sync.js';

const page=(id,title)=>({id,nodes:[{id:'r',title}],links:[]});
const book=(...pages)=>({v:1,pages,current:pages[0].id});
function hash(value){const text=JSON.stringify(value);let a=2166136261,b=5381;for(let i=0;i<text.length;i++){const c=text.charCodeAt(i);a=Math.imul(a^c,16777619);b=Math.imul(b,33)^c}return `${text.length}:${a>>>0}:${b>>>0}`}

test('mescla alterações independentes e preserva duas versões de uma página em conflito',()=>{
 const old=page('a','Anterior'), other=page('b','Outro');
 const base={a:hash(old),b:hash(other)};
 let result=mergeBooks(base,book(page('a','Local'),other),book(old,page('b','Remoto')),()=> 'copy');
 assert.deepEqual(result.book.pages.map(p=>p.nodes[0].title),['Local','Remoto']);
 result=mergeBooks(base,book(page('a','Local')),book(page('a','Remoto')),()=> 'copy');
 assert.equal(result.conflicts,1);
 assert.deepEqual(result.book.pages.map(p=>p.id),['a','copy']);
 assert.match(result.book.pages[1].nodes[0].title,/Local/);
});

test('salva por conta, recusa atualização obsoleta e mantém os dados de outra conta',async t=>{
 const sqlite=new DatabaseSync(':memory:');t.after(()=>sqlite.close());
 sqlite.exec(readFileSync(new URL('../drizzle/0002_map_books.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){const stmt=sqlite.prepare(sql);return {bind(...args){return {first:()=>stmt.get(...args)??null,run:()=>({meta:stmt.run(...args)})}}}}};
 async function call(user,method='GET',payload){
  const headers={'Content-Type':'application/json'};if(user)headers['oai-authenticated-user-id']=user;
  const response=await worker.fetch(new Request('https://example.test/api/mapas',{method,headers,body:payload?JSON.stringify(payload):undefined}),{DB});
  return {status:response.status,data:await response.json()};
 }
 assert.equal((await call(null)).status,401);
 assert.equal((await call('A')).data.book,null);
 const content=book(page('a','Um'));
 assert.equal((await call('A','PUT',{revision:0,book:content})).data.revision,1);
 assert.equal((await call('A','PUT',{revision:0,book:content})).status,409);
 assert.equal((await call('B')).data.book,null);
 assert.equal((await call('A','PUT',{revision:1,book:book(page('a','Dois'))})).data.revision,2);
 assert.equal((await call('A','PUT',{revision:1,book:content})).status,409);
 assert.equal((await call('A')).data.book.pages[0].nodes[0].title,'Dois');
});

test('um mapa local migra para a conta e reaparece em outro navegador',async t=>{
 const {createMapSync}=await import('../dist/mapa-sync.js');
 const originalFetch=globalThis.fetch,originalStorage=globalThis.localStorage;
 t.after(()=>{globalThis.fetch=originalFetch;globalThis.localStorage=originalStorage});
 const rows=new Map();let serverBook=null,revision=0;
 globalThis.localStorage={getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v)};
 globalThis.fetch=async (url,options={})=>{
  if(options.method==='PUT'){
   const data=JSON.parse(options.body);
   assert.equal(data.revision,revision);
   serverBook=structuredClone(data.book);revision++;
   return new Response(JSON.stringify({revision}),{status:200});
  }
  return new Response(JSON.stringify({userId:'student',revision,book:serverBook}),{status:200});
 };
 let first=book(page('a','Meu estudo')), firstStatus='';
 const a=createMapSync({getBook:()=>first,setBook:b=>{first=b},readBook:b=>b,uid:()=>crypto.randomUUID(),hadLocal:true,initialBook:JSON.stringify(first),status:(s)=>{firstStatus=s},notice:()=>{}});
 await a.syncNow();assert.equal(firstStatus,'account');assert.equal(serverBook.pages[0].nodes[0].title,'Meu estudo');
 rows.clear();
 let second=book(page('blank','Exemplo')),secondStatus='';
 const b=createMapSync({getBook:()=>second,setBook:v=>{second=v},readBook:v=>v,uid:()=>crypto.randomUUID(),hadLocal:false,initialBook:JSON.stringify(second),status:s=>{secondStatus=s},notice:()=>{}});
 await b.syncNow();assert.equal(secondStatus,'account');assert.equal(second.pages[0].nodes[0].title,'Meu estudo');
 second.pages[0].nodes[0].title='Continuação';await b.syncNow();
 assert.equal(serverBook.pages[0].nodes[0].title,'Continuação');
});
