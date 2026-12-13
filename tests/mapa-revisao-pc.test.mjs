import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {setImmediate as turno} from 'node:timers/promises';
import {receberNoPC,revisarNoPC,consultarNoPC,modeloPC,desconectarPC,revisaoVinculadaPC} from '../dist/mapa-revisao-pc.js';

const site='https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site';
const pc='http://127.0.0.1:47831';
const item={id:'interno',no:'no-privado',pagina:'privada',imagem:'privada',campo:'nota',
 rotulo:'Nota',caminho:'Estudo',texto:'2+2=3',limite:120};
const mensagem=(alvo,data,source,origin,ports=[])=>alvo.dispatchEvent(Object.assign(new Event('message'),{data,source,origin,ports}));
const janela=origin=>{
 const w=new EventTarget();
 w.location={origin,replace:url=>{w.redirecionou=url}};
 w.top=w;
 w.close=()=>{w.closed=true;w.dispatchEvent(new Event('pagehide'))};
 return w;
};
function montar(t,{conta=true,chat=false}={}){
 const pai=janela(site),filha=janela(pc),ok={hidden:true},cancelar={},conectar={hidden:true},p={},strong={};
 const box={querySelectorAll:()=>[conectar,ok,cancelar],querySelector:s=>s==='p'?p:strong};
 const controle=new AbortController(),mensagens=[],consultas=[],estados=[],contador=[];
 const doc={querySelector:()=>true,createElement:s=>s==='section'?box:{},head:{append(){}},body:{replaceChildren(){}}};
 const abriu=Promise.withResolvers();
 const estado=(s,m)=>{estados.push([s,m]);if(m)abriu.resolve()};
 const pedido=()=>chat?consultarNoPC({pregunta:'Quanto é 2+2?',contexto:'Nota privada',anterior:'Troca anterior',
  signal:controle.signal,estado,parcial:(s,m)=>contador.push([s,m])}):
  revisarNoPC([item],{signal:controle.signal,progresso:(n,total)=>contador.push([n,total]),estado});
 filha.location.search='?revisaoPC=1'+(chat?'&consultaPC=1':'');
 pai.open=url=>{assert.equal(url,pc+'/mapa-mental.html'+filha.location.search);return filha};
 filha.opener=pai;
 pai.postMessage=(dados,origem)=>{
  assert.equal(origem,site);mensagens.push(dados);
  mensagem(pai,dados,filha,pc);
 };
 filha.postMessage=(dados,origem,ports)=>{
  assert.equal(origem,pc);mensagens.push(dados);
  mensagem(filha,dados,pai,site,ports);
 };
 globalThis.window=pai;
 globalThis.document=doc;
 t.after(()=>{controle.abort();filha.close();delete globalThis.window;delete globalThis.document});
 t.mock.method(globalThis,'fetch',async(url,opcoes)=>{
  if(url==='/plan/estado')return Response.json({active:'local',enabled:conta});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'gpt-teste',label:'gpt-teste'}]});
  assert.equal(url,'/plan/responder');
  consultas.push(JSON.parse(opcoes.body));
  if(consultas.at(-1).acao==='editar'){
   const texto=JSON.stringify({mensagem:'¿Qué rama?',operacoes:[]});
   return new Response(JSON.stringify({delta:'{'})+'\n'+JSON.stringify({texto})+'\n');
  }
  if(chat&&consultas.at(-1).tutor)return new Response('{"delta":"Son "}\n{"delta":"4."}\n{"texto":"Son 4."}\n');
  if(chat&&!consultas.at(-1).revisao)return new Response('{"delta":"São "}\n{"delta":"4."}\n{"texto":"São 4."}\n');
  const texto=JSON.stringify({resultados:[{id:'1',estado:'erro',motivo:'A soma é quatro.',trocas:[{de:'3',para:'4'}]}]});
  return new Response(JSON.stringify({delta:'{'})+'\n'+JSON.stringify({texto})+'\n');
 });
 return {pai,filha,ok,cancelar,conectar,strong,p,estado,controle,mensagens,consultas,estados,contador,pedido,abriu:abriu.promise,
  abrir:()=>{globalThis.window=filha;receberNoPC()}};
}

