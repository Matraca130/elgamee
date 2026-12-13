import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,find,removeBranch,readBook} from '../dist/mapa-modelo.js';
import {iniciarRascunho,iniciarRamaLibre,iniciarPasoLibre,respaldoEtapa,projetarRascunho,confirmarRascunho} from '../dist/mapa-rascunho.js';
import {esCiclo,ramaCiclo} from '../dist/mapa-ciclo-plantillas.js?v=ramas-1';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';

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

test('Ciclo celular aceita uma saída livre ou uma etapa, sem converter listas existentes',()=>{
 for(const title of ['Ciclo','Ciclo biológico','Ciclo de vida','Ciclo vital',' CICLO CELULAR ']){
  const p=page('Ficha'),tema=makeNode(p,rootOf(p),title);
  assert.equal(esCiclo(tema),true);
  assert.equal(ramaCiclo(p,tema),tema);
  assert.equal(iniciarRascunho(p,tema).desde,'');
  const ramo=iniciarRamaLibre(p,tema);
  assert.equal(ramo.ramaLibre,true);
  assert.ok(!('desde' in ramo)&&!('libre' in ramo));
  assert.equal(find(projetarRascunho(p,ramo),tema.id).ciclo,undefined);
  confirmarRascunho(p,ramo,'Detalhe');
  assert.equal(tema.ciclo,undefined);
  assert.equal(iniciarRascunho(p,tema).desde,undefined);
 }
 assert.equal(esCiclo({title:'Ciclo celular incompleto'}),false);
});

test('Enter repete saídas livres no título e na etapa sem alterar o ciclo nem o subciclo',()=>{
 const p=page('Ficha'),tema=makeNode(p,rootOf(p),'Ciclo celular');
 const [a,b,c]=agregarEtapas(p,tema,[{titulo:'A'},{titulo:'B'},{titulo:'C'}]);
 const etapa=find(p,b);
 agregarEtapas(p,etapa,[{titulo:'X'},{titulo:'Y'}],'','cerrado');
 p.secuencias=[{id:'rota',ids:[a,c]}];
 const antes=structuredClone(p);
 for(const pai of [tema,etapa]){
  let draft=iniciarRamaLibre(p,pai);
  for(const nome of ['Detalhe 1','Detalhe 2']){
   assert.ok(!('desde' in draft)&&!('libre' in draft));
   assert.deepEqual(find(projetarRascunho(p,draft),pai.id).ciclo,find(antes,pai.id).ciclo);
   const novo=confirmarRascunho(p,draft,nome);
   assert.equal(novo.parent,pai.id);
   assert.ok(!('ramaLibre' in novo));
   draft=iniciarRamaLibre(p,find(p,draft.parentId));
  }
  assert.equal(confirmarRascunho(p,draft,''),null);
  assert.equal(iniciarRascunho(p,pai).desde,'');
 }
 const salvo=readBook({v:1,pages:[p]}).pages[0];
 assert.equal(salvo.nodes.length,antes.nodes.length+4);
 assert.deepEqual(find(salvo,tema.id).ciclo,find(antes,tema.id).ciclo);
 assert.deepEqual(find(salvo,b).ciclo,find(antes,b).ciclo);
 assert.deepEqual(salvo.secuencias,antes.secuencias);
 assert.deepEqual(salvo.links,antes.links);
});

test('restaurar uma saída livre conserva texto, marcas e lâminas e exige o mesmo pai',()=>{
 const p=page('Ciclo celular'),pai=rootOf(p);
 agregarEtapas(p,pai,[{titulo:'A'},{titulo:'B'}]);
 const dados=new Map(),storage={setItem:(k,v)=>dados.set(k,v),getItem:k=>dados.get(k),removeItem:k=>dados.delete(k)};
 const draft=iniciarRamaLibre(p,pai),{guardar}=respaldoEtapa(storage);
 draft.missed=draft.node.forgot=true;
 draft.node.laminas=[{id:'exemplo',version:1,visible:true}];
 guardar(draft,'Saída');
 const {recuperar}=respaldoEtapa(storage),copia=structuredClone(p);
 const salvo=recuperar(copia);
 assert.deepEqual(salvo,{padre:rootOf(copia),texto:'Saída',ramaLibre:true,forgot:true,missed:true,laminas:draft.node.laminas});
 assert.equal(recuperar(page('Ciclo celular')),undefined);
 assert.equal(recuperar({...p,nodes:[]}),undefined);
 confirmarRascunho(p,draft,salvo.texto);
 assert.equal(recuperar(p),undefined);
 guardar(draft,'');
 assert.equal(recuperar(copia),undefined);
});

test('retomar uma sequência de irmãos após um ramo livre mantém o nível e o grupo dos passos',()=>{
 const p=page('Ficha'),pai=makeNode(p,rootOf(p),'Ciclo celular');
 const a=makeNode(p,pai,'A','',{agrupado:true}),b=makeNode(p,pai,'B','',{agrupado:true});
 p.secuencias=[{id:'rota',ids:[a.id,b.id]}];
 const detalhe=confirmarRascunho(p,iniciarRamaLibre(p,b),'Detalhe de B');
 const passo=iniciarPasoLibre(p,b.id,'rota');
 assert.equal(passo.parentId,pai.id);
 assert.equal(passo.node.agrupado,true);
 const c=confirmarRascunho(p,passo,'C');
 assert.equal(c.parent,pai.id);
 assert.equal(detalhe.parent,b.id);
 assert.equal(pai.ciclo,undefined);
 assert.deepEqual(p.secuencias[0].ids,[a.id,b.id]);
 // Um tema isolado ou um caminho entre ramos mantém o comportamento anterior.
 for(const ids of [[b.id],[pai.id,b.id]]){
  p.secuencias[0].ids=ids;
  assert.equal(iniciarPasoLibre(p,b.id,'rota').parentId,b.id);
 }
});

test('o limite de 150 níveis protege a gravação e permite continuar com irmãos',()=>{
 const p=page('Ficha');
 let pai=rootOf(p);
 for(let i=1;i<149;i++)pai=makeNode(p,pai,String(i));
 const avo=pai;
 const ciclo=makeNode(p,avo,'Ciclo celular');
 const folha=confirmarRascunho(p,iniciarRamaLibre(p,ciclo),'Nível 150');
 const antes=structuredClone(p);
 assert.throws(()=>iniciarRamaLibre(p,folha),/menos profundo/);
 assert.deepEqual(p,antes);
 const passo=iniciarPasoLibre(p,folha.id,null);
 assert.equal(passo.parentId,ciclo.id);
 assert.ok(confirmarRascunho(p,passo,'Irmão no nível 150'));
 assert.doesNotThrow(()=>readBook({v:1,pages:[p]}));
});

test('se o pai muda para o último nível antes da confirmação, o mapa permanece legível',()=>{
 const p=page('Ficha');
 let limite=rootOf(p);
 for(let i=1;i<150;i++)limite=makeNode(p,limite,String(i));
 const pai=makeNode(p,rootOf(p),'Ciclo');
 const livre=iniciarRamaLibre(p,pai),etapa=iniciarRascunho(p,pai);
 pai.parent=limite.id;
 const antes=structuredClone(p);
 assert.equal(confirmarRascunho(p,livre,'Detalhe'),null);
 assert.equal(confirmarRascunho(p,etapa,'Etapa'),null);
 assert.deepEqual(p,antes);
 assert.doesNotThrow(()=>readBook({v:1,pages:[p]}));
});
