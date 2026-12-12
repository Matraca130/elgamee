import test from 'node:test';
import assert from 'node:assert/strict';
import {createMapSync,mergeBooks} from '../dist/mapa-sync.js';
import {fichaNueva,indiceFichas} from '../dist/mapa-estudio.js';
import {makeNode,readBook,uid} from '../dist/mapa-modelo.js';
import {freshStudy,startStudy} from '../dist/mapa-tempo-modelo.js';

const adulto='ascaris-lumbricoides-adulto';
const livro=(...pages)=>readBook({v:1,current:pages[0].id,pages});
function anotada(){
 const p=fichaNueva(adulto);
 makeNode(p,p.nodes[2],'Adulto','Minha anotação');
 return p;
}

test('Abrir a ficha antes da primeira leitura não multiplica Ascaris Adulto nem mistura Huevo',()=>{
 const preenchida=livro(anotada()),modelo=livro(fichaNueva(adulto));
 const ovo=livro(fichaNueva('ascaris-lumbricoides-huevo')).pages[0];
 for(const [local,outra] of [[modelo,preenchida],[preenchida,modelo]]){
  let remote=livro(outra.pages[0],ovo);
  for(let i=0;i<4;i++){
   const {book,conflicts}=mergeBooks({},local,remote,uid);
   assert.equal(conflicts,0);
   assert.deepEqual(book,livro(preenchida.pages[0],ovo));
   remote=book;
  }
 }
});

test('Uma anotação, conversa local ou sessão em curso impede tratar a ficha como modelo vazio',()=>{
 const vazia=fichaNueva(adulto),outra=anotada();
 const comNota=structuredClone(vazia);comNota.nodes[1].note='Anotação na ficha original';
 const ativa=structuredClone(outra);ativa.study=freshStudy();startStudy(ativa.study,{},100);
 for(const [a,b,protegida] of [[comNota,outra],[vazia,ativa],[vazia,outra,id=>id===vazia.id]]){
  const {book,conflicts}=mergeBooks({},livro(a),livro(b),uid,{},protegida);
  assert.equal(conflicts,1);
  assert.equal(book.pages.length,2);
  assert.deepEqual(book.pages,[livro(b).pages[0],{...livro(a).pages[0],id:book.current}]);
 }
});

test('Reenviar a mesma versão já preservada usa a sua aba sem criar outra',()=>{
 const local=livro(anotada());
 const outra=structuredClone(local);outra.pages[0].nodes.at(-1).note='Outro texto';
 const primeira=mergeBooks({},local,outra,uid);
 assert.equal(primeira.conflicts,1);
 assert.equal(primeira.book.pages.length,2);
 for(let i=0;i<4;i++){
  const result=mergeBooks({},local,primeira.book,uid);
  assert.equal(result.conflicts,0);
  assert.deepEqual(result.book,primeira.book);
 }
 const copia=primeira.book.pages[1];
 const protegida=mergeBooks({},local,primeira.book,uid,{},id=>id===copia.id);
 assert.equal(protegida.book.pages.length,3);
 assert.notEqual(protegida.book.current,copia.id);
});

function servidor(t,original){
 t.mock.timers.enable({apis:['setTimeout']});
 let meta;
 const anterior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:()=>meta??null,setItem:(_,v)=>{meta=v}
 }});
 t.after(()=>anterior?Object.defineProperty(globalThis,'localStorage',anterior):delete globalThis.localStorage);
 const s={local:structuredClone(original),remote:original,userId:'aluno',revision:1,avisos:[],puts:0};
 const fetchImpl=async(path,opts)=>{
  const {userId,revision}=s;
  if(opts.method!=='PUT')return Response.json(path==='/api/mapas?revision='+revision?
   {userId,revision,unchanged:true}:{userId,revision,book:s.remote});
  const envio=JSON.parse(opts.body);
  if(envio.userId!==userId||envio.revision!==revision)return new Response(null,{status:409});
  s.puts++;s.remote=envio.book;s.revision++;
  if(typeof s.perder==='number')return new Response(null,{status:s.perder});
  if(s.perder)throw Error('Resposta perdida');
  return Response.json({userId,revision:s.revision});
 };
 s.reabrir=()=>{
  s.sync?.stop();
  s.sync=createMapSync({getBook:()=>s.local,setBook:b=>{s.local=b},readBook,uid,hadLocal:true,
   initialBook:JSON.stringify(s.local),fetchImpl,status:()=>{},notice:m=>s.avisos.push(m)});
 };
 s.meta=()=>JSON.parse(meta);
 s.reabrir();
 t.after(()=>s.sync.stop());
 return s;
}

test('Uma cópia excluída localmente não é reutilizada para resolver um conflito',async t=>{
 const p=anotada(),copia={...structuredClone(p),id:uid()};
 p.nodes.at(-1).note='Anterior';
 const s=servidor(t,livro(p,copia));
 await s.sync.syncNow();
 s.local.pages.pop();
 s.local.pages[0].nodes.at(-1).note=copia.nodes.at(-1).note;
 s.remote.pages[0].nodes.at(-1).note='Atualização remota';s.revision++;
 await s.sync.syncNow();
 assert.equal(s.local.pages.length,2);
 assert.ok(!s.local.pages.some(q=>q.id===copia.id));
 assert.deepEqual(s.local.pages.map(q=>q.nodes.at(-1).note),['Atualização remota','Minha anotação']);
});

test('Continuar escrevendo após perder a resposta do PUT mantém uma ficha, mesmo ao reabrir',async t=>{
 const s=servidor(t,livro(anotada()));
 await s.sync.syncNow();
 for(let i=1;i<=4;i++){
  s.perder=i<=2?true:i===3?502:504;
  s.local.pages[0].nodes.at(-1).note+='a';
  await s.sync.syncNow();
  assert.equal(s.sync.status(),'offline');
  assert.doesNotMatch(JSON.stringify(s.meta()),/Minha anotação/);
  s.local.pages[0].nodes.at(-1).note+='b';
  if(i%2===0)s.reabrir();
  s.perder=false;
  await s.sync.syncNow();
  assert.equal(s.sync.status(),'account');
  assert.equal(s.remote.pages.length,1);
  assert.equal(indiceFichas(s.local.pages).get(adulto).nodes.at(-1).note,'Minha anotação'+'ab'.repeat(i));
  assert.deepEqual(readBook(s.remote),s.local);
 }
 assert.equal(s.puts,8);
 assert.deepEqual(s.avisos,[]);
});

test('Um envio sem confirmação não autoriza sobrescrever outra versão ou outra conta',async t=>{
 const s=servidor(t,livro(anotada()));
 await s.sync.syncNow();
 s.perder=true;
 s.local.pages[0].nodes.at(-1).note='Enviada';
 await s.sync.syncNow();
 s.perder=false;
 s.local.pages[0].nodes.at(-1).note='Continuação';
 s.userId='outra';
 s.reabrir();await s.sync.syncNow();
 assert.equal(s.sync.status(),'conflict');
 assert.equal(s.puts,1);
 s.userId='aluno';
 s.remote.pages[0].nodes.at(-1).note='Outra edição';s.revision++;
 s.reabrir();await s.sync.syncNow();
 assert.deepEqual(s.remote.pages.map(q=>q.nodes.at(-1).note),['Outra edição','Continuação']);
});
