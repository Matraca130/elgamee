import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import worker from '../worker/index.js';
import {copyBranch,copyPage,find,makeNode,outline,page,pontosRelacionados,readBook,removeBranch,rootOf,uid} from '../dist/mapa-modelo.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';
import {aplicarRamas,proponerRamas} from '../dist/mapa-chat-ramas.js';
import {controleAbas} from '../dist/mapa-abas.js';
import {createMapSync,mergeBooks,snapshot} from '../dist/mapa-sync.js';
import {guardadoLocal,leerTrabajo} from '../dist/mapa-versoes.js';
import {fichaNueva,indiceFichas} from '../dist/mapa-estudio.js';

const libro=p=>readBook({v:1,pages:[p]});
const ruta=(id,...ids)=>({id,ids});
const nombres=p=>p.secuencias.map(s=>s.ids.map(id=>find(p,id).title));
function mapa(){
 const p=page('Centro'),r=rootOf(p);
 const a=makeNode(p,r,'A'),b=makeNode(p,r,'B');
 const x=makeNode(p,a,'X','',{agrupado:true}),y=makeNode(p,a,'Y','',{agrupado:true});
 const z=makeNode(p,b,'Z');
 ordenarSecuencia(p,a,[x.id,y.id]);
 return {p,r:r.id,a:a.id,b:b.id,x:x.id,y:y.id,z:z.id};
}

test('el primer clic y la secuencia entre grupos sobreviven al guardado sin cambiar el ciclo',()=>{
 const {p,x,y,z,r}=mapa();
 const anterior=libro(p);
 assert.ok(!('secuencias' in anterior.pages[0]));
 p.secuencias=[ruta('s',z),ruta('t',x,z,r,y)];
 const guardado=JSON.parse(JSON.stringify(guardadoLocal(libro(p))));
 const [q]=leerTrabajo(guardado).pages;
 assert.deepEqual(q.secuencias,p.secuencias);
 assert.deepEqual(q.nodes,anterior.pages[0].nodes);
 assert.deepEqual(q.links,[]);
 assert.deepEqual(new Set(pontosRelacionados(q,find(q,z)).map(n=>n.id)),new Set([x,r]));
 assert.match(outline(q,r),/X → Z → Centro → Y/);
 for(const secuencias of [null,{},[null],[ruta('s')],[ruta('s',z,z)],[ruta('s','otro')],[ruta('s',x),ruta('s',z)]]){
  assert.throws(()=>libro({...p,secuencias}),/inválido/);
 }
});

test('una copia remapea los puntos y nunca inventa una flecha al omitir otra rama',()=>{
 const {p,a,b,x,y,z}=mapa();
 p.secuencias=[ruta('s',x,a,z,y),ruta('t',y)];
 const copia=copyPage(p,'Copia','all');
 assert.deepEqual(nombres(libro(copia).pages[0]),nombres(p));
 assert.ok(copia.secuencias.every(s=>!p.secuencias.some(o=>o.id===s.id)&&s.ids.every(id=>!find(p,id))));
 assert.match(outline(p,a),/Secuencia · X → A$/m);
 assert.doesNotMatch(outline(p,a),/Z|Secuencia · X → A → Y/);
 copyBranch(p,a,p,find(p,b));
 assert.deepEqual(nombres(libro(p).pages[0]).slice(2),[['X','A'],['Y']]);
});

test('al retomar una ficha sin preferencia guardada, el primer paso cuenta como apunte',()=>{
 const inicial=fichaNueva('ascaris-lumbricoides-huevo');
 const conPasos={...inicial,id:uid(),secuencias:[ruta('s',inicial.nodes[1].id)]};
 for(const pages of [[inicial,conPasos],[conPasos,inicial]]){
  assert.equal(indiceFichas(pages).get(inicial.personaje),conPasos);
 }
});

test('borrar ramas limpia las referencias y revalida los pasos afectados por una propuesta',()=>{
 const {p,a,x,y,z}=mapa();
 p.secuencias=[ruta('s',x,a,z),ruta('t',y)];
 const orden=()=>proponerRamas(p,a,'Borrá esta rama');
 const plan=orden();
 assert.match(plan.items.join(' '),/3 pasos de secuencia/);
 p.secuencias[0].ids.reverse();
 assert.throws(()=>aplicarRamas(p,plan),/cambió/);
 aplicarRamas(p,orden());
 assert.deepEqual(libro(p).pages[0].secuencias,[ruta('s',z)]);
 removeBranch(p,z);
 assert.ok(!('secuencias' in p));
});

