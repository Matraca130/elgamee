import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNode,page,readBook,removeBranch,uid} from '../dist/mapa-modelo.js';
import {controleAbas} from '../dist/mapa-abas.js';
import {mergeBooks,snapshot} from '../dist/mapa-sync.js';
import {fichaNueva,indiceFichas} from '../dist/mapa-estudio.js';
import {copiasDaFicha,guardadoLocal,leerTrabajo,recuperarFicha,resumoVersao} from '../dist/mapa-versoes.js';
import {copiasIguais,importarPaginas} from '../dist/mapa-unificar.js';

const libro=(...pages)=>readBook({v:1,pages});
const palabra=(id,nodo,texto='Dictado privado')=>({id,texto,nodo});
const punto=(id,texto='Texto privado')=>({id,texto,x:-81.25,y:0});
function editores(p){
 const {base,parts}=JSON.parse(JSON.stringify(snapshot(libro(p))));
 const a=libro(p).pages[0],b=libro(p).pages[0];
 return {a,b,unir:(l=a,r=b)=>mergeBooks(base,libro(l),libro(r),uid,parts)};
}

test('dos pestañas guardan palabras y posiciones en orden de alta sin exponer el dictado en las firmas',()=>{
 const p=page('Centro'),hijo=makeNode(p,p.nodes[0],'Tema');
 p.explicaciones=[punto('uno'),palabra('dos',hijo.id)];
 const a=libro(p),b=libro(p),initial=JSON.stringify(a);
 let valor=initial;
 const storage={getItem:()=>valor,setItem:(_,v)=>valor=v};
 const abrir=()=>controleAbas({key:'test',initial,storage});
 const x=abrir(),y=abrir();
 const [primera]=a.pages[0].explicaciones,[,segunda]=b.pages[0].explicaciones;
 primera.texto+=' A';
 segunda.texto+=' B';
 const tercera=palabra('tres',p.nodes[0].id),cuarta=punto('cuatro');
 a.pages[0].explicaciones.push(tercera);
 b.pages[0].explicaciones.push(cuarta);
 a.pages[0].explanation='Respuesta general';
 b.pages[0].nodes[1].dx=125;
 x.save(a);
 assert.equal(y.save(b).conflicts,0);
 const guardado=leerTrabajo(JSON.parse(valor)),[q]=guardado.pages;
 assert.deepEqual(q.explicaciones,[primera,segunda,tercera,cuarta]);
 assert.equal(q.explanation,'Respuesta general');
 assert.equal(q.nodes[1].dx,125);
 assert.doesNotMatch(JSON.stringify(snapshot(guardado)),/privado|Respuesta general/);
});

test('la primera explicación sigue al tema nuevo unificado y borrar la última respeta otras ediciones',()=>{
 const {a,b,unir}=editores(page('Centro'));
 const x=makeNode(a,a.nodes[0],'Tema'),y=makeNode(b,b.nodes[0],'Tema');
 a.explicaciones=[palabra('uno',x.id)];
 b.explicaciones=[punto('dos')];
 const {book,conflicts}=unir();
 assert.equal(conflicts,0);
 const [q]=readBook(book).pages;
 assert.equal(q.nodes.length,2);
 assert.deepEqual(q.explicaciones,[punto('dos'),palabra('uno',y.id)]);
 const copia=editores(q);
 delete copia.a.explicaciones;
 copia.b.nodes[1].note='Otra nota';
 for(const lados of [[copia.a,copia.b],[copia.b,copia.a]]){
  const {book,conflicts}=copia.unir(...lados);
  assert.equal(conflicts,0);
  assert.ok(!('explicaciones' in book.pages[0]));
  assert.equal(book.pages[0].nodes[1].note,'Otra nota');
 }
});

test('si hay dos textos para un lugar o la palabra desaparece o es ambigua se conservan ambas versiones',()=>{
 for(const caso of ['edición','borrado','palabra borrada','altas simultáneas','homónimos']){
  const p=page('Centro'),x=makeNode(p,p.nodes[0],'Tema');
  if(['edición','borrado'].includes(caso))p.explicaciones=[punto('uno')];
  const {a,b,unir}=editores(p);
  if(p.explicaciones){
   a.explicaciones[0].texto='Local';
   if(caso==='edición')b.explicaciones[0].texto='Otra';
   else delete b.explicaciones;
  }else if(caso==='homónimos'){
   a.explicaciones=[palabra('uno',makeNode(a,a.nodes[1],'Nuevo').id)];
   for(let i=0;i<2;i++)makeNode(b,b.nodes[1],'Nuevo');
  }else{
   a.explicaciones=[palabra('uno',x.id)];
   if(caso==='palabra borrada')removeBranch(b,x.id);
   else b.explicaciones=[palabra('dos',x.id,'Otro dictado')];
  }
  for(const [l,r] of [[a,b],[b,a]]){
   const {book,conflicts}=unir(l,r);
   assert.equal(conflicts,1,caso);
   assert.notEqual(book.current,p.id);
   assert.deepEqual(readBook(book).pages,libro(r,{...l,id:book.current}).pages,caso);
  }
 }
});

test('las explicaciones distinguen copias y se pueden importar y recuperar sin exponer el texto en el resumen',()=>{
 const p=fichaNueva('ascaris-lumbricoides-huevo');
 const q={...p,id:uid(),explicaciones:[palabra('uno',p.nodes[1].id)]};
 const r={...q,id:uid(),explicaciones:[...q.explicaciones,punto('dos')]};
 const b=libro(p,q,r);
 assert.equal(indiceFichas(b.pages).get(p.personaje).id,r.id);
 assert.match(resumoVersao(q),/1 explicación/);
 assert.match(resumoVersao(r),/2 explicaciones/);
 assert.doesNotMatch(resumoVersao(r),/privado/);
 assert.equal(copiasIguais(b).size,0);
 assert.equal(copiasDaFicha(b).size,0);
 assert.deepEqual(importarPaginas(libro(p),b).novas.map(x=>x.explicaciones),[q.explicaciones,r.explicaciones]);
 const trabajo=leerTrabajo(guardadoLocal(leerTrabajo(b)));
 assert.ok(recuperarFicha(trabajo,trabajo.resguardos.find(x=>x.id===r.id)));
 assert.deepEqual(trabajo.pages[0].explicaciones,r.explicaciones);
});
