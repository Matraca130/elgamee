import test from 'node:test';
import assert from 'node:assert/strict';
import {copyBranch,copyPage,makeNode,page,readBook,rootOf,uid} from '../dist/mapa-modelo.js';
import {copiasIguais,importarPaginas} from '../dist/mapa-unificar.js';
import {createMapSync,mergeBooks,snapshot} from '../dist/mapa-sync.js';
import {freshStudy,startStudy} from '../dist/mapa-tempo-modelo.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {abasDoMapa,copiasDaFicha} from '../dist/mapa-versoes.js';

const libro=p=>readBook({v:1,current:p.id,pages:[p]});

test('un cambio de tamaño conserva la pestaña y protege la versión con el título destacado',()=>{
 const original=fichaNueva('ascaris-lumbricoides-adulto');
 const b=libro(original),copia=structuredClone(b.pages[0]);
 copia.id=uid();
 b.pages.push(copia);
 assert.ok(copiasDaFicha(b).has(copia.id));
 copia.nodes[1].textSize=160;
 assert.equal(abasDoMapa(b).length,1);
 assert.equal(copiasDaFicha(b).size,0);
});

test('se recupera el tamaño de cada título y se omiten el valor normal y los datos inválidos',()=>{
 const p=page('Centro'),valores=[70,80,110,200,100,69,105,210,130.1,'170',null,{},undefined];
 rootOf(p).textSize=120;
 for(const textSize of valores)makeNode(p,rootOf(p),'Tema','',{textSize});
 const b=libro(p),[centro,...ramas]=b.pages[0].nodes;
 assert.equal(centro.textSize,120);
 assert.deepEqual(ramas.slice(0,4).map(n=>n.textSize),[70,80,110,200]);
 for(const n of ramas.slice(4))assert.ok(!Object.hasOwn(n,'textSize'));
 assert.deepEqual(readBook(JSON.parse(JSON.stringify(b))),b);
});

test('copiar una rama, una página o su plantilla conserva los tamaños individuales',()=>{
 const p=page('Original'),t=makeNode(p,rootOf(p),'Patogenia','',{textSize:150,pulse:true});
 makeNode(p,t,'Detalle','',{textSize:90});
 const copia=page('Copia');
 copyBranch(p,t.id,copia,rootOf(copia));
 for(const q of [copia,copyPage(p,'Página','all')]){
  assert.deepEqual(q.nodes.map(n=>n.textSize),[undefined,150,90]);
  assert.notEqual(q.nodes[1].id,t.id);
  assert.equal(q.nodes[1].pulse,true);
 }
 const plantilla=copyPage(p,'Plantilla','template');
 assert.deepEqual(plantilla.nodes.map(n=>n.textSize),[undefined,150]);
});

test('importar conserva otra versión con tamaños distintos y reconoce una copia idéntica',()=>{
 const p=page('Mapa');
 makeNode(p,rootOf(p),'Hospedadores');
 const b=libro(p),otra=structuredClone(b);
 otra.pages[0].nodes[1].textSize=160;
 const {novas}=importarPaginas(b,otra);
 assert.equal(novas.length,1);
 assert.equal(novas[0].nodes[1].textSize,160);
 b.pages.push(...novas);
 assert.equal(copiasIguais(b).size,0);
 assert.equal(importarPaginas(b,otra).ignoradas,1);
});

test('la sincronización sin base común reconoce el tamaño como ajuste visual',()=>{
 const p=page('Mapa'),local=libro(p),remoto=libro(p);
 local.pages[0].nodes[0].textSize=130;
 const {book,conflicts}=mergeBooks({},local,remoto,uid);
 assert.equal(conflicts,0);
 assert.deepEqual(book,local);
});

test('cambiar y restablecer tamaños se combina con notas y arrastres sin duplicar la sesión',async t=>{
 const p=page('Mapa');
 makeNode(p,rootOf(p),'Patogenia','',{textSize:130});
 makeNode(p,rootOf(p),'Hospedadores');
 p.study=freshStudy();
 startStudy(p.study,{label:'Repaso'},1000);
 const a=libro(p),b=libro(p);
 let meta;
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>old?Object.defineProperty(globalThis,'localStorage',old):delete globalThis.localStorage);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:()=>null,setItem:(_,s)=>{meta=JSON.parse(s)}
 }});
 const sync=createMapSync({getBook:()=>a,readBook,uid,hadLocal:true,status:()=>{},notice:()=>{},
  fetchImpl:async()=>Response.json({userId:'aluno',revision:1,book:b})});
 await sync.syncNow();
 assert.equal(sync.status(),'account');
 delete a.pages[0].nodes[1].textSize;
 a.pages[0].nodes[2].textSize=180;
 Object.assign(b.pages[0].nodes[1],{note:'Importante',pulse:true});
 Object.assign(b.pages[0].nodes[2],{title:'Nuevo título',dx:70,dy:-40});
 for(const [local,remoto] of [[a,b],[b,a]]){
  const {book,conflicts}=mergeBooks(meta.base,local,remoto,uid,meta.parts);
  assert.equal(conflicts,0);
  const esperado=structuredClone(b);
  delete esperado.pages[0].nodes[1].textSize;
  esperado.pages[0].nodes[2].textSize=180;
  assert.deepEqual(readBook(book),esperado);
 }
});

test('o ajuste da estrela é opcional e sobrevive à leitura e às cópias',()=>{
 const p=page('Teste');
 const t=makeNode(p,rootOf(p),'A','',{pulse:true,textSize:130,pulseSize:100});
 makeNode(p,t,'B','',{pulse:true,pulseSize:201});
 makeNode(p,t,'C','',{pulseSize:150});
 const q=libro(p).pages[0],otra=page('Copia');
 copyBranch(q,t.id,otra,rootOf(otra));
 for(const copia of [q,otra,copyPage(q,'Teste','all'),copyPage(q,'Teste','template')]){
  assert.equal(copia.nodes[1].textSize,130);
  assert.equal(copia.nodes[1].pulseSize,100);
  for(const n of copia.nodes.slice(2))assert.ok(!Object.hasOwn(n,'pulseSize'));
 }
});

test('ajuste da estrela e atualização da nota em outro dispositivo preservam uma ficha',()=>{
 const p=page('Centro');
 makeNode(p,rootOf(p),'A','',{pulse:true,pulseSize:170});
 const a=libro(p),b=libro(p);
 const {base,parts}=JSON.parse(JSON.stringify(snapshot(a)));
 a.pages[0].nodes[1].pulseSize=190;
 b.pages[0].nodes[1].note='Revisar';
 for(const [local,remoto] of [[a,b],[b,a]]){
  const {book,conflicts}=mergeBooks(base,local,remoto,uid,parts);
  assert.equal(conflicts,0);
  assert.equal(book.pages.length,1);
  const n=book.pages[0].nodes[1];
  assert.equal(n.pulseSize,190);
  assert.equal(n.note,'Revisar');
 }
});
