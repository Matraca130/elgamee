import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,rootOf,makeNode,find,readBook,setOlvido,conectarFlecha} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {guardarSecuencia} from '../dist/mapa-secuencias-libres.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {tamanoVisible} from '../dist/mapa-tamano.js';
import {fichaNueva,personajes} from '../dist/mapa-estudio.js';
import {aplicarEdicaoTutor,cancelarEdicaoTutor,proporEdicaoTutor,assinaturaEdicaoTutor} from '../dist/mapa-tutor-edicao.js';

function exemplo(){
 const p=mapaLibre('Revisão'),centro=rootOf(p);
 const a=makeNode(p,centro,'Primeiro'),b=makeNode(p,centro,'Segundo');
 const c=makeNode(p,a,'Detalhe','Exemplo');
 return {p,centro,a,b,c};
}
const reler=p=>readBook({v:1,pages:[JSON.parse(JSON.stringify(p))]}).pages[0];
function propor(p,acoes){
 const plano=proporEdicaoTutor(p,acoes);
 assert.ifError(plano.error);
 return plano;
}

test('prévia imutável, sem gravação automática, com referências locais só para este lote',()=>{
 const {p,a,b}=exemplo(),antes=structuredClone(p);
 const pedido=[
  {op:'criar',pai:a.id,titulo:'Ideia',ref:'$1',nota:'Para lembrar'},
  {op:'criar',pai:'$1',titulo:'Ponto',ref:'$2'},
  {op:'renomear',id:b.id,titulo:'Conclusão'},
  {op:'anotar',id:'$2',nota:'Em uma linha'},
  {op:'conectar',de:'$2',para:b.id}
 ];
 const plano=propor(p,pedido);
 assert.deepEqual(p,antes);
 assert.equal(plano.destrutivo,false);
 assert.match(plano.summary,/5 cambios en “Revisão”/);
 assert.match(plano.items[0],/Primeiro › Ideia.+Para lembrar/);
 assert.match(plano.items[1],/Primeiro › Ideia › Ponto/);
 assert.match(plano.items[4],/Ponto.+Conclusão/);
 assert.throws(()=>plano.items.pop());
 assert.throws(()=>plano.items=[]);
 assert.throws(()=>aplicarEdicaoTutor(p,{...plano}));
 pedido[0].titulo='Injeção posterior';
 const copia=structuredClone(p),foco=aplicarEdicaoTutor(copia,plano);
 assert.deepEqual(p,antes);
 const resultado=reler(copia);
 assert.equal(find(resultado,b.id).title,'Conclusão');
 const filho=find(resultado,foco),pai=find(resultado,filho.parent);
 assert.equal(filho.title,'Ponto');assert.equal(filho.note,'Em uma linha');
 assert.equal(pai.title,'Ideia');assert.equal(pai.note,'Para lembrar');
 assert.equal(pai.parent,a.id);assert.notEqual(pai.id,'$1');
 assert.deepEqual(resultado.links,[{a:filho.id,b:b.id,arrow:true}]);
 assert.throws(()=>aplicarEdicaoTutor(p,plano));
 assert.ok(proporEdicaoTutor(p,[{op:'apagar',id:'$1'}]).error);
});

