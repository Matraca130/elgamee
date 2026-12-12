import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,find,removeBranch} from '../dist/mapa-modelo.js';
import {iniciarRascunho,iniciarPasoLibre,respaldoEtapa,projetarRascunho,confirmarRascunho} from '../dist/mapa-rascunho.js';

function exemplo(){
 const p=page('Tema');
 const parent=makeNode(p,rootOf(p),'Morfologia','Nota preservada',{color:5,forgot:true});
 makeNode(p,parent,'Forma');
 parent.collapsed=true;
 return {p,parent};
}

test('o tópico provisório aparece no mapa da página e conserva o ponto escolhido',()=>{
 const p=page('Tema'),at={x:315,y:-122};
 const draft=iniciarRascunho(p,rootOf(p),at);
 assert.equal(draft.pageId,p.id);
 assert.equal(draft.parentId,rootOf(p).id);
 assert.deepEqual(draft.at,at);
 const preview=projetarRascunho(p,draft);
 assert.equal(find(preview,draft.node.id).parent,rootOf(p).id);
 assert.equal(p.nodes.length,1);
 const node=confirmarRascunho(p,draft,'Ciclo biológico');
 assert.equal(node.id,draft.node.id);
 assert.equal(p.nodes.length,2);
});

test('cancelar após exibir o subtópico mantém a página e o ramo recolhido intactos',()=>{
 const {p,parent}=exemplo(),before=structuredClone(p);
 const draft=iniciarRascunho(p,parent);
 for(let i=0;i<2;i++){
  const preview=projetarRascunho(p,draft);
  assert.equal(preview.nodes.length,before.nodes.length+1);
  assert.equal(find(preview,parent.id).collapsed,false);
  assert.equal(find(preview,draft.node.id).parent,parent.id);
 }
 assert.deepEqual(p,before);
});

test('a confirmação preserva o ID, herda a cor e apara apenas as pontas do título',()=>{
 const {p,parent}=exemplo(),draft=iniciarRascunho(p,parent);
 const id=draft.node.id;
 const node=confirmarRascunho(p,draft,'  Palavra  chave   ');
 assert.equal(node.id,id);
 assert.equal(node.parent,parent.id);
 assert.equal(node.color,parent.color);
 assert.equal(node.title,'Palavra  chave');
 assert.deepEqual(find(p,id),node);
 const saved=structuredClone(p);
 assert.equal(confirmarRascunho(p,draft,'Segundo envio'),null);
 assert.deepEqual(p,saved);
});

test('uma palavra vazia não cria nó nem expande o ramo',()=>{
 const {p,parent}=exemplo(),before=structuredClone(p);
 for(const text of ['','   ','\t']){
  assert.equal(confirmarRascunho(p,iniciarRascunho(p,parent),text),null);
 }
 assert.deepEqual(p,before);
});

test('trocar de página impede a gravação mesmo quando há um pai com o mesmo ID',()=>{
 const {p,parent}=exemplo(),draft=iniciarRascunho(p,parent);
 const other=structuredClone(p);
 other.id=page('Outra').id;
 const before=structuredClone(other);
 assert.equal(confirmarRascunho(other,draft,'Fora da página'),null);
 assert.deepEqual(other,before);
 assert.equal(find(p,draft.node.id),undefined);
});

test('remover o pai durante a digitação não deixa um subtópico órfão',()=>{
 const {p,parent}=exemplo(),draft=iniciarRascunho(p,parent);
 removeBranch(p,parent.id);
 const before=structuredClone(p);
 assert.equal(confirmarRascunho(p,draft,'Sem ramo'),null);
 assert.deepEqual(p,before);
});

test('O sinal de dúvida no rascunho só entra em Olvidos ao confirmar a palavra',()=>{
 const {p,parent}=exemplo();
 const draft=iniciarRascunho(p,parent);
 draft.missed=true;
 assert.equal(confirmarRascunho(p,draft,''),null);
 assert.equal(p.olvidos,undefined);
 const n=confirmarRascunho(p,draft,'Ponto');
 assert.deepEqual(p.olvidos,[{topic:n.id,text:''}]);
 assert.ok(!n.forgot);
 assert.ok(parent.forgot);
});

