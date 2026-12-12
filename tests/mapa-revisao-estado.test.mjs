import test from 'node:test';
import assert from 'node:assert/strict';
import {comPrazo,falhaRevisao,resultadoRevisao} from '../dist/mapa-revisao-estado.js';
import {revisarItens} from '../dist/mapa-revisao-ia.js';
import {prepararRevisaoPlano} from '../dist/mapa-plan.js';

const itens=Array.from({length:6},(_,i)=>({id:String(i),texto:'Exemplo',limite:100}));
const avaliacao=({id})=>({id,estado:'correto',motivo:'Adequado.'});

test('O painel separa sessão vazia, falha de leitura, revisão parcial e avaliação completa com erros',async()=>{
 assert.equal(resultadoRevisao([]).tipo,'neutro');
 const contagem=[];
 const ilegivel=await revisarItens(itens,{consultar:async()=>'Não compreendi.',progresso:n=>contagem.push(n)});
 assert.equal(contagem.at(-1),0);
 assert.equal(resultadoRevisao(ilegivel).tipo,'falha');
 assert.match(resultadoRevisao(ilegivel).detalhe,/0 de 6/);
 const misto=await revisarItens(itens,{consultar:async()=>JSON.stringify(itens.slice(1).map(avaliacao)),progresso:n=>contagem.push(n)});
 assert.equal(contagem.at(-1),5);
 assert.equal(resultadoRevisao(misto).tipo,'parcial');
 assert.match(resultadoRevisao(misto).detalhe,/5 de 6/);
 const completa=resultadoRevisao([{estado:'erro'},{estado:'duvida'},{estado:'correto'}]);
 assert.equal(completa.tipo,'sucesso');
 assert.match(completa.detalhe,/3 de 3/);
});

test('Um texto dividido com uma parte inválida nunca completa a barra',async()=>{
 const contagem=[];
 const longos=[{...itens[0],texto:'teste '.repeat(3000)},itens[1]];
 const saida=await revisarItens(longos,{pequeno:true,progresso:n=>contagem.push(n),
  consultar:async({contexto})=>JSON.stringify(JSON.parse(contexto).itens.filter(i=>i.parte!==2).map(avaliacao))});
 assert.equal(Math.max(...contagem),1);
 assert.equal(resultadoRevisao(saida).tipo,'parcial');
});

test('Os fragmentos do ChatGPT sinalizam atividade e um limite no lote seguinte preserva os acertos',async t=>{
 let chamadas=0,recebeu=false;
 t.mock.method(globalThis,'fetch',async(url,options)=>{
  if(url==='/plan/estado')return Response.json({enabled:true,active:'teste'});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'teste'}]});
  const lista=JSON.parse(JSON.parse(options.body).contexto).itens;
  if(chamadas++)return new Response('{"error":"Limite","limit":true}\n');
  const texto=JSON.stringify(lista.map(avaliacao));
  return new Response(JSON.stringify({delta:'['})+'\n'+JSON.stringify({texto})+'\n');
 });
 const {signal}=new AbortController(),plano=await prepararRevisaoPlano(signal);
 const resultados=await revisarItens(itens,{pequeno:true,signal,consultar:opts=>plano({...opts,parcial:()=>{recebeu=true}})});
 assert.ok(recebeu);
 assert.equal(chamadas,2);
 const estado=resultadoRevisao(resultados);
 assert.equal(estado.tipo,'parcial');
 assert.match(estado.detalhe,/4 de 6.*limite/);
});

test('O aviso orienta a ação conforme a falha real',()=>{
 assert.match(falhaRevisao({limit:true},true).titulo,/Limite/);
 assert.ok(falhaRevisao({status:403},true).conectar);
 assert.ok(falhaRevisao({conectar:true,message:'Confirme o plano.'},true).conectar);
 assert.match(falhaRevisao(new TypeError(),true).titulo,/conexão/);
 assert.match(falhaRevisao(new SyntaxError(),false).titulo,/incompleta/);
});

test('A espera termina mesmo se o provedor travar, e o cancelamento do aluno interrompe a chamada',async()=>{
 const cancelar=new AbortController();
 const travar=()=>new Promise(()=>{});
 let lote;
 await assert.rejects(comPrazo(cancelar.signal,s=>{lote=s;return travar()},10),{name:'TimeoutError'});
 assert.ok(lote.aborted);
 assert.match(falhaRevisao(lote.reason,true).titulo,/sem resposta/);
 assert.equal(cancelar.signal.aborted,false);
 const proximo=comPrazo(cancelar.signal,travar);
 cancelar.abort();
 await assert.rejects(proximo,{name:'AbortError'});
});
