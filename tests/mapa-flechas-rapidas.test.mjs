import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,connect,conectarFlecha,readBook,copyPage,copyBranch,outline,uid} from '../dist/mapa-modelo.js';
import {quitarFlecha} from '../dist/mapa-flecha.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';
import {studyBackup} from '../dist/mapa-tempo-paginas.js';
import {snapshot,mergeBooks} from '../dist/mapa-sync.js';

function ejemplo(){
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Tema');
 const [a,b,c]=['Uno','Dos','Tres'].map(t=>makeNode(p,tema,t).id);
 return {p,tema,a,b,c};
}
const libro=p=>({v:1,current:p.id,pages:[p]});

test('El atajo conecta varios destinos y nunca elimina ni invierte un enlace existente',()=>{
 const {p,a,b,c}=ejemplo();
 assert.equal(connect(p,b,c),'created');
 assert.equal(conectarFlecha(p,a,b),'created');
 assert.equal(conectarFlecha(p,a,c),'created');
 const antes=structuredClone(p);
 for(const [x,y] of [[a,b],[b,a],[c,b],[b,c]])assert.equal(conectarFlecha(p,x,y),'existing');
 for(const [x,y] of [[a,a],[a,'ausente'],['ausente',c]])assert.equal(conectarFlecha(p,x,y),'invalid');
 assert.deepEqual(p,antes);
 assert.deepEqual(p.links,[{a:b,b:c},{a,b,arrow:true},{a,b:c,arrow:true}]);
 assert.equal(connect(p,c,b),'removed');
});

test('La flecha directa se borra por separado sin modificar el padre ni el trazado anterior',()=>{
 const {p,tema,a}=ejemplo();
 p.nodes[2].route={exit:'top',style:'z',hidden:true};
 const antes=structuredClone(p);
 for(const [x,y] of [[tema.id,a],[a,tema.id]]){
  assert.equal(conectarFlecha(p,x,y),'created');
  assert.deepEqual(p.nodes,antes.nodes);
  assert.equal(quitarFlecha(p,{node:x,item:p.links[0]}),true);
  assert.deepEqual(p,antes);
 }
});

test('El atajo respeta las secuencias, la entrada y los tramos de un ciclo en ambos sentidos',()=>{
 for(const ciclo of [true,false]){
  const {p,tema,a,b,c}=ejemplo();
  if(ciclo)ordenarSecuencia(p,tema,[a,b,c]);
  else p.secuencias=[{id:uid(),ids:[tema.id,a,b,c]}];
  const antes=structuredClone(p);
  for(const [x,y] of [[tema.id,a],[a,b],[b,c]]){
   assert.equal(conectarFlecha(p,x,y),'sequence');
   assert.equal(conectarFlecha(p,y,x),'sequence');
  }
  assert.deepEqual(p,antes);
  assert.equal(conectarFlecha(p,c,a),'created');
 }
});

test('Las copias y el respaldo mantienen dirección y ruta sin convertir enlaces antiguos en flechas',()=>{
 const {p,tema,a,b,c}=ejemplo();
 conectarFlecha(p,b,a);
 const route={exit:'top',style:'curve'};
 p.links[0].route=route;
 connect(p,a,c);
 const guardado=readBook(JSON.parse(JSON.stringify(studyBackup(libro(p))))).pages[0];
 assert.deepEqual(guardado.links,p.links);
 assert.match(outline(guardado,tema.id),/Dos → Uno\nUno ↔ Tres/);
 const rama=page('Rama');
 copyBranch(guardado,tema.id,rama,rootOf(rama));
 for(const q of [rama,copyPage(guardado,'Copia','all')]){
  const [,,x,y,z]=q.nodes;
  assert.deepEqual(q.links,[{a:y.id,b:x.id,arrow:true,route},{a:x.id,b:z.id}]);
  assert.notEqual(q.links[0].route,guardado.links[0].route);
 }
 p.links[1].arrow='true';
 assert.deepEqual(readBook(libro(p)).pages[0].links,guardado.links);
});

test('La sincronización conserva la flecha y la nota simultánea de otro dispositivo',()=>{
 const {p,a,b}=ejemplo(),local=readBook(libro(p)),remoto=structuredClone(local);
 const {base,parts}=snapshot(local);
 conectarFlecha(local.pages[0],b,a);
 remoto.pages[0].nodes[2].note='Nota';
 const combinado=mergeBooks(base,local,remoto,uid,parts);
 assert.equal(combinado.conflicts,0);
 const [ficha]=readBook(combinado.book).pages;
 assert.deepEqual(ficha.links,[{a:b,b:a,arrow:true}]);
 assert.equal(ficha.nodes[2].note,'Nota');
});
