import test from 'node:test';
import assert from 'node:assert/strict';
import {painelComputador} from '../dist/mapa-vivo.js';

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
 assert.match(secao.innerHTML,/plan=descargar/);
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
  assert.equal(sync.textContent,'Sincronizar com o site');
 }
 chamadas.length=0;
 await painelComputador(elemento(),{compacto:true});
 assert.deepEqual(chamadas,['/sincronizar/estado']);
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
