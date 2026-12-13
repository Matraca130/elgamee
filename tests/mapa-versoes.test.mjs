import test from 'node:test';
import assert from 'node:assert/strict';
import {fichaNueva,indiceFichas} from '../dist/mapa-estudio.js';
import {abasDoMapa,copiasDaFicha,resumoVersao} from '../dist/mapa-versoes.js';
import {retomada} from '../dist/mapa-retomar.js';
import {makeNode,readBook,copyPage,uid} from '../dist/mapa-modelo.js';
import {freshStudy,startStudy} from '../dist/mapa-tempo-modelo.js';

const adulto='ascaris-lumbricoides-adulto',ovo='ascaris-lumbricoides-huevo';
const copia=p=>({...structuredClone(p),id:uid()});
const livro=(...pages)=>({v:1,pages,current:pages[0].id});

test('Uma aba por forma preserva cada versão, a escolha atual e as páginas livres de mesmo nome',()=>{
 const base=fichaNueva(adulto),outra=copia(base),ultima=copia(base),huevo=fichaNueva(ovo);
 const livre=copyPage(base,base.nodes[0].title,'all');
 outra.nodes[0].title='Mi repaso';
 makeNode(ultima,ultima.nodes[1],'Adulto','Una nota').forgot=true;
 const b=livro(huevo,base,outra,livre,ultima);
 const antes=structuredClone(b);
 const abas=abasDoMapa(b);
 assert.deepEqual(abas.map(a=>a.p),[huevo,ultima,livre]);
 assert.deepEqual(abas[1].versoes,[base,outra,ultima]);
 assert.match(resumoVersao(ultima),/1 palabra · 1 nota · 1 en Memoria/);
 const escolhas=new Map([[adulto,outra.id]]);
 assert.equal(abasDoMapa(b,escolhas)[1].p,outra);
 assert.equal(abasDoMapa({...b,current:base.id},escolhas)[1].p,base);
 assert.equal(abasDoMapa({...b,current:ultima.id},escolhas)[1].p,ultima);
 assert.deepEqual(b,antes);
});

test('Com o mesmo progresso, abrir a forma prioriza os apontamentos. Um link por ID mantém a escolha exata',()=>{
 const p=fichaNueva(adulto),q=copia(p),r=copia(p);
 q.nodes[2].note='a';r.nodes[2].note='ab';
 for(const pages of [[q,p,r],[p,r,q],[r,p,q]]){
  const b=readBook(livro(...pages));
  const storage={getItem:()=>null,setItem:()=>{}};
  assert.equal(indiceFichas(b.pages).get(adulto).id,r.id);
  assert.equal(retomada(storage).abrir(b,adulto).id,r.id);
  assert.equal(retomada(storage).abrir(b,p.id).id,p.id);
 }
});

test('Revisar só a ficha aberta aceita posições e dobras, conserva variantes, marcas e dados locais',()=>{
 const p=fichaNueva(adulto),mesma=copia(p),dobrada=copia(p),local=copia(p),sessao=copia(p);
 dobrada.nodes[2].dx=150;dobrada.nodes[2].collapsed=true;
 sessao.study=freshStudy();startStudy(sessao.study,{},100);
 const variantes=[
  n=>n.nodes[1].note='Nota',n=>n.nodes[2].completo=true,n=>n.nodes[2].pulse=true,
  n=>n.nodes[2].forgot=true,n=>n.nodes[2].route={hidden:true},n=>n.explanation='Repaso',
  n=>n.memory.push({id:uid(),text:'Idea',topic:n.nodes[2].id}),
  n=>n.links.push({a:n.nodes[2].id,b:n.nodes[1].id}),n=>n.study=freshStudy(),
  n=>n.personaje=ovo,n=>delete n.personaje,n=>n.nodes[0].title='Mi copia'
 ].map(fn=>{const q=copia(p);fn(q);return q});
 const b=livro(p,mesma,dobrada,local,sessao,...variantes),antes=structuredClone(b);
 const protegida=id=>id===local.id;
 assert.deepEqual([...copiasDaFicha(b,protegida)],[mesma.id,dobrada.id]);
 assert.deepEqual(b,antes);
 b.current=dobrada.id;
 assert.deepEqual([...copiasDaFicha(b,protegida)],[p.id,mesma.id]);
 b.current=sessao.id;
 assert.equal(copiasDaFicha(b).size,0);
 b.current=variantes.at(-2).id;
 assert.equal(copiasDaFicha(b).size,0);
});
