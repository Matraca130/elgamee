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

function preparar(t,consultar,inicial='',buscarPDF,tema,inline=false){
 const {p,no,turno}=exemplo();
 if(tema)p.nodes[0].title=tema;
 const antes=structuredClone(p);
 class Campo{
  hidden=false;value='';style={};classList={toggle(){}};
  partes=new Map();
  querySelector(s){
   if(!this.partes.has(s))this.partes.set(s,new Campo());
   return this.partes.get(s);
  }
  querySelectorAll(){return []}
  setAttribute(){}
  removeAttribute(){}
  isConnected=true;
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
 const acao=editarComTutor({turno,inicial,buscarPDF,contenedor:inline?document.body:null,page:()=>p,disponivel:()=>({consultar,local:true}),fechar(){},
  aplicar:plano=>{aplicarEdicaoTutor(p,plano);gravados++}});
 const $=s=>d.querySelector(s),b=k=>$('[data-ui="'+k+'"]');
 const enviar=pedido=>{
  $('textarea').value=pedido;
  return $('form').onsubmit({preventDefault(){}});
 };
 return {p,no,turno,antes,acao,enviar,$,b,d,gravados:()=>gravados};
}
test('Editar mapa ofrece Organizar por virus sin IA, con vista previa y una sola confirmación',async t=>{
 const {p,no,b,$,antes,gravados}=preparar(t,undefined,'',undefined,'Herpes');
 assert.equal(b('organizar').hidden,false);
 assert.equal(b('organizar').textContent,'Organizar por virus');
 await b('organizar').onclick();
 assert.equal($('section').hidden,false);
 assert.ok($('ol').filhos.some(li=>/Mover .+Formas.+Herpes general/.test(li.textContent)));
 assert.deepEqual(p,antes);
 b('ajustar').onclick();b('aplicar').onclick();
 assert.deepEqual(p,antes);
 await b('organizar').onclick();
 b('aplicar').onclick();b('aplicar').onclick();
 assert.equal(gravados(),1);
 assert.equal(p.nodes.find(n=>n.id===no.id).parent,p.nodes.find(n=>n.title==='Herpes general').id);
});
test('a proposta do ChatGPT admite esclarecimento e aguarda confirmação explícita uma única vez',async t=>{
 const pedidos=[];
 const ctx=preparar(t,async x=>{
  assert.equal(x.acao,'editar');x.parcial('{"mensagem":');
  const dados=JSON.parse(x.contexto);pedidos.push(dados);
  if(pedidos.length===1)return '{"mensagem":"Qual é o grupo?","operacoes":[]}';
  const {foco}=dados;
  return JSON.stringify({mensagem:'Separei duas etapas para revisão.',citas:[dados.estudo.extracto],operacoes:[
   {op:'criar',pai:foco,titulo:'Parte A',ref:'$1'},{op:'criar',pai:'$1',titulo:'Detalhe'},
   {op:'essencial',id:'$1',valor:true}
  ]});
 });
 const {enviar,b,$,p,antes,gravados}=ctx;
 ctx.turno.fonte={titulo:'Guía',pagina:4,snippet:'Parte A contiene un elemento denominado Detalhe.'};
 await enviar('Reorganize o mapa');
 assert.match($('.te-retorno').textContent,/Indicá qué nodos/);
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
 assert.equal(b('organizar').hidden,true);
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
  const {pedido,foco,estudo}=JSON.parse(contexto);
  llamadas.push(pedido);
  return JSON.stringify({citas:[estudo.extracto],operacoes:[{op:'criar',pai:foco,titulo:'Ejemplo'}]});
 },'Hacé los nodos sobre el ciclo',async(pedido,signal)=>{
  assert.equal(signal.aborted,false);
  assert.equal(pedido,'Hacé los nodos sobre el ciclo');
  return {titulo:'Guía de estudio',pagina:42,snippet:'Ejemplo de las fases de un ciclo.'};
 });
 await new Promise(r=>setImmediate(r));
 assert.deepEqual(llamadas,['Hacé los nodos sobre el ciclo']);
 assert.equal($('section').hidden,false,$('.te-retorno').textContent);
 assert.deepEqual(p,antes);
 b('aplicar').onclick();
 assert.equal(gravados(),1);
 assert.equal(p.nodes.at(-1).title,'Ejemplo');
});