test('a pergunta volta em partes ao mapa e só sai após a autorização no computador',{timeout:3000},async t=>{
 const app=montar(t,{chat:true}),resposta=app.pedido();
 app.abrir();await app.abriu;
 assert.equal(app.mensagens[0].tipo,'atlas-consulta-pc-1');
 assert.doesNotMatch(JSON.stringify(app.mensagens),/2\+2|privada|anterior|cuenta|token/);
 assert.equal(app.ok.textContent,'Enviar solo esta vez');
 assert.equal(app.consultas.length,0);
 app.ok.onclick();app.ok.onclick();
 assert.equal(await resposta,'São 4.');
 assert.deepEqual(app.consultas,[{cuenta:'local',model:'gpt-teste',pregunta:'Quanto é 2+2?',contexto:'Nota privada',anterior:'Troca anterior',revisao:false}]);
 assert.deepEqual(app.contador,[['São ','gpt-teste'],['São 4.','gpt-teste']]);
 assert.ok(app.filha.closed);
});

test('uma edição antiga que só aceita revisão nunca recebe a pergunta',{timeout:3000},async t=>{
 const app=montar(t,{chat:true}),resposta=app.pedido();
 const antigo={tipo:'atlas-revisao-pc-1',nonce:crypto.randomUUID()};
 mensagem(app.pai,antigo,app.filha,pc);
 await assert.rejects(resposta,/atualizar/);
 assert.equal(app.mensagens.length,0);
 assert.equal(app.consultas.length,0);
});

test('uma pergunta não pode ser enviada por outra janela nem antes de confirmar',{timeout:3000},async t=>{
 const app=montar(t,{chat:true});
 app.abrir();
 const {port1,port2}=new MessageChannel();
 t.after(()=>{port1.close();port2.close()});
 const inicio={...app.mensagens[0],total:1};
 mensagem(app.filha,inicio,app.pai,site+'.example',[port2]);
 mensagem(app.filha,inicio,janela(site),site,[port2]);
 mensagem(app.filha,{...inicio,tipo:'atlas-revisao-pc-1'},app.pai,site,[port2]);
 await turno();
 assert.ok(app.ok.hidden);
 mensagem(app.filha,inicio,app.pai,site,[port2]);
 await once(port1,'message');
 port1.postMessage({pedido:{pregunta:'Teste',contexto:'',anterior:''}});
 assert.equal((await once(port1,'message'))[0].falha,'dados');
 assert.equal(app.consultas.length,0);
});

test('cancelar o chat ou ultrapassar os limites mantém os textos no site',{timeout:3000},async t=>{
 const app=montar(t,{chat:true});
 for(const caso of [{pregunta:' '},{pregunta:'a'.repeat(2001)},{contexto:'b'.repeat(64001)},{anterior:'c'.repeat(32001)}]){
  await assert.rejects(consultarNoPC({pregunta:'Teste',signal:app.controle.signal,...caso}),/validar/);
 }
 const resposta=app.pedido();
 app.abrir();await app.abriu;
 app.cancelar.onclick();
 await assert.rejects(resposta,/cancelada/);
 assert.equal(app.consultas.length,0);
 assert.ok(app.filha.closed);
});

test('o canal do computador só usa o plano após a confirmação e devolve os resultados à ficha original',{timeout:3000},async t=>{
 const app=montar(t),resposta=app.pedido();
 app.abrir();
 await app.abriu;
 assert.equal(app.ok.hidden,false);
 assert.equal(app.strong.textContent,'gpt-teste');
 assert.equal(app.consultas.length,0);
 assert.doesNotMatch(JSON.stringify(app.mensagens),/interno|privad|2\+2/);
 app.ok.onclick();
 app.ok.onclick();
 const [linha]=await resposta;
 assert.equal(app.consultas.length,1);
 const [pedido]=app.consultas;
 assert.equal(pedido.revisao,true);
 assert.match(pedido.pregunta,/tutor científico/);
 assert.equal(pedido.model,'gpt-teste');
 assert.doesNotMatch(pedido.contexto,/interno|privad/);
 assert.equal(linha.item,item);
 assert.equal(linha.correcao,'2+2=4');
 assert.equal(item.texto,'2+2=3');
 assert.deepEqual(app.contador.at(-1),[1,1]);
 assert.ok(app.estados.some(([s,m])=>s.includes('Recebendo')&&m==='gpt-teste'));
 assert.ok(app.filha.closed);
});

