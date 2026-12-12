import test from 'node:test';
import assert from 'node:assert/strict';
import {find,makeNode,page,readBook,setOlvido,uid} from '../dist/mapa-modelo.js';
import {reagrupar} from '../dist/mapa-reagrupar-modelo.js';
import {createMapSync,mergeBooks} from '../dist/mapa-sync.js';
import {actStudy,freshStudy,startStudy} from '../dist/mapa-tempo-modelo.js';

const livro=p=>readBook({v:1,current:p.id,pages:[p]});
async function editores(t,p){
 const local=livro(p),remote=livro(p);
 let meta;
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>old?Object.defineProperty(globalThis,'localStorage',old):delete globalThis.localStorage);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:()=>null,setItem:(_,s)=>{meta=JSON.parse(s)}
 }});
 t.mock.method(globalThis,'fetch',async()=>Response.json({userId:'aluno',revision:1,book:remote}));
 const sync=createMapSync({getBook:()=>local,readBook,uid,hadLocal:true,status:()=>{},notice:()=>{}});
 await sync.syncNow();
 assert.equal(sync.status(),'account');
 return {a:local.pages[0],b:remote.pages[0],unir:(a,b)=>{
  const {book,conflicts}=mergeBooks(meta.base,livro(a),livro(b),uid,meta.parts);
  assert.equal(conflicts,book.pages.length-1);
  return readBook(book).pages;
 }};
}

for(const novo of [false,true])test('Reagrupar sob um tema '+(novo?'novo':'existente')+' e editar em outro dispositivo conserva uma só sessão',async t=>{
 const p=page('Huevo'),raiz=p.nodes[0];
 const x=makeNode(p,raiz,'Corticado','',{dx:42,dy:-12,route:{exit:'top',style:'z'}});
 const detalhe=makeNode(p,x,'Detalle');
 const y=makeNode(p,raiz,'Descorticado');
 const outro=makeNode(p,raiz,'No fértil');
 const destino=novo?null:makeNode(p,raiz,'Fértil','',{side:1,collapsed:true});
 p.study=freshStudy();
 startStudy(p.study,{label:'Repaso'},1000);
 const {a,b,unir}=await editores(t,p);
 const grupo=reagrupar(a,[x.id,y.id],novo?{titulo:'Fértil'}:{destino:destino.id});
 Object.assign(find(b,x.id),{note:'Anotación',forgot:true,memorySide:1,completo:true});
 find(b,detalhe.id).note='Detalle nuevo';
 if(destino)find(b,destino.id).note='Clasificación';
 Object.assign(find(b,outro.id),{dx:130,dy:14});
 b.memory.push({id:uid(),text:'Pista',topic:x.id,side:1});
 setOlvido(b,find(b,y.id),true);
 actStudy(b.study,1,5000);
 for(const [local,remoto] of [[a,b],[b,a]]){
  const pages=unir(local,remoto),[q]=pages;
  assert.equal(pages.length,1);
  assert.equal(q.id,p.id);
  assert.deepEqual(q.nodes.map(n=>n.id),a.nodes.map(n=>n.id));
  const {route,...editado}=find(b,x.id);
  assert.deepEqual(find(q,x.id),{...editado,parent:grupo.id,side:grupo.side,dx:0,dy:0});
  assert.deepEqual(find(q,detalhe.id),{...find(b,detalhe.id),side:grupo.side});
  assert.equal(find(q,y.id).parent,grupo.id);
  if(destino)assert.deepEqual(find(q,destino.id),{...find(b,destino.id),collapsed:false});
  assert.deepEqual(find(q,outro.id),find(b,outro.id));
  assert.deepEqual(q.memory,livro(b).pages[0].memory);
  assert.deepEqual(q.olvidos,b.olvidos);
  assert.deepEqual(q.study,b.study);
 }
});

test('Destinos concorrentes para o mesmo ramo preservam ambas as versões',async t=>{
 const p=page('Mapa'),x=makeNode(p,p.nodes[0],'A'),y=makeNode(p,p.nodes[0],'B');
 const alvo=makeNode(p,p.nodes[0],'Ramo');
 const {a,b,unir}=await editores(t,p);
 reagrupar(a,[alvo.id],{destino:x.id});
 reagrupar(b,[alvo.id],{destino:y.id});
 const pages=unir(a,b);
 assert.equal(pages.length,2);
 assert.notEqual(pages[1].id,b.id);
 assert.deepEqual(pages,[b,{...a,id:pages[1].id}]);
});

test('Reagrupar não encobre anotações incompatíveis no mesmo ramo',async t=>{
 const p=page('Mapa'),x=makeNode(p,p.nodes[0],'Grupo'),y=makeNode(p,p.nodes[0],'Ramo');
 const {a,b,unir}=await editores(t,p);
 reagrupar(a,[y.id],{destino:x.id});
 find(a,y.id).note='Primeira edição';
 find(b,y.id).note='Segunda edição';
 const pages=unir(a,b);
 assert.equal(pages.length,2);
 assert.deepEqual(pages,[b,{...a,id:pages[1].id}]);
});

test('Dois movimentos válidos que juntos excedem a profundidade permitida preservam as duas árvores',async t=>{
 const p=page('Mapa');
 let pai=p.nodes[0];
 for(let i=1;i<=149;i++)pai=makeNode(p,pai,'Nível '+i);
 const x=makeNode(p,p.nodes[0],'A'),y=makeNode(p,p.nodes[0],'B');
 const {a,b,unir}=await editores(t,p);
 reagrupar(a,[x.id],{destino:pai.id});
 reagrupar(b,[y.id],{destino:x.id});
 const pages=unir(a,b);
 assert.equal(pages.length,2);
 assert.deepEqual(pages,[b,{...a,id:pages[1].id}]);
});
