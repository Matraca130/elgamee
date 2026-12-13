import test from 'node:test';
import assert from 'node:assert/strict';
import {controleAbas} from '../dist/mapa-abas.js';
import {page,makeNode,readBook,uid} from '../dist/mapa-modelo.js';
import {createMapSync} from '../dist/mapa-sync.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';

const key='livro',localKey='meta';
function exemplo(){
 const p=page('Mapa'),tema=makeNode(p,p.nodes[0],'Recorrido');
 for(const titulo of ['A','B','C'])makeNode(p,tema,titulo);
 return readBook({v:1,current:p.id,pages:[p,page('Outra ficha')]});
}
function sequencia(livro,indices=[2,3,4]){
 const p=livro.pages[0];
 ordenarSecuencia(p,p.nodes[1],indices.map(i=>p.nodes[i].id));
 return p.nodes[1].ciclo;
}
const ciclo=livro=>livro.pages[0].nodes[1].ciclo;
function ambiente(){
 const dados=new Map([[key,JSON.stringify(exemplo())]]);
 const storage={
  getItem:k=>dados.get(k)??null,
  setItem(k,v){
   if(this.cheio&&k===key)throw Error('Limite');
   dados.set(k,v);
  }
 };
 const reabrir=()=>readBook(JSON.parse(dados.get(key)));
 const aba=()=>controleAbas({key,initial:dados.get(key),storage});
 return {storage,aba,reabrir};
}

test('A aba que perdeu o evento durante um gesto não apaga a sequência ao voltar a salvar',()=>{
 const {aba,reabrir}=ambiente(),a=aba(),b=aba(),x=reabrir(),y=reabrir();
 const esperado=sequencia(x,[4,2,3]);
 assert.equal(a.save(x),null);
 y.pages[0].nodes[2].note='Nota de A';
 y.current=y.pages[1].id;
 const {book,conflicts}=b.save(y);
 assert.equal(conflicts,0);
 assert.equal(book.current,y.current);
 assert.deepEqual(ciclo(book),esperado);
 assert.equal(book.pages[0].nodes[2].note,'Nota de A');
 assert.deepEqual(reabrir(),book);
 assert.deepEqual(a.read(),book);
 assert.equal(a.read(),null);
});

test('Um evento atrasado não restaura a ordem anterior nem consome a revisão mais recente',()=>{
 const {aba,reabrir,storage}=ambiente(),a=aba(),b=aba(),x=reabrir();
 sequencia(x);a.save(x);
 const antigo=storage.getItem(key),atual=sequencia(x,[3,2,4]);
 a.save(x);
 assert.equal(b.read(antigo),null);
 assert.deepEqual(ciclo(b.read(storage.getItem(key))),atual);
 assert.equal(b.read(antigo),null);
 assert.equal(b.read(),null);
});

test('A navegação em outra aba não força a troca dos objetos do editor',()=>{
 const {aba,reabrir,storage}=ambiente(),a=aba(),b=aba(),x=reabrir(),y=reabrir();
 x.current=x.pages[1].id;a.save(x);
 makeNode(y.pages[0],y.pages[0].nodes[2],'Detalhe');
 assert.equal(b.save(y),null);
 assert.equal(storage.getItem(key),JSON.stringify(y));
});

test('Duas ordens incompatíveis preservam as versões e a aba segue na sua cópia',()=>{
 const {aba,reabrir}=ambiente(),a=aba(),b=aba(),x=reabrir(),y=reabrir();
 const primeira=sequencia(x),segunda=sequencia(y,[4,3,2]);
 a.save(x);
 const {book,conflicts}=b.save(y);
 assert.equal(conflicts,1);
 assert.deepEqual(ciclo(book),primeira);
 assert.deepEqual(book.pages.find(p=>p.id===book.current).nodes[1].ciclo,segunda);
 assert.deepEqual(reabrir(),book);
});

