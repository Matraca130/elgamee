import test from 'node:test';
import assert from 'node:assert/strict';
import {copyPage,makeNode,mapaLibre,page,readBook,rootOf,uid} from '../dist/mapa-modelo.js';
import {fichaNueva,indiceFichas} from '../dist/mapa-estudio.js';
import {guardadoLocal,leerTrabajo} from '../dist/mapa-versoes.js';
import {controleAbas} from '../dist/mapa-abas.js';
import {copiasIguais,importarPaginas} from '../dist/mapa-unificar.js';
import {createMapSync,mergeBooks,snapshot} from '../dist/mapa-sync.js';

const libro=(...pages)=>({v:1,current:pages[0].id,pages});
const recargar=b=>leerTrabajo(JSON.parse(JSON.stringify(guardadoLocal(b))));

test('El mapa libre empieza con el tema central y no hereda la ficha ni su progreso',()=>{
 const ficha=fichaNueva('influenza-a'),titulo=rootOf(ficha).title;
 ficha.nodes[1].completo=true;
 const p=mapaLibre(titulo),q=copyPage(ficha,titulo,'empty');
 for(const mapa of [p,q]){
  assert.equal(mapa.libre,true);
  assert.equal(mapa.personaje,undefined);
  assert.equal(mapa.avatar,'livre');
  assert.equal(mapa.nodes.length,1);
  assert.equal(rootOf(mapa).title,titulo);
  assert.deepEqual([mapa.links,mapa.memory],[[],[]]);
 }
 assert.notEqual(p.id,q.id);
 assert.notEqual(rootOf(p).id,rootOf(q).id);
 makeNode(p,rootOf(p),'Idea propia');
 const b=recargar(libro(p,ficha,q,page(titulo)));
 assert.deepEqual(b.pages.filter(x=>x.libre).map(x=>x.id),[p.id,q.id]);
 assert.equal(b.current,p.id);
 assert.equal(b.pages[0].nodes[1].title,'Idea propia');
 assert.equal(indiceFichas(b.pages).get('influenza-a').id,ficha.id);
 assert.equal(b.pages[1].nodes[1].completo,true);
 assert.equal(b.pages[2].nodes.length,1);
 for(const mode of ['template','all'])assert.equal(copyPage(p,titulo,mode).libre,true);
 assert.equal(readBook(libro({...ficha,libre:true})).pages[0].libre,undefined);
});

test('Mapas libres con títulos y contenido iguales conservan su identidad al sincronizar y restaurar',()=>{
 const a=mapaLibre('Chagas'),b={...structuredClone(a),id:uid()};
 const unidos=mergeBooks({},readBook(libro(a)),readBook(libro(b)),uid).book;
 assert.deepEqual(unidos.pages.map(p=>p.id),[a.id,b.id]);
 assert.equal(copiasIguais(unidos).size,0);
 const destino=libro(page('Otro tema')),importados=importarPaginas(destino,unidos);
 assert.deepEqual(importados.novas.map(p=>p.id),[a.id,b.id]);
 destino.pages.push(...importados.novas);
 assert.equal(importarPaginas(destino,unidos).ignoradas,2);
 makeNode(destino.pages[1],rootOf(destino.pages[1]),'Cambio local');
 const cambios=importarPaginas(destino,unidos);
 assert.equal(cambios.novas.length,1);
 assert.notEqual(cambios.novas[0].id,a.id);
 destino.pages.push(...cambios.novas);
 assert.equal(importarPaginas(recargar(destino),unidos).ignoradas,2);
});

test('Las versiones incompatibles de una misma página siguen siendo mapas libres',()=>{
 const base=readBook(libro(mapaLibre('Inicio'))),local=structuredClone(base),remoto=structuredClone(base);
 rootOf(local.pages[0]).title='Edición local';
 rootOf(remoto.pages[0]).title='Edición remota';
 const s=snapshot(base),r=mergeBooks(s.base,local,remoto,uid,s.parts);
 assert.equal(r.conflicts,1);
 assert.deepEqual(recargar(r.book).pages.map(p=>[p.libre,rootOf(p).title]),[[true,'Edición remota'],[true,'Edición local']]);
});

test('Sin cuenta se puede volver a abrir el mapa y no se intenta un envío anónimo',async t=>{
 const key='atlas-viral-mapas-1',datos=new Map();
 const storage={getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v)};
 const p=mapaLibre('Música'),b=libro(p),estados=[],metodos=[];
 const abas=controleAbas({key,storage});
 const sync=createMapSync({getBook:()=>b,readBook,uid,hadLocal:true,
  status:(modo,mensaje)=>estados.push([modo,mensaje]),
  fetchImpl:async(url,op)=>{metodos.push(op.method||'GET');return new Response(null,{status:401})}});
 t.after(()=>sync.stop());
 abas.save(guardadoLocal(b));
 await sync.syncNow();
 makeNode(p,rootOf(p),'Acordes');
 abas.save(guardadoLocal(b));sync.changed();
 await sync.syncNow();
 const guardado=leerTrabajo(JSON.parse(storage.getItem(key)));
 assert.equal(guardado.current,p.id);
 assert.equal(guardado.pages[0].libre,true);
 assert.equal(guardado.pages[0].nodes[1].title,'Acordes');
 assert.deepEqual(metodos,['GET','GET']);
 assert.deepEqual(estados,[['signin','Salvo neste navegador']]);
});
