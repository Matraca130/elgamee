import test from 'node:test';
import assert from 'node:assert/strict';
import {setImmediate} from 'node:timers/promises';
import {createMapSync} from '../dist/mapa-sync.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {readBook,uid} from '../dist/mapa-modelo.js';

// Duas abas do mesmo perfil leem a mesma chave de metadados. O servidor
// confirma revisões separadamente dos eventos storage enviados pelo navegador.
async function preparar(t){
 t.mock.timers.enable({apis:['setTimeout','Date'],now:100});
 const dados=new Map(),antiga=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>dados.get(k)??null,setItem:(k,v)=>dados.set(k,v)
 }});
 t.after(()=>antiga?Object.defineProperty(globalThis,'localStorage',antiga):delete globalThis.localStorage);
 const pages=['trichuris-trichiura-adulto','ascaris-lumbricoides-adulto'].map(fichaNueva);
 const server={userId:'aluno',revision:1,book:readBook({v:1,current:pages[0].id,pages})};
 const meta=()=>JSON.parse(dados.get('perfil'));
 function aba(){
  const a={book:structuredClone(server.book),avisos:[]};
  const fetchImpl=async(path,opts)=>{
   const {revision,userId}=server;
   if(opts.method!=='PUT'){
    const resposta=Response.json(path==='/api/mapas?revision='+revision?{revision,userId,unchanged:true}:server);
    await a.aoLer?.();
    return resposta;
   }
   const envio=JSON.parse(opts.body);
   await a.antes?.();
   if(envio.revision!==server.revision)return new Response(null,{status:409});
   server.book=envio.book;
   const resposta=Response.json({revision:++server.revision,userId});
   await a.depois?.();
   return resposta;
  };
  const sync=a.sync=createMapSync({getBook:()=>a.book,setBook:book=>a.book=book,readBook,uid,
   initialBook:JSON.stringify(a.book),hadLocal:true,localKey:'perfil',fetchImpl,
   editando:()=>a.emEdicao,movendo:()=>a.movendo,status:()=>{},notice:s=>a.avisos.push(s)});
  t.after(()=>sync.stop());
  a.enviar=sync.syncNow;
  a.escrever=(texto,i=0)=>{a.book.pages[i].nodes[1].note=texto;sync.changed()};
  a.receber=outra=>{
   const next=readBook(outra.book);
   next.current=a.book.current;
   if(!sync.refletir(next))return false;
   a.book=next;
   return true;
  };
  return a;
 }
 const a=aba(),b=aba();
 await a.enviar();await b.enviar();
 return {a,b,server,meta};
}

test('A segunda aba não multiplica Trichuris ao receber uma sequência de edições',async t=>{
 const {a,b,server}=await preparar(t);
 b.book.current=b.book.pages[1].id;
 for(const texto of ['Una','Una nota','Una nota final']){
  a.escrever(texto);assert.ok(b.receber(a));
  if(texto!=='Una nota final')await a.enviar();
 }
 await b.enviar();await a.enviar();await b.enviar();
 assert.deepEqual(readBook(server.book).pages,a.book.pages);
 assert.equal(b.book.current,b.book.pages[1].id);
 assert.equal(server.book.pages.length,2);
 assert.equal(server.book.pages[0].nodes[1].note,'Una nota final');
 assert.deepEqual([...a.avisos,...b.avisos],[]);
});

test('O editor tem prioridade e a segunda aba salva se ele fechar antes do envio',async t=>{
 const {a,b,server}=await preparar(t);
 a.escrever('Pendiente');assert.ok(b.receber(a));
 a.sync.stop();
 t.mock.timers.tick(400);await setImmediate();
 assert.equal(server.revision,1);
 t.mock.timers.tick(1600);await setImmediate();
 assert.equal(server.revision,2);
 assert.equal(server.book.pages[0].nodes[1].note,'Pendiente');
 assert.equal(server.book.pages.length,2);
});

