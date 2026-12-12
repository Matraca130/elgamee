import test from 'node:test';
import assert from 'node:assert/strict';
import {retomada,localizarFicha} from '../dist/mapa-retomar.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {page,readBook} from '../dist/mapa-modelo.js';

function estado(){
 const gripe=fichaNueva('influenza-c'),ovo=fichaNueva('ascaris-lumbricoides-huevo');
 const adulto=fichaNueva('ascaris-lumbricoides-adulto');
 const book=readBook({v:1,pages:[gripe,ovo,adulto],current:gripe.id});
 const dados=new Map();
 const storage={getItem:k=>dados.get(k)??null,setItem:(k,v)=>dados.set(k,v)};
 return {gripe,ovo,adulto,book,storage,dados};
}

test('A última ficha permanece mesmo quando uma aba antiga regrava o livro em Influenza C',()=>{
 const {book,gripe,ovo,storage,dados}=estado();
 const antiga=retomada(storage),nova=retomada(storage);
 nova.escolher(ovo);
 antiga.receber(gripe.id,book);
 assert.equal(antiga.emUso(),true);
 assert.equal(retomada(storage).abrir(book).id,ovo.id);
 assert.equal(book.current,gripe.id);
 assert.deepEqual(JSON.parse([...dados.values()][0]),{id:ovo.id,personaje:ovo.personaje});
});
test('Uma ficha aberta por link tem preferência sobre a ficha anterior e fica marcada',()=>{
 const {book,gripe,ovo,storage}=estado();
 retomada(storage).escolher(ovo);
 const r=retomada(storage);
 assert.equal(r.abrir(book,gripe.personaje).id,gripe.id);
 assert.equal(r.emUso(),true);
 assert.equal(retomada(storage).abrir(book).id,gripe.id);
});
test('O ID exato distingue versões e etapas. Mudanças de ID só são resolvidas sem ambiguidade',()=>{
 const {book,ovo,adulto}=estado();
 const outra={...ovo,id:'versao'};
 book.pages.push(outra);
 assert.equal(localizarFicha(book,ovo).id,ovo.id);
 book.pages=book.pages.filter(p=>p.id!==ovo.id);
 assert.equal(localizarFicha(book,ovo).id,outra.id);
 book.pages.push({...outra,id:'terceira'});
 assert.equal(localizarFicha(book,ovo),undefined);
 assert.equal(localizarFicha(book,adulto).id,adulto.id);
 assert.equal(localizarFicha(book,page('Influenza C')),undefined);
});
test('Uma nova revisão aceita fica disponível na próxima abertura e uma resposta atrasada não a substitui',()=>{
 const {book,gripe,ovo,adulto,storage}=estado();
 retomada(storage).escolher(gripe);
 const a=retomada(storage),b=retomada(storage);
 a.receber(gripe.id,{...book,current:ovo.id});
 b.receber(gripe.id,{...book,current:adulto.id});
 assert.equal(retomada(storage).abrir(book).id,ovo.id);
});
test('Marcador ilegível, inexistente ou indisponível mantém o livro utilizável',()=>{
 const {book,gripe}=estado(),antes=structuredClone(book);
 for(const getItem of [()=>'{',()=>null,()=>{throw Error('storage')}]){
  const r=retomada({getItem,setItem:()=>{throw Error('storage')}});
  assert.equal(r.abrir(book),undefined);
  r.escolher(gripe);
 }
 assert.deepEqual(book,antes);
});
