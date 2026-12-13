import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {pedidoEdicao,lerProposta,querEditarMapa} from '../dist/mapa-tutor-pedido.js';
import {editarComTutor} from '../dist/mapa-tutor-proposta.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';

function exemplo(){
 const p=mapaLibre('Estudo'),no=makeNode(p,p.nodes[0],'Formas','nota do foco');
 const outro=makeNode(p,p.nodes[0],'Revisão','outra nota privada');
 return {p,no,outro,turno:{no,titulo:no.title,falas:[],pergunta:'Quais são as formas?'}};
}
test('Responder reconhece um pedido de edição e preserva perguntas e frases comuns',()=>{
 for(const s of ['Hacé los nodos','Haz los nodos','Haceme dos nodos','Faz os nós','¿Podés crear dos nodos A y B?','Renomeie este nó para X','Mova o ramo para Revisão','Quero que reorganize meu mapa','Creá los nodos “Uno” y “Dos”'])assert.equal(querEditarMapa(s),true,s);
 for(const s of ['¿Cómo se hacen los nodos?','No hagas los nodos','Não lembro','Como agrupar os nós?','No se transmite','Cria uma ligação no organismo','Quero uma explicação'])assert.equal(querEditarMapa(s),false,s);
});
test('em mapas grandes, o pedido cabe no canal e só usa identificadores locais e a nota do foco',()=>{
 const {p,no,outro,turno}=exemplo();
 for(let i=0;i<3000;i++)p.nodes.push({id:'origem-'+i,parent:p.nodes[0].id,title:'Grupo '+i});
 p.nodes.push(...p.nodes.splice(1,1));
 const envio=pedidoEdicao(p,turno,'Organize em grupos');
 const dados=JSON.parse(envio.contexto);
 assert.ok(envio.pergunta.length<2000&&envio.contexto.length<=64000);
 assert.equal(dados.parcial,true);
 assert.ok(dados.nos.some(n=>n[0]===dados.foco));
 assert.equal(envio.nomes.get(dados.foco),no.id);
 assert.equal(dados.estudo.nota,no.note);
 for(const s of [no.id,outro.id,p.id,'origem-','outra nota privada'])assert.ok(!envio.contexto.includes(s));
 assert.throws(()=>lerProposta(JSON.stringify({mensagem:'',operacoes:[{op:'apagar',id:no.id}]}),envio.nomes));
 assert.throws(()=>lerProposta('Isto não é uma edição',envio.nomes));
 assert.throws(()=>lerProposta('{"operacoes": []}',envio.nomes));
});

