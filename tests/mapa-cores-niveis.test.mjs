import assert from 'node:assert/strict';
import test from 'node:test';
import {appearance,coresDoMapa,corDoNivel,corAutomatica,niveisDoMapa,tamanhoBase,escalaDoTitulo} from '../dist/mapa-efeitos.js';
import {colors,makeNode,page,readBook,rootOf} from '../dist/mapa-modelo.js';
import {iniciarRascunho,projetarRascunho,confirmarRascunho} from '../dist/mapa-rascunho.js';
import {tamanoVisible,alternarEsencial} from '../dist/mapa-tamano.js';
import {reagrupar} from '../dist/mapa-reagrupar-modelo.js';

const tamanhosPadrao={uniform:18,theme:24,word:20,detail:16};
const modos=['branch','keywords','level','single','scale','tones'];

test('preferências antigas mantêm as cores por ramo e cada modo sobrevive à reabertura',()=>{
 const antigo={palette:'pastel',shape:'card',flow:false,stars:false};
 for(const colorMode of [undefined,null,'outro',['level']]){
  assert.equal(appearance({...antigo,colorMode}).colorMode,'branch');
 }
 for(const colorMode of modos){
  const salvo=appearance({...antigo,colorMode});
  assert.deepEqual(appearance(JSON.parse(JSON.stringify(salvo))),{
   ...antigo,colorMode,motion:true,cosmos:true,orbit:true,universo:true,luz:'escuro',tamanhoGalaxias:100,baseColor:0,sizeMode:'original',sizes:tamanhosPadrao
  });
 }
});

test('os tamanhos são independentes das cores e preservam os limites de 14 e 32 px',()=>{
 const sizes={uniform:22,theme:32,word:19,detail:14};
 for(const sizeMode of ['original','uniform','level']){
  for(const colorMode of modos){
   const preferencias={colorMode,baseColor:7,sizeMode,sizes};
   const salvo=appearance(preferencias);
   assert.deepEqual(appearance(JSON.parse(JSON.stringify(salvo))),{...appearance(),...preferencias});
  }
 }
 const parcial=appearance({sizes:{word:27}});
 assert.deepEqual(parcial.sizes,{...tamanhosPadrao,word:27});
 parcial.sizes.detail=29;
 assert.deepEqual(appearance().sizes,tamanhosPadrao);
});

test('preferências inválidas não injetam valores arbitrários nas cores ou nos tamanhos',()=>{
 for(const valor of ['constructor','__proto__',['level'],null,-1,2.5,8,13,17.5,33,Infinity,'17px;display:none']){
  const sizes=Object.fromEntries(Object.keys(tamanhosPadrao).map(k=>[k,valor]));
  const op=appearance({colorMode:valor,sizeMode:valor,baseColor:valor,sizes});
  assert.equal(op.colorMode,'branch');
  assert.equal(op.sizeMode,'original');
  assert.ok(Number.isInteger(op.baseColor)&&op.baseColor>=0&&op.baseColor<colors.length);
  for(const k of Object.keys(tamanhosPadrao))assert.ok(Number.isInteger(op.sizes[k])&&op.sizes[k]>=14&&op.sizes[k]<=32);
 }
});

test('o centro conserva o tamanho e os níveis depois da primeira palavra usam o tamanho de detalhes',()=>{
 const p=page('Centro');
 let pai=rootOf(p);
 for(const titulo of ['Tema','Palavra','Detalhe','Outro detalhe'])pai=makeNode(p,pai,titulo);
 const niveis=niveisDoMapa(p.nodes);
 const tamanhos=sizeMode=>{
  const state=appearance({sizeMode,sizes:{uniform:22,theme:28,word:21,detail:15}});
  return p.nodes.map(n=>tamanhoBase(state,niveis.get(n.id)));
 };
 assert.deepEqual(tamanhos('original'),[0,0,0,0,0]);
 assert.deepEqual(tamanhos('uniform'),[0,22,22,22,22]);
 assert.deepEqual(tamanhos('level'),[0,28,21,15,15]);
});

test('o lápis só permite mudar cores manuais que o modo atual exibe',()=>{
 for(const modo of modos){
  assert.equal(corAutomatica(modo,true),['single','scale','level'].includes(modo));
  assert.equal(corAutomatica(modo,false),modo!=='branch');
 }
});

