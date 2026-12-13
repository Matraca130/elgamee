import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,readBook,makeNode,copyPage,removeBranch,uid} from '../dist/mapa-modelo.js';
import {registrarErrorTutor} from '../dist/mapa-tutor-errores.js';
import {leerTrabajo,guardadoLocal} from '../dist/mapa-versoes.js';
import {snapshot,mergeBooks} from '../dist/mapa-sync.js';
import {importarPaginas} from '../dist/mapa-unificar.js';

function ejemplo(){
 const p=mapaLibre('Astronomía');
 const n=makeNode(p,p.nodes[0],'Tierra');
 n.forgot=true;
 p.olvidos=[{topic:n.id,text:'Revisar el movimiento'}];
 p.memory.push({id:uid(),topic:n.id,text:'Nota personal'});
 return readBook({v:1,current:p.id,pages:[p]});
}
const dato=p=>({pagina:p.id,topic:p.nodes[1].id,pregunta:'¿Cuál es su satélite natural?',intento:'Marte',
 correccion:'El satélite natural de la Tierra es la Luna.',falta:'Confundiste un planeta con un satélite.',estado:'incorrecta'});

test('la ficha guarda solo lo evaluado y mantiene separadas las listas de estudio',()=>{
 const book=ejemplo(),p=book.pages[0],antes=structuredClone(p);
 const d=dato(p);
 for(const cambio of [{estado:'correcta'},{estado:'duda'},{pagina:'otro'},{topic:'no-existe'},{intento:''},{correccion:' '}]){
  assert.equal(registrarErrorTutor(p,{...d,...cambio}),undefined);
 }
 assert.deepEqual(p,antes);
 const e=registrarErrorTutor(p,{...d,falas:['privado'],fonte:'privado'});
 assert.equal(e.repasado,false);
 e.repasado=true;
 const otra=registrarErrorTutor(p,{...d,correccion:'Es la Luna.'});
 assert.equal(otra.id,e.id);
 assert.equal(otra.veces,2);
 assert.equal(otra.repasado,false);
 assert.equal(otra.correccion,'Es la Luna.');
 registrarErrorTutor(p,{...d,intento:'Venus'});
 assert.equal(p.erroresTutor.length,2);
 const {erroresTutor,...resto}=p;
 assert.deepEqual(resto,antes);
 assert.doesNotMatch(JSON.stringify(erroresTutor),/privado/);
 assert.equal(copyPage(p,'Copia','all').erroresTutor,undefined);
});

test('una recarga y una exportación conservan el repaso y el original aunque se elimine la rama',()=>{
 const libro=ejemplo(),p=libro.pages[0];
 const e=registrarErrorTutor(p,dato(p));
 e.repasado=true;
 const copia=JSON.parse(JSON.stringify(guardadoLocal(libro)));
 const [restaurada]=leerTrabajo(copia).pages;
 assert.deepEqual(restaurada.erroresTutor,p.erroresTutor);
 const [importada]=importarPaginas(ejemplo(),copia).novas;
 assert.deepEqual(importada.erroresTutor,p.erroresTutor);
 removeBranch(restaurada,e.topic);
 assert.equal(restaurada.erroresTutor[0].topic,null);
 assert.equal(restaurada.erroresTutor[0].intento,e.intento);
 const dañada=structuredClone(copia);
 dañada.pages[0].erroresTutor[0].estado='correcta';
 assert.throws(()=>readBook(dañada));
});

test('dos dispositivos pueden agregar errores o editar una nota sin pisarse',()=>{
 const original=ejemplo(),local=structuredClone(original),remoto=structuredClone(original);
 const {base,parts}=snapshot(original),a=local.pages[0],b=remoto.pages[0];
 registrarErrorTutor(a,dato(a));
 registrarErrorTutor(b,{...dato(b),intento:'Una parte',estado:'incompleta'});
 b.memory[0].text='Otra nota';
 const {book,conflicts}=mergeBooks(base,local,remoto,uid,parts);
 assert.equal(conflicts,0);
 const [p]=readBook(book).pages;
 assert.equal(p.memory[0].text,'Otra nota');
 assert.deepEqual(new Set(p.erroresTutor.map(e=>e.estado)),new Set(['incorrecta','incompleta']));
 assert.doesNotMatch(JSON.stringify(snapshot(book)),/Marte|satélite|Una parte/);
 const inicial=readBook(book),progreso=snapshot(inicial),otro=structuredClone(inicial);
 inicial.pages[0].erroresTutor[0].repasado=true;
 otro.pages[0].erroresTutor.pop();
 const union=mergeBooks(progreso.base,inicial,otro,uid,progreso.parts);
 assert.equal(union.conflicts,0);
 assert.equal(union.book.pages[0].erroresTutor.length,1);
 assert.ok(union.book.pages[0].erroresTutor[0].repasado);
});
