import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,layout,readBook} from '../dist/mapa-modelo.js';
import {agruparVarias} from '../dist/mapa-reagrupar-modelo.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {caja} from '../dist/mapa-recorrido.js';
import {separarMapa} from '../dist/mapa-espacio.js';
import {contorno,molduras,raizesDoGrupo} from '../dist/mapa-contorno.js';
import {arrasteGrupo} from '../dist/mapa-arraste-grupo.js';

function desenhar(p,compact=false){
 const sizes=new Map(p.nodes.map(n=>[n.id,{w:120,h:52,el:{style:{}}}]));
 const graph=layout(p,sizes,compact),indice=gruposVisuais(p.nodes);
 for(const q of graph.visible)q.box=caja(q,rootOf(p).id,compact);
 return {graph,indice,quadros:molduras(graph,indice,compact)};
}
function envolve(a,b){
 assert.ok(a.l<b.l&&a.r>b.r&&a.t<b.t&&a.b>b.b);
}
function exemplo(){
 const p=page('Ascaris'),tema=makeNode(p,rootOf(p),'Morfología');
 const a=makeNode(p,tema,'Corticado'),b=makeNode(p,tema,'Descorticado');
 const detalhe=makeNode(p,a,'Detalhe');
 const ovo=agruparVarias(p,[a.id,b.id],{titulo:'Huevo'});
 return {p,tema,ovo,a,b,detalhe};
}

test('A pasta nova envolve o título, todos os membros e os detalhes em um único contorno',()=>{
 for(const compact of [false,true]){
  const {p,ovo,a,b,detalhe}=exemplo();
  const {graph,indice,quadros}=desenhar(p,compact);
  assert.equal(quadros.length,1);
  const [f]=quadros;
  assert.deepEqual(raizesDoGrupo(indice,f.g),[ovo]);
  assert.deepEqual(f.alvos,[graph.map.get(ovo.id)]);
  for(const n of [ovo,a,b,detalhe])envolve(f.a,graph.map.get(n.id).box);
  assert.match(f.d,/^M[^M]+Z$/);
  assert.ok(f.alca&&f.alca.y===f.a.t);
 }
});

test('O contorno de um destino misto move somente as palavras agrupadas e seus detalhes',()=>{
 const p=page('Ascaris'),tema=makeNode(p,rootOf(p),'Morfología');
 const ovo=makeNode(p,tema,'Huevo'),outro=makeNode(p,ovo,'Outro');
 const a=makeNode(p,tema,'Corticado'),b=makeNode(p,tema,'Descorticado');
 const detalhe=makeNode(p,a,'Detalhe');
 agruparVarias(p,[a.id,b.id],{destino:ovo.id});
 const antes=structuredClone(p);
 const {graph,indice,quadros:[f]}=desenhar(p);
 assert.deepEqual(raizesDoGrupo(indice,f.g),[a,b]);
 assert.deepEqual(f.alvos.map(q=>q.n.id),[a.id,b.id]);
 assert.ok(f.a.t>graph.map.get(outro.id).y);
 assert.equal(arrasteGrupo(graph,f.raizes,false,()=>{}).soltar(-87,42),true);
 const copia=readBook({v:1,pages:[p],current:p.id}).pages[0];
 const depois=desenhar(copia);
 for(const q of graph.visible){
  const r=depois.graph.map.get(q.n.id),move=[a,b,detalhe].includes(q.n);
  assert.deepEqual([r.x-q.x,r.y-q.y],move?[-87,42]:[0,0]);
 }
 assert.deepEqual(desenhar(antes).quadros[0].d,f.d);
});

test('Um grupo ligado ao centro deixa o centro imóvel mesmo quando todos os filhos pertencem a ele',()=>{
 const p=page('Mapa'),r=rootOf(p),a=makeNode(p,r,'Um','',{agrupado:true}),b=makeNode(p,r,'Dois','',{agrupado:true});
 const {indice,quadros:[f]}=desenhar(p);
 assert.deepEqual(raizesDoGrupo(indice,f.g),[a,b]);
 assert.deepEqual(f.alvos.map(q=>q.n.id),[a.id,b.id]);
});

