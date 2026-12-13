import test from 'node:test';
import assert from 'node:assert/strict';
import {painelComputador,observarEdicao} from '../dist/mapa-vivo.js';
import {ofrecerPlan,comprobarInicio} from '../dist/mapa-plan.js';

function simular(t,ambiente){
 for(const [chave,valor] of Object.entries(ambiente)){
  const original=Object.getOwnPropertyDescriptor(globalThis,chave);
  Object.defineProperty(globalThis,chave,{value:valor,configurable:true});
  t.after(()=>{if(original)Object.defineProperty(globalThis,chave,original);else delete globalThis[chave]});
 }
}
function elemento(){
 const filhos=[],campos={};
 return {isConnected:true,filhos,campos,append:no=>filhos.push(no),closest:()=>null,
  querySelector:seletor=>campos[seletor]??={}};
}

test('o painel de atualização mantém a versão ativa e separa conexão, mapa e iniciador',async t=>{
 const chamadas=[],box=elemento(),atual=1797016800000;
 let estado='atual',novoCliente=false;
 simular(t,{document:{createElement:elemento},fetch:async url=>{
  chamadas.push(url);
  if(url==='/sincronizar/estado')return Response.json({conectado:false});
  if(estado==='falhou')throw Error();
  return Response.json({estado,atual,disponivel:atual+10000,novoCliente});
 }});
 await painelComputador(box);
 assert.deepEqual(chamadas,['/sincronizar/estado','/atualizacao/estado']);
 const [sync,secao]=box.filhos,{p,small,a,button}=secao.campos;
 assert.match(secao.innerHTML,/\/Atlas-Plan\.zip" download="Atlas-Plan\.zip"/);
 assert.doesNotMatch(secao.innerHTML,/target="_blank"/);
 assert.match(p.textContent,/atualizado/);
 assert.ok(small.textContent.includes(new Date(atual).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'})));
 assert.equal(a.hidden,true);
 for(const [valor,esperado] of [['pronta',/próxima vez/],['offline',/Sem conexão/],['incompativel',/iniciador/],
  ['erro',/Tente de novo/],['falhou',/Tente de novo/],['atual',/atualizado/]]){
  estado=valor;
  novoCliente=estado==='atual';
  const pendente=button.onclick();
  assert.equal(button.disabled,true);
  await pendente;
  assert.equal(chamadas.at(-1),'/atualizacao/verificar');
  assert.equal(button.disabled,false);
  assert.match(p.textContent,esperado);
  if(valor!=='falhou')assert.equal(a.hidden,!(novoCliente||valor==='incompativel'));
  if(novoCliente)assert.match(p.textContent,/ZIP uma vez/);
  assert.equal(sync.textContent,'Sincronizar com o site');
 }
 chamadas.length=0;
 await painelComputador(elemento(),{compacto:true});
 assert.deepEqual(chamadas,['/sincronizar/estado']);
});

test('o iniciador e o mapa informam atualizações independentes sem pedir um novo ZIP a cada versão',async t=>{
 const box=elemento();
 let estado='atual',iniciador='atual',proxima;
 simular(t,{document:{createElement:elemento},setTimeout:fn=>{proxima=fn},fetch:async url=>
  url==='/sincronizar/estado'?Response.json({conectado:false}):Response.json({estado,iniciador,novoCliente:true})});
 await painelComputador(box);
 const {p,a,button}=box.filhos[1].campos;
 assert.match(p.textContent,/automaticamente.*assinatura verificada/);
 assert.equal(a.hidden,true);
 for(const [mapa,cliente,mensagem] of [
  ['pronta','atual',/mapa.*próxima vez.*Iniciador atualizado/],
  ['pronta','pronto',/Assinatura.*mapa e o iniciador.*próxima abertura/],
  ['incompativel','pronto',/Assinatura verificada.*próxima abertura/],
  ['atual','offline',/Mapa atualizado.*Sem conexão/],
  ['offline','offline',/Sem conexão.*mapa e o iniciador/],
  ['atual','erro',/Falha.*última versão válida/],
  ['atual','recuperado',/restaurou a última versão válida/],
  ['atual','incompativel',/Baixe o novo ZIP/],
  ['atual','verificando',/Verificando o iniciador/]
 ]){
  estado=mapa;iniciador=cliente;
  await button.onclick();
  assert.match(p.textContent,mensagem);
  assert.equal(a.hidden,cliente!=='incompativel');
  assert.equal(button.disabled,cliente==='verificando');
 }
 assert.equal(typeof proxima,'function');
});

test('la opción manual conserva la copia privada y distingue los dos sistemas',()=>{
 const box=elemento();
 ofrecerPlan(box,{local:false,setup:true});
 for(const texto of ['ZIP con mis mapas','Ctrl+C','mismo perfil','Atlas-Mac.command','Atlas-Windows.cmd','Node.js',
  'Atlas-Windows.bat','verifica la firma'])assert.ok(box.innerHTML.includes(texto),texto);
});

test('a reconexão só consulta o iniciador local e aceita quedas de rede',async t=>{
 const eventos=[],pedidos=[];
 let local=false;
 simular(t,{document:{querySelector:q=>local&&q==='meta[name="atlas-plan-local"]'},
  addEventListener:(tipo,fn)=>eventos.push({tipo,fn}),fetch:async(url,opcoes)=>{
   pedidos.push([url,opcoes.method,opcoes.headers['X-Atlas']]);
   throw Error('Sem rede');
  }});
 await import('../dist/mapa-vivo.js?site');
 assert.equal(eventos.length,0);
 local=true;
 await import('../dist/mapa-vivo.js?local');
 assert.deepEqual(eventos.map(e=>e.tipo),['online']);
 await eventos[0].fn();
 assert.deepEqual(pedidos,[['/atualizacao/verificar','POST','mapa']]);
});

test('o painel distingue a edição aberta da edição pronta e avisa só uma vez',async t=>{
 const box=elemento(),avisos=[];
 let verificar,limpou=false;
 const estado={estado:'pronta',atual:1000,edicao:'abcd1234abcd',preparada:'abcd1234abce',disponivel:2000};
 simular(t,{document:{createElement:elemento,querySelector:()=>null,addEventListener(){},removeEventListener(){}},
  setTimeout:()=>1,clearTimeout(){},setInterval:fn=>{verificar=fn;return 1},clearInterval:()=>{limpou=true},
  fetch:async url=>Response.json(url==='/sincronizar/estado'?{conectado:false}:estado)});
 const parar=observarEdicao(msg=>avisos.push(msg));
 await verificar();await verificar();
 assert.equal(avisos.length,1);
 assert.match(avisos[0],/Ctrl\+C/);
 await painelComputador(box);
 const {small,p}=box.filhos[1].campos;
 assert.match(small.textContent,/abcd1234abcd.*Pronta.*abcd1234abce/);
 assert.match(p.textContent,/mesmo atalho/);
 parar();assert.equal(limpou,true);
});

test('a consulta em andamento para quando a caixa de salvamento fecha',async t=>{
 const box=elemento(),dialogo={open:true},chamadas=[];
 let proxima;
 simular(t,{document:{createElement:()=>({...elemento(),closest:()=>dialogo})},
  setTimeout:fn=>{proxima=fn},fetch:async url=>{
   chamadas.push(url);
   return Response.json({estado:'verificando'});
  }});
 await painelComputador(box);
 const {p,button}=box.filhos[1].campos;
 assert.match(p.textContent,/Verificando/);
 assert.equal(button.disabled,true);
 dialogo.open=false;
 proxima();
 assert.deepEqual(chamadas,['/sincronizar/estado','/atualizacao/estado']);
});

test('Windows muestra el instalador sin desplegar el ZIP y Pages enlaza al origen oficial',t=>{
 simular(t,{navigator:{platform:'Win32'}});
 for(const local of [false,true]){
  const box=elemento();
  ofrecerPlan(box,{local,setup:true});
  const html=box.innerHTML;
  const sitio=local?'https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site':'';
  assert.ok(html.includes('href="'+sitio+'/Atlas-Windows.bat" download'));
  assert.ok(html.indexOf('data-ap="windows"')<html.indexOf('<details'));
  assert.doesNotMatch(html,/\.command|<details open/);
  assert.match(html,/doble clic/);
 }
});

test('solo se anuncia ChatGPT listo al recibir modelos para la cuenta autorizada',async t=>{
 let estado={},codigo=200,models=[];
 const llamadas=[];
 simular(t,{fetch:async(url,opciones)=>{
  llamadas.push([url,JSON.parse(opciones.body)]);
  if(url==='/plan/estado')return Response.json(estado);
  if(url==='/plan/modelos')return Response.json({models},{status:codigo});
  throw Error('Sin permiso');
 }});
 assert.ok((await comprobarInicio()).conectar);
 estado={enabled:true,active:'cuenta',welcome:true};
 assert.ok((await comprobarInicio()).conectar);
 assert.equal(llamadas.length,2);
 estado.welcome=false;
 assert.ok((await comprobarInicio()).conectar);
 models=[{slug:'modelo-1',label:'Prueba'}];
 assert.match((await comprobarInicio()).mensaje,/listo en el mapa · Prueba/);
 assert.deepEqual(llamadas.at(-1),['/plan/modelos',{cuenta:'cuenta'}]);
 codigo=403;
 assert.ok((await comprobarInicio()).conectar);
 codigo=503;
 assert.match((await comprobarInicio()).mensaje,/No pude verificar/);
 assert.ok(llamadas.every(([url])=>['/plan/estado','/plan/modelos'].includes(url)));
});

test('o painel do novo iniciador orienta a clicar no atalho sem encerrar o terminal',async t=>{
 const box=elemento();
 simular(t,{document:{createElement:elemento,querySelector:q=>q==='meta[name="atlas-edicao-pc"]'},
  fetch:async url=>url==='/sincronizar/estado'?Response.json({conectado:false}):
   Response.json({estado:'pronta',iniciador:'pronto'})});
 await painelComputador(box);
 const aviso=box.filhos[1].campos.p.textContent;
 assert.match(aviso,/Clique no atalho Atlas Viral/);
 assert.doesNotMatch(aviso,/Ctrl\+C|próxima abertura/);
});

test('a atualização pronta usa o mesmo botão e só fecha o painel original após confirmar a edição',async t=>{
 const atual='a'.repeat(64),nova='b'.repeat(64),chamadas=[],box=elemento();
 let resposta={estado:'offline'};
 const dialogo={open:true,contains:e=>e===box.filhos[1],close(){this.open=false}};
 const info={estado:'pronta',iniciador:'atual',aplicarNaAba:true};
 simular(t,{document:{querySelector:s=>s==='meta[name="atlas-edicao-pc"]'?{content:atual}:null,
  createElement:()=>({...elemento(),closest:()=>dialogo})},fetch:async(url,op)=>{
  chamadas.push([url,op.method,op.headers['X-Atlas']]);
  if(url==='/sincronizar/estado')return Response.json({conectado:false});
  if(url==='/atualizacao/aplicar')return Response.json(resposta);
  return Response.json(info);
 }});
 await painelComputador(box);
 const {p,button}=box.filhos[1].campos;
 assert.equal(button.textContent,'Atualizar nesta aba');
 assert.doesNotMatch(p.textContent,/atalho|terminal/i);
 const tentativa=button.onclick();
 assert.equal(button.disabled,true);
 await button.onclick();await tentativa;
 assert.equal(chamadas.filter(([path])=>path==='/atualizacao/aplicar').length,1);
 assert.equal(dialogo.open,true);
 assert.match(p.textContent,/Sem conexão/);
 resposta={estado:'erro'};
 await button.onclick();
 assert.equal(dialogo.open,true);
 assert.match(p.textContent,/continua aberto/);
 resposta={estado:'atual',codigo:nova};
 await button.onclick();
 assert.deepEqual(chamadas.at(-1),['/atualizacao/aplicar','POST','mapa']);
 assert.equal(button.disabled,false);
 assert.equal(dialogo.open,false);
});

test('uma atualização restrita ao iniciador preserva a aba e o painel',async t=>{
 const codigo='e'.repeat(64),box=elemento();
 const dialogo={open:true,contains:()=>true,close(){this.open=false}};
 simular(t,{document:{querySelector:()=>({content:codigo}),createElement:()=>({...elemento(),closest:()=>dialogo})},
  fetch:async url=>Response.json(url==='/sincronizar/estado'?{conectado:false}:url==='/atualizacao/aplicar'?
   {estado:'atual',codigo}:{estado:'atual',iniciador:'pronto',aplicarNaAba:true})});
 await painelComputador(box);
 const {button,p}=box.filhos[1].campos;
 assert.equal(button.textContent,'Atualizar nesta aba');
 await button.onclick();
 assert.equal(dialogo.open,true);
 assert.equal(button.textContent,'Verificar agora');
 assert.match(p.textContent,/Atlas atualizado/);
});
