import test from 'node:test';
import assert from 'node:assert/strict';
import {setImmediate} from 'node:timers/promises';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {readBook,uid} from '../dist/mapa-modelo.js';
import {retomada} from '../dist/mapa-retomar.js';
import {createMapSync,mergeBooks} from '../dist/mapa-sync.js';

async function preparar(t){
 t.mock.timers.enable({apis:['setTimeout','Date'],now:100});
 const anterior=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),dados=new Map();
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>dados.get(k)??null,setItem:(k,v)=>dados.set(k,v)
 }});
 t.after(()=>anterior?Object.defineProperty(globalThis,'localStorage',anterior):delete globalThis.localStorage);
 const pages=['influenza-c','ascaris-lumbricoides-adulto','ascaris-lumbricoides-huevo'].map(fichaNueva);
 const [gripe,ascaris,ovo]=pages.map(p=>p.id);
 const servidor={userId:'aluno',revision:1,book:readBook({v:1,current:gripe,pages})};
 const estado={local:structuredClone(servidor.book),envios:[],servidor,gripe,ascaris,ovo};
 const localKey='teste-retomar';
 const fetchImpl=async(path,opts)=>{
  if(opts.method==='PUT'){
   const envio=JSON.parse(opts.body);
   estado.envios.push(envio);
   if(envio.revision!==servidor.revision)return new Response(null,{status:409});
   servidor.book=envio.book;
   return Response.json({revision:++servidor.revision});
  }
  const {userId,revision}=servidor;
  const resposta=Response.json(path==='/api/mapas?revision='+revision?{userId,revision,unchanged:true}:servidor);
  await estado.duranteLeitura?.();
  return resposta;
 };
 estado.abrir=emUso=>{
  const sync=createMapSync({getBook:()=>estado.local,setBook:b=>{estado.local=b},hadLocal:true,emUso,
   initialBook:JSON.stringify(estado.local),localKey,uid,readBook,fetchImpl,status:()=>{},notice:()=>{}});
  t.after(()=>sync.stop());
  return sync;
 };
 // Obter a base pelo mesmo fluxo que o navegador usa antes de fechar o mapa.
 const inicial=estado.abrir();
 await inicial.syncNow();
 inicial.stop();
 estado.meta=JSON.parse(dados.get(localKey));
 assert.equal(estado.meta.revision,1);
 assert.equal(estado.envios.length,0);
 estado.editarRemoto=(id,texto)=>{
  servidor.book.current=id;
  servidor.book.pages.find(p=>p.id===id).explanation=texto;
  servidor.revision++;
 };
 estado.avancar=async ms=>{t.mock.timers.tick(ms);await setImmediate()};
 return estado;
}

test('Ao reabrir, retoma Ascaris da revisão mais recente em vez da antiga aba Influenza C',async t=>{
 const e=await preparar(t);
 e.editarRemoto(e.ascaris,'Anotações de Ascaris');
 assert.equal(e.local.current,e.gripe);
 const sync=e.abrir();
 sync.start();await e.avancar(0);
 assert.equal(e.local.current,e.ascaris);
 assert.deepEqual(e.local.pages,e.servidor.book.pages);
 assert.equal(e.envios.length,0);
});

test('Abrir Secuencia antes da primeira resposta mantém a ficha mesmo sem marcar um passo',async t=>{
 const e=await preparar(t),atual=e.local.pages.find(p=>p.id===e.local.current);
 retomada().escolher(atual);
 const aba=retomada(),sync=e.abrir(aba.emUso);
 e.editarRemoto(e.ascaris,'Atualização de outra ficha');
 e.duranteLeitura=()=>new Promise(resolve=>setTimeout(resolve,2500));
 sync.start();await e.avancar(0);
 assert.equal(aba.emUso(),false);
 aba.escolher(atual);
 await e.avancar(2500);
 assert.equal(e.local.current,e.gripe);
 assert.deepEqual(e.local.pages,e.servidor.book.pages);
 assert.equal(e.envios.length,0);
});

test('Uma atualização em segundo plano traz o texto e mantém a aba que já está aberta',async t=>{
 const e=await preparar(t),sync=e.abrir();
 sync.start();await e.avancar(0);
 e.editarRemoto(e.ascaris,'Chegou do outro dispositivo');
 await e.avancar(2000);
 assert.equal(e.local.current,e.gripe);
 assert.deepEqual(e.local.pages,e.servidor.book.pages);
 assert.equal(e.envios.length,0);
});

test('Escolher outra ficha durante a primeira leitura tem prioridade e não envia o livro só por navegar',async t=>{
 const e=await preparar(t);
 e.editarRemoto(e.ascaris,'Atualização remota');
 const sync=e.abrir();
 e.duranteLeitura=()=>{
  e.duranteLeitura=null;
  e.local.current=e.ovo;
  sync.changed();
 };
 await sync.syncNow();await e.avancar(2000);
 assert.equal(e.local.current,e.ovo);
 assert.deepEqual(e.local.pages,e.servidor.book.pages);
 assert.equal(e.envios.length,0);
});

test('Uma edição local pendente conserva a ficha ativa e se combina com a revisão da outra ficha',async t=>{
 const e=await preparar(t);
 e.local.pages[0].explanation='Escrito sem rede';
 e.editarRemoto(e.ascaris,'Anotação no site');
 await e.abrir().syncNow();
 assert.equal(e.local.current,e.gripe);
 assert.equal(e.local.pages[0].explanation,'Escrito sem rede');
 assert.equal(e.local.pages[1].explanation,'Anotação no site');
 assert.equal(e.envios.length,1);
 assert.deepEqual(readBook(e.servidor.book).pages,e.local.pages);
});

test('Quando o conflito duplica a ficha em uso, o mapa continua na cópia editada localmente',async t=>{
 const e=await preparar(t);
 e.local.current=e.ascaris;
 e.local.pages[1].explanation='Minha explicação';
 e.editarRemoto(e.ascaris,'Explicação do outro dispositivo');
 const {book,conflicts}=mergeBooks(e.meta.base,e.local,e.servidor.book,()=> 'copia-local',e.meta.parts);
 assert.equal(conflicts,1);
 assert.equal(book.pages.find(p=>p.id===e.ascaris).explanation,'Explicação do outro dispositivo');
 assert.equal(book.pages.find(p=>p.id==='copia-local').explanation,'Minha explicação');
 assert.equal(book.current,'copia-local');
});