function preparar(t,consultar,inicial=''){
 const {p,no,turno}=exemplo(),antes=structuredClone(p);
 class Campo{
  hidden=false;value='';style={};classList={toggle(){}};
  partes=new Map();
  querySelector(s){
   if(!this.partes.has(s))this.partes.set(s,new Campo());
   return this.partes.get(s);
  }
  querySelectorAll(){return []}
  setAttribute(){}
  replaceChildren(...linhas){this.filhos=linhas}
  showModal(){this.open=true}
  close(){this.open=false}
  remove(){}
  focus(){}
  setSelectionRange(){}
 }
 let d,gravados=0;
 globalThis.document={createElement:()=>new Campo(),body:{append:el=>{d=el;d.querySelector('section').hidden=true}}};
 t.after(()=>delete globalThis.document);
 const acao=editarComTutor({turno,inicial,page:()=>p,disponivel:()=>({consultar,local:true}),fechar(){},
  aplicar:plano=>{aplicarEdicaoTutor(p,plano);gravados++}});
 const $=s=>d.querySelector(s),b=k=>$('[data-ui="'+k+'"]');
 const enviar=pedido=>{
  $('textarea').value=pedido;
  return $('form').onsubmit({preventDefault(){}});
 };
 return {p,no,antes,acao,enviar,$,b,d,gravados:()=>gravados};
}
test('a proposta do ChatGPT admite esclarecimento e aguarda confirmação explícita uma única vez',async t=>{
 const pedidos=[];
 const ctx=preparar(t,async x=>{
  assert.equal(x.acao,'editar');x.parcial('{"mensagem":');
  const dados=JSON.parse(x.contexto);pedidos.push(dados);
  if(pedidos.length===1)return '{"mensagem":"Qual é o grupo?","operacoes":[]}';
  const {foco}=dados;
  return JSON.stringify({mensagem:'Separei duas etapas para revisão.',operacoes:[
   {op:'criar',pai:foco,titulo:'Parte A',ref:'$1'},{op:'criar',pai:'$1',titulo:'Detalhe'},
   {op:'essencial',id:'$1',valor:true}
  ]});
 });
 const {enviar,b,$,p,antes,gravados}=ctx;
 await enviar('Reorganize o mapa');
 assert.match($('.te-retorno').textContent,/Qual é o grupo/);
 assert.ok($('section').hidden);assert.deepEqual(p,antes);
 await enviar('O da primeira aula');
 assert.equal(pedidos[1].anterior.pedido,'Reorganize o mapa');
 assert.equal($('ol').filhos.length,3);
 assert.equal($('section').hidden,false);
 assert.deepEqual(p,antes);assert.equal(gravados(),0);
 b('aplicar').onclick();b('aplicar').onclick();
 assert.equal(gravados(),1);
 assert.equal(p.nodes.at(-1).parent,p.nodes.at(-2).id);
 assert.equal(p.nodes.at(-2).pulse,true);
});
test('ajustar e cancelar preservam o mapa mesmo com a resposta em trânsito',async t=>{
 let sinal;
 const {p,antes,b,enviar,$,gravados}=preparar(t,({signal})=>{sinal=signal;return new Promise(()=>{})});
 await enviar('Renomeie este nó para Novas formas');
 assert.equal(sinal,undefined);
 assert.equal($('section').hidden,false);
 b('ajustar').onclick();b('aplicar').onclick();
 assert.deepEqual(p,antes);
 const revisao=enviar('Reorganize tudo em três grupos');
 b('cancelar').onclick();await revisao;
 assert.equal(sinal.aborted,true);assert.deepEqual(p,antes);assert.equal(gravados(),0);
});
test('uma resposta antiga e um plano já exibido não sobrescrevem mudanças manuais',async t=>{
 let terminar;
 const {p,no,b,enviar,$,gravados}=preparar(t,async({contexto})=>{
  await new Promise(r=>{terminar=r});
  return JSON.stringify({mensagem:'ok',operacoes:[{op:'apagar',id:JSON.parse(contexto).foco}]});
 });
 const pedido=enviar('Reorganize o mapa');
 no.note='texto novo';terminar();await pedido;
 assert.match($('.te-retorno').textContent,/cambió/);
 assert.ok($('section').hidden);
 await enviar('Apague este ramo');
 assert.ok(!$('section').hidden);
 no.title='Outro título';b('aplicar').onclick();
 assert.match($('.te-retorno').textContent,/cambió/);
 assert.equal(gravados(),0);assert.equal(p.nodes.length,3);
});
test('sem conta, a interface diferencia comandos locais de pedidos que precisam de IA',async t=>{
 const {b,enviar,$,p,antes}=preparar(t);
 await enviar('Organize por assunto');
 assert.match($('.te-retorno').textContent,/necesitás ChatGPT/);
 assert.ok(!b('conectar').hidden);
 await enviar('Marque este nó como essencial');
 assert.equal($('.te-retorno').textContent,'Comando local');
 assert.deepEqual(p,antes);
 b('sair').onclick();assert.deepEqual(p,antes);
});


test('un pedido de nodos en Responder usa una sola vez la conexión ya activa y espera confirmación',async t=>{
 const llamadas=[];
 const {p,antes,b,$,gravados}=preparar(t,async({contexto})=>{
  const {pedido,foco}=JSON.parse(contexto);
  llamadas.push(pedido);
  return JSON.stringify({operacoes:[{op:'criar',pai:foco,titulo:'Ejemplo'}]});
 },'Hacé los nodos sobre el ciclo');
 await new Promise(r=>setImmediate(r));
 assert.deepEqual(llamadas,['Hacé los nodos sobre el ciclo']);
 assert.equal($('section').hidden,false,$('.te-retorno').textContent);
 assert.deepEqual(p,antes);
 b('aplicar').onclick();
 assert.equal(gravados(),1);
 assert.equal(p.nodes.at(-1).title,'Ejemplo');
});
