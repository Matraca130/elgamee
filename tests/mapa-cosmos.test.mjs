import test from 'node:test';
import assert from 'node:assert/strict';
import {movimentoMapa} from '../dist/mapa-movimento.js';
import {perfilCeleste} from '../dist/mapa-cosmos.js';

test('cada ID produz uma transição repetível, com trajetórias e ritmos diferentes',()=>{
 const perfis=Array.from({length:100},(_,i)=>perfilCeleste('palavra-'+i,'palavra',false));
 assert.deepEqual(perfis[0],perfilCeleste('palavra-0','palavra',false));
 assert.equal(new Set(perfis.map(p=>JSON.stringify(p.pontos))).size,100);
 assert.equal(new Set(perfis.map(p=>p.modo)).size,3);
 for(const p of perfis){
  assert.ok(p.tempo>=645&&p.tempo<755);
  assert.ok(p.pontos.every(q=>Math.abs(q.y)>=.78));
 }
});

function tela(t){
 const elemento=()=>({
  style:{setProperty(k,v){this[k]=v},getPropertyValue:()=>'#55ffee'},
  attrs:{},children:[],classList:{contains:()=>false},querySelector:()=>null,
  append(el){el.pai=this;this.children.push(el)},remove(){this.pai.children=this.pai.children.filter(v=>v!==this)},
  setAttribute(k,v){this.attrs[k]=v},animate(){return this.fx={cancel(){}}}
 });
 const restore={document:globalThis.document,MutationObserver:globalThis.MutationObserver};
 t.after(()=>{for(const [k,v] of Object.entries(restore))if(v===undefined)delete globalThis[k];else globalThis[k]=v});
 globalThis.document={createElement:elemento,createElementNS:elemento};
 globalThis.MutationObserver=class{observe(){}};
 const cosmos=elemento(),poeira=elemento();
 const board={querySelector:k=>k==='#cosmos'?cosmos:poeira,classList:{contains:k=>['fx-active','fx-cosmos'].includes(k)}};
 const mov=movimentoMapa(board,elemento(),elemento());
 const ponto=(id,parent)=>({n:{id,parent,title:'Texto privado'},x:210,y:90,w:140,h:42,el:elemento()});
 const centro=ponto('a',null),ramo=ponto('b','a'),folha=ponto('c','b');
 const vista='translate(360px, 140px) scale(1.2)';
 const pintar=(lista,draft,modelo=lista.filter(q=>q.n.id!==draft),pagina='p')=>
  mov.organizar(pagina,lista,draft,new Set(),modelo.map(q=>q.n),vista);
 return {mov,cosmos,poeira,ponto,pintar,centro,ramo,folha,vista};
}
test('Enter seguido por Tab mantém uma única constelação sobre a palavra e acompanha a curva real',t=>{
 const {mov,cosmos,poeira,ponto,pintar,centro,ramo,folha}=tela(t);
 const lista=[centro,ramo,folha];
 const ligar=(d,draft)=>mov.conectar('p',[{node:'b',item:'c',d}],draft);
 pintar([centro,ramo]);
 ligar('M1 0L5 0','c');pintar(lista,'c');pintar(lista,'c');
 assert.equal(cosmos.children.length,0);
 ligar('M1 0L5 0');pintar(lista);
 const [grupo]=cosmos.children;
 assert.equal(grupo.className,'astro-evento astro-palavra');
 assert.equal(grupo.attrs['aria-hidden'],'true');
 const [cometa,foco]=grupo.children;
 assert.equal(cometa.style.offsetPath,'path("M1 0L5 0")');
 assert.equal(foco.children[0].attrs.class,'astro-traco');
 folha.box={x:177};folha.y=133;
 ligar('M3 8L9 6','d');pintar([...lista,ponto('d','c')],'d');
 assert.deepEqual(cosmos.children,[grupo]);
 assert.equal(foco.style.left,'177px');assert.equal(foco.style.top,'133px');
 assert.equal(cometa.style.offsetPath,'path("M3 8L9 6")');
 pintar(lista);
 assert.equal(poeira.children.length,0);
 grupo.fx.onfinish();folha.n.title='Troca de título';pintar(lista);
 assert.equal(cosmos.children.length,0);
});
test('tipos distintos, recolhimento, cancelamento e troca de página não simulam remoção',t=>{
 const {mov,cosmos,poeira,ponto,pintar,centro,ramo,folha,vista}=tela(t);
 const lista=[centro,ramo,folha,{...ponto('d','c'),nested:true},{...ponto('e','b'),etapa:1}];
 pintar([centro]);pintar(lista);
 assert.deepEqual(cosmos.children.map(q=>q.className.split(' ')[1]),['astro-ramo','astro-palavra','astro-detalhe','astro-passo']);
 mov.pararTudo();
 pintar([centro,ramo],null,lista);pintar(lista);
 pintar([...lista,ponto('f','b')],'f');pintar(lista);
 assert.equal(cosmos.children.length+poeira.children.length,0);
 pintar([centro,ramo]);
 assert.equal(poeira.children.length,3);
 for(const el of poeira.children){
  assert.equal(el.style.transform,vista);
  assert.equal(el.className,'astro-evento astro-saida');
  assert.equal(el.style['--c'],'#55ffee');
 }
 pintar(lista,null,lista,'outra');
 assert.equal(cosmos.children.length+poeira.children.length,0);
 mov.reiniciar();pintar([centro],null,[centro],'outra');
 assert.equal(poeira.children.length,0);
});

test('até as palavras de um lote acima do limite de estrelas têm transição própria no título',t=>{
 const {pintar,ponto,cosmos,centro}=tela(t);
 const palavras=Array.from({length:18},(_,i)=>{
  const q=ponto('item'+i,'a');
  const classes=new Set();
  const alvo={classList:{contains:k=>classes.has(k),add:k=>classes.add(k),remove:k=>classes.delete(k)},style:q.el.style};
  q.el.querySelector=k=>k==='strong'?alvo:null;
  return q;
 });
 pintar([centro]);pintar([centro,...palavras]);
 assert.equal(cosmos.children.length,4);
 const ritmos=new Set();
 for(const q of palavras){
  const titulo=q.el.querySelector('strong');
  assert.ok(titulo.classList.contains('astro-titulo'));
  ritmos.add(titulo.style['--pouso-tempo']);
  titulo.onanimationend();
  assert.ok(!titulo.classList.contains('astro-titulo'));
 }
 assert.ok(ritmos.size>1);
});
