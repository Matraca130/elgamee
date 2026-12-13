import test from 'node:test';
import assert from 'node:assert/strict';
import {acoesPalavra,outrasFerramentas} from '../dist/mapa-acoes.js';
import {normalizar,atual,grupos} from '../dist/mapa-tela-modelo.js';

const itens=html=>[...html.matchAll(/data-do="([^"]+)"/g)].map(m=>m[1]);
const marcas='<button data-do="memory-word"></button><button data-do="pin"></button>';
test('a seleção usa uma faixa só e separa tamanho e estudo sem repetir ações',()=>{
 const html=acoesPalavra({no:{parent:'p'},rotas:true,agrupar:true,marcas});
 const [principais,menu]=html.split('<div id="node-options"');
 assert.deepEqual(itens(principais),['add','edit','pulse','memory-word','pin','secuencia']);
 assert.match(principais,/aria-expanded="false" aria-controls="node-options"/);
 assert.match(menu,/hidden>/);
 for(const id of ['texto-mas','texto-normal','texto-menos','laminas','agrupar','explorar','error','routes','chat','ciclo','delete','claves-tema','multi','image','link'])
  assert.ok(itens(menu).includes(id),id);
 assert.equal(new Set(itens(html)).size,itens(html).length);
});
test('as ações correspondem ao tipo do ponto e protegem o centro',()=>{
 const root=itens(acoesPalavra({no:{},marcas}));
 for(const id of ['delete','agrupar','routes','siguiente','subciclo'])assert.ok(!root.includes(id));
 const e=itens(acoesPalavra({no:{parent:'a'},ciclo:true,etapa:true,marcas}));
 assert.equal(e[0],'siguiente');assert.ok(!e.includes('add'));
 for(const id of ['rama-libre','subciclo','secuencia'])assert.ok(e.includes(id));
});
test('cada ferramenta do perfil padrão fica disponível uma vez, na barra ou em mais',()=>{
 const p=atual(normalizar(null)),ids=grupos[0][3].map(([id])=>id);
 const visiveis=ids.filter(k=>!p.ocultos.includes(k));
 const outras=itens(outrasFerramentas(visiveis));
 assert.deepEqual([...visiveis,...outras].sort(),ids.sort());
 assert.equal(outrasFerramentas(ids),'');
});