test('a autorização expira ao cancelar ou alterar a página, mas o relógio não interrompe a revisão',()=>{
 const {p,a,b}=exemplo(),acoes=[{op:'mover',id:a.id,pai:b.id}];
 const original=structuredClone(p);
 const cancelado=propor(p,acoes);
 cancelarEdicaoTutor(cancelado);
 assert.throws(()=>aplicarEdicaoTutor(p,cancelado));
 for(const alterar of [
  q=>q.id='outra-pagina',
  q=>q.explanation='Explicação da página alterada',
  q=>q.nodes[2].note='Escrita durante a revisão',
  q=>q.memory.push({id:'outro',text:'Nova ideia'}),
  q=>q.explicaciones=[{id:'x',nodo:a.id,texto:'Mudou'}],
  q=>q.links.push({a:a.id,b:b.id}),
  q=>guardarSecuencia(q,null,[a.id,b.id]),
  q=>setOlvido(q,q.nodes[1],true)
 ]){
  const plano=propor(p,acoes),mudou=structuredClone(p);
  alterar(mudou);
  assert.notEqual(assinaturaEdicaoTutor(mudou),assinaturaEdicaoTutor(p));
  const antes=structuredClone(mudou);
  assert.throws(()=>aplicarEdicaoTutor(mudou,plano),/cambió/);
  assert.deepEqual(mudou,antes);
  assert.throws(()=>aplicarEdicaoTutor(p,plano));
 }
 assert.deepEqual(p,original);
 const plano=propor(p,acoes);
 p.study={total:999};
 assert.equal(aplicarEdicaoTutor(p,plano),a.id);
 assert.equal(p.study.total,999);
 assert.equal(find(reler(p),a.id).parent,b.id);
});

test('o tutor agrupa entre ramos, move uma árvore e cria sequência livre mantendo vínculos',()=>{
 const {p,a,b,c,centro}=exemplo();
 const d=makeNode(p,b,'Outro'),e=makeNode(p,c,'Mais');
 const grupo=propor(p,[
  {op:'agrupar',ids:[c.id,d.id],titulo:'Conjunto',ref:'$1'},
  {op:'criar',pai:'$1',titulo:'Último',ref:'$2'},
  {op:'sequencia',ids:[c.id,d.id,'$2']},
  {op:'mover',id:'$1',pai:a.id}
 ]);
 assert.equal(c.parent,a.id);
 const id=aplicarEdicaoTutor(p,grupo),salvo=reler(p),g=gruposVisuais(salvo.nodes).destinos.get(id);
 assert.equal(g.pai.parent,a.id);
 assert.equal(find(salvo,a.id).parent,centro.id);
 assert.equal(find(salvo,e.id).parent,c.id);
 assert.deepEqual(g.ramos.map(x=>x.title),['Detalhe','Outro','Último']);
 assert.deepEqual(salvo.secuencias[0].ids,g.ramos.map(x=>x.id));
 assert.equal(find(salvo,c.id).note,'Exemplo');
 assert.ok(proporEdicaoTutor(salvo,[{op:'conectar',de:d.id,para:c.id}]).error);
 assert.ok(proporEdicaoTutor(salvo,[{op:'sequencia',ids:[c.id,d.id]}]).error);
});

test('a estrela, o tamanho, a cor e a Memória preservam a escala original e a lista de Olvidos',()=>{
 const {p,a}=exemplo();
 setOlvido(p,a,true);a.textSize=130;
 const plano=propor(p,[{op:'essencial',id:a.id,valor:true},{op:'memoria',id:a.id,valor:true},
  {op:'tamanho',id:a.id,valor:180},{op:'cor',id:a.id,valor:1}]);
 assert.match(plano.items[3],/Turquesa/);
 aplicarEdicaoTutor(p,plano);
 const q=reler(p),novo=find(q,a.id);
 assert.equal(novo.forgot,true);assert.equal(novo.pulse,true);
 assert.equal(novo.color,1);assert.equal(tamanoVisible(novo),180);
 q.memory.push({id:'livre',text:'Pista',side:1,pair:a.id});
 aplicarEdicaoTutor(q,propor(q,[{op:'essencial',id:a.id,valor:false},{op:'memoria',id:a.id,valor:false}]));
 const revisto=reler(q);
 assert.equal(tamanoVisible(find(revisto,a.id)),130);
 assert.equal(find(revisto,a.id).forgot,false);
 assert.equal(revisto.memory[0].pair,undefined);
 assert.equal(revisto.memory[0].text,'Pista');
 assert.deepEqual(revisto.olvidos,p.olvidos);
});

