import test from 'node:test';
import assert from 'node:assert/strict';
import {setImmediate} from 'node:timers/promises';
import {createMapSync} from '../dist/mapa-sync.js';
import {page,readBook,uid} from '../dist/mapa-modelo.js';

function livro(){
 const pages=[page('Biologia'),page('Física')];
 return readBook({v:1,pages,current:pages[0].id});
}
function laboratorio(t){
 t.mock.timers.enable({apis:['setTimeout','Date'],now:100});
 const meta=new Map(),doc=Object.assign(new EventTarget(),{visibilityState:'visible'}),win=new EventTarget();
 for(const [key,value] of Object.entries({localStorage:{getItem:k=>meta.get(k),setItem:(k,v)=>meta.set(k,v)},document:doc,window:win})){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 const server={userId:'pessoal',revision:1,book:livro()};
 function perfil(localKey,book=livro(),hadLocal=false){
  const state={book,gets:[],puts:[],status:[],notice:[],updates:0};
  const fetchImpl=async(path,opts)=>{
   if(opts.method==='PUT'){
    const data=JSON.parse(opts.body);
    state.puts.push(data);
    await state.onPut?.();
    if(data.userId!==server.userId)return new Response(null,{status:409});
    if(data.revision!==server.revision)return new Response(null,{status:409});
    server.book=data.book;
    return Response.json({revision:++server.revision});
   }
   state.gets.push(path);
   if(state.offline)throw Error('Sem rede');
   const {userId,revision}=server;
   const result=path==='/api/mapas?revision='+revision?{userId,revision,unchanged:true}:server;
   const response=Response.json(result);
   await state.onGet?.();
   return response;
  };
  state.sync=createMapSync({getBook:()=>state.book,setBook:v=>{state.updates++;state.book=v},
   uid,readBook,hadLocal,initialBook:JSON.stringify(book),fetchImpl,localKey,
   movendo:()=>state.drag,editando:()=>state.editando,paused:()=>state.paused,status:v=>state.status.push(v),notice:v=>state.notice.push(v)});
  state.edit=(i,title)=>{state.book.pages[i].nodes[0].title=title;state.sync.changed()};
  state.sync.start();t.after(()=>state.sync.stop());
  return state;
 }
 const tick=async ms=>{t.mock.timers.tick(ms);await setImmediate()};
 return {tick,perfil,server,meta,doc,win};
}
const titulos=book=>book.pages.map(p=>p.nodes[0].title);

test('Dois perfis recebem revisões sem piscar, reconstruir o mapa ou enviar a aba atual',async t=>{
 const {tick,perfil,server,meta,doc}=laboratorio(t);
 const a=perfil('site'),b=perfil('local');
 await tick(0);
 assert.deepEqual(a.gets,['/api/mapas']);
 assert.equal(meta.size,2);
 a.edit(0,'Biologia celular');
 await tick(399);assert.equal(a.puts.length,0);
 await tick(1);assert.equal(server.revision,2);
 assert.equal(a.puts[0].userId,'pessoal');
 assert.equal(a.gets.at(-1),'/api/mapas?revision=1');
 await tick(1600);
 assert.deepEqual(b.book,readBook(server.book));
 await tick(2000);
 assert.equal(b.gets.at(-1),'/api/mapas?revision=2');
 assert.equal(b.updates,2);
 assert.deepEqual(b.status,['account']);
 b.book.current=b.book.pages[1].id;b.sync.changed();
 await tick(400);assert.equal(b.puts.length,0);
 doc.visibilityState='hidden';await tick(5000);
 const reads=b.gets.length;
 await tick(3000);assert.equal(b.gets.length,reads);
 doc.visibilityState='visible';doc.dispatchEvent(new Event('visibilitychange'));
 await tick(0);assert.equal(b.gets.length,reads+1);
 b.sync.stop();await tick(3000);assert.equal(b.gets.length,reads+1);
});

test('O primeiro GET é completo ao reabrir com alterações locais e a revisão remota igual ou mais nova',async t=>{
 const {tick,perfil,server}=laboratorio(t);
 const a=perfil('site'),b=perfil('local');
 await tick(0);
 b.sync.stop();
 b.book.pages[1].nodes[0].title='Física ótica';
 const c=perfil('local',b.book,true);
 await tick(0);assert.deepEqual(c.gets,['/api/mapas']);
 assert.deepEqual(titulos(server.book),['Biologia','Física ótica']);
 c.sync.stop();c.book.pages[0].nodes[0].title='Microbiologia';
 await a.sync.syncNow();
 a.edit(1,'Termodinâmica');
 await tick(400);
 const d=perfil('local',c.book,true);
 await tick(0);
 assert.equal(d.gets[0],'/api/mapas');
 assert.deepEqual(titulos(server.book),['Microbiologia','Termodinâmica']);
 assert.deepEqual(d.notice,[]);
});

test('O relógio limita o atraso de escrita e conserva a alteração feita durante o envio',async t=>{
 const {tick,perfil,server}=laboratorio(t);
 const a=perfil('site');await tick(0);
 a.onPut=()=>{a.onPut=null;a.edit(0,'Durante PUT')};
 for(let i=0;i<6;i++){a.edit(0,'Texto '+i);if(i<5)await tick(300)}
 assert.equal(a.puts.length,0);
 await tick(100);assert.equal(a.puts.length,1);
 assert.equal(titulos(server.book)[0],'Texto 5');
 assert.equal(a.sync.status(),'saving');
 await tick(400);
 assert.equal(titulos(server.book)[0],'Durante PUT');
 assert.equal(a.sync.status(),'account');
});

test('Um PUT 409 relê o servidor e conserva mudanças independentes dos dois perfis',async t=>{
 const {tick,perfil,server}=laboratorio(t);
 const a=perfil('site'),b=perfil('local');await tick(0);
 a.onPut=async()=>{a.onPut=null;b.edit(1,'Ondas');await b.sync.syncNow()};
 a.edit(0,'Ecologia');await tick(400);
 assert.equal(server.revision,2);
 await tick(150);
 assert.equal(a.gets.at(-1),'/api/mapas');
 assert.deepEqual(titulos(server.book),['Ecologia','Ondas']);
 assert.equal(server.revision,3);
 assert.deepEqual(a.notice,[]);
 await tick(2000);assert.deepEqual(b.book,readBook(server.book));
});

test('A espera aumenta sem conexão e acaba ao reconectar, mesclando alterações sem perder a base',async t=>{
 const {tick,perfil,server,win}=laboratorio(t);
 const a=perfil('site'),b=perfil('local');await tick(0);
 a.offline=true;a.edit(0,'Plantas');
 await tick(400);assert.equal(a.sync.status(),'offline');
 await tick(1000);assert.equal(a.gets.length,3);
 a.edit(0,'Botânica');b.edit(1,'Mecânica');
 await tick(1999);assert.equal(a.gets.length,3);
 assert.deepEqual(a.status,['account','saving','offline']);
 a.offline=false;win.dispatchEvent(new Event('online'));await tick(0);
 assert.deepEqual(titulos(server.book),['Botânica','Mecânica']);
 assert.equal(a.sync.status(),'account');
});

test('Pausa não acessa a rede e um gesto iniciado durante o GET adia a atualização',async t=>{
 const {tick,perfil,server}=laboratorio(t);
 const a=perfil('local');a.paused=true;await tick(0);await tick(2000);
 assert.equal(a.gets.length,0);
 a.paused=false;await tick(2000);
 server.book.pages[1].nodes[0].title='Som';server.revision++;
 a.onGet=()=>{a.drag=true;a.onGet=null};
 a.edit(0,'Ecologia');await tick(400);
 assert.equal(a.updates,1);assert.equal(a.puts.length,0);
 a.drag=false;await tick(250);
 assert.deepEqual(titulos(server.book),['Ecologia','Som']);
});

test('Outra conta com o mesmo número de revisão bloqueia os envios até mesmo em resposta abreviada',async t=>{
 const {tick,perfil,server}=laboratorio(t);
 const a=perfil('site');await tick(0);
 server.userId='outra';a.edit(0,'Texto privado');await tick(400);
 assert.equal(a.sync.status(),'conflict');
 assert.equal(a.notice.length,1);
 a.edit(1,'Outro texto');await tick(3000);await a.sync.syncNow();
 assert.equal(a.puts.length,0);assert.equal(a.gets.length,2);
 assert.deepEqual(titulos(server.book),['Biologia','Física']);
});

test('Uma troca de conta entre GET e PUT recusa a escrita e impede o reenvio',async t=>{
 const {tick,perfil,server}=laboratorio(t);
 const a=perfil('local');await tick(0);
 a.onPut=()=>{server.userId='outra'};
 a.edit(0,'Privado');await tick(400);
 assert.equal(a.puts[0].userId,'pessoal');
 await tick(150);
 assert.equal(a.sync.status(),'conflict');
 assert.equal(a.puts.length,1);
 assert.equal(server.revision,1);
 assert.deepEqual(titulos(server.book),['Biologia','Física']);
});

test('Envia títulos confirmados durante o próximo rascunho e preserva o foco ao receber uma edição',async t=>{
 const {tick,perfil,server}=laboratorio(t);
 const a=perfil('local'),b=perfil('site');await tick(0);
 a.edit(0,'Título anterior confirmado');a.editando=true;await tick(400);
 assert.equal(server.book.pages[0].nodes[0].title,'Título anterior confirmado');
 await tick(1600);
 b.edit(1,'Outro aparelho');await tick(400);await tick(2000);
 assert.equal(a.book.pages[1].nodes[0].title,'Física');
 assert.equal(a.sync.status(),'saving');
 a.editando=false;await tick(2000);
 assert.equal(a.book.pages[1].nodes[0].title,'Outro aparelho');
 assert.equal(a.book.pages[0].nodes[0].title,'Título anterior confirmado');
 assert.equal(a.sync.status(),'account');
});
