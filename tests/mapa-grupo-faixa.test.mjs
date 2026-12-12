import test from 'node:test';
import assert from 'node:assert/strict';
import {page,makeNode,rootOf,layout} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {faixaGrupo} from '../dist/mapa-grupo-faixa.js';

const grafo=(p,compact=false)=>layout(p,new Map(p.nodes.map(n=>[n.id,{w:150,h:44}])),compact);
const criar=(p,pai,...titulos)=>titulos.map(t=>makeNode(p,pai,t));

test('Daqui em diante acompanha o arraste e o intervalo nos dois sentidos, sem incluir detalhes',()=>{
 const p=page('Curso'),[ovo,outro]=criar(p,rootOf(p),'Ovo','Outro');
 const [a,b,c,d]=criar(p,ovo,'A','B','C','D');
 const [detalhe]=criar(p,b,'Detalhe');
 const [vizinho]=criar(p,outro,'Vizinho');
 d.dy=-300;
 const antes=structuredClone(p),g=grafo(p);
 assert.deepEqual(faixaGrupo(p,g,d.id),[d.id,a.id,b.id,c.id]);
 assert.deepEqual(faixaGrupo(p,g,a.id),[a.id,b.id,c.id]);
 assert.deepEqual(faixaGrupo(p,g,c.id),[c.id]);
 assert.deepEqual(faixaGrupo(p,g,a.id,b.id),[a.id,b.id]);
 assert.deepEqual(faixaGrupo(p,g,b.id,a.id),[a.id,b.id]);
 assert.deepEqual(faixaGrupo(p,g,b.id,b.id),[b.id]);
 for(const fora of [detalhe.id,ovo.id,vizinho.id,rootOf(p).id,'ausente']){
  assert.deepEqual(faixaGrupo(p,g,a.id,fora),[]);
 }
 assert.deepEqual(p,antes);
});

test('O intervalo usa a coluna visível da raiz em computador e celular, mesmo com todos salvos à esquerda',()=>{
 const p=page('Mapa'),raiz=rootOf(p);
 const temas=criar(p,raiz,'A','B','C','D','E');
 const [a,b,c,d,e]=temas.map(t=>t.id);
 for(const tema of temas)tema.side=-1;
 raiz.dx=350;
 assert.deepEqual(faixaGrupo(p,grafo(p),b),[b,c,d,e]);
 const g=grafo(p,true);
 assert.deepEqual(faixaGrupo(p,g,a),[a,c]);
 assert.deepEqual(faixaGrupo(p,g,b),[b,d]);
 assert.deepEqual(faixaGrupo(p,g,c,a),[a,c]);
 assert.deepEqual(faixaGrupo(p,g,a,d),[]);
 assert.deepEqual(faixaGrupo(p,g,e),[e]);
 assert.deepEqual(faixaGrupo(p,g,raiz.id),[]);
});

test('Somente irmãos visíveis e sem numeração são elegíveis, mesmo sem todas as medidas',()=>{
 const p=page('Página'),[tema]=criar(p,rootOf(p),'Tema');
 const [pai]=criar(p,tema,'Ciclo');
 const [a,b]=criar(p,pai,'Info','Nota');
 const [etapa]=agregarEtapas(p,pai,[{titulo:'Primeira'},{titulo:'Segunda'}]);
 const [c]=criar(p,pai,'Observação');
 const g=grafo(p);
 for(const graph of [g,undefined,{map:new Map([[a.id,{y:5}]])},{visible:g.visible.map(({n})=>({n}))}]){
  assert.deepEqual(faixaGrupo(p,graph,a.id),[a.id,b.id,c.id]);
  assert.deepEqual(faixaGrupo(p,graph,etapa),[]);
  assert.deepEqual(faixaGrupo(p,graph,a.id,etapa),[]);
  assert.deepEqual(faixaGrupo(p,graph,'ausente'),[]);
 }
 const parcial={visible:g.visible.filter(q=>q.n.id!==b.id)};
 assert.deepEqual(faixaGrupo(p,parcial,a.id),[a.id,c.id]);
 assert.deepEqual(faixaGrupo(p,parcial,b.id),[]);
 tema.collapsed=true;
 assert.deepEqual(faixaGrupo(p,grafo(p),a.id),[]);
 assert.deepEqual(faixaGrupo(p,null,a.id),[]);
});