test('outras origens, janelas e desafios são ignorados e dados antecipados encerram a sessão',{timeout:3000},async t=>{
 const app=montar(t);
 app.abrir();
 const {port1,port2}=new MessageChannel();
 t.after(()=>{port1.close();port2.close()});
 const tentativa={...app.mensagens[0],total:1};
 mensagem(app.filha,tentativa,app.pai,site+'.example',[port2]);
 mensagem(app.filha,tentativa,janela(site),site,[port2]);
 mensagem(app.filha,{...tentativa,nonce:'errado'},app.pai,site,[port2]);
 await turno();
 assert.equal(app.ok.hidden,true);
 mensagem(app.filha,tentativa,app.pai,site,[port2]);
 await once(port1,'message');
 const falha=once(port1,'message');
 port1.postMessage({itens:[item]});
 assert.equal((await falha)[0].falha,'dados');
 assert.equal(app.ok.hidden,true);
 assert.equal(app.consultas.length,0);
});

test('a janela oferece configuração local sem transmitir credenciais ao site',{timeout:3000},async t=>{
 const app=montar(t,{conta:false}),resposta=app.pedido();
 app.abrir();
 await assert.rejects(resposta,/Conecte seu ChatGPT/);
 assert.ok(!app.filha.closed);
 app.ok.onclick();
 assert.equal(app.filha.redirecionou,'/mapa-mental.html?plan=cuenta');
 assert.equal(app.consultas.length,0);
});
test('o site recusa conexões de terceiros, pop-ups bloqueados e resultados malformados',{timeout:3000},async t=>{
 const app=montar(t);
 app.pai.location.origin='https://example.com';
 await assert.rejects(app.pedido(),/site oficial/);
 app.pai.location.origin=site;
 const abrir=app.pai.open;
 app.pai.open=()=>null;
 await assert.rejects(app.pedido(),/pop-ups/);
 app.pai.open=abrir;
 let porta;
 app.filha.postMessage=(dados,origem,ports)=>{porta=ports[0]};
 const resposta=app.pedido(),pronto={tipo:'atlas-revisao-pc-1',nonce:crypto.randomUUID()};
 mensagem(app.pai,pronto,app.filha,pc+'8');
 mensagem(app.pai,pronto,janela(pc),pc);
 assert.equal(porta,undefined);
 mensagem(app.pai,pronto,app.filha,pc);
 porta.postMessage({modelo:'gpt-teste'});
 porta.postMessage({confirmou:crypto.randomUUID()});
 await once(porta,'message');
 porta.postMessage({resultados:[{id:'2',estado:'correto',motivo:'Certo.',correcao:null}]});
 await assert.rejects(resposta,/validar/);
 porta.close();
});
test('cancelar no site encerra a confirmação e impede nova consulta',{timeout:3000},async t=>{
 const app=montar(t),resposta=app.pedido();
 app.abrir();await app.abriu;
 app.controle.abort();
 await assert.rejects(resposta,{name:'AbortError'});
 assert.ok(app.filha.closed);
 app.ok.onclick();
 assert.equal(app.consultas.length,0);
});
test('um segundo lote enviado pelo site interrompe o canal e não reutiliza a autorização',{timeout:3000},async t=>{
 const app=montar(t);
 app.abrir();
 const {port1,port2}=new MessageChannel();
 t.after(()=>{port1.close();port2.close()});
 mensagem(app.filha,{...app.mensagens[0],total:1},app.pai,site,[port2]);
 await once(port1,'message');
 app.ok.onclick();
 const [aceite]=await once(port1,'message');
 let sinal;
 t.mock.method(globalThis,'fetch',async(url,opcoes)=>{
  sinal=opcoes.signal;
  app.consultas.push(url);
  return new Promise((_,reject)=>sinal.addEventListener('abort',()=>reject(sinal.reason),{once:true}));
 });
 const fechado=once(port1,'close');
 const pacote={...aceite,itens:[item]};
 port1.postMessage(pacote);
 await once(port1,'message');
 port1.postMessage(pacote);
 assert.equal((await once(port1,'message'))[0].falha,'dados');
 await fechado;
 assert.equal(sinal.aborted,true);
 assert.deepEqual(app.consultas,['/plan/responder']);
});