test('Memória no rascunho guarda a própria palavra uma vez, sem alterar Olvidos',()=>{
 const {p,parent}=exemplo(),antes=structuredClone(p);
 const draft=iniciarRascunho(p,parent);
 draft.node.forgot=true;
 assert.equal(confirmarRascunho(p,draft,'  '),null);
 assert.deepEqual(p,antes);
 const filho=confirmarRascunho(p,draft,'Palavra');
 assert.equal(filho.id,draft.node.id);
 assert.equal(p.nodes.length,antes.nodes.length+1);
 assert.equal(filho.forgot,true);
 assert.equal(p.olvidos,undefined);
 assert.deepEqual(p.memory,antes.memory);
 assert.equal(confirmarRascunho(p,draft,'Palavra'),null);
});

test('retirar a marca de Memória antes de finalizar mantém o sinal de Olvidos',()=>{
 const {p,parent}=exemplo(),draft=iniciarRascunho(p,parent);
 draft.missed=true;
 draft.node.forgot=true;
 draft.node.forgot=false;
 const filho=confirmarRascunho(p,draft,'Ramo');
 assert.ok(!filho.forgot);
 assert.deepEqual(p.olvidos,[{topic:filho.id,text:''}]);
});

test('a sequência livre cria irmãos no mesmo lado sem gravar o próximo campo vazio',()=>{
 const p=page('Tema'),inicio=iniciarPasoLibre(p,undefined,null);
 const primeiro=confirmarRascunho(p,inicio,'Entrada');
 const segundo=iniciarPasoLibre(p,primeiro.id,'rota');
 assert.equal(segundo.parentId,primeiro.parent);
 assert.equal(segundo.node.side,primeiro.side);
 assert.equal(confirmarRascunho(p,segundo,'  '),null);
 assert.equal(p.nodes.length,2);
 const filho=confirmarRascunho(p,segundo,'Saída');
 assert.equal(filho.parent,primeiro.parent);
 assert.equal(filho.side,primeiro.side);
});

test('digitar depois de uma etapa preserva o ciclo e a participação no grupo',()=>{
 const p=page('Tema'),pai=makeNode(p,rootOf(p),'Ciclo biológico');
 const a=confirmarRascunho(p,iniciarRascunho(p,pai,null,''),'A');
 const antes=structuredClone(pai.ciclo);
 const livre=iniciarPasoLibre(p,a.id,'rota');
 assert.equal(livre.desde,undefined);
 assert.deepEqual(find(projetarRascunho(p,livre),pai.id).ciclo,antes);
 const b=confirmarRascunho(p,livre,'B');
 assert.equal(b.parent,pai.id);
 assert.deepEqual(pai.ciclo,antes);
 const grupo=makeNode(p,rootOf(p),'Grupo 2');
 const x=makeNode(p,grupo,'X','',{agrupado:true});
 const y=confirmarRascunho(p,iniciarPasoLibre(p,x.id,'rota'),'Y');
 assert.equal(y.parent,grupo.id);
 assert.ok(y.agrupado);
 assert.deepEqual(pai.ciclo,antes);
});

test('a aba recupera o texto de uma sequência livre sem duplicar a palavra nem aplicar em outra rota',()=>{
 const p=page('Tema'),origem=makeNode(p,rootOf(p),'Um'),at={x:121,y:99};
 p.secuencias=[{id:'rota',ids:[origem.id]}];
 const dados=new Map(),storage={setItem:(k,v)=>dados.set(k,v),getItem:k=>dados.get(k),removeItem:k=>dados.delete(k)};
 const draft=iniciarPasoLibre(p,origem.id,'rota',at);
 const {guardar,recuperar}=respaldoEtapa(storage);
 guardar(draft,'Próxi');guardar(draft,'Próximo');
 assert.deepEqual(recuperar(p),{padre:rootOf(p),texto:'Próximo',at,ruta:'rota',libre:true});
 assert.equal(recuperar({...p,secuencias:[]}),undefined);
 assert.equal(recuperar(page('Outra ficha')),undefined);
 confirmarRascunho(p,draft,'Próximo');
 assert.equal(recuperar(p),undefined);
 guardar(draft,'');
 assert.equal(dados.size,0);
});