test('A moldura externa contém a interna e ao recolher ficam só os títulos visíveis',()=>{
 const {p,ovo,tema}=exemplo(),extra=makeNode(p,tema,'Larva');
 const pasta=agruparVarias(p,[ovo.id,extra.id],{titulo:'Formas'});
 const {quadros}=desenhar(p);
 assert.equal(quadros.length,2);
 const [externa,interna]=quadros;
 assert.deepEqual(externa.raizes,[pasta]);
 assert.deepEqual(interna.raizes,[ovo]);
 envolve(externa.a,interna.a);
 ovo.collapsed=true;
 const fechado=desenhar(p);
 assert.equal(fechado.quadros.length,2);
 envolve(fechado.quadros[1].a,fechado.graph.map.get(ovo.id).box);
 assert.ok(fechado.quadros[1].a.r-fechado.quadros[1].a.l<interna.a.r-interna.a.l);
 pasta.collapsed=true;
 const {graph,quadros:restantes}=desenhar(p);
 assert.equal(restantes.length,1);
 assert.deepEqual(restantes[0].raizes,[pasta]);
 envolve(restantes[0].a,graph.map.get(pasta.id).box);
 tema.collapsed=true;
 assert.deepEqual(desenhar(p).quadros,[]);
});

test('O recorte desvia de palavras externas e escolhe o maior trecho superior para o puxador',()=>{
 const a={l:0,r:300,t:0,b:200};
 const base=contorno(a);
 assert.equal(base.alca.x,150);
 assert.equal(contorno(a,[{l:300,r:320,t:0,b:200}]).d,base.d);
 const interior=contorno(a,[{l:70,r:160,t:55,b:110}]);
 assert.equal(interior.d.match(/M/g).length,2);
 assert.equal(interior.d.match(/Z/g).length,2);
 const topo=contorno(a,[{l:80,r:140,t:-10,b:60}]);
 assert.notEqual(topo.d,base.d);
 assert.equal(topo.alca.x,220);
 assert.equal(topo.alca.y,0);
});

test('Duas palavras de fora que tocam pelo canto não abrem um corte diagonal',()=>{
 const {d}=contorno({l:0,r:300,t:0,b:200},[{l:0,r:50,t:40,b:70},{l:50,r:80,t:70,b:90}]);
 const aneis=d.split('Z').filter(Boolean);
 assert.ok(aneis.length);
 for(const anel of aneis){
  const cantos=[...anel.matchAll(/Q(-?[.\d]+) (-?[.\d]+)/g)].map(([,x,y])=>[+x,+y]);
  assert.ok(cantos.length>=4);
  for(const [i,[x,y]] of cantos.entries()){
   const [u,v]=cantos[(i+1)%cantos.length];
   assert.ok(x===u||y===v);
  }
 }
});

test('Na tela compacta o contorno pode mover duas fileiras sem empurrar a fileira seguinte',()=>{
 const p=page('Mapa'),r=rootOf(p);
 const temas=Array.from({length:6},(_,i)=>makeNode(p,r,'Tema '+i,'',{agrupado:i===0||i===2}));
 const {graph,quadros:[f]}=desenhar(p,true);
 assert.equal(arrasteGrupo(graph,f.raizes,true,()=>{}).soltar(-200,90),true);
 const final=desenhar(p,true).graph;
 for(const q of graph.visible){
  const movel=q.n===temas[0]||q.n===temas[2],pos=final.map.get(q.n.id);
  assert.deepEqual([pos.x-q.x,pos.y-q.y],movel?[-200,90]:[0,0]);
 }
});

test('As molduras vizinhas deixam uma faixa livre entre os dois grupos',()=>{
 const p=page('Mapa'),r=rootOf(p),tema=makeNode(p,r,'Tema');
 const a=makeNode(p,tema,'Um'),b=makeNode(p,tema,'Dois');
 const c=makeNode(p,tema,'Três'),d=makeNode(p,tema,'Quatro');
 agruparVarias(p,[a.id,b.id],{titulo:'Primeiro'});
 agruparVarias(p,[c.id,d.id],{titulo:'Segundo'});
 const [alto,baixo]=desenhar(p).quadros.sort((a,b)=>a.a.t-b.a.t);
 assert.ok(alto.a.b<baixo.a.t);
 assert.ok(baixo.alca.y-10>alto.a.b);
});

test('O destino final conserva a organização visível ao cruzar o centro e reabrir',()=>{
 const {p,ovo,a,b,detalhe}=exemplo();
 const sizes=new Map(p.nodes.map(n=>[n.id,{w:115,h:51,el:{style:{}}}]));
 const graph=separarMapa(layout(p,sizes));
 const ids=[ovo,a,b,detalhe].map(n=>n.id);
 const gesto=arrasteGrupo(graph,[ovo],false,()=>{},new Map(p.nodes.map(n=>[n.id,n])));
 assert.ok(gesto.soltar(1230,211));
 const salvo=readBook({v:1,pages:[p],current:p.id}).pages[0];
 const final=separarMapa(layout(salvo,sizes));
 for(const q of graph.visible){
  const pos=final.map.get(q.n.id);
  assert.deepEqual([pos.x-q.x,pos.y-q.y],ids.includes(q.n.id)?[1230,211]:[0,0]);
 }
});
