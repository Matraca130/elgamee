import test from 'node:test';
import assert from 'node:assert/strict';
import {LIMITE,normalizarPuntos} from '../dist/mapa-puntos-libres-modelo.js';
import {copyBranch,copyPage,makeNode,page,readBook,removeBranch,rootOf,uid} from '../dist/mapa-modelo.js';
import {fichaNueva,indiceFichas,progreso} from '../dist/mapa-estudio.js';
import {controleAbas} from '../dist/mapa-abas.js';
import {guardadoLocal,leerTrabajo,resumoVersao,copiasDaFicha} from '../dist/mapa-versoes.js';
import {restoreStudyAfterUndo,studyBackup} from '../dist/mapa-tempo-paginas.js';
import {importarPaginas} from '../dist/mapa-unificar.js';
import {mergeBooks,snapshot} from '../dist/mapa-sync.js';

const punto=id=>({id,palabra:'Palabra '+id,significado:'Significado de '+id});
const libro=(...pages)=>readBook({v:1,pages});
const conPuntos=n=>({...page('Mapa'),puntosLibres:Array.from({length:n},(_,i)=>punto('p'+i))});

test('cada página tiene hasta cinco puntos. El formato anterior sigue intacto y los textos se validan sin truncar',()=>{
 assert.equal(LIMITE,5);
 assert.deepEqual(normalizarPuntos(),[]);
 for(const p of libro(page('Anterior'),conPuntos(0)).pages)assert.ok(!Object.hasOwn(p,'puntosLibres'));
 for(const p of libro(conPuntos(5),conPuntos(5)).pages)assert.equal(p.puntosLibres.length,5);
 const uno=punto('a');
 for(const puntosLibres of [null,{},[null],[uno,uno],[punto('"><')],[{id:'vacio',significado:'  '}],
  [{...uno,palabra:1}],[{...uno,palabra:'a'.repeat(121)}],[{...uno,significado:'b'.repeat(16001)}],
  conPuntos(6).puntosLibres]){
  assert.throws(()=>libro({...page('X'),puntosLibres}),/inválido/);
 }
 assert.deepEqual(normalizarPuntos([
  {id:'a',palabra:'  Forma  ',x:1.5,y:-2,parent:'no'},{id:'b',significado:' Nota\ncon dos líneas ',x:1}
 ]),[{id:'a',palabra:'Forma',significado:'',x:1,y:0},{id:'b',palabra:'',significado:'Nota\ncon dos líneas'}]);
});

test('guardar, deshacer, importar y copiar la página conserva los puntos sin crear ramas, progreso ni marcas',()=>{
 const p=fichaNueva('ascaris-lumbricoides-adulto'),avance=progreso(p),vacio=libro(p);
 p.puntosLibres=[{...punto('a'),x:0,y:.75},punto('b')];
 const b=libro(p),guardado=JSON.parse(JSON.stringify(studyBackup(guardadoLocal(b))));
 const [q]=leerTrabajo(guardado).pages;
 assert.deepEqual(q.puntosLibres,p.puntosLibres);
 assert.deepEqual(progreso(q),avance);
 assert.deepEqual(q.nodes,vacio.pages[0].nodes);
 assert.deepEqual(q.links,[]);
 assert.deepEqual(q.memory,[]);
 assert.ok(!q.olvidos);
 assert.match(resumoVersao(q),/2 puntos libres/);
 const {novas}=importarPaginas(vacio,guardado);
 assert.equal(novas.length,1);
 assert.deepEqual(novas[0].puntosLibres,q.puntosLibres);
 assert.equal(indiceFichas([...vacio.pages,...novas]).get(p.personaje),novas[0]);
 assert.equal(copiasDaFicha(libro(...vacio.pages,...novas)).size,0);
 const copia=copyPage(q,'Copia','all'),plantilla=copyPage(q,'Plantilla','template');
 assert.ok(!plantilla.puntosLibres);
 assert.notEqual(copia.puntosLibres[0].id,q.puntosLibres[0].id);
 assert.deepEqual({...copia.puntosLibres[0],id:'a'},q.puntosLibres[0]);
 const t=makeNode(q,rootOf(q),'A');
 copyBranch(q,t.id,plantilla,rootOf(plantilla));removeBranch(q,t.id);
 assert.ok(!plantilla.puntosLibres);
 assert.deepEqual(q.puntosLibres,p.puntosLibres);
 const anterior=JSON.parse(JSON.stringify(b));
 delete b.pages[0].puntosLibres;
 restoreStudyAfterUndo(b,anterior);
 assert.deepEqual(anterior.pages[0].puntosLibres,p.puntosLibres);
});

test('dos pestañas combinan un arrastre, un significado y altas distintas sin duplicar la página',()=>{
 const p=conPuntos(2),a=libro(p),b=libro(p),initial=JSON.stringify(a);
 let valor=initial;
 const storage={getItem:()=>valor,setItem:(_,v)=>valor=v};
 const abrir=()=>controleAbas({key:'test',initial,storage});
 const uno=abrir(),dos=abrir();
 Object.assign(a.pages[0].puntosLibres[0],{x:0,y:1});
 a.pages[0].puntosLibres.push(punto('nuevoA'));
 b.pages[0].puntosLibres[0].significado='Otro';
 b.pages[0].puntosLibres.splice(1,1,punto('nuevoB'));
 b.pages[0].nodes[0].note='Nota';
 uno.save(a);
 assert.equal(dos.save(b).conflicts,0);
 const [q]=leerTrabajo(JSON.parse(valor)).pages;
 assert.deepEqual(q.puntosLibres,[{...punto('p0'),significado:'Otro',x:0,y:1},punto('nuevoA'),punto('nuevoB')]);
 assert.equal(q.nodes[0].note,'Nota');
});

test('sincronizar el límite o una edición incompatible preserva las dos versiones sin texto en metadatos',()=>{
 const p=conPuntos(4),meta=JSON.stringify(snapshot(libro(p))),{base,parts}=JSON.parse(meta);
 assert.doesNotMatch(meta,/Palabra|Significado/);
 for(const cambiar of [q=>q.puntosLibres.push(punto('b')),q=>q.puntosLibres[0].palabra='Cambio',q=>q.puntosLibres.shift()]){
  const a=libro(p),b=libro(p);
  a.pages[0].puntosLibres[0].significado='Otro';
  a.pages[0].puntosLibres.push(punto('a'));
  cambiar(b.pages[0]);
  const {conflicts,book}=mergeBooks(base,a,b,uid,parts);
  assert.equal(conflicts,1);
  assert.deepEqual(readBook(book).pages.map(p=>p.puntosLibres),[b.pages[0].puntosLibres,a.pages[0].puntosLibres]);
 }
});

test('eliminar el último punto no se revierte al recibir notas nuevas y moverlo sin base no crea otro mapa',()=>{
 const p=conPuntos(1),a=libro(p),b=libro(p),{base,parts}=snapshot(a);
 Object.assign(a.pages[0].puntosLibres[0],{x:.1,y:.5});
 assert.deepEqual(mergeBooks({},a,b,uid),{conflicts:0,book:a});
 delete a.pages[0].puntosLibres;
 b.pages[0].nodes[0].note='Nota nueva';
 for(const [local,remote] of [[a,b],[b,a]]){
  const {conflicts,book}=mergeBooks(base,local,remote,uid,parts);
  assert.equal(conflicts,0);
  assert.equal(book.pages[0].nodes[0].note,'Nota nueva');
  assert.ok(!Object.hasOwn(book.pages[0],'puntosLibres'));
 }
});
