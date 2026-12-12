import test from 'node:test';
import assert from 'node:assert/strict';
import {fichaNueva,listar} from '../dist/mapa-estudio.js';
import {copyPage,readBook,uid} from '../dist/mapa-modelo.js';
import {guardadoLocal,leerTrabajo,libroCompleto,libroDeTrabajo,recuperarFicha} from '../dist/mapa-versoes.js';
import {importarPaginas} from '../dist/mapa-unificar.js';
import {mergeBooks} from '../dist/mapa-sync.js';
import {studyBackup} from '../dist/mapa-tempo-paginas.js';

const ascaris='ascaris-lumbricoides-adulto',trichuris='trichuris-trichiura-adulto';
const copia=p=>({...structuredClone(p),id:uid()});
const libro=(...pages)=>readBook({v:1,current:pages[0].id,pages});
function preparar(){
 const a=fichaNueva(ascaris),t=fichaNueva(trichuris),h=fichaNueva('ascaris-lumbricoides-huevo');
 const a2=copia(a),t2=copia(t),otra=copyPage(t,t.nodes[0].title,'all');
 a2.nodes[1].note='Nota pendiente';a2.nodes[2].completo=true;
 t2.memory.push({id:uid(),topic:t.nodes[1].id,text:'Palabra'});
 t2.olvidos=[{topic:t.nodes[2].id,text:'Repasar'}];
 t2.explanation='Explicación anterior';
 return libro(t,a2,h,t2,otra,a);
}

test('Trichuris y Ascaris tienen una sola ficha por forma, con las páginas libres separadas',()=>{
 const raw=preparar(),original=structuredClone(raw);
 const b=libroDeTrabajo(raw);
 assert.deepEqual(b.pages.map(p=>p.personaje),[trichuris,ascaris,'ascaris-lumbricoides-huevo',undefined]);
 assert.equal(b.pages[0].id,raw.current);
 assert.equal(b.pages[1].nodes[1].note,'Nota pendiente');
 assert.deepEqual(b.resguardos.map(p=>p.id),[raw.pages[3].id,raw.pages[5].id]);
 assert.equal(listar(b.pages,'','','Trichuris').resultados.find(x=>x.f.id===trichuris).hechos,0);
 assert.deepEqual(libroCompleto(b),original);
 assert.deepEqual(raw,original);
 assert.deepEqual(readBook(studyBackup(guardadoLocal(b))),original);
});

test('Reabrir, navegar y editar no activan un respaldo ni generan páginas adicionales',()=>{
 const raw=preparar();
 let b=leerTrabajo(raw);
 const ids=b.pages.map(p=>p.id);
 for(let i=0;i<12;i++){
  b.current=ids[i%ids.length];
  b.pages[0].nodes[2].note='Nota '+i;
  b=leerTrabajo(JSON.parse(JSON.stringify(guardadoLocal(b))));
  assert.deepEqual(b.pages.map(p=>p.id),ids);
  assert.equal(b.resguardos.length,2);
  assert.equal(b.pages[0].nodes[2].note,'Nota '+i);
  assert.deepEqual(libroCompleto(b).pages.map(p=>p.id),raw.pages.map(p=>p.id));
 }
});

test('Recuperar intercambia la ficha de trabajo y el respaldo, conservando Memoria, Olvidos e IDs',()=>{
 const raw=preparar(),b=leerTrabajo(raw),previa=b.pages[0],elegida=b.resguardos[0];
 assert.equal(recuperarFicha(b,copia(elegida)),false);
 assert.equal(recuperarFicha(b,elegida),true);
 assert.equal(b.current,elegida.id);
 assert.ok(b.resguardos.includes(previa));
 assert.equal(b.pages[0].memory[0].text,'Palabra');
 assert.equal(b.pages[0].olvidos[0].text,'Repasar');
 b.current=b.pages[1].id;
 const vuelta=leerTrabajo(guardadoLocal(b));
 assert.equal(vuelta.pages[0].id,elegida.id);
 assert.equal(vuelta.pages[0].explanation,'Explicación anterior');
 assert.deepEqual(libroCompleto(vuelta).pages,raw.pages);
});

test('Una importación con otros apuntes preserva la ficha elegida, una segunda importación no duplica',()=>{
 const raw=libro(fichaNueva('influenza-c'),fichaNueva(trichuris));
 const b=leerTrabajo(raw),otra=copia(b.pages[1]);otra.explanation='Texto externo';
 const datos=libro(otra);
 const {novas}=importarPaginas(libroCompleto(b),datos);
 const completo=libroCompleto(b);
 const unido=libroDeTrabajo({...completo,pages:[...completo.pages,...novas]},b.pages);
 assert.deepEqual(unido.pages,b.pages);
 assert.equal(unido.resguardos.length,1);
 assert.equal(unido.resguardos[0].explanation,'Texto externo');
 assert.equal(importarPaginas(libroCompleto(unido),datos).novas.length,0);
});

test('Un conflicto real conserva el texto local en el editor y el otro fuera de las fichas activas',()=>{
 const a=libro(fichaNueva(trichuris)),b=structuredClone(a);
 a.pages[0].nodes[1].note='Equipo 1';b.pages[0].nodes[1].note='Equipo 2';
 const resultado=mergeBooks({},a,b,uid);
 const editor=libroDeTrabajo(resultado.book,a.pages);
 assert.equal(editor.pages.length,1);
 assert.equal(editor.pages[0].nodes[1].note,'Equipo 1');
 assert.equal(editor.resguardos[0].nodes[1].note,'Equipo 2');
 assert.deepEqual(libroCompleto(editor),resultado.book);
});

test('Abrir y plegar un tema durante la carga no crea un resguardo vacío ni repite un mapa sin base',()=>{
 const lleno=libro(fichaNueva(ascaris));
 lleno.pages[0].nodes[1].note='Apunte';
 for(const local of [libro(fichaNueva(ascaris)),structuredClone(lleno)]){
  local.pages[0].nodes[2].collapsed=true;
  const {book,conflicts}=mergeBooks({},local,lleno,uid);
  assert.equal(conflicts,0);
  assert.equal(book.pages.length,1);
  assert.equal(book.pages[0].nodes[1].note,'Apunte');
 }
});

test('Un evento rechazado conserva la base local para unir el siguiente guardado sin perder notas',async()=>{
 const {controleAbas}=await import('../dist/mapa-abas.js');
 const base=libro(fichaNueva(trichuris)),a=structuredClone(base),b=structuredClone(base);
 let dato=JSON.stringify(base);
 const storage={getItem:()=>dato,setItem:(key,v)=>dato=v};
 const primera=controleAbas({key:'mapa',initial:dato,storage});
 const otra=controleAbas({key:'mapa',initial:dato,storage});
 a.pages[0].nodes[1].note='Nota 1';primera.save(a);
 b.pages[0].nodes[2].note='Nota 2';
 assert.equal(otra.read(dato,()=>false),null);
 const {book,conflicts}=otra.save(b);
 assert.equal(conflicts,0);
 assert.equal(book.pages.length,1);
 assert.deepEqual(book.pages[0].nodes.slice(1,3).map(n=>n.note),['Nota 1','Nota 2']);
});
