import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,readBook,copyPage,copyBranch,removeBranch} from '../dist/mapa-modelo.js';

const pixel='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
function restaurar(...pages){
 const book={v:1,current:pages[0].id,pages};
 return readBook(JSON.parse(JSON.stringify(book))).pages;
}
function exemplo(){
 const p=page('Estudo');
 const a=makeNode(p,rootOf(p),'Primeiro ramo','',{forgot:true,memorySide:1});
 const b=makeNode(p,a,'Resumo');
 const c=makeNode(p,rootOf(p),'Resumo');
 p.memoryDual=true;
 p.memorySplit=37.5;
 p.memory=[
  {id:'a',topic:a.id,side:0,text:'Primeira linha\nSegunda linha',w:76,h:145,image:''},
  {id:'b',topic:b.id,side:1,text:'',w:100,h:0,image:pixel},
  {id:'c',topic:c.id,side:1,text:'Outro ramo',w:60,h:120,image:''},
  {id:'d',topic:null,side:0,text:'Avulsa',w:100,h:0,image:''}
 ];
 return p;
}

test('As páginas antigas mantêm as bandeiras sem duplicar entradas na lista',()=>{
 const antiga={id:'mapa',avatar:'livre',links:[],nodes:[{id:'raiz',title:'Tema',note:'Trecho',parent:null,forgot:true}]};
 const [p]=restaurar(antiga);
 for(const atual of [p,page('Nova')]){
  assert.deepEqual(atual.memory,[]);
  assert.equal(atual.memorySplit,50);
  assert.equal(atual.memoryDual,false);
  assert.equal(rootOf(atual).memorySide,0);
 }
 assert.equal(rootOf(p).forgot,true);
});

test('A cópia de segurança mantém as duas colunas, imagens, tamanhos e ligações por ID',()=>{
 const original=exemplo();
 original.nodes[2].title='Nome alterado';
 const [p,outra]=restaurar(original,page('Outro estudo'));
 assert.deepEqual(p.memory,original.memory);
 assert.equal(p.memoryDual,true);
 assert.equal(p.memorySplit,37.5);
 assert.equal(p.nodes[1].memorySide,1);
 assert.equal(p.nodes[1].forgot,true);
 assert.equal(p.nodes[2].id,p.memory[1].topic);
 assert.deepEqual(outra.memory,[]);
});

test('Remover um ramo desliga suas anotações e conserva o restante da lista',()=>{
 const p=exemplo(),antes=structuredClone(p.memory);
 removeBranch(p,p.nodes[1].id);
 antes[0].topic=antes[1].topic=null;
 assert.deepEqual(p.memory,antes);
 assert.deepEqual(restaurar(p)[0].memory,antes);
});

test('Copiar páginas ou ramos inicia uma nova tentativa e mantém a anterior',()=>{
 const p=exemplo(),original=structuredClone(p);
 for(const mode of ['all','template','empty']){
  const copia=copyPage(p,'Outra tentativa',mode);
  assert.deepEqual(copia.memory,[]);
  assert.equal(copia.memoryDual,false);
  assert.equal(copia.memorySplit,50);
  assert.ok(copia.nodes.every(n=>!n.forgot&&n.memorySide===0));
 }
 const destino=page('Outro estudo');
 const ramo=copyBranch(p,p.nodes[1].id,destino,rootOf(destino));
 assert.equal(ramo.memorySide,0);
 assert.ok(!ramo.forgot);
 assert.deepEqual(destino.memory,[]);
 assert.deepEqual(p,original);
});

test('Ligações externas são removidas e dimensões e imagens são validadas ao importar',()=>{
 const a=exemplo(),b=page('Outra');
 a.memorySplit=200;a.memoryDual='false';a.nodes[1].memorySide='1';
 Object.assign(a.memory[0],{topic:rootOf(b).id,side:2,w:-30,h:10000,image:'https://example.org/foto.png'});
 Object.assign(a.memory[1],{w:305,h:12,image:'data:image/svg+xml;base64,QQ=='});
 a.memory[2]={id:'resto',text:'Texto',topic:'a',w:'30%',h:'auto'};
 const [p]=restaurar(a,b);
 assert.equal(p.memorySplit,85);
 assert.equal(p.memoryDual,false);
 assert.equal(p.nodes[1].memorySide,0);
 assert.deepEqual(p.memory[0],{...a.memory[0],topic:null,side:0,w:25,h:1200,image:''});
 assert.deepEqual(p.memory[1],{...a.memory[1],w:100,h:38,image:''});
 assert.deepEqual(p.memory[2],{id:'resto',topic:null,side:0,text:'Texto',w:100,h:0,image:''});
});

test('Textos longos são preservados até o limite e dados inválidos não são importados parcialmente',()=>{
 const p=exemplo();
 p.memory[0].text='x'.repeat(16000);
 assert.equal(restaurar(p)[0].memory[0].text,p.memory[0].text);
 for(const change of [
  a=>a.memory[0].text+='x',a=>a.memory[0].text={},a=>a.memory={},
  a=>a.memory.push(null),a=>a.memory.push(a.memory[0]),a=>a.memory[0].id=rootOf(a).id,
  a=>a.memory[0].id='"><b>'
 ]){
  const invalida=structuredClone(p);
  change(invalida);
  assert.throws(()=>restaurar(invalida),/Arquivo de mapa inválido/);
 }
});

test('A revisão associa as duas listas pelo ID do tópico sem enviar a imagem',async()=>{
 const {prepararRevisao}=await import('../dist/mapa-revisao.js');
 const p=exemplo();
 const {text}=prepararRevisao({page:p});
 assert.ok(text.includes('[2] Primeira linha'));
 assert.ok(text.includes('[4] Outro ramo'));
 assert.ok(text.includes('Avulsa'));
 assert.ok(!text.includes('data:image'));
});
