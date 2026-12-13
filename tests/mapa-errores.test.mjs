import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,readBook,copyBranch,copyPage,uid,layout} from '../dist/mapa-modelo.js';
import {hojasError} from '../dist/mapa-errores-panel.js';
import {guardarError,quitarError} from '../dist/mapa-errores.js';
import {restoreStudyAfterUndo,studyBackup} from '../dist/mapa-tempo-paginas.js';
import {importarPaginas} from '../dist/mapa-unificar.js';
import {createMapSync} from '../dist/mapa-sync.js';

function ejemplo(){
 const p=page('Prueba');
 makeNode(p,rootOf(p),'Respuesta A','Nota original');
 return readBook({v:1,pages:[p],current:p.id});
}
const palabra=libro=>libro.pages[0].nodes[1];

test('las hojas mantienen el orden, escapan el contenido y separan la nota de su tema sin guardar desplazamientos',()=>{
 const libro=ejemplo(),p=libro.pages[0],tema=palabra(libro);
 const n=makeNode(p,tema,'Detalle','<original>',{route:{exit:'bottom',style:'curve'},dy:-91});
 guardarError(n,'note','<correcto>');
 const html=hojasError(n,'note',s=>s.replaceAll('<','&lt;'));
 assert.match(html,/&lt;correcto>.*&lt;original>/);
 assert.doesNotMatch(html,/<original>|<correcto>/);
 const medidas=new Map(p.nodes.map(t=>[t.id,{w:200,h:t===n?178:55}]));
 const copia=structuredClone(p);
 for(const compact of [false,true]){
  const {map}=layout(p,medidas,compact),a=map.get(tema.id),b=map.get(n.id);
  assert.ok(b.y-b.h/2>=a.y+a.h/2+17);
 }
 assert.deepEqual(p,copia);
});

test('la nota muestra el cambio aunque aparezca al final de un párrafo',()=>{
 const texto='Un ejemplo de estudio. '.repeat(40),n={note:texto+'Primer intento'};
 guardarError(n,'note',texto+'Respuesta válida');
 const html=hojasError(n,'note',t=>t);
 assert.match(html,/Respuesta válida.*Primer intento/);
 assert.doesNotMatch(html,/… [a-z]?\./);
});

test('marcar, corregir y volver a corregir conserva la primera respuesta y la nota por separado',()=>{
 const libro=ejemplo(),n=palabra(libro);
 guardarError(n,'title',n.title);
 assert.equal(n.title,n.errorInicial.title);
 guardarError(n,'title','Respuesta B');
 guardarError(n,'title','Respuesta C','Respuesta B');
 guardarError(n,'note','Nota actualizada');
 const leido=readBook(JSON.parse(JSON.stringify(libro))),actual=palabra(leido);
 assert.equal(actual.title,'Respuesta C');
 assert.equal(actual.note,'Nota actualizada');
 assert.deepEqual(actual.errorInicial,{title:'Respuesta A',note:'Nota original'});
 assert.equal(quitarError(actual,'title'),true);
 assert.equal(actual.title,'Respuesta C');
 assert.deepEqual(actual.errorInicial,{note:'Nota original'});
 assert.equal(quitarError(actual,'note'),true);
 assert.equal(actual.note,'Nota actualizada');
 assert.ok(!('errorInicial' in actual));
 assert.equal(quitarError(actual,'note'),false);
});

test('una marca se puede deshacer y rehacer con el historial del libro',()=>{
 const libro=ejemplo(),antes=JSON.stringify(libro);
 guardarError(palabra(libro),'title','Respuesta B');
 const despues=JSON.stringify(libro),original=JSON.parse(antes);
 restoreStudyAfterUndo(libro,original);
 assert.equal(palabra(original).title,'Respuesta A');
 assert.equal(palabra(original).errorInicial,undefined);
 const rehecho=JSON.parse(despues);
 restoreStudyAfterUndo(original,rehecho);
 assert.deepEqual(palabra(rehecho).errorInicial,{title:'Respuesta A'});
 assert.equal(palabra(rehecho).title,'Respuesta B');
});

test('las copias, las ramas reutilizadas y el respaldo importado conservan originales independientes',()=>{
 const libro=ejemplo(),p=libro.pages[0],n=palabra(libro);
 guardarError(n,'title',n.title,'Mi error al repasar');
 const dest=page('Otro');
 const copia=copyBranch(p,n.id,dest,rootOf(dest));
 const backup=studyBackup(libro);
 const {novas}=importarPaginas(ejemplo(),backup);
 for(const otra of [copia,copyPage(p,'Copia','all').nodes[1],novas[0].nodes[1]]){
  assert.notEqual(otra.errorInicial,n.errorInicial);
  assert.equal(otra.errorInicial.title,'Mi error al repasar');
  quitarError(otra,'title');
 }
 assert.equal(n.errorInicial.title,'Mi error al repasar');
});

test('los límites del mapa se aplican a ambas hojas y no alteran datos al fallar',()=>{
 const libro=ejemplo(),n=palabra(libro),antes=structuredClone(n);
 for(const campo of ['title','note']){
  const max=campo==='title'?120:16000;
  for(const valor of ['  ',{},true,'a'.repeat(max+1)]){
   assert.throws(()=>guardarError(n,campo,valor));
   assert.throws(()=>guardarError(n,campo,'Bien',valor));
   assert.deepEqual(n,antes);
  }
 }
 assert.throws(()=>guardarError(n,'parent','otro'));
 assert.deepEqual(n,antes);
 n.errorInicial={title:'t'.repeat(121),note:'n'.repeat(16000),parent:'x'};
 assert.deepEqual(palabra(readBook(libro)).errorInicial,{note:n.errorInicial.note});
 n.errorInicial={title:' ',note:'n'.repeat(16001)};
 assert.ok(!('errorInicial' in palabra(readBook(libro))));
});

test('una corrección y un movimiento en otro dispositivo conservan una sola ficha',async t=>{
 let local=ejemplo(),remote=structuredClone(local),revision=1;
 const prev=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>prev?Object.defineProperty(globalThis,'localStorage',prev):delete globalThis.localStorage);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem(){}}});
 const sync=createMapSync({getBook:()=>local,setBook:b=>{local=b},readBook,uid,hadLocal:true,status(){},notice:assert.fail,
  async fetchImpl(_,opts){
   if(opts.method!=='PUT')return Response.json({userId:'test',book:remote,revision});
   remote=JSON.parse(opts.body).book;
   return Response.json({revision:++revision});
  }});
 await sync.syncNow();
 guardarError(palabra(local),'title','Respuesta B');
 palabra(remote).dx=34;revision++;
 await sync.syncNow();
 assert.equal(sync.status(),'account');
 assert.equal(local.pages.length,1);
 assert.equal(palabra(local).dx,34);
 assert.equal(palabra(remote).title,'Respuesta B');
 assert.deepEqual(palabra(remote).errorInicial,{title:'Respuesta A'});
 assert.deepEqual(readBook(remote),local);
});
