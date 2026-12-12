import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import worker from '../worker/index.js';
import {iniciarSyncTela} from '../dist/mapa-tela-sync.js';

const origem='https://atlas.test';
const preferencias=(ativo='padrao')=>({v:1,ativo,perfis:{
 padrao:{nome:'Padrão',ocultos:['mini'],fixos:['add'],ordem:['add','hand'],posicoes:{tools:{x:.1,y:.2,scale:1.25}}}
}});
function navegador(){
 const dados=new Map();
 return {getItem:key=>dados.get(key)??null,setItem:(k,v)=>dados.set(k,v),removeItem:k=>dados.delete(k)};
}
function cliente(t,fetchImpl,storage=navegador(),local=false){
 const aplicadas=[],avisos=[];
 const sync=iniciarSyncTela({fetchImpl,local,armazenamento:()=>storage,
  normalizar:v=>structuredClone(v||preferencias()),aplicar:v=>aplicadas.push(v),
  status:(texto,conflito)=>avisos.push({texto,conflito})});
 t.after(sync.parar);
 return {...sync,aplicadas,storage,ultimo:()=>avisos.at(-1)};
}
function banco(t){
 const base=new DatabaseSync(':memory:');
 t.after(()=>base.close());
 const read=f=>readFileSync(new URL('../drizzle/'+f,import.meta.url),'utf8');
 for(const {tag} of JSON.parse(read('meta/_journal.json')).entries)base.exec(read(tag+'.sql'));
 const DB={prepare(sql){
  const stmt=base.prepare(sql);
  return {bind:(...args)=>({first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})})};
 }};
 const api=id=>(path,opts={})=>{
  assert.equal(path,'/api/mapa-tela');
  const headers=new Headers(opts.headers);
  if(id)headers.set('oai-authenticated-user-id',id);
  return worker.fetch(new Request(origem+path,{...opts,headers}),{DB});
 };
 const consultar=async id=>await (await api(id)('/api/mapa-tela')).json();
 const enviar=(id,body,headers={})=>api(id)('/api/mapa-tela',{
  method:'PUT',headers:{'Content-Type':'application/json',Origin:origem,...headers},body:JSON.stringify(body)
 });
 return {api,consultar,enviar,base};
}

test('a tela tem revisão própria, autorização por conta e não toca nos livros',async t=>{
 const {base,enviar,consultar}=banco(t);
 base.exec("INSERT INTO map_books (user_id,book,revision) VALUES ('A','anotações',7)");
 const valor=preferencias(),body={userId:'A',revision:0,valor};
 assert.equal((await enviar('',body)).status,401);
 assert.equal((await enviar('B',body)).status,403);
 assert.equal((await enviar('A',body,{'X-Atlas-Vinculo':'f'.repeat(64)})).status,401);
 assert.equal((await enviar('A',body,{Origin:'https://outra.test'})).status,403);
 assert.equal((await enviar('A',body,{'Content-Type':'text/plain'})).status,415);
 assert.equal((await enviar('A',{...body,revision:-1})).status,400);
 for(const ruim of [null,{}, {...valor,ativo:'***'}, {...valor,perfis:{p:{}}}, {...valor,perfis:Object.fromEntries(
  Array.from({length:13},(_,i)=>['p'+i,valor.perfis.padrao]))}]){
  assert.equal((await enviar('A',{...body,valor:ruim})).status,400);
 }
 assert.equal((await enviar('A',{...body,valor:'a'.repeat(52000)})).status,413);
 const resp=await enviar('A',body);
 assert.equal(resp.headers.get('Cache-Control'),'private, no-store');
 assert.deepEqual(await resp.json(),{userId:'A',revision:1});
 assert.equal((await enviar('A',body)).status,409);
 assert.deepEqual(await consultar('A'),{userId:'A',revision:1,valor});
 assert.deepEqual(await consultar('B'),{userId:'B',revision:0,valor:null});
 assert.deepEqual({...base.prepare('SELECT * FROM map_books').get()},{user_id:'A',book:'anotações',revision:7});
});

test('o perfil é restaurado entre dispositivos e a edição offline continua após recarregar',async t=>{
 const {api,consultar}=banco(t);
 const a=cliente(t,api('A')),b=cliente(t,api('A'));
 assert.equal(a.ler(),null);
 a.salvar(preferencias('estudo'));
 await a.atualizar();
 await b.atualizar();
 assert.deepEqual(b.aplicadas,[preferencias('estudo')]);
 assert.deepEqual(a.aplicadas,[]);
 const offline=cliente(t,async()=>{throw Error()},b.storage);
 assert.deepEqual(offline.ler(),preferencias('estudo'));
 offline.salvar(preferencias('criacao'));
 await offline.atualizar();
 assert.match(offline.ultimo().texto,/pendente/);
 offline.parar();
 const voltou=cliente(t,api('A'),b.storage);
 await voltou.atualizar();
 assert.deepEqual(await consultar('A'),{userId:'A',revision:2,valor:preferencias('criacao')});
 await a.atualizar();
 assert.deepEqual(a.aplicadas,[preferencias('criacao')]);
});

