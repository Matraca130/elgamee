import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import test from 'node:test';
import {comando,compartilhar,lerColagem,retorno} from '../dist/mapa-revisao-chatgpt.js';
import {revisarItens} from '../dist/mapa-revisao-ia.js';
import worker from '../worker/index.js';

// A página e o complemento usam o mesmo worker e as migrações reais, sem rede.
function atlas(t){
 const db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 const arquivo=nome=>readFileSync(new URL('../drizzle/'+nome,import.meta.url),'utf8');
 for(const {tag} of JSON.parse(arquivo('meta/_journal.json')).entries)db.exec(arquivo(tag+'.sql'));
 const DB={prepare(sql){
  const stmt=db.prepare(sql);
  return {bind(...args){
   return {first:()=>stmt.get(...args)??null,run:()=>({meta:stmt.run(...args)})};
  }};
 }};
 const aba=new Map();
 const original=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
  getItem:k=>aba.get(k)??null,setItem:(k,v)=>aba.set(k,v),removeItem:k=>aba.delete(k)
 }});
 t.after(()=>original?Object.defineProperty(globalThis,'sessionStorage',original):delete globalThis.sessionStorage);
 let conta='A';
 const requisicao=(usuario,rota,opcoes)=>{
  const headers=new Headers(opcoes.headers);
  if(usuario)headers.set('oai-authenticated-user-id',usuario);
  return worker.fetch(new Request('https://atlas.test'+rota,{...opcoes,headers}),{DB});
 };
 const chamadas=t.mock.method(globalThis,'fetch',(rota,opcoes)=>{
  assert.equal(rota,'/api/mapa-chat');
  assert.equal(opcoes.credentials,'same-origin');
  assert.equal(opcoes.cache,'no-store');
  assert.equal(opcoes.redirect,'error');
  return requisicao(conta,rota,opcoes);
 });
 const chamar=async(usuario,name,args)=>{
  const res=await requisicao(usuario,'/mcp',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:args}})});
  assert.equal(res.status,200);
  return (await res.json()).result;
 };
 return {aba,chamadas,mudarConta:usuario=>{conta=usuario},
  ler:async usuario=>JSON.parse((await chamar(usuario,'ler_pergunta_mapa')).content[0].text).thread,
  responder:(usuario,id,answer)=>chamar(usuario,'responder_pergunta_mapa',{id,answer})};
}

const dados=()=>({pergunta:'Revise o item.',contexto:'A Terra é um planeta.',signal:new AbortController().signal});

test('a revisão real envia o lote ao Atlas, retoma a resposta do complemento e só guarda o id na aba',async t=>{
 const {aba,ler,responder}=atlas(t);
 const item={id:'a',texto:'A Terra é uma estrela.',limite:100};
 const [resultado]=await revisarItens([item],{conversa:true,signal:new AbortController().signal,consultar:async lote=>{
  const pedido=await compartilhar(lote);
  const enviado=await ler('A');
  assert.deepEqual(enviado,pedido);
  assert.deepEqual(JSON.parse(enviado.context).itens,[item]);
  assert.equal(enviado.question,lote.pergunta);
  assert.equal(retorno(pedido,enviado),'');
  assert.deepEqual([...aba.values()],[pedido.id]);
  const answer=JSON.stringify({resultados:[{id:'a',estado:'erro',motivo:'A Terra é um planeta.',
   trocas:[{de:'uma estrela',para:'um planeta'}]}]});
  assert.equal((await responder('A',pedido.id,answer)).isError,false);
  const reaberto=await compartilhar(lote);
  assert.equal(reaberto.id,pedido.id);
  const resposta=retorno(pedido,reaberto);
  assert.equal(resposta,answer);
  assert.equal(aba.size,0);
  return resposta;
 }});
 assert.equal(resultado.correcao,'A Terra é um planeta.');
 assert.equal(item.texto,'A Terra é uma estrela.');
});