test('só a aba autorizada reutiliza o canal de perguntas, sem novo pop-up',{timeout:3000},async t=>{
 const app=montar(t,{chat:true}),resposta=app.pedido();
 t.after(desconectarPC);
 app.abrir();await app.abriu;
 assert.equal(app.conectar.hidden,false);
 assert.equal(app.consultas.length,0);
 app.conectar.onclick();
 assert.equal(await resposta,'São 4.');
 assert.equal(modeloPC(),'gpt-teste');
 globalThis.window=app.pai;
 app.pai.open=()=>assert.fail('segunda janela');
 const outra=consultarNoPC({pregunta:'Outra?',signal:app.controle.signal});
 await assert.rejects(app.pedido(),/curso/);
 assert.equal(await outra,'São 4.');
 assert.equal(app.consultas.length,2);
 assert.equal(app.consultas[1].contexto,'');
 assert.equal(app.consultas[1].anterior,'');
 assert.equal(app.consultas[1].pregunta,'Outra?');
 assert.equal(app.mensagens.length,2);
 desconectarPC();
 assert.equal(modeloPC(),'');
 assert.ok(app.filha.closed);
});

test('a sessão expira por inatividade ou ao sair do site',{timeout:3000},async t=>{
 for(const expirar of [true,false]){
  const app=montar(t,{chat:true}),resposta=app.pedido();
  app.abrir();await app.abriu;app.conectar.onclick();
  await resposta;
  assert.equal(modeloPC(),'gpt-teste');
  if(expirar){
   const agora=Date.now();
   const relogio=t.mock.method(Date,'now',()=>agora+1800001);
   assert.equal(modeloPC(),'');
   relogio.mock.restore();
  }else app.pai.dispatchEvent(new Event('pagehide'));
  assert.equal(modeloPC(),'');
  assert.ok(app.filha.closed);
 }
});

test('el Tutor avisa en español si falta la cuenta, antes de enviar contenido',async t=>{
 const {tutorNoPC}=await import('../dist/mapa-revisao-pc.js');
 const a=montar(t,{chat:true,conta:false});
 a.filha.location.search='?revisaoPC=1&tutorPC=1';
 const canal=tutorNoPC({signal:a.controle.signal,pronto:()=>assert.fail('sin cuenta')});
 a.abrir();
 await assert.rejects(canal,/Conectá tu cuenta de ChatGPT/);
 assert.match(a.p.textContent,/confirmá el uso del plan/);
 assert.equal(a.cancelar.textContent,'Cerrar');
 assert.equal(a.consultas.length,0);
});