test('as cores de temas e palavras seguem o modo sem alterar as escolhas manuais',()=>{
 const p=page('Ascaris'),raiz=rootOf(p);
 raiz.color=7;
 const a=makeNode(p,raiz,'Morfologia','',{color:3}),b=makeNode(p,raiz,'Patogenia','',{color:4});
 const palavra=makeNode(p,a,'Ovo','',{color:5});
 makeNode(p,b,'Efeito');
 makeNode(p,palavra,'Forma');
 const original=structuredClone(p);
 const reaberto=readBook(JSON.parse(JSON.stringify({v:1,current:p.id,pages:[p]}))).pages[0];
 for(const {nodes} of [p,reaberto]){
  const indices=(modo,baseColor)=>{
   const cores=coresDoMapa(nodes,modo,baseColor);
   return nodes.map(n=>cores.get(n.id));
  };
  assert.deepEqual(indices('keywords'),[7,3,4,1,1,2]);
  assert.deepEqual(indices('keywords',6),[7,3,4,1,1,2]);
  assert.deepEqual(indices('level'),[7,0,0,1,1,2]);
  assert.deepEqual(indices('level',6),[7,6,6,7,7,0]);
  assert.deepEqual(indices('tones',6),[7,3,4,3,4,3]);
  for(const modo of ['single','scale'])assert.deepEqual(indices(modo,6),[7,6,6,6,6,6]);
  assert.deepEqual(indices('branch'),[7,3,4,5,4,5]);
 }
 assert.deepEqual(p,original);
});

test('as tonalidades variam com a profundidade sem perder a referência à paleta',()=>{
 for(const modo of ['single','scale','tones']){
  const tons=[1,2,3].map(nivel=>corDoNivel(4,modo,nivel));
  for(const tom of [...tons,corDoNivel(4,modo,150)]){
   assert.match(tom,/var\(--map-color-4\b/);
   assert.doesNotMatch(tom,/NaN|undefined|Infinity/);
  }
  assert.equal(new Set(tons).size,modo==='single'?1:3);
  assert.equal(corDoNivel(4,modo,0),corDoNivel(4,'branch',0));
 }
});

test('os tons acompanham o tema do rascunho e mudam de família ao mover uma subárvore',()=>{
 const p=page('Mapa'),raiz=rootOf(p);
 const a=makeNode(p,raiz,'Morfologia','',{color:2});
 const b=makeNode(p,raiz,'Patogenia','',{color:6});
 const palavra=makeNode(p,a,'Ovo','',{color:4,pulse:true,forgot:true});
 p.links.push({a:b.id,b:palavra.id});
 const rascunho=iniciarRascunho(p,palavra),vista=projetarRascunho(p,rascunho);
 assert.equal(coresDoMapa(vista.nodes,'tones').get(rascunho.node.id),2);
 assert.equal(p.nodes.length,4);
 const detalhe=confirmarRascunho(p,rascunho,'Forma');
 const indices=modo=>{
  const cores=coresDoMapa(p.nodes,modo);
  return [palavra,detalhe].map(n=>cores.get(n.id));
 };
 assert.deepEqual(indices('tones'),[2,2]);
 reagrupar(p,[palavra.id],{destino:b.id});
 b.collapsed=true;
 const original=structuredClone(p);
 assert.deepEqual(indices('tones'),[6,6]);
 assert.deepEqual(indices('branch'),[4,4]);
 assert.deepEqual(p,original);
});

test('um rascunho já recebe a cor do nível e mover a palavra atualiza seus descendentes',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Tema'),destino=makeNode(p,tema,'Destino');
 const rascunho=iniciarRascunho(p,tema),vista=projetarRascunho(p,rascunho);
 for(const modo of ['level','keywords'])assert.equal(coresDoMapa(vista.nodes,modo).get(rascunho.node.id),1);
 assert.equal(p.nodes.length,3);
 const palavra=confirmarRascunho(p,rascunho,'Palavra'),filho=makeNode(p,palavra,'Detalhe');
 const conferir=(a,b)=>{
  for(const modo of ['level','keywords']){
   const cores=coresDoMapa(p.nodes,modo);
   assert.deepEqual([cores.get(palavra.id),cores.get(filho.id)],[a,b]);
  }
 };
 conferir(1,2);
 palavra.title='Outro nome';
 reagrupar(p,[palavra.id],{destino:destino.id});
 conferir(2,3);
});

test('a paleta reinicia após a última cor em ramos profundos',()=>{
 const p=page('Mapa');
 let n=rootOf(p);
 for(let i=0;i<=colors.length+1;i++)n=makeNode(p,n,String(i));
 for(const modo of ['level','keywords']){
  const cores=coresDoMapa(p.nodes,modo);
  assert.deepEqual(p.nodes.slice(-3).map(n=>cores.get(n.id)),[colors.length-1,0,1]);
 }
});

test('a estrela amplia o tamanho do nível e devolve a escala manual ao sair',()=>{
 const n={textSize:110};
 const comBase=base=>escalaDoTitulo(base,tamanoVisible(n));
 assert.equal(comBase(0).valor,'110%');
 const antes=comBase(20);
 assert.equal(antes.valor,'1.375rem');
 alternarEsencial([n]);
 assert.equal(comBase(20).valor,'2rem');
 assert.equal(comBase(0).valor,'160%');
 alternarEsencial([n]);
 assert.deepEqual(comBase(20),antes);
 assert.deepEqual(n,{textSize:110});
});
