import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,find,layout,readBook} from '../dist/mapa-modelo.js';
import {agruparVarias} from '../dist/mapa-reagrupar-modelo.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {caja} from '../dist/mapa-recorrido.js';
import {molduras} from '../dist/mapa-contorno.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';
import {prepararAlvos,grupoNoPonto,incluirNoGrupo,entradaGrupo,confirmarEntrada} from '../dist/mapa-grupo-soltar.js';

function exemplo(){
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Tema');
 const a=makeNode(p,tema,'A'),b=makeNode(p,tema,'B'),x=makeNode(p,tema,'X');
 const grupo=agruparVarias(p,[a.id,b.id],{titulo:'Formas'});
 return {p,tema,a,b,x,grupo};
}
function desenhar(p,compact=false){
 const sizes=new Map(p.nodes.map(n=>[n.id,{w:120,h:52,el:{style:{}}}]));
 const graph=layout(p,sizes,compact),indice=gruposVisuais(p.nodes);
 for(const q of graph.visible)q.box=caja(q,rootOf(p).id,compact);
 graph.molduras=molduras(graph,indice,compact);
 return {graph,indice,pos:n=>graph.map.get(n.id),alvos:n=>prepararAlvos(p,n,graph,indice)};
}

test('A moldura interna recebe a palavra no título ou no espaço entre seus membros',()=>{
 for(const compact of [false,true]){
  const {p,tema,grupo,a,b,x}=exemplo(),outro=makeNode(p,tema,'Outro');
  const externo=agruparVarias(p,[grupo.id,outro.id],{titulo:'Conjunto'});
  const {alvos,pos}=desenhar(p,compact),destinos=alvos(x);
  assert.equal(grupoNoPonto(destinos,pos(grupo)),grupo.id);
  assert.equal(grupoNoPonto(destinos,{x:pos(a).x,y:(pos(a).y+pos(b).y)/2}),grupo.id);
  assert.equal(grupoNoPonto(destinos,pos(externo)),externo.id);
  assert.equal(grupoNoPonto(destinos,pos(x)),null);
 }
});

test('Uma palavra externa no recorte da moldura não é área de inclusão',()=>{
 const {p,tema,x,grupo}=exemplo(),fora=makeNode(p,tema,'Avulsa');
 const base=desenhar(p),limite=base.graph.molduras[0].a;
 fora.dx=base.pos(grupo).x-base.pos(fora).x;
 fora.dy=limite.b-9-base.pos(fora).y;
 const {pos,alvos,graph}=desenhar(p);
 assert.notEqual(graph.molduras[0].d,base.graph.molduras[0].d);
 assert.equal(grupoNoPonto(alvos(x),pos(fora)),null);
 assert.equal(grupoNoPonto(alvos(x),pos(grupo)),grupo.id);
});

test('Um título misto aceita o filho avulso sem absorver os irmãos nem duplicar membros',()=>{
 const {p,grupo,a}=exemplo(),livre=makeNode(p,grupo,'Livre'),outro=makeNode(p,grupo,'Outro');
 const {pos,alvos}=desenhar(p);
 assert.equal(grupoNoPonto(alvos(livre),pos(grupo)),grupo.id);
 assert.equal(grupoNoPonto(alvos(a),pos(grupo)),null);
 const total=p.nodes.length;
 assert.equal(incluirNoGrupo(p,livre,grupo.id),grupo);
 const g=gruposVisuais(p.nodes).destinos.get(grupo.id);
 assert.equal(g.ramos.length,3);
 assert.ok(g.ramos.includes(livre));
 assert.ok(!g.ramos.includes(outro));
 assert.equal(p.nodes.length,total);
});

test('Soltar abre o destino e preserva a palavra, seus detalhes e vínculos ao reabrir',()=>{
 const {p,grupo,a,x}=exemplo(),detalhe=makeNode(p,x,'Detalhe');
 x.note='Nota de estudo';
 x.forgot=true;
 p.links.push({a:x.id,b:a.id});
 grupo.collapsed=true;
 incluirNoGrupo(p,x,grupo.id);
 const salvo=readBook({v:1,current:p.id,pages:[p]}).pages[0],membro=find(salvo,x.id);
 assert.equal(membro.parent,grupo.id);
 assert.equal(membro.agrupado,true);
 assert.equal(membro.note,'Nota de estudo');
 assert.ok(membro.forgot);
 assert.equal(find(salvo,detalhe.id).parent,x.id);
 assert.ok(!find(salvo,grupo.id).collapsed);
 assert.deepEqual(salvo.links,p.links);
});

test('O centro, a pasta e as etapas numeradas não mudam de grupo e um ramo não recebe seu ancestral',()=>{
 const {p,tema,grupo,x}=exemplo();
 ordenarSecuencia(p,tema,[x.id]);
 const antes=structuredClone(p),{alvos,pos}=desenhar(p);
 for(const n of [rootOf(p),grupo,x])assert.deepEqual(alvos(n),[]);
 assert.equal(grupoNoPonto(alvos(tema),pos(grupo)),null);
 assert.throws(()=>incluirNoGrupo(p,tema,grupo.id));
 assert.throws(()=>incluirNoGrupo(p,x,grupo.id));
 assert.deepEqual(p,antes);
});

function classes(){
 const nomes=new Set();
 return {add:k=>nomes.add(k),remove:k=>nomes.delete(k),contains:k=>nomes.has(k),
  toggle:(k,ativar)=>ativar?nomes.add(k):nomes.delete(k)};
}

test('O contorno acende ao entrar e sair ou cancelar o gesto deixa o mapa intacto',()=>{
 const {p,x,grupo,a}=exemplo(),antes=structuredClone(p);
 const {graph,indice,pos}=desenhar(p),aviso={hidden:true};
 const borda={dataset:{grupo:grupo.id},classList:classes()},board={querySelectorAll:()=>[borda]};
 for(const q of graph.visible)q.el.classList=classes();
 assert.equal(entradaGrupo(p,a,graph,indice,board,aviso),undefined);
 const iniciar=()=>entradaGrupo(p,x,graph,indice,board,aviso);
 const gesto=iniciar();
 gesto.mover(pos(grupo));
 assert.ok(borda.classList.contains('gc-receber')&&pos(grupo).el.classList.contains('gv-receber'));
 assert.ok(!aviso.hidden&&aviso.textContent.includes(grupo.title));
 gesto.mover(pos(x));
 assert.ok(aviso.hidden&&!borda.classList.contains('gc-receber'));
 gesto.mover(pos(grupo));
 assert.equal(gesto.soltar(null),null);
 assert.ok(aviso.hidden&&!pos(x).el.classList.contains('gv-arrastando'));
 assert.ok(!pos(grupo).el.classList.contains('gv-receber'));
 assert.equal(iniciar().soltar(pos(grupo)),grupo.id);
 assert.deepEqual(p,antes);
});

test('A confirmação visual some sozinha em menos de um segundo',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {p,grupo,x}=exemplo();
 incluirNoGrupo(p,x,grupo.id);
 const {graph,pos}=desenhar(p);
 const titulo=pos(grupo).el.classList=classes(),palavra=pos(x).el.classList=classes();
 confirmarEntrada(graph,grupo.id,x.id);
 assert.ok(titulo.contains('gv-confirmado')&&palavra.contains('gv-adicionado'));
 t.mock.timers.tick(999);
 assert.ok(!titulo.contains('gv-confirmado')&&!palavra.contains('gv-adicionado'));
});