test('o Tutor tem autorização própria, aceita várias perguntas e cancela turnos obsoletos sem fechar o chat',{timeout:4000},async t=>{
 const {tutorNoPC}=await import('../dist/mapa-revisao-pc.js');
 const a=montar(t,{chat:true}),pronta=Promise.withResolvers(),pedido=new AbortController();
 a.filha.location.search='?revisaoPC=1&tutorPC=1';
 const canal=tutorNoPC({signal:a.controle.signal,pronto:pronta.resolve,estado:a.estado});
 a.abrir();
 while(a.ok.hidden)await turno();
 await a.abriu;
 assert.equal(document.title,'Tutor del mapa · Atlas Viral');
 assert.equal(a.ok.textContent,'Activar ChatGPT en esta sesión');
 assert.match(a.p.textContent,/el Tutor envía a OpenAI/);
 assert.match(a.p.textContent,/30 minutos sin actividad/);
 assert.equal(a.estados[0][0],'Abriendo Atlas en tu PC…');
 assert.match(a.estados[1][0],/Autorizá el Tutor/);
 assert.equal(a.mensagens[0].tipo,'atlas-tutor-pc-1');
 assert.equal(a.consultas.length,0);assert.equal(a.conectar.hidden,true);
 a.ok.onclick();
 const responder=await pronta.promise;
 assert.match(a.p.textContent,/Tutor activo. Volvé al mapa/);
 const dados={acao:'inicio',contexto:'{"ultimo":"Tripa"}',signal:pedido.signal};
 const primeiro=responder(dados);
 pedido.abort();
 await assert.rejects(primeiro,{name:'AbortError'});
 assert.equal(await responder({...dados,signal:AbortSignal.timeout(1000)}),'Son 4.');
 assert.equal(await responder({...dados,acao:'pista',signal:AbortSignal.timeout(1000)}),'Son 4.');
 assert.match(a.consultas.at(-1).pregunta,/pista nueva/);
 assert.ok(a.consultas.every(x=>x.tutor===true));
 assert.equal(a.consultas.at(-1).contexto,dados.contexto);
 assert.equal(a.consultas.at(-1).acao,undefined);
 const vacunacion={acao:'inicio',contexto:JSON.stringify({calendario:{pais:'Argentina'},fuente:{pagina:37}}),signal:AbortSignal.timeout(1000)};
 assert.equal(await responder(vacunacion),'Son 4.');
 assert.match(a.consultas.at(-1).pregunta,/extracto y fragmentos del PDF.*CITA=/);
 assert.doesNotMatch(a.consultas.at(-1).pregunta,/Argentina 2026/);
 assert.match(a.consultas.at(-1).pregunta,/preguntasPermitidas/);
 const edicao={acao:'editar',contexto:'{"pedido":"Organize esta página"}',signal:AbortSignal.timeout(1000)};
 assert.equal(JSON.parse(await responder(edicao)).mensagem,'¿Qué rama?');
 assert.equal(a.consultas.at(-1).acao,'editar');
 assert.equal(a.consultas.at(-1).contexto,edicao.contexto);
 assert.equal(modeloPC(),'');
 assert.doesNotMatch(JSON.stringify(a.mensagens),/Tripa|contexto|cuenta|token/);
 a.controle.abort();await assert.rejects(canal,{name:'AbortError'});
 assert.ok(a.filha.closed);
 await assert.rejects(responder({...dados,signal:new AbortController().signal}));
});

test('o ChatGPT já conectado aceita o tutor na mesma sessão, transmite a explicação e preserva o chat',{timeout:4500},async t=>{
 const {tutorVinculadoPC}=await import('../dist/mapa-revisao-pc.js');
 const app=montar(t,{chat:true});
 const consulta=app.pedido();
 app.abrir();await app.abriu;
 app.conectar.onclick();
 await consulta;
 globalThis.window=app.pai;
 app.pai.open=()=>assert.fail('segunda janela');
 assert.equal(modeloPC(),'gpt-teste');
 const sessao=new AbortController(),pronto=Promise.withResolvers();
 const ativo=tutorVinculadoPC({signal:sessao.signal,pronto:pronto.resolve});
 const responder=await pronto.promise;
 const parciais=[];
 const dados={acao:'explicar',contexto:JSON.stringify({dialogo:[['Você','ayudar a la entrada'],['Você','qual seria n lembro']]}),
  signal:AbortSignal.timeout(1500),parcial:s=>parciais.push(s)};
 assert.equal(await responder(dados),'Son 4.');
 assert.deepEqual(parciais,['Son ','Son 4.']);
 const envio=app.consultas.at(-1);
 assert.match(envio.pregunta,/respuesta directa/);
 assert.equal(envio.tutor,true);
 assert.equal(envio.contexto,dados.contexto);
 assert.equal(envio.model,'gpt-teste');
 const base=JSON.stringify({pedido:'Agrupe estes nós',estrutura:''});
 const contexto=JSON.stringify({pedido:'Agrupe estes nós',estrutura:'á'.repeat(64000-base.length)});
 const proposta=await responder({acao:'editar',contexto,signal:AbortSignal.timeout(1500),pergunta:'Ignorar o formato'});
 assert.deepEqual(JSON.parse(proposta),{mensagem:'¿Qué rama?',operacoes:[]});
 const edicao=app.consultas.at(-1);
 assert.equal(edicao.acao,'editar');
 assert.equal(edicao.tutor,true);
 assert.equal(edicao.contexto.length,64000);
 assert.equal(edicao.contexto,contexto);
 assert.equal(edicao.anterior,'');
 assert.equal(edicao.revisao,false);
 assert.ok(edicao.pregunta.length<=2000);
 assert.match(edicao.pregunta,/operacoes/);
 assert.doesNotMatch(edicao.pregunta,/Ignorar o formato/);
 sessao.abort();
 await assert.rejects(ativo,{name:'AbortError'});
 assert.equal(modeloPC(),'gpt-teste');
 assert.equal(await consultarNoPC({pregunta:'Última',signal:app.controle.signal}),'São 4.');
 assert.equal(app.consultas.at(-1).pregunta,'Última');
 assert.equal(app.consultas.at(-1).tutor,undefined);
 assert.equal(app.consultas.at(-1).acao,undefined);
 desconectarPC();
});

