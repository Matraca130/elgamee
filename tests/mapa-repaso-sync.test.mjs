import test from 'node:test';
import assert from 'node:assert/strict';
import {page,readBook,uid} from '../dist/mapa-modelo.js';
import {createMapSync,mergeBooks,snapshot} from '../dist/mapa-sync.js';
import {studyBackup} from '../dist/mapa-tempo-paginas.js';
import {guardadoLocal,leerTrabajo} from '../dist/mapa-versoes.js';

const libro=()=>readBook({v:1,pages:[{...page('Curso'),id:'repaso'}]});

test('El respaldo conserva marcas explícitas y descarta claves y valores inválidos',()=>{
 const base=libro(),largo='a'.repeat(64);
 const repaso={taenia:false,'vih-2':true,[largo]:true,[largo+'x']:true,
  ['__proto__']:true,constructor:true,prototype:true,proto:true,'@repaso':true,
  'a/b':true,'1a':true,'a_B':true,cantidad:4,texto:'false',objeto:{},nulo:null};
 const copia=readBook(JSON.parse(JSON.stringify({...base,repaso})));
 assert.deepEqual(copia.repaso,{taenia:false,'vih-2':true,[largo]:true});
 for(const valor of [undefined,null,{},[],false,'x',{numero:5}]){
  assert.deepEqual(readBook({...base,repaso:valor}),base);
 }
});

test('Al reabrir y exportar, solo los personajes admiten los dos niveles intermedios',()=>{
 const marcas={'vih-1':1,'vih-2':2,'hepatitis-a':false,'hepatitis-b':true,'incluir-triatominos':false};
 const repaso={...marcas,'incluir-cestodos':2,'genero-taenia':1,'andes-central-plata':2,otro:1,
  'hepatitis-c':3,'dengue-1':0,adenovirus:1.5,rinovirus:'2'};
 const guardado=guardadoLocal({...libro(),repaso});
 const abierto=leerTrabajo(JSON.parse(JSON.stringify(guardado)));
 assert.deepEqual(abierto.repaso,marcas);
 assert.deepEqual(readBook(JSON.parse(JSON.stringify(studyBackup(abierto)))).repaso,marcas);
});

test('Al combinar libros anteriores y actuales se mantienen los nombres sin duplicar fichas',()=>{
 const anterior=libro(),actual={...anterior,repaso:{taenia:false,giardia:true}};
 for(const [a,b] of [[anterior,actual],[actual,anterior],[actual,{...anterior,repaso:{taenia:true}}]]){
  const {book,conflicts}=mergeBooks({},a,b,uid);
  assert.equal(conflicts,0);
  assert.deepEqual(book,actual);
 }
 assert.deepEqual(mergeBooks({},anterior,anterior,uid).book,anterior);
});

test('El cambio de un solo dispositivo prevalece y dos cambios simultáneos conservan el nivel menor',()=>{
 const base=libro(),con=marca=>({...base,repaso:{'vih-1':marca}});
 for(const [antes,a,b,esperado] of [
  [1,1,true,true],[true,2,true,2],[2,false,2,false],[false,1,2,1],
  [true,1,2,1],[1,2,true,2],[1,false,true,false],[undefined,1,true,1]
 ]){
  const {base:comun}=snapshot(antes===undefined?base:con(antes));
  for(const [local,remoto] of [[a,b],[b,a]]){
   const {book}=mergeBooks(comun,con(local),con(remoto),uid);
   assert.deepEqual(book,con(esperado));
  }
 }
});

test('La cuenta combina cambios en nombres distintos y en el mapa sin escrituras repetidas',async t=>{
 const {fetch,localStorage}=globalThis;
 t.after(()=>{globalThis.fetch=fetch;globalThis.localStorage=localStorage});
 let book=null,revision=0;
 globalThis.localStorage={getItem:()=>null,setItem:()=>{}};
 globalThis.fetch=async (_,opts)=>{
  if(opts.method!=='PUT')return Response.json({userId:'estudiante',book,revision});
  const data=JSON.parse(opts.body);
  if(data.revision!==revision)return new Response(null,{status:409});
  book=data.book;
  return Response.json({revision:++revision});
 };
 function dispositivo(inicial){
  const d={local:inicial??libro(),avisos:[]};
  d.sync=createMapSync({getBook:()=>d.local,setBook:b=>{d.local=b},readBook,uid,
   hadLocal:!!inicial,initialBook:JSON.stringify(d.local),status:()=>{},notice:m=>d.avisos.push(m)});
  return d;
 }
 const a=dispositivo({...libro(),repaso:{taenia:true,giardia:false}});
 await a.sync.syncNow();
 const b=dispositivo();
 await b.sync.syncNow();
 assert.deepEqual(b.local.repaso,a.local.repaso);
 a.local.repaso.taenia=false;
 a.local.repaso.ascaris=true;
 a.local.repaso['vih-1']=1;
 a.local.pages[0].nodes[0].title='Mis apuntes';
 b.local.repaso.giardia=true;
 b.local.repaso['triatominos-activo']=true;
 b.local.repaso['vih-2']=2;
 await a.sync.syncNow();
 await b.sync.syncNow();
 await a.sync.syncNow();
 await b.sync.syncNow();
 assert.equal(revision,3);
 for(const d of [a,b]){
  assert.equal(d.sync.status(),'account');
  assert.deepEqual(d.avisos,[]);
  assert.deepEqual(d.local.repaso,{ascaris:true,giardia:true,taenia:false,'triatominos-activo':true,'vih-1':1,'vih-2':2});
  assert.equal(d.local.pages.length,1);
  assert.equal(d.local.pages[0].nodes[0].title,'Mis apuntes');
 }
});

test('El respaldo recupera marcas aunque todas las páginas ya estén, sin pisar decisiones locales',async()=>{
 const {importarPaginas}=await import('../dist/mapa-unificar.js');
 const local={...libro(),repaso:{taenia:false,'vih-1':1}};
 const respaldo={...structuredClone(local),repaso:{taenia:true,giardia:true,'vih-1':true,'vih-2':2}};
 const r=importarPaginas(local,respaldo);
 assert.equal(r.novas.length,0);
 assert.deepEqual(r.repaso,{giardia:true,'vih-2':2});
 assert.deepEqual(local.repaso,{taenia:false,'vih-1':1});
});