test('A próxima nota de Ascaris chega durante o PUT e a confirmação atrasada não rebaixa a base',async t=>{
 const {a,b,server,meta}=await preparar(t);
 a.escrever('Primer apunte',1);assert.ok(b.receber(a));
 a.depois=async()=>{
  a.escrever('Primer apunte completo',1);
  assert.ok(b.receber(a));
  await b.enviar();
 };
 await a.enviar();
 assert.equal(meta().revision,3);
 assert.equal(server.book.pages.length,2);
 assert.equal(server.book.pages[1].nodes[1].note,'Primer apunte completo');
 assert.doesNotMatch(JSON.stringify(meta()),/Primer apunte/);
 await a.enviar();await b.enviar();
 assert.equal(server.revision,3);
 assert.deepEqual([...a.avisos,...b.avisos],[]);
});

test('Um 409 do envio refletido conserva a edição seguinte e a revisão mais recente',async t=>{
 const {a,b,server,meta}=await preparar(t);
 a.escrever('Una');assert.ok(b.receber(a));
 b.antes=async()=>{
  a.escrever('Una nota');assert.ok(b.receber(a));
  await a.enviar();
 };
 await b.enviar();
 assert.equal(meta().revision,2);
 await b.enviar();
 assert.equal(server.revision,2);
 assert.equal(server.book.pages.length,2);
 assert.equal(server.book.pages[0].nodes[1].note,'Una nota');
 assert.deepEqual([...a.avisos,...b.avisos],[]);
});

test('Se a outra aba enviar o mesmo conteúdo primeiro, o editor continua após o 409',async t=>{
 const {a,b,server}=await preparar(t);
 a.escrever('Inicio');assert.ok(b.receber(a));
 a.antes=async()=>{
  a.antes=null;
  await b.enviar();
  a.escrever('Inicio y fin');assert.ok(b.receber(a));
 };
 await a.enviar();await a.enviar();await b.enviar();
 assert.equal(server.revision,3);
 assert.equal(server.book.pages.length,2);
 assert.equal(server.book.pages[0].nodes[1].note,'Inicio y fin');
 assert.deepEqual([...a.avisos,...b.avisos],[]);
});

test('Uma atualização que chega durante a leitura invalida a resposta antiga',async t=>{
 const {a,b,server}=await preparar(t);
 b.aoLer=async()=>{
  b.aoLer=null;
  a.escrever('Una');await a.enviar();
  a.escrever('Una nota');assert.ok(b.receber(a));
 };
 await b.enviar();await b.enviar();await a.enviar();
 assert.equal(server.revision,3);
 assert.equal(server.book.pages.length,2);
 assert.equal(server.book.pages[0].nodes[1].note,'Una nota');
 assert.deepEqual([...a.avisos,...b.avisos],[]);
});

test('Uma edição própria ou um gesto em curso impede a substituição do livro por outra aba',async t=>{
 const {a,b,server}=await preparar(t);
 a.escrever('Nota en A');
 b.emEdicao=true;assert.equal(b.receber(a),false);b.emEdicao=false;
 b.movendo=true;assert.equal(b.receber(a),false);b.movendo=false;
 b.escrever('Nota en B',1);
 assert.equal(b.receber(a),false);
 b.antes=async()=>{assert.equal(b.receber(a),false)};
 await b.enviar();await a.enviar();
 assert.deepEqual(server.book.pages.map(p=>p.nodes[1].note),['Nota en A','Nota en B']);
 assert.deepEqual([...a.avisos,...b.avisos],[]);
});

test('Ao trocar de conta, a aba anterior não aceita o livro nem envia suas notas',async t=>{
 const {a,b,server}=await preparar(t);
 globalThis.localStorage.setItem('perfil',JSON.stringify({userId:'otra',revision:1,base:{}}));
 a.escrever('Privado');
 assert.equal(b.receber(a),false);
 server.userId='otra';
 await a.enviar();
 assert.equal(server.revision,1);
 assert.equal(a.sync.status(),'conflict');
 assert.equal(b.book.pages[0].nodes[1].note,'');
});
