import assert from 'node:assert/strict';
import test from 'node:test';
import {appearance,coresDoMapa} from '../dist/mapa-efeitos.js';
import {colors,makeNode,page,readBook,rootOf} from '../dist/mapa-modelo.js';
import {iniciarRascunho,projetarRascunho,confirmarRascunho} from '../dist/mapa-rascunho.js';
import {reagrupar} from '../dist/mapa-reagrupar-modelo.js';

test('preferências antigas mantêm as cores por ramo e cada modo sobrevive à reabertura',()=>{
 const antigo={palette:'pastel',shape:'card',flow:false,stars:false};
 for(const colorMode of [undefined,null,'outro',['level']]){
  assert.equal(appearance({...antigo,colorMode}).colorMode,'branch');
 }
 for(const colorMode of ['branch','keywords','level']){
  const salvo=appearance({...antigo,colorMode});
  assert.deepEqual(appearance(JSON.parse(JSON.stringify(salvo))),{...antigo,colorMode,motion:true,orbit:true});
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
  const indices=modo=>{
   const cores=coresDoMapa(nodes,modo);
   return nodes.map(n=>cores.get(n.id));
  };
  assert.deepEqual(indices('keywords'),[7,3,4,1,1,2]);
  assert.deepEqual(indices('level'),[7,0,0,1,1,2]);
  assert.deepEqual(indices('branch'),[7,3,4,5,4,5]);
 }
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