test('las ediciones con contenido nuevo exigen citas válidas y permiten comandos literales sin PDF',async t=>{
 const {p,antes,$,enviar,turno}=preparar(t,async({contexto})=>JSON.stringify({
  mensagem:'Contenido sin respaldo.',citas:['Frase que no está en la guía.'],
  operacoes:[{op:'criar',pai:JSON.parse(contexto).foco,titulo:'Inventado'}]
 }));
 for(const fonte of [undefined,{titulo:'Guía',pagina:1,snippet:'Este tema requiere un desarrollo posterior.'}]){
  turno.fonte=fonte;
  await enviar('Agregá los nodos sobre la clasificación');
  assert.match($('.te-retorno').textContent,/PDF/);
  assert.doesNotMatch($('.te-retorno').textContent,/sin respaldo/);
  assert.ok($('section').hidden);
  assert.deepEqual(p,antes);
 }
 turno.fonte=undefined;
 await enviar('Creá los nodos “Uno” y “Dos”');
 assert.equal($('section').hidden,false);
 assert.equal($('ol').filhos.length,2);
 assert.deepEqual(p,antes);
});

test('una respuesta tardía con un PDF reemplazado queda fuera de la vista previa',async t=>{
 const fonte={titulo:'Guía',pagina:2,snippet:'Primer punto seguido del segundo punto.'};
 const {turno,enviar,$}=preparar(t,async({contexto})=>{
  turno.fonte={...fonte,pagina:3};
  return JSON.stringify({citas:[fonte.snippet],operacoes:[{op:'criar',pai:JSON.parse(contexto).foco,titulo:'Primer punto'}]});
 });
 turno.fonte=fonte;
 await enviar('Creá los nodos sobre los puntos');
 assert.match($('.te-retorno').textContent,/PDF cambió/);
 assert.ok($('section').hidden);
});

test('un pedido libre ya enviado abre la previa del Tutor sin exigir otro clic',async t=>{
 let solicitudes=0;
 const {p,b,$,antes,gravados}=preparar(t,async ({contexto})=>{
  solicitudes++;
  return JSON.stringify({mensagem:'Propuesta',operacoes:[{op:'essencial',id:JSON.parse(contexto).foco,valor:true}]});
 },'Destacá el punto que acabamos de comentar');
 await new Promise(setImmediate);
 assert.equal(solicitudes,1);assert.equal($('section').hidden,false);
 assert.deepEqual(p,antes);assert.equal(gravados(),0);
 b('aplicar').onclick();b('aplicar').onclick();
 assert.equal(gravados(),1);
});

test('el Tutor procesa un ciclo con el PDF y el diálogo previo sin mostrar otra ventana',async t=>{
 let recibido;
 const ctx=preparar(t,async({contexto})=>{
  const datos=recibido=JSON.parse(contexto);
  return JSON.stringify({mensagem:'Dos pasos',citas:[datos.estudo.extracto],operacoes:[
   {op:'criar',pai:datos.foco,titulo:'Inicio',ref:'$1'},
   {op:'criar',pai:datos.foco,titulo:'Fin',ref:'$2'},
   {op:'sequencia',nombre:'Ruta',cerrado:true,ids:['$1','$2']}
  ]});
 },'Armame el ciclo de este tema',async()=>({titulo:'Apunte',pagina:1,snippet:'La ruta va del Inicio al Fin y vuelve al Inicio.'}),undefined,true);
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(ctx.d.open,undefined);
 assert.match(recibido.pedido,/ciclo/);
 assert.deepEqual(ctx.p,ctx.antes);
 assert.equal(ctx.$('section').hidden,false,ctx.$('.te-retorno').textContent);
 ctx.b('aplicar').onclick();
 assert.equal(ctx.gravados(),1);
 assert.equal(ctx.p.secuencias[0].cerrado,true);
});
