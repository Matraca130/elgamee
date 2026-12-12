import {fichaNueva} from '../dist/mapa-estudio.js';
import {freshStudy,startStudy,actStudy} from '../dist/mapa-tempo-modelo.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {createMapSync} from '../dist/mapa-sync.js';
import {page,readBook,uid} from '../dist/mapa-modelo.js';

const book=(...pages)=>({v:1,current:pages[0].id,pages});
const note=p=>({side:1,id:uid(),topic:p.nodes[0].id,text:'Pista'});
function conta(t,local,remote=null,meta=null){
 const oldFetch=globalThis.fetch,oldStorage=globalThis.localStorage;
 t.after(()=>{globalThis.fetch=oldFetch;globalThis.localStorage=oldStorage});
 const state={local,remote,revision:remote?1:0,notices:[],meta};
 globalThis.localStorage={getItem:()=>JSON.stringify(state.meta),setItem:(_,v)=>{state.meta=JSON.parse(v)}};
 globalThis.fetch=async (_,options)=>{
  if(options.method!=='PUT')return Response.json({userId:'aluno',revision:state.revision,book:state.remote});
  const data=JSON.parse(options.body);
  if(data.revision!==state.revision)return new Response(null,{status:409});
  state.remote=data.book;
  state.onPut?.();
  return Response.json({revision:++state.revision});
 };
 state.sync=createMapSync({getBook:()=>state.local,setBook:b=>{state.local=b},uid,readBook,
  hadLocal:true,initialBook:JSON.stringify(local),movendo:()=>state.movendo,status:()=>{},notice:m=>state.notices.push(m)});
 return state;
}

test('Escrever, ligar e ajustar uma nota em várias sincronizações preserva a página e o editor',async t=>{
 const p=page('Estudo'),s=conta(t,book(p));
 p.memory.push(note(p));
 await s.sync.syncNow();
 p.memory[0].text+=' nova';
 await s.sync.syncNow();
 p.memoryDual=true;p.memorySplit=65;p.memory[0].w=76;
 await s.sync.syncNow();
 await s.sync.syncNow();
 assert.equal(s.sync.status(),'account');
 assert.equal(s.revision,3);
 assert.equal(s.local.pages[0],p);
 assert.deepEqual(s.remote,JSON.parse(JSON.stringify(readBook(s.local))));
 assert.deepEqual(s.notices,[]);
});

test('Uma página migrada conserva a bandeira e a primeira anotação apesar da assinatura antiga',async t=>{
 const old=book({id:'p',avatar:'livre',nodes:[{id:'r',parent:null,title:'Revisão',note:'',forgot:true}],links:[]});
 const s=conta(t,readBook(old),old,{userId:'aluno',revision:1,base:{p:'assinatura anterior'}});
 const p=s.local.pages[0];
 p.memory.push(note(p));
 await s.sync.syncNow();
 assert.equal(s.sync.status(),'account');
 assert.equal(s.remote.pages.length,1);
 assert.equal(s.remote.pages[0].memory[0].text,'Pista');
 assert.equal(s.remote.pages[0].nodes[0].forgot,true);
 assert.deepEqual(s.notices,[]);
});

test('Uma edição durante o PUT continua pendente e é enviada com outra alteração remota independente',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const p=page('Estudo'),s=conta(t,book(p,page('Outro')));
 p.memory.push(note(p));
 await s.sync.syncNow();
 // Uma alteração recebida força setBook a compartilhar a página em edição com o resultado.
 s.remote.pages[1].nodes[0].title='Atualizado';s.revision++;
 p.memory[0].text='Enviada';
 s.onPut=()=>{s.local.pages[0].memory[0].text='Digitada durante o envio'};
 await s.sync.syncNow();
 assert.equal(s.sync.status(),'saving');
 assert.equal(s.remote.pages[0].memory[0].text,'Enviada');
 s.onPut=null;s.remote.pages[1].nodes[0].title='Segunda atualização';s.revision++;
 await s.sync.syncNow();
 assert.equal(s.sync.status(),'account');
 assert.equal(s.remote.pages.length,2);
 assert.equal(s.remote.pages[0].memory[0].text,'Digitada durante o envio');
 assert.equal(s.remote.pages[1].nodes[0].title,'Segunda atualização');
 assert.deepEqual(s.notices,[]);
});