test('versões concorrentes exigem escolha explícita, inclusive no intervalo entre leitura e envio',async t=>{
 const {api,consultar}=banco(t);
 const a=cliente(t,api('A'));
 const b=cliente(t,async(path,opts)=>{
  if(opts.method==='PUT'&&(await consultar('A')).revision===0)await a.atualizar();
  return api('A')(path,opts);
 });
 a.salvar(preferencias('estudo'));
 b.salvar(preferencias('criacao'));
 await b.atualizar();
 await b.atualizar();
 assert.ok(b.ultimo().conflito);
 assert.deepEqual(b.ler(),preferencias('criacao'));
 assert.deepEqual((await consultar('A')).valor,preferencias('estudo'));
 b.resolver('conta');
 assert.deepEqual(b.aplicadas,[preferencias('estudo')]);
 a.salvar(preferencias('foco'));
 await a.atualizar();
 b.salvar(preferencias('criacao'));
 await b.atualizar();
 assert.ok(b.ultimo().conflito);
 b.resolver('local');
 await b.atualizar();
 assert.equal(b.ultimo().conflito,false);
 assert.deepEqual(await consultar('A'),{userId:'A',revision:3,valor:preferencias('criacao')});
});

test('uma edição durante o envio sobrevive à confirmação da versão anterior',async t=>{
 const {api,consultar}=banco(t);
 let editar=true;
 const a=cliente(t,async(path,opts)=>{
  const r=await api('A')(path,opts);
  if(editar&&opts.method==='PUT'){editar=false;a.salvar(preferencias('foco'))}
  return r;
 });
 a.salvar(preferencias('criacao'));
 await a.atualizar();
 assert.deepEqual(a.ler(),preferencias('foco'));
 await a.atualizar();
 assert.deepEqual(await consultar('A'),{userId:'A',revision:2,valor:preferencias('foco')});
});

test('trocar de conta não transfere configurações nem descarta envios pendentes',async t=>{
 const {api,consultar}=banco(t);
 let conta='A';
 const a=cliente(t,(...args)=>api(conta)(...args));
 await a.atualizar();
 a.salvar(preferencias('estudo'));
 conta='B';
 await a.atualizar();
 assert.equal(a.ler(),null);
 assert.equal((await consultar('B')).valor,null);
 a.salvar(preferencias('foco'));
 await a.atualizar();
 conta='A';
 await a.atualizar();
 assert.deepEqual((await consultar('A')).valor,preferencias('estudo'));
 assert.deepEqual((await consultar('B')).valor,preferencias('foco'));
});

test('o modo local não consulta a conta e permite restaurar preferências sem rede',async t=>{
 let pedidos=0;
 const api=()=>{pedidos++;throw Error()};
 const a=cliente(t,api,navegador(),true);
 const p=preferencias('foco');
 a.salvar(p);
 p.ativo='outro';
 await a.atualizar();
 const b=cliente(t,api,a.storage,true);
 assert.deepEqual(b.ler(),preferencias('foco'));
 assert.equal(pedidos,0);
 assert.match(a.ultimo().texto,/navegador/);
});

test('uma resposta atrasada não apaga a edição mais recente gravada por outra aba',async t=>{
 const {api}=banco(t);
 const storage=navegador();
 let b;
 const a=cliente(t,async(path,opts)=>{
  const r=await api('A')(path,opts);
  if(opts.method==='PUT'){
   b.salvar(preferencias('foco'));
   b.parar();
  }
  return r;
 },storage);
 await a.atualizar();
 b=cliente(t,api('A'),storage);
 a.salvar(preferencias('criacao'));
 await a.atualizar();
 a.parar();
 const reaberta=cliente(t,api('A'),storage);
 assert.deepEqual(reaberta.ler(),preferencias('foco'));
 await reaberta.atualizar();
 assert.ok(reaberta.ultimo().conflito);
 assert.deepEqual(reaberta.ler(),preferencias('foco'));
});

test('a edição de um visitante não é enviada sem login nem substitui uma cópia pendente da conta',async t=>{
 const {api,consultar}=banco(t);
 let conta='A';
 const a=cliente(t,(...args)=>api(conta)(...args));
 await a.atualizar();
 a.salvar(preferencias('criacao'));
 conta='';
 await a.atualizar();
 a.salvar(preferencias('revisao'));
 await a.atualizar();
 assert.equal((await consultar('A')).valor,null);
 assert.match(a.ultimo().texto,/Entre/);
 conta='A';
 await a.atualizar();
 assert.deepEqual((await consultar('A')).valor,preferencias('criacao'));
 conta='';
 await a.atualizar();
 assert.deepEqual(a.ler(),preferencias('revisao'));
});

test('a chegada de outro perfil durante um gesto aguarda o fim da edição',async t=>{
 const {api,enviar}=banco(t);
 const valor=preferencias('revisao');
 await enviar('A',{userId:'A',revision:0,valor});
 const aplicadas=[],storage=navegador();
 let aguardar=false,primeira=true;
 const sync=iniciarSyncTela({local:false,armazenamento:()=>storage,
  normalizar:structuredClone,aplicar:v=>aplicadas.push(v),status:()=>{},pausado:()=>aguardar,
  fetchImpl:(...args)=>{if(primeira){aguardar=true;primeira=false}return api('A')(...args)}});
 t.after(sync.parar);
 await sync.atualizar();
 assert.deepEqual(aplicadas,[]);
 aguardar=false;
 await sync.atualizar();
 assert.deepEqual(aplicadas,[valor]);
});