test('Uma falha de escrita não avança a base da aba nem perde a alteração pendente',()=>{
 const {aba,reabrir,storage}=ambiente(),a=aba(),b=aba(),x=reabrir(),y=reabrir();
 const esperado=sequencia(x);a.save(x);
 y.pages[0].explanation='Ainda em edição';
 storage.cheio=true;
 assert.throws(()=>b.save(y),/Limite/);
 storage.cheio=false;
 const {book}=b.save(y);
 assert.deepEqual(ciclo(book),esperado);
 assert.equal(reabrir().pages[0].explanation,y.pages[0].explanation);
});

function conta(t){
 const env=ambiente(),{storage,aba,reabrir}=env;
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{value:storage,configurable:true});
 t.after(()=>old?Object.defineProperty(globalThis,'localStorage',old):delete globalThis.localStorage);
 const server={userId:'aluno',revision:1,book:reabrir()};
 function abrir(){
  const local=aba(),tab={book:reabrir(),falha:false};
  tab.salvar=book=>{
   tab.book=book;
   try{
    const result=local.save(book);
    if(result)tab.book=result.book;
    tab.falha=false;
   }catch{tab.falha=true}
  };
  tab.sync=createMapSync({readBook,uid,localKey,getBook:()=>tab.book,setBook:tab.salvar,
   canWriteMeta:()=>!tab.falha,initialBook:JSON.stringify(tab.book),hadLocal:true,
   status:()=>{},notice:()=>{},fetchImpl:async(url,opts)=>{
    if(opts.method==='PUT'){
     const envio=JSON.parse(opts.body);
     if(envio.revision!==server.revision)return new Response(null,{status:409});
     server.book=envio.book;
     return Response.json({revision:++server.revision});
    }
    const res=Response.json(server);
    await tab.duranteLeitura?.();
    return res;
   }});
  t.after(()=>tab.sync.stop());
  return tab;
 }
 return {...env,server,abrir,meta:()=>JSON.parse(storage.getItem(localKey))};
}

test('Uma resposta de outra aba não regride a revisão confirmada da conta',async t=>{
 const {abrir,server,meta}=conta(t),a=abrir(),b=abrir();
 await b.sync.syncNow();
 a.duranteLeitura=async()=>{
  sequencia(b.book);b.salvar(b.book);
  await b.sync.syncNow();
 };
 await a.sync.syncNow();
 assert.equal(server.revision,2);
 assert.equal(meta().revision,2);
 assert.deepEqual(ciclo(server.book),ciclo(b.book));
});

test('Falha ao receber a cópia local não transforma um livro antigo em exclusão na reabertura',async t=>{
 const {abrir,server,meta,storage,reabrir}=conta(t),a=abrir();
 await a.sync.syncNow();
 const esperado=sequencia(server.book);server.revision++;
 storage.cheio=true;
 await a.sync.syncNow();
 assert.equal(a.falha,true);
 assert.equal(meta().revision,1);
 assert.equal(ciclo(reabrir()),undefined);
 a.sync.stop();
 storage.cheio=false;
 await abrir().sync.syncNow();
 assert.deepEqual(ciclo(reabrir()),esperado);
 assert.deepEqual(ciclo(server.book),esperado);
 assert.equal(server.revision,2);
 assert.equal(meta().revision,2);
});

test('A conta recebe a sequência de outra aba incorporada durante a atualização local',async t=>{
 const {abrir,server,meta,reabrir}=conta(t),a=abrir(),b=abrir();
 await a.sync.syncNow();
 server.book.pages[0].explanation='De outro computador';server.revision++;
 const esperado=sequencia(b.book);
 a.duranteLeitura=()=>b.salvar(b.book);
 await a.sync.syncNow();
 assert.equal(meta().revision,3);
 assert.deepEqual(ciclo(server.book),esperado);
 assert.equal(server.book.pages[0].explanation,'De outro computador');
 assert.deepEqual(readBook(server.book),reabrir());
});