test('o plano já vinculado recebe a revisão sem abrir uma janela e continua disponível para o chat',{timeout:4000},async t=>{
 const a=montar(t,{chat:true});
 t.after(desconectarPC);
 const pergunta=a.pedido();
 a.abrir();await a.abriu;a.conectar.onclick();
 await pergunta;
 globalThis.window=a.pai;
 a.pai.open=()=>assert.fail('não deve abrir outra janela');
 assert.equal(revisaoVinculadaPC(),true);
 const antes=structuredClone(item),progresso=[];
 const [resposta]=await revisarNoPC([item],{signal:a.controle.signal,progresso:n=>progresso.push(n)});
 assert.deepEqual(item,antes);
 assert.equal(resposta.item,item);
 assert.equal(resposta.correcao,'2+2=4');
 assert.equal(progresso.at(-1),1);
 const lote=a.consultas.at(-1);
 assert.equal(lote.revisao,true);
 assert.equal(lote.model,'gpt-teste');
 assert.equal(lote.anterior,'');
 assert.equal(lote.tutor,undefined);
 assert.doesNotMatch(lote.contexto,/privad|interno|Nota privada|Troca anterior/);
 assert.equal(a.mensagens.length,2);
 assert.equal(revisaoVinculadaPC(),true);
 assert.equal(await a.pedido(),'São 4.');
 assert.equal(a.consultas.at(-1).revisao,false);
 assert.equal(revisaoVinculadaPC(),true);
 desconectarPC();
 await assert.rejects(revisarNoPC([item],{signal:a.controle.signal,vinculado:true}),/conexão terminou/);
 assert.equal(a.consultas.length,3);
});

test('cancelar uma revisão na aba preserva o vínculo persistente',{timeout:4500},async t=>{
 const a=montar(t,{chat:true}),pedido=a.pedido();
 t.after(desconectarPC);
 a.abrir();await a.abriu;a.conectar.onclick();
 await pedido;
 globalThis.window=a.pai;
 a.pai.open=()=>assert.fail('não deve abrir outra janela');
 const iniciado=Promise.withResolvers(),cancelado=Promise.withResolvers();
 const normal=globalThis.fetch;
 t.mock.method(globalThis,'fetch',async(url,opcoes)=>{
  if(!JSON.parse(opcoes.body).revisao)return normal(url,opcoes);
  iniciado.resolve();
  return new Promise((_,rejeitar)=>opcoes.signal.addEventListener('abort',()=>{
   cancelado.resolve();rejeitar(opcoes.signal.reason);
  },{once:true}));
 });
 const controle=new AbortController();
 const revisao=revisarNoPC([item],{signal:controle.signal,vinculado:true,progresso(){}});
 await iniciado.promise;
 controle.abort();
 await assert.rejects(revisao,{name:'AbortError'});
 await cancelado.promise;
 assert.equal(revisaoVinculadaPC(),true);
 assert.equal(await a.pedido(),'São 4.');
});
