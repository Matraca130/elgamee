import assert from 'node:assert/strict';
import test from 'node:test';
import {alternarEsencial,tamanoVisible} from '../dist/mapa-tamano.js';
import {initial} from '../dist/mapa-exemplos.js';
import {readBook,copyPage,copyBranch,rootOf,colors} from '../dist/mapa-modelo.js';
import {appearance,activeEffects,palettes,branchLight,marcaEssencial} from '../dist/mapa-efeitos.js';

test('os formatos e paletas têm valores válidos, inclusive com uma preferência antiga',()=>{
 const base=appearance();
 assert.equal(base.palette,'neon');
 assert.equal(base.shape,'pill');
 for(const v of [null,{},true,{palette:'constructor',shape:'constructor'},{palette:['classic']}])assert.deepEqual(appearance(v),base);
 for(const [palette,{tones}] of Object.entries(palettes)){
  assert.equal(appearance({palette}).palette,palette);
  assert.equal(tones.length,colors.length);
  assert.equal(new Set(tones).size,colors.length);
  for(const tone of tones)assert.match(tone,/^#[a-f0-9]{6}$/i);
 }
});

test('o tamanho das galáxias aceita apenas os passos do controle e começa em 100% nos mapas antigos',()=>{
 for(let tamanhoGalaxias=80;tamanhoGalaxias<=150;tamanhoGalaxias+=5){
  assert.equal(appearance({tamanhoGalaxias}).tamanhoGalaxias,tamanhoGalaxias);
 }
 for(const tamanhoGalaxias of [undefined,null,75,81,112.5,155,'125',[120],Infinity]){
  assert.equal(appearance({tamanhoGalaxias}).tamanhoGalaxias,100);
 }
});

test('pausa e movimento reduzido suspendem as camadas sem apagar a seleção',()=>{
 const saved=appearance({palette:'pastel',shape:'card',orbit:false});
 const off={active:false,flow:false,orbit:false,stars:false};
 assert.deepEqual(activeEffects(saved,true),off);
 assert.deepEqual(activeEffects({...saved,motion:false},false),off);
 const reopened=appearance(JSON.parse(JSON.stringify(saved)));
 assert.deepEqual(activeEffects(reopened,false),{active:true,flow:true,orbit:false,stars:true});
 assert.equal(reopened.palette,'pastel');
 assert.equal(reopened.shape,'card');
});

test('cada luz percorre a curva original e o número de luzes fica limitado em mapas grandes',()=>{
 const path='M0 4 C10 23 70 23 119 41';
 for(const [primary,limit] of [[true,10],[false,8]]){
  const all=Array.from({length:500},(_,i)=>branchLight(path,colors[i%8],i,primary)).filter(Boolean);
  assert.equal(all.length,limit);
  assert.ok(all.every(x=>x.includes(path)&&x.includes('--map-phase')));
  assert.notEqual(all[0],all[1]);
 }
});

test('apenas os tópicos destacados levam o brilho na cópia, exportação e sincronização',()=>{
 const book=initial(),first=book.pages[0];
 const old=readBook(book);
 assert.ok(!Object.hasOwn(old.pages[0].nodes[1],'pulse'));
 first.nodes[1].pulse=true;
 first.nodes[2].pulse='true';
 first.nodes[3].pulse=false;
 const restored=readBook(JSON.parse(JSON.stringify(book))).pages[0];
 assert.deepEqual(restored.nodes.filter(n=>n.pulse).map(n=>n.id),[first.nodes[1].id]);
 assert.equal(restored.nodes[1].color,old.pages[0].nodes[1].color);
 for(const mode of ['all','template'])assert.equal(copyPage(restored,'Duplicado',mode).nodes[1].pulse,true);
 const empty=copyPage(restored,'Vazio','empty');
 assert.equal(copyBranch(restored,restored.nodes[1].id,empty,rootOf(empty)).pulse,true);
 delete first.nodes[1].pulse;
 assert.deepEqual(readBook(book),old);
});

test('estrela e Memória ficam na mesma palavra e podem sair separadamente após reabrir o mapa',()=>{
 for(const [primeira,segunda] of [['pulse','forgot'],['forgot','pulse']]){
  const book=initial(),p=book.pages[0],n=p.nodes[1],cor=n.color;
  n[primeira]=true;
  n[segunda]=true;
  const ler=livro=>readBook(JSON.parse(JSON.stringify(livro)));
  const reaberto=ler(book);
  const palavra=livro=>livro.pages[0].nodes.find(t=>t.id===n.id);
  const marcada=palavra(reaberto);
  assert.ok(marcada.pulse&&marcada.forgot);
  assert.equal(marcada.color,cor);
  delete marcada[primeira];
  const restante=palavra(ler(reaberto));
  assert.ok(!restante[primeira]&&restante[segunda]);
  assert.equal(restante.color,cor);
 }
});

test('o planeta acompanha apenas a estrela e deixa a palavra e os botões acessíveis',()=>{
 for(const forgot of [true,false]){
  const n={title:'larvas',forgot};
  assert.equal(marcaEssencial(n),'');
  alternarEsencial([n]);
  const detalhe=marcaEssencial(n);
  assert.equal(tamanoVisible(n),160);
  assert.match(detalhe,/class="pulse-space" aria-hidden="true"/);
  assert.match(detalhe,/class="pulse-orbit"/);
  assert.equal(detalhe.match(/class="pulse-star"/g)?.length,1);
  assert.doesNotMatch(detalhe,/larvas|tabindex|<button/);
  alternarEsencial([n]);
  assert.equal(marcaEssencial(n),'');
  assert.equal(tamanoVisible(n),100);
  assert.equal(n.forgot,forgot);
 }
});
