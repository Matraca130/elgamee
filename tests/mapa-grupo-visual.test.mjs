import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNode,page,rootOf,removeBranch} from '../dist/mapa-modelo.js';
import {agruparVarias} from '../dist/mapa-reagrupar-modelo.js';
import {gruposVisuais,sinalGrupo,resumoGrupo} from '../dist/mapa-grupo-visual.js';

const sinal=(indice,n)=>sinalGrupo(indice,n.id,n.title,s=>s.replaceAll('&','&amp;'));

test('Destino e palavras têm o mesmo código e cor mesmo com o ramo fechado',()=>{
 const p=page('Morfología'),r=rootOf(p);
 const a=makeNode(p,r,'Corticado'),b=makeNode(p,r,'Descorticado');
 const pai=agruparVarias(p,[b.id,a.id],{titulo:'Huevo'});
 for(const collapsed of [false,true]){
  pai.collapsed=collapsed;
  const indice=gruposVisuais(p.nodes),g=indice.destinos.get(pai.id);
  assert.equal(g.codigo,'G1');
  assert.equal(g.conta,'2 ramos');
  assert.deepEqual(g.ramos,[a,b]);
  assert.match(resumoGrupo(g),/G1.*Huevo.*Corticado.*Descorticado/);
  const pasta=sinal(indice,pai);
  assert.match(pasta.titulo,/G1.*2 ramos/);
  assert.ok(pasta.titulo.includes(g.cor));
  assert.match(pasta.aria,/Grupo 1 com 2 ramos/);
  for(const n of [a,b]){
   assert.equal(indice.membros.get(n.id),g);
   const item=sinal(indice,n);
   assert.ok(item.titulo.includes(g.codigo)&&item.titulo.includes(g.cor));
   assert.match(item.aria,/Grupo 1 de Huevo/);
  }
 }
});

test('Num destino existente, filhos anteriores e detalhes que acompanharam o pai ficam fora da contagem',()=>{
 const p=page('Mapa'),r=rootOf(p),pai=makeNode(p,r,'A & B');
 const antigo=makeNode(p,pai,'Outro'),a=makeNode(p,r,'A'),detalhe=makeNode(p,a,'Detalhe');
 agruparVarias(p,[a.id,detalhe.id],{destino:pai.id});
 const indice=gruposVisuais(p.nodes),g=indice.destinos.get(pai.id);
 assert.equal(g.conta,'1 ramo');
 assert.deepEqual(g.ramos,[a]);
 assert.match(sinal(indice,a).aria,/A &amp; B/);
 for(const n of [antigo,detalhe]){
  assert.deepEqual(sinal(indice,n),{titulo:n.title,aria:''});
  assert.ok(!resumoGrupo(g).includes(n.title));
 }
});

test('Grupo 1 de um mapa antigo reserva G1, sem modificar os dados ou incluir rascunhos',()=>{
 const p=page('Mapa'),r=rootOf(p),a=makeNode(p,r,'Novo');
 const novo=agruparVarias(p,[a.id],{titulo:'Outro grupo'});
 const legado=makeNode(p,r,'Grupo 1'),b=makeNode(p,legado,'Salvo');
 const rascunho=makeNode(p,legado,'Em edição'),antes=structuredClone(p);
 const indice=gruposVisuais(p.nodes,rascunho.id);
 assert.equal(indice.destinos.get(novo.id).codigo,'G2');
 assert.equal(indice.membros.get(b.id).codigo,'G1');
 assert.deepEqual(indice.destinos.get(legado.id).ramos,[b]);
 assert.deepEqual(p,antes);
});

test('Um grupo aninhado mostra sua própria contagem e a marca do grupo externo',()=>{
 const p=page('Mapa'),r=rootOf(p);
 const a=makeNode(p,r,'A'),b=makeNode(p,r,'B'),c=makeNode(p,r,'C');
 const interno=agruparVarias(p,[a.id,b.id],{titulo:'Interno'});
 const externo=agruparVarias(p,[interno.id,c.id],{titulo:'Externo'});
 const indice=gruposVisuais(p.nodes);
 const dentro=indice.destinos.get(interno.id),fora=indice.destinos.get(externo.id);
 assert.deepEqual(fora.ramos,[interno,c]);
 assert.deepEqual(dentro.ramos,[a,b]);
 assert.notEqual(dentro.cor,fora.cor);
 assert.notEqual(dentro.codigo,fora.codigo);
 const item=sinal(indice,interno);
 for(const g of [dentro,fora]){
  assert.ok(item.titulo.includes(g.codigo)&&item.titulo.includes(g.cor));
 }
 assert.match(item.aria,/2 ramos.*de Externo/);
 interno.collapsed=true;
 assert.equal(gruposVisuais(p.nodes).membros.get(a.id).codigo,dentro.codigo);
});

test('Ao apagar membros a contagem diminui e o último remove a marca do destino',()=>{
 const p=page('Mapa'),r=rootOf(p),a=makeNode(p,r,'A'),b=makeNode(p,r,'B');
 const grupo=agruparVarias(p,[a.id,b.id],{titulo:'Grupo 1'});
 removeBranch(p,a.id);
 const indice=gruposVisuais(p.nodes);
 assert.equal(indice.destinos.get(grupo.id).conta,'1 ramo');
 assert.deepEqual(indice.destinos.get(grupo.id).ramos,[b]);
 removeBranch(p,b.id);
 const vazio=gruposVisuais(p.nodes);
 assert.equal(vazio.destinos.size,0);
 assert.equal(vazio.membros.size,0);
 assert.deepEqual(sinal(vazio,grupo),{titulo:grupo.title,aria:''});
});
