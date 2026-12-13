import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,readBook,copyPage,copyBranch} from '../dist/mapa-modelo.js';

const pixel='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
function exemplo(){
 const p=page('Revisão');
 p.explanation='Expliquei o primeiro tópico.\nAinda faltou uma palavra.';
 makeNode(p,rootOf(p),'Palavra-chave','Minha pista',{forgot:true,image:pixel});
 return p;
}
function restaurar(...pages){
 return readBook(JSON.parse(JSON.stringify({v:1,pages,current:pages[0].id}))).pages;
}

test('A explicação, a imagem e a marca de memória sobrevivem à exportação na página correta',()=>{
 const original=exemplo();
 const [p,outra]=restaurar(original,page('Página antiga sem campos de memória'));
 assert.equal(p.explanation,original.explanation);
 assert.equal(p.nodes[1].forgot,true);
 assert.equal(p.nodes[1].image,pixel);
 assert.equal(outra.explanation,'');
 assert.equal(rootOf(outra).forgot,false);
 assert.equal(rootOf(outra).image,'');
 p.nodes[1].forgot=false;
 p.nodes[1].image='';
 const [revisada]=restaurar(p);
 assert.equal(revisada.nodes[1].forgot,false);
 assert.equal(revisada.nodes[1].image,'');
});

test('A leitura descarta URLs externas, formatos inseguros e imagens acima do limite',()=>{
 for(const image of ['https://example.org/image.jpg','javascript:alert(1)','data:image/svg+xml;base64,PHN2Zy8+',
  'data:image/png;base64,!!!','data:image/jpeg;base64,'+'x'.repeat(100000),null,{url:pixel}]){
  const p=exemplo();
  Object.assign(p.nodes[1],{image,forgot:'false'});
  const [lida]=restaurar(p);
  assert.equal(lida.nodes[1].image,'');
  assert.equal(lida.nodes[1].forgot,false);
  assert.equal(lida.nodes[1].note,'Minha pista');
 }
});

test('Cópias preservam a ilustração e iniciam uma revisão independente',()=>{
 const p=exemplo(),antes=structuredClone(p),destino=page('Segunda página');
 const toda=copyPage(p,'Nova tentativa','all');
 const ramo=copyBranch(p,p.nodes[1].id,destino,rootOf(destino));
 assert.equal(toda.explanation,'');
 for(const n of [toda.nodes[1],ramo]){
  assert.notEqual(n.id,p.nodes[1].id);
  assert.equal(n.image,pixel);
  assert.ok(!n.forgot);
  n.image='';
  n.note='Alteração na cópia';
 }
 toda.explanation='Outra resposta';
 assert.deepEqual(p,antes);
});

test('A leitura rejeita explicações acima do limite sem truncá-las',()=>{
 const p=exemplo();
 p.explanation='x'.repeat(16000);
 assert.equal(restaurar(p)[0].explanation,p.explanation);
 p.explanation+='x';
 assert.throws(()=>restaurar(p));
});
