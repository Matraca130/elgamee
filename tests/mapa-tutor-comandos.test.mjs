import test from 'node:test';
import assert from 'node:assert/strict';
import {comandoTutor} from '../dist/mapa-tutor-comandos.js';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';

function exemplo(){
 const p=mapaLibre('Mapa');
 const n=makeNode(p,p.nodes[0],'Morfologia','Primeira nota'),d=makeNode(p,p.nodes[0],'Diagnóstico');
 return {p,n,d,pedir:pedido=>comandoTutor(p,n.id,pedido)};
}

test('pedidos locais produzem operações para revisão e deixam a página intacta',()=>{
 const {p,n,d,pedir}=exemplo(),antes=structuredClone(p),id=n.id;
 for(const [pedido,op] of [
  ['Renomeie este nó para Formas evolutivas',{op:'renomear',id,titulo:'Formas evolutivas'}],
  ['Renombrá la rama Diagnostico a “Diagnóstico y control”',{op:'renomear',id:d.id,titulo:'Diagnóstico y control'}],
  ['Por favor, mova Morfologia para Diagnóstico.',{op:'mover',id,pai:d.id}],
  ['Mové este nodo debajo de Diagnostico',{op:'mover',id,pai:d.id}],
  ['Conecte este nó a Diagnóstico',{op:'conectar',de:id,para:d.id}],
  ['Desconectá Diagnóstico de este nodo',{op:'desconectar',de:d.id,para:id}],
  ['Marque este nó como essencial',{op:'essencial',id,valor:true}],
  ['Desmarcá esta rama como esencial',{op:'essencial',id,valor:false}],
  ['Marcá este nodo en Memoria',{op:'memoria',id,valor:true}],
  ['Marque o ramo selecionado na memória',{op:'memoria',id,valor:true}],
  ['Adicione a nota “Revisar amanhã!”',{op:'anotar',id,nota:'Primeira nota\nRevisar amanhã!'}],
  ['Agregá una nota: repasar el lunes',{op:'anotar',id,nota:'Primeira nota\nrepasar el lunes'}],
  ['Apague a nota',{op:'anotar',id,nota:''}],
  ['Apague este ramo',{op:'apagar',id}],
  ['Borrá “Morfologia”',{op:'apagar',id}],
  ['Crie um nó chamado Ciclo biológico',{op:'criar',pai:id,titulo:'Ciclo biológico'}],
  ['Cambiá el color de este nodo a ámbar',{op:'cor',id,valor:3}],
  ['Mude a cor deste nó para azul',{op:'cor',id,valor:4}],
  ['Cambiá el tamaño de este nodo a 150%',{op:'tamanho',id,valor:150}],
  ['Agrupe Morfologia e Diagnóstico como Fundamentos',{op:'agrupar',ids:[id,d.id],titulo:'Fundamentos'}],
  ['Creá una secuencia: Diagnóstico y Morfologia',{op:'sequencia',ids:[d.id,id]}]
 ])assert.deepEqual(pedir(pedido),[op],pedido);
 assert.deepEqual(p,antes);
});

test('nomes literais conservam vírgulas, conectores e grafia entre aspas',()=>{
 const {p,n,d,pedir}=exemplo();
 const criar=titulo=>({op:'criar',pai:n.id,titulo});
 assert.deepEqual(pedir('Crie os ramos “A” e “B”'),[criar('A'),criar('B')]);
 assert.deepEqual(pedir('Creá las ramas «A, B», “C y D” y "E"'),[criar('A, B'),criar('C y D'),criar('E')]);
 const outro=makeNode(p,d,'Este nó');
 assert.deepEqual(pedir('Apague "Este nó"'),[{op:'apagar',id:outro.id}]);
 const menos=makeNode(p,d,'RNA-');
 makeNode(p,d,'RNA+');
 assert.deepEqual(pedir('Borrá RNA-'),[{op:'apagar',id:menos.id}]);
});

test('perguntas, solicitações de conteúdo e ordens compostas não viram edições literais',()=>{
 const {p,pedir}=exemplo();
 for(const valor of [
  'Como faço para apagar este nó?', '¿Podés borrar esta rama?', 'Não apague este ramo',
  'Crie um nó sobre o ciclo', 'Creá las ramas de la morfo de trypa', 'Crie os ramos com base no PDF',
  'Crie um nó chamado X no Diagnóstico', 'Mude a cor deste nó para outra',
  'Crie um nó chamado “Teste” e conecte com Diagnóstico', 'Apague este ramo e depois crie um novo',
  'Apague este nó, menos os filhos', 'Renomeie este nó para A e apague Diagnóstico',
  'Conecte este nó a outro', 'Mova este nó para o mais adequado', 'Anote a resposta que você deu',
  'Borra la rama «Diagnóstico', 'Apague este nó?','Renomeie este nó para ”','Agrupe tudo',
  'Crie os ramos "A", explique e dê exemplos', 'Crie um nó chamado "  "', '', null
 ])assert.equal(pedir(valor),null,valor);
 assert.equal(comandoTutor(p,'ausente','Apague este nó'),null);
});

test('homônimos exigem seleção, mesmo em outros ramos do mapa',()=>{
 const {p,n,d,pedir}=exemplo();
 makeNode(p,d,'Morfologia');
 assert.match(pedir('Apague Morfologia').error,/más de un nodo/);
 assert.match(pedir('Conecte “Morfologia” a Diagnóstico').error,/más de un nodo/);
 assert.deepEqual(pedir('Apague este nó'),[{op:'apagar',id:n.id}]);
});

test('pedidos naturales de nodos usan el foco o la rama nombrada, sin exigir comillas',()=>{
 const {p,n,d,pedir}=exemplo(),antes=structuredClone(p);
 for(const [texto,padre,titulos] of [
  ['Hacé los nodos Forma, Color y Tamaño',n,['Forma','Color','Tamaño']],
  ['¿Podés crear dos nodos A y B debajo de Diagnóstico?',d,['A','B']],
  ['Creá los nodos A y B debajo del nodo Diagnóstico',d,['A','B']],
  ['Quiero que hagas los nodos Uno y Dos',n,['Uno','Dos']],
  ['Ahora hacé los nodos A y B',n,['A','B']],
  ['¿Me hacés los nodos A y B?',n,['A','B']],
  ['Puedes hacerme los nodos A y B',n,['A','B']],
  ['Faça os nós Um e Dois',n,['Um','Dois']],
  ['Armá los nodos “Norte y Sur” y “Este”',n,['Norte y Sur','Este']]
 ])assert.deepEqual(pedir(texto),titulos.map(titulo=>({op:'criar',pai:padre.id,titulo})),texto);
 for(const texto of ['Hacé los nodos','Hacé los nodos acá','Haz los nodos ahora','Haz los nodos de la respuesta','Hacé los nodos sobre el ciclo','Hacé los nodos A y borrá B'])assert.equal(pedir(texto),null,texto);
 assert.deepEqual(p,antes);
});
