import test from 'node:test';
import assert from 'node:assert/strict';
import {copyBranch,copyPage,makeNode,page,readBook,rootOf,uid} from '../dist/mapa-modelo.js';
import {copiasIguais,importarPaginas} from '../dist/mapa-unificar.js';
import {createMapSync,mergeBooks} from '../dist/mapa-sync.js';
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
