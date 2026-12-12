import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,find,makeNode,readBook} from '../dist/mapa-modelo.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {raizesDoGrupo} from '../dist/mapa-contorno.js';
import {agruparVarias} from '../dist/mapa-reagrupar-modelo.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';
import {iniciarRascunho,projetarRascunho,confirmarRascunho,marcarMembrosDoGrupo} from '../dist/mapa-rascunho.js';

const iniciar=(p,pai)=>iniciarRascunho(p,pai,null,undefined,true);
const incluir=(p,pai,nome)=>confirmarRascunho(p,iniciar(p,pai),nome);
const reabrir=p=>readBook(JSON.parse(JSON.stringify({v:1,current:p.id,pages:[p]}))).pages[0];
function grupo(){
 const p=page('Mapa'),r=rootOf(p);
 const a=makeNode(p,r,'A'),b=makeNode(p,r,'B');
 const pai=agruparVarias(p,[a.id,b.id],{titulo:'Formas'});
 return {p,pai,a,b};
}

test('O + do grupo abre o ramo e mantém as palavras seguintes na mesma moldura ao reabrir',()=>{
 const {p,pai,a,b}=grupo();
 pai.collapsed=true;
 const draft=iniciar(p,pai);
 assert.equal(draft.node.agrupado,true);
 assert.equal(find(projetarRascunho(p,draft),pai.id).collapsed,false);
 assert.equal(pai.collapsed,true);
 const c=confirmarRascunho(p,draft,'C');
 assert.equal(pai.collapsed,false);
 const d=confirmarRascunho(p,iniciarRascunho(p,pai,null,undefined,draft.node.agrupado),'D');
 assert.equal(confirmarRascunho(p,draft,'C'),null);
 const salvo=reabrir(p),indice=gruposVisuais(salvo.nodes),g=indice.destinos.get(pai.id);
 assert.equal(g.conta,'4 ramos');
 assert.deepEqual(g.ramos.map(n=>n.id),[a.id,b.id,c.id,d.id]);
 assert.deepEqual(raizesDoGrupo(indice,g),[find(salvo,pai.id)]);
});

test('O + não engloba palavras avulsas no mesmo destino nem cria subgrupos ao adicionar detalhes',()=>{
 const {p,pai,a,b}=grupo();
 const avulso=confirmarRascunho(p,iniciarRascunho(p,pai),'Avulso');
 const c=incluir(p,pai,'C');
 const detalhe=confirmarRascunho(p,iniciarRascunho(p,c),'Detalhe');
 const indice=gruposVisuais(p.nodes),g=indice.destinos.get(pai.id);
 assert.deepEqual(raizesDoGrupo(indice,g),[a,b,c]);
 assert.equal(indice.membros.has(avulso.id),false);
 assert.equal(indice.membros.has(detalhe.id),false);
 assert.equal(indice.destinos.has(c.id),false);
});

test('Cancelar uma palavra não altera o grupo legado e confirmar preserva os membros antigos',()=>{
 const p=page('Mapa'),pai=makeNode(p,rootOf(p),'Grupo 9');
 const a=makeNode(p,pai,'A'),b=makeNode(p,pai,'B');
 pai.collapsed=true;
 const antes=structuredClone(p),draft=iniciar(p,pai);
 const vista=projetarRascunho(p,draft);
 assert.deepEqual(gruposVisuais(vista.nodes,draft.node.id).destinos.get(pai.id).ramos,[a,b]);
 assert.equal(confirmarRascunho(p,draft,'  '),null);
 assert.deepEqual(p,antes);
 const c=incluir(p,pai,'C');
 pai.title='Renomeado';
 const g=gruposVisuais(reabrir(p).nodes).destinos.get(pai.id);
 assert.deepEqual(g.ramos.map(n=>n.id),[a.id,b.id,c.id]);
});

test('A marcação antes de um arraste respeita o grupo interno e não inclui filhos avulsos',()=>{
 const {p,pai,a,b}=grupo(),r=rootOf(p);
 const outro=makeNode(p,r,'Outro');
 const externo=agruparVarias(p,[pai.id,outro.id],{titulo:'Externo'});
 const avulso=makeNode(p,pai,'Avulso');
 assert.equal(marcarMembrosDoGrupo(p,pai),true);
 assert.equal(avulso.agrupado,undefined);
 assert.equal(marcarMembrosDoGrupo(p,r),false);
 const c=incluir(p,pai,'C');
 const {destinos}=gruposVisuais(p.nodes);
 assert.deepEqual(destinos.get(pai.id).ramos,[a,b,c]);
 assert.deepEqual(destinos.get(externo.id).ramos,[pai,outro]);
});

test('O + do grupo deixa as etapas e as setas do ciclo intactas e + Etapa continua disponível',()=>{
 const {p,pai,a,b}=grupo();
 ordenarSecuencia(p,pai,[a.id,b.id],true);
 const antes=structuredClone(pai.ciclo),draft=iniciar(p,pai);
 assert.equal(draft.desde,undefined);
 assert.deepEqual(find(projetarRascunho(p,draft),pai.id).ciclo,antes);
 const c=confirmarRascunho(p,draft,'Detalhe do grupo');
 assert.equal(c.agrupado,true);
 assert.deepEqual(find(reabrir(p),pai.id).ciclo,antes);
 const etapa=confirmarRascunho(p,iniciarRascunho(p,pai,null,b.id),'Próxima etapa');
 assert.deepEqual(pai.ciclo.etapas.map(e=>e.id),[a.id,b.id,etapa.id]);
 assert.equal(etapa.agrupado,undefined);
});

test('Em pouco espaço o + da coluna fica ao lado do nome e na altura do título',async()=>{
 const {ubicarAtajos}=await import('../dist/mapa-atajos.js');
 const area={left:0,right:800,top:0,bottom:600};
 const grupo={left:200,right:335,top:200,bottom:278};
 const nome={left:200,right:335,top:215,bottom:239};
 const vizinhos=[{left:380,right:530,top:200,bottom:280}];
 const pos=ubicarAtajos(grupo,34,56,true,area,vizinhos,nome,17);
 assert.equal(pos.left,339);
 assert.equal(pos.top+17,227);
});