test('uma exclusão informa os efeitos e limpa só as referências do ramo confirmado',()=>{
 const {p,centro,a,b,c}=exemplo();
 const d=makeNode(p,a,'Continuação');
 agregarEtapas(p,a,[{id:c.id},{id:d.id}]);
 c.forgot=true;
 p.memory.push({id:'livre',topic:c.id,text:'Lembrete'});
 p.explicaciones=[{id:'exp',texto:'Detalhe explicado',nodo:c.id}];
 setOlvido(p,c,true);
 conectarFlecha(p,c.id,b.id);
 guardarSecuencia(p,null,[b.id,c.id]);
 const antes=structuredClone(p);
 const plano=propor(p,[{op:'apagar',id:a.id}]);
 assert.deepEqual(p,antes);
 assert.equal(plano.destrutivo,true);
 for(const efeito of ['2 subnodos','1 explicación','1 nota','1 marca de Memoria','1 marca de Olvidos',
  '1 conexión','1 paso de secuencia','2 etapas de ciclo','En Memoria se conserva 1 apunte sin vínculo'])assert.ok(plano.items[0].includes(efeito),efeito);
 assert.equal(aplicarEdicaoTutor(p,plano),centro.id);
 const revisto=reler(p);
 assert.equal(revisto.nodes.length,2);
 assert.equal(revisto.nodes[1].id,b.id);
 assert.equal(revisto.olvidos,undefined);
 assert.equal(revisto.explicaciones,undefined);
 assert.deepEqual(revisto.links,[]);
 assert.deepEqual(revisto.secuencias[0].ids,[b.id]);
 assert.equal(revisto.memory[0].topic,null);
 assert.equal(revisto.memory[0].text,'Lembrete');
});

test('a confirmação de nota e desconexão mostra o conteúdo substituído e a direção da seta',()=>{
 const {p,a,b,c}=exemplo();
 conectarFlecha(p,c.id,b.id);
 assert.ok(proporEdicaoTutor(p,[{op:'desconectar',de:b.id,para:c.id}]).error);
 const plano=propor(p,[{op:'anotar',id:c.id,nota:'Revisada'},{op:'desconectar',de:c.id,para:b.id}]);
 assert.ok(plano.destrutivo);
 assert.match(plano.items[0],/Exemplo.+Revisada/);
 aplicarEdicaoTutor(p,plano);
 assert.equal(p.links.length,0);
 assert.equal(find(p,c.id).note,'Revisada');
 assert.equal(find(p,c.id).parent,a.id);
});

test('não aceita alterações parciais, campos alheios, referências inválidas, duplicatas ou ciclos de pais',()=>{
 const {p,centro,a,b,c}=exemplo();
 agregarEtapas(p,a,[{id:c.id}]);
 const antes=structuredClone(p);
 const valido={op:'criar',pai:b.id,titulo:'Novo',ref:'$1'};
 for(const ruim of [
  null,{},[],{op:'constructor'},{op:'abrir',url:'https://example.org'},
  {...valido,titulo:'Outra',ref:'$1'},{...valido,titulo:'Outro',ref:'123'},
  {...valido,titulo:' '},{...valido,titulo:'a'.repeat(121)},{...valido,ref:'$2',titulo:'Nóvo'},
  {...valido,ref:'$2',titulo:'Outro',script:'alert(1)'},{op:'anotar',id:a.id,nota:'x'.repeat(16001)},
  {op:'anotar',id:a.id,nota:22},{op:'mover',id:centro.id,pai:b.id},{op:'mover',id:a.id,pai:c.id},
  {op:'mover',id:c.id,pai:b.id},{op:'apagar',id:centro.id},{op:'apagar',id:'outra-pagina'},
  {op:'essencial',id:a.id,valor:1},{op:'memoria',id:a.id,valor:'true'},{op:'tamanho',id:a.id,valor:95},
  {op:'cor',id:a.id,valor:8},{op:'renomear',id:a.id,titulo:'Segundo'},
  {op:'agrupar',ids:[a.id,c.id],titulo:'X'},{op:'sequencia',ids:[a.id,a.id]},
  {op:'conectar',de:a.id,para:a.id},{op:'desconectar',de:a.id,para:c.id},
  {op:'apagar',id:'$2'},{op:'anotar',id:a.id}
 ]){
  const plano=proporEdicaoTutor(p,[valido,ruim]);
  assert.ok(plano.error,JSON.stringify(ruim)?.slice(0,100));
  assert.throws(()=>aplicarEdicaoTutor(p,plano));
  assert.deepEqual(p,antes);
 }
 assert.ok(proporEdicaoTutor(p,Array(31).fill(valido)).error);
 assert.ok(proporEdicaoTutor(p,[]).error);
});