test('dos pestañas conservan secuencias independientes, notas y enlaces añadidos a la vez',()=>{
 const {p,a,x,y,z}=mapa();
 p.secuencias=[ruta('s',x)];
 const local=libro(p),remoto=libro(p),initial=JSON.stringify(local);
 let valor=initial;
 const storage={getItem:()=>valor,setItem:(_,v)=>valor=v};
 const aba=()=>controleAbas({key:'test',initial,storage});
 const uno=aba(),dos=aba();
 local.pages[0].secuencias[0].ids.push(z);
 local.pages[0].secuencias.push(ruta('t',a,y));
 remoto.pages[0].secuencias.push(ruta('u',z,x));
 find(remoto.pages[0],x).note='Revisar';
 remoto.pages[0].links.push({a:y,b:z});
 uno.save(local);
 assert.equal(dos.save(remoto).conflicts,0);
 const [q]=leerTrabajo(JSON.parse(valor)).pages;
 assert.deepEqual(q.secuencias,[ruta('s',x,z),ruta('t',a,y),ruta('u',z,x)]);
 assert.deepEqual(q.links,[{a:y,b:z}]);
 assert.equal(find(q,x).note,'Revisar');
});

test('la cuenta devuelve el primer punto, las ampliaciones y la eliminación a otro dispositivo',async t=>{
 const {p,x,z,r}=mapa(),db=new DatabaseSync(':memory:');
 t.after(()=>db.close());
 db.exec(readFileSync(new URL('../drizzle/0002_map_books.sql',import.meta.url),'utf8'));
 const DB={prepare(sql){
  const stmt=db.prepare(sql);
  return {bind:(...v)=>({first:()=>stmt.get(...v)??null,run:()=>({meta:stmt.run(...v)})})};
 }};
 const fetchImpl=(path,opts)=>worker.fetch(new Request('https://atlas.test'+path,{
  ...opts,headers:{...opts.headers,'oai-authenticated-user-id':'prueba'}
 }),{DB});
 const antes=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),meta=new Map();
 t.after(()=>antes?Object.defineProperty(globalThis,'localStorage',antes):delete globalThis.localStorage);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:k=>meta.get(k)??null,setItem:(k,v)=>meta.set(k,v)
 }});
 function dispositivo(localKey,hadLocal){
  let book=libro(p);
  const sync=createMapSync({getBook:()=>book,setBook:b=>book=b,readBook,uid,hadLocal,
   initialBook:JSON.stringify(book),fetchImpl,localKey,status(){},notice:assert.fail});
  t.after(sync.stop);
  return {pagina:()=>book.pages[0],sync};
 }
 const a=dispositivo('a',true),b=dispositivo('b',false);
 for(const ids of [[x],[x,z],[x,z,r],[x,r],[]]){
  if(ids.length)a.pagina().secuencias=[ruta('s',...ids)];
  else delete a.pagina().secuencias;
  a.sync.changed();
  await a.sync.syncNow();
  await b.sync.syncNow();
  assert.equal(a.sync.status(),'account');
  assert.equal(b.sync.status(),'account');
  assert.deepEqual(b.pagina(),a.pagina());
 }
});

test('la sincronización remapea palabras nuevas e idénticas y conserva una eliminación intencional',()=>{
 const {p,x,y}=mapa();
 p.secuencias=[ruta('s',x,y)];
 const {base,parts}=snapshot(libro(p)),a=libro(p),b=libro(p);
 const local=makeNode(a.pages[0],find(a.pages[0],x),'Nuevo');
 const remoto=makeNode(b.pages[0],find(b.pages[0],x),'Nuevo');
 a.pages[0].secuencias=[ruta('t',y,local.id)];
 const {book,conflicts}=mergeBooks(base,readBook(a),readBook(b),uid,parts);
 assert.equal(conflicts,0);
 assert.deepEqual(readBook(book).pages[0].secuencias,[ruta('t',y,remoto.id)]);
});

test('una edición incompatible o un punto borrado en otro equipo conservan ambas versiones',()=>{
 const {p,x,y,z}=mapa();
 p.secuencias=[ruta('s',x)];
 const {base,parts}=snapshot(libro(p));
 for(const cambiar of [q=>q.secuencias[0].ids.push(y),q=>delete q.secuencias,q=>removeBranch(q,z)]){
  const a=libro(p),b=libro(p);
  a.pages[0].secuencias[0].ids.push(z);
  cambiar(b.pages[0]);
  const {book,conflicts}=mergeBooks(base,a,b,uid,parts);
  assert.equal(conflicts,1);
  assert.deepEqual(readBook(book).pages.map(q=>q.secuencias),[b.pages[0].secuencias,a.pages[0].secuencias]);
 }
});