test('trocar de conta na mesma aba não permite ler, responder ou retomar o pedido alheio',async t=>{
 const {aba,ler,responder,mudarConta}=atlas(t);
 const lote=dados();
 const a=await compartilhar(lote);
 assert.equal(await ler('B'),null);
 assert.equal((await responder('B',a.id,'Resposta alheia')).isError,true);
 mudarConta('B');
 const b=await compartilhar(lote);
 assert.notEqual(b.id,a.id);
 assert.deepEqual(await ler('A'),a);
 assert.deepEqual(await ler('B'),b);
 assert.throws(()=>retorno(a,b),/substituído/);
 assert.equal((await responder('A',a.id,'Resposta A')).isError,false);
 assert.equal(retorno(a,await ler('A')),'Resposta A');
 assert.deepEqual([...aba.values()],[b.id]);
});

test('mudar a pergunta ou os apontamentos substitui o pedido e invalida respostas tardias',async t=>{
 const {ler,responder}=atlas(t);
 const lote=dados();
 const a=await compartilhar(lote);
 const b=await compartilhar({...lote,contexto:'Outro texto'});
 const c=await compartilhar({...lote,contexto:b.context,pergunta:'Outra pergunta'});
 assert.notEqual(a.id,b.id);
 assert.notEqual(b.id,c.id);
 assert.equal((await responder('A',b.id,'Resposta antiga')).isError,true);
 assert.deepEqual(await ler('A'),c);
 assert.throws(()=>retorno(b,c),/substituído/);
});

test('cancelamento e falta de login não salvam pedidos na aba',async t=>{
 const {aba,chamadas,mudarConta}=atlas(t);
 await assert.rejects(compartilhar({...dados(),signal:AbortSignal.abort()}),{name:'AbortError'});
 assert.equal(chamadas.mock.callCount(),0);
 mudarConta(null);
 await assert.rejects(compartilhar(dados()),{status:401});
 assert.equal(aba.size,0);
});

test('retorno exige correspondência exata, distingue espera de erro e limita o tamanho',()=>{
 const pedido={id:crypto.randomUUID(),question:'Q',context:'C',answer:'Resposta'};
 for(const atual of [null,{...pedido,id:'outro'},{...pedido,question:'outra'},{...pedido,context:'outro'}])
  assert.throws(()=>retorno(pedido,atual),/apagado ou substituído/);
 for(const answer of [undefined,{},'x'.repeat(16001)])
  assert.throws(()=>retorno(pedido,{...pedido,answer}),/inválida/);
 assert.equal(retorno(pedido,{...pedido,answer:'  \n'}),'');
 assert.equal(retorno(pedido,{...pedido,answer:'x'.repeat(16000)}).length,16000);
});

test('o comando orienta a conferir o id antes de responder pelo complemento',()=>{
 const id=crypto.randomUUID(),texto=comando(id);
 assert.ok(texto.includes(id));
 assert.match(texto,/ler_pergunta_mapa.*responder_pergunta_mapa/);
 assert.match(texto,/JSON.*answer/);
 assert.match(texto,/não correspon.*não responda/i);
});

test('a colagem aceita JSON puro ou delimitado, apenas com o código e os resultados deste pedido',()=>{
 const ref='a1b2c3d4';
 const json=JSON.stringify({pedido:ref,resultados:[{id:'1',estado:'duvida',motivo:'Falta contexto.'}]});
 for(const texto of [json,'  '+json+'\n','```json\n'+json+'\n```','```\n'+json+'\n```'])
  assert.equal(lerColagem(texto,ref),json);
 for(const texto of ['',json.slice(0,-1),'Texto '+json,json.replace(ref,'00000000'),'{"resultados":[]}',
  JSON.stringify({pedido:ref,resultados:{}}),'null'])
  assert.throws(()=>lerColagem(texto,ref),new RegExp(ref));
});