test('o progresso da ficha é informado antes de alterar um tema principal',()=>{
 const p=fichaNueva(personajes.keys().next().value);
 p.nodes[1].completo=true;
 const plano=propor(p,[{op:'mover',id:p.nodes[1].id,pai:p.nodes[2].id}]);
 assert.match(plano.items.at(-1),/progreso de la ficha pasa de 1\/\d+ a 0\/\d+/);
});

test('títulos idênticos têm indicação de posição e não autorizam nenhum outro alvo',()=>{
 const {p,a,c}=exemplo();
 const outro=makeNode(p,a,c.title);
 const plano=propor(p,[{op:'apagar',id:outro.id}]);
 assert.match(plano.items[0],/Detalhe \(2 de 2\)/);
 aplicarEdicaoTutor(p,plano);
 assert.equal(find(p,c.id).note,'Exemplo');
 assert.equal(find(p,outro.id),undefined);
});

test('o limite de profundidade rejeita até um lote que só excede o máximo no último nó',()=>{
 const p=mapaLibre('Mapa extenso');
 let pai=rootOf(p);
 for(let i=1;i<=149;i++)pai=makeNode(p,pai,'Nível '+i);
 const acoes=[{op:'criar',pai:pai.id,titulo:'Limite',ref:'$1'}];
 const plano=propor(p,acoes);
 assert.ok(proporEdicaoTutor(p,[...acoes,{op:'criar',pai:'$1',titulo:'Excede'}]).error);
 assert.equal(p.nodes.length,150);
 aplicarEdicaoTutor(p,plano);
 assert.equal(reler(p).nodes.length,151);
});

test('la vista previa está en español y conserva el contenido literal que escribió el alumno',()=>{
 const {p,a,c,centro}=exemplo();
 const plano=propor(p,[
  {op:'criar',pai:a.id,titulo:'Meu termo',nota:'Anotação original',ref:'$1'},
  {op:'cor',id:'$1',valor:3},
  {op:'memoria',id:'$1',valor:true},
  {op:'essencial',id:'$1',valor:true}
 ]);
 assert.deepEqual(plano.items,[
  'Crear “Revisão › Primeiro › Meu termo” con la nota “Anotação original”',
  'Cambiar el color de “Revisão › Primeiro › Meu termo” a Ámbar en el modo Por rama',
  'Guardar en Memoria “Revisão › Primeiro › Meu termo”',
  'Marcar como esencial “Revisão › Primeiro › Meu termo”'
 ]);
 const rechazar=accion=>proporEdicaoTutor(p,[accion]).error;
 assert.match(rechazar({op:'apagar',id:centro.id}),/No podés borrar/);
 assert.match(rechazar({op:'mover',id:a.id,pai:c.id}),/dentro de sí misma/);
 agregarEtapas(p,a,[{id:c.id}]);
 assert.match(rechazar({op:'mover',id:c.id,pai:centro.id}),/retirala primero del ciclo/);
});

test('se abren todos los destinos de una propuesta, incluso los antecesores plegados',()=>{
 const {p,centro,a,b,c}=exemplo(),otra=makeNode(p,centro,'Otra');
 makeNode(p,otra,'Oculta');
 for(const n of [a,b,c,otra])n.collapsed=true;
 const plan=propor(p,[{op:'criar',pai:c.id,titulo:'Uno'},{op:'criar',pai:b.id,titulo:'Dos'}]);
 assert.equal(a.collapsed,true);
 aplicarEdicaoTutor(p,plan);
 const q=reler(p);
 for(const n of [a,b,c])assert.ok(!find(q,n.id).collapsed,n.title);
 assert.ok(find(q,otra.id).collapsed);
});