test('Edições concorrentes diferentes na mesma página preservam ambas as versões',async t=>{
 const p=page('Estudo'),s=conta(t,book(p));
 p.memory.push(note(p));
 await s.sync.syncNow();
 s.remote.pages[0].memory[0].text='Alteração remota';s.revision++;
 p.memory[0].text='Alteração local';
 await s.sync.syncNow();
 await s.sync.syncNow();
 assert.equal(s.sync.status(),'account');
 assert.deepEqual(s.remote.pages.map(p=>p.memory[0].text),['Alteração remota','Alteração local']);
 assert.equal(s.notices.length,1);
});

test('Dois dispositivos da mesma conta recuperam a sessão e o histórico por página',async t=>{
 const p=page('Mapa'),first=conta(t,book(p,page('Outro tema')));
 await first.sync.syncNow();
 // O segundo cliente começa com a mesma revisão e recebe as alterações pelo servidor simulado.
 const other={local:readBook(structuredClone(first.remote)),notices:[]};
 other.sync=createMapSync({getBook:()=>other.local,setBook:b=>{other.local=b},uid,readBook,
  hadLocal:true,initialBook:JSON.stringify(other.local),status:()=>{},notice:m=>other.notices.push(m)});
 const s=p.study=freshStudy();
 startStudy(s,{label:'Limites',mode:'limits',limits:[60,90,30]},10000);
 actStudy(s,1,17000);
 actStudy(s,'pause',25000);
 await first.sync.syncNow();
 await other.sync.syncNow();
 const received=other.local.pages[0].study;
 assert.deepEqual(received,s);
 assert.equal(received.session.at,null);
 assert.deepEqual(received.session.times,[7000,8000,0]);
 actStudy(received,2,30000);
 actStudy(received,'resume',31000);
 actStudy(received,'finish',35000);
 await other.sync.syncNow();
 await first.sync.syncNow();
 assert.equal(first.local.pages[0].study.session,null);
 assert.deepEqual(first.local.pages[0].study.history[0].times,[7000,8000,4000]);
 assert.equal(first.local.pages[1].study,undefined);
 assert.deepEqual(first.notices.concat(other.notices),[]);
 assert.equal(first.local.pages.length,2);
});

test('Uma confirmação perdida entre arrastes não multiplica a ficha ou o cronômetro',async t=>{
 const p=fichaNueva('ascaris-lumbricoides-huevo');
 p.study=freshStudy();
 startStudy(p.study,{label:'Revisão'},1000);
 p.memory.push(note(p));
 const s=conta(t,book(p));
 await s.sync.syncNow();
 for(const i of [1,3,5]){
  Object.assign(p.nodes[i],{dx:12,dy:30});
  s.onPut=()=>{s.revision++;throw Error('Resposta perdida depois de salvar')};
  await s.sync.syncNow();
  assert.equal(s.sync.status(),'offline');
  s.onPut=null;
  Object.assign(p.nodes[i],{dx:34,dy:-18});
  await s.sync.syncNow();
  assert.equal(s.sync.status(),'account');
  assert.deepEqual(readBook(s.remote),readBook(book(p)));
  assert.equal(s.local.pages[0],p);
 }
 assert.deepEqual(s.notices,[]);
});

test('Sem assinaturas comuns, só a posição difere e fica o último arraste local',async t=>{
 const p=fichaNueva('ascaris-lumbricoides-huevo');
 p.nodes[3].note='Apontamento';
 const remoto=structuredClone(p);
 Object.assign(remoto.nodes[3],{dx:57,dy:-15});
 Object.assign(p.nodes[3],{dx:-12,dy:32});
 const s=conta(t,book(p),book(remoto));
 await s.sync.syncNow();
 await s.sync.syncNow();
 assert.deepEqual(readBook(s.remote),readBook(book(p)));
 assert.deepEqual(s.notices,[]);
});

test('Um GET que termina durante o arraste não solta o ramo nem publica a posição intermediária',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const p=fichaNueva('ascaris-lumbricoides-huevo'),s=conta(t,book(p));
 await s.sync.syncNow();
 s.remote.pages[0].nodes[3].note='Anotação remota';s.revision++;
 const leitura=s.sync.syncNow();
 s.movendo=true;p.nodes[3].dx=12;
 await leitura;
 assert.equal(s.local.pages[0],p);
 assert.equal(s.revision,2);
 p.nodes[3].dx=38;s.movendo=false;
 await s.sync.syncNow();
 assert.equal(s.remote.pages.length,1);
 assert.equal(s.remote.pages[0].nodes[3].dx,38);
 assert.equal(s.remote.pages[0].nodes[3].note,'Anotação remota');
 assert.deepEqual(s.notices,[]);
});
