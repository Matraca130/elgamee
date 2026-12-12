import test from 'node:test';
import assert from 'node:assert/strict';
import {initial} from '../dist/mapa-exemplos.js';
import {page,makeNode,copyPage,readBook,uid} from '../dist/mapa-modelo.js';
import {freshStudy,startStudy} from '../dist/mapa-tempo-modelo.js';
import {importarPaginas,copiasIguais,outrasPosicoes} from '../dist/mapa-unificar.js';
import {mergeBooks} from '../dist/mapa-sync.js';
import {fichaNueva} from '../dist/mapa-estudio.js';

const book=(...pages)=>({v:1,current:pages[0].id,pages});
const copy=p=>({...structuredClone(p),id:uid()});

test('Reimportar o livro, mesmo com outros IDs de página, não adiciona abas ou modifica a origem',()=>{
 const b=initial(),c=structuredClone(b);
 const nova=page('Tema'),arquivo=book(...b.pages.map(copy),nova,copy(nova));
 const salvo=structuredClone(arquivo);
 const {novas,ignoradas}=importarPaginas(b,arquivo);
 assert.equal(ignoradas,4);
 assert.equal(novas.length,1);
 assert.notEqual(novas[0].id,nova.id);
 assert.deepEqual(b,c);
 assert.deepEqual(arquivo,salvo);
 b.pages.push(...novas);
 assert.deepEqual(importarPaginas(b,arquivo),{novas:[],ignoradas:5});
});

test('Um mesmo título, cópias voluntárias e versões com mudanças reais não são duplicações',()=>{
 const p=fichaNueva('influenza-a'),b=book(p);
 const outras=[page('Influenza A'),copyPage(p,'Influenza A','all')];
 for(const alterar of [
  q=>q.nodes[1].note='Rever',q=>q.nodes[1].completo=true,q=>q.nodes[1].pulse=true,
  q=>q.nodes[1].forgot=true,q=>q.nodes[1].dx=9,q=>q.nodes[1].image='data:image/webp;base64,QUJD',
  q=>q.memory.push({id:uid(),text:'Lembrar',topic:q.nodes[1].id}),
  q=>q.explanation='Tentativa',q=>q.study=freshStudy(),q=>q.links.push({a:q.nodes[1].id,b:q.nodes[2].id})
 ]){
  const outra=copy(p);alterar(outra);outras.push(outra);
 }
 assert.equal(importarPaginas(b,book(...outras)).novas.length,outras.length);
 assert.equal(copiasIguais(book(p,...outras)).size,0);
 const x=page('Teste');makeNode(x,x.nodes[0],'Palavra');
 assert.equal(copiasIguais(book(x,copyPage(x,'Teste','all'))).size,0);
});

test('Exemplos de dois aparelhos se alinham por conteúdo completo, preservando a página aberta',()=>{
 const a=readBook(initial()),b=readBook(initial());
 a.current=a.pages[2].id;
 const merged=mergeBooks({},a,b,uid).book;
 assert.equal(merged.current,b.pages[2].id);
 assert.equal(importarPaginas(a,b).novas.length,0);
 a.pages[0].nodes[1].note='Mudança';
 assert.equal(mergeBooks({},a,b,uid).book.pages.length,4);
 assert.equal(importarPaginas(a,b).novas.length,1);
 assert.equal(mergeBooks({},a,b,uid,{},id=>id===a.current).book.pages.length,5);
});

test('Limpeza preserva a aba ativa, rascunhos locais e sessões em andamento',()=>{
 const p=page('Página'),q=copy(p),r=copy(p),s=copy(p);
 const b=book(p,q,r,s);
 b.current=r.id;
 assert.deepEqual([...copiasIguais(b,id=>id===s.id)],[p.id,q.id]);
 const rec=page('Cronômetro');rec.study=freshStudy();startStudy(rec.study,{},1000);
 assert.equal(copiasIguais(book(rec,copy(rec))).size,0);
 const data=book(rec),base=initial(),result=importarPaginas(base,data,2000);
 assert.equal(result.novas[0].study.session.at,null);
 assert.equal(rec.study.session.at,1000);
});

test('A limpeza automática não remove cópias preexistentes do usuário e não associa fichas por título',()=>{
 const a=page('Página'),b=copy(a),c=page('Página');
 const local=readBook(book(a,b)),remote=readBook(book(c));
 assert.equal(mergeBooks({},local,remote,uid).book.pages.length,3);
 assert.equal(mergeBooks({},local,local,uid).book.pages.length,2);
 assert.equal(mergeBooks({},local,readBook(book(copy(a))),uid).book.pages.length,2);
});

test('A revisão manual de posições conserva a ficha aberta e protege conteúdo, histórico e conversas',()=>{
 const p=fichaNueva('ascaris-lumbricoides-huevo'),q=copy(p);
 q.nodes[1].dx=18;
 const nota=copy(q),marca=copy(q),outra=copy(q),conversa=copy(q),tempo=copy(q);
 nota.nodes[1].note='Rever';
 marca.nodes[3].completo=true;
 outra.personaje='ascaris-lumbricoides-adulto';
 tempo.study=freshStudy();
 const b=book(p,q,nota,marca,outra,conversa,tempo),antes=structuredClone(b);
 const protegida=id=>id===conversa.id;
 assert.deepEqual([...outrasPosicoes(b,protegida)],[q.id]);
 assert.deepEqual(b,antes);
 b.current=q.id;
 assert.deepEqual([...outrasPosicoes(b,protegida)],[p.id]);
 q.study=freshStudy();startStudy(q.study,{},1000);
 p.study=structuredClone(q.study);
 assert.equal(outrasPosicoes(b).size,0);
});
