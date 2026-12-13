import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {edicaoAberta,observarAtalho,retomarAtalho,guardarConexao,retomarConexao} from '../dist/mapa-reabrir.js';

const atual='a'.repeat(64),nova='b'.repeat(64);
const mapa='livro local';
const estado={pagina:'capitulo',escolhido:'item',vista:{x:-120,y:300,z:1.5},ajuste:false,
 desfazer:['mapa anterior'.repeat(6000)],refazer:['mapa seguinte'],tutor:{no:'item',conversa:{falas:['resposta']}}};
async function esperar(ok){
 for(let i=0;i<160&&!ok();i++)await pausa(20);
 assert.ok(ok());
}
function aba(t,opcoes={}){
 const doc=new EventTarget(),janela=new EventTarget(),avisos=[],sessao=new Map();
 let fonte,recargas=0,guardados=0;
 const armazenamento={getItem:k=>sessao.get(k),removeItem:k=>sessao.delete(k),setItem:(k,v)=>sessao.set(k,v)};
 doc.querySelector=()=>({content:atual});
 class Canal{
  constructor(url){fonte=this;this.url=url}
  close(){this.fechado=true}
 }
 for(const [k,v] of Object.entries({document:doc,window:janela,location:{reload(){recargas++}},
   EventSource:Canal,sessionStorage:armazenamento})){
  const original=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,value:v});
  t.after(()=>original?Object.defineProperty(globalThis,k,original):delete globalThis[k]);
 }
 const parar=observarAtalho({codigo:edicaoAberta(),ocupado:()=>false,notificar:s=>avisos.push(s),
  salvar:()=>{guardados++;return true},capturar:()=>estado,livro:()=>mapa,...opcoes});
 t.after(parar);
 return {avisos,sessao,doc,janela,armazenamento,get fonte(){return fonte},get vezes(){return recargas},get salvos(){return guardados},
  receber:d=>fonte.onmessage({data:JSON.stringify(d)})};
}
test('o site comum não abre o canal local e a mesma edição não recarrega',async t=>{
 const a=aba(t,{codigo:null});
 assert.equal(a.fonte,undefined);
 const b=aba(t);
 assert.equal(b.fonte.url,'/atualizacao/aberta?edicao='+atual);
 b.receber({verificando:true});
 b.receber({codigo:atual,atalho:true,estado:'atual'});
 b.receber({codigo:'endereco-invalido',atalho:true});
 b.receber({codigo:atual,atalho:true,estado:'offline'});
 await pausa(180);
 assert.equal(b.vezes,0);assert.equal(b.salvos,0);
 assert.match(b.avisos.join(' '),/última edição.*Sem conexão/);
});
test('aguarda a edição e a aba visível, salva uma vez e recupera vista, tutor e histórico só nessa aba',async t=>{
 let escrevendo=true;
 const a=aba(t,{ocupado:()=>escrevendo});
 a.receber({codigo:nova,atalho:true});
 await esperar(()=>a.avisos.length>0);
 assert.equal(a.salvos,0);
 a.doc.hidden=true;
 escrevendo=false;
 a.receber({codigo:nova,atalho:true});
 await pausa(200);
 assert.equal(a.vezes,0);
 a.doc.hidden=false;
 a.doc.dispatchEvent(new Event('visibilitychange'));
 await esperar(()=>a.vezes===1);
 assert.equal(a.salvos,1);assert.ok(a.fonte.fechado);
 const par=[...a.sessao][0];
 assert.match(par[1],/^gz:/);
 assert.deepEqual(await retomarAtalho(nova,mapa),estado);
 assert.equal(await retomarAtalho(nova,mapa),undefined);
 a.sessao.set(...par);
 assert.equal(await retomarAtalho(nova,'outra revisão'),undefined);
 a.sessao.set(...par);
 assert.equal(await retomarAtalho(atual,mapa),undefined);
});
test('uma tecla durante a preparação adia a troca e exige salvar o novo texto',async t=>{
 let rascunho=false;
 const a=aba(t,{ocupado:()=>rascunho,capturar(){
  if(a.salvos===1){rascunho=true;a.doc.dispatchEvent(new Event('input'))}
  return {...estado,escolhido:'atualizado'};
 }});
 a.receber({codigo:nova,atalho:true});
 await esperar(()=>a.salvos>0);
 await pausa(180);
 assert.equal(a.vezes,0);assert.equal(a.sessao.size,0);
 rascunho=false;
 await esperar(()=>a.vezes===1);
 assert.equal(a.salvos,2);
 assert.equal((await retomarAtalho(nova,mapa)).escolhido,'atualizado');
});
test('se a gravação local falhar ou faltar espaço para o histórico a aba fica aberta',async t=>{
 let pode=false;
 const a=aba(t,{salvar:()=>pode});
 a.receber({codigo:nova,atalho:true});
 await esperar(()=>a.avisos.length===1);
 assert.equal(a.vezes,0);
 pode=true;
 a.armazenamento.setItem=()=>{throw Error('quota')};
 a.receber({codigo:nova,atalho:true});
 await esperar(()=>a.avisos.length===2);
 assert.equal(a.vezes,0);assert.equal(a.sessao.size,0);
 assert.match(a.avisos.at(-1),/Mantive esta aba aberta/);
});

test('conectar na mesma aba preserva a ficha, o tutor e o histórico uma só vez',async t=>{
 const a=aba(t,{codigo:null});
 const dados={...estado,painel:'revisao',escopo:'ficha'};
 await guardarConexao(dados,()=>mapa);
 assert.deepEqual(await retomarConexao(mapa),dados);
 assert.equal(a.sessao.size,0);
 assert.equal(await retomarConexao(mapa),undefined);
 await guardarConexao(dados,()=>mapa);
 assert.equal(await retomarConexao('livro alterado'),undefined);
 await guardarConexao(dados,()=>mapa);
 const agora=Date.now();
 t.mock.method(Date,'now',()=>agora+300001);
 assert.equal(await retomarConexao(mapa),undefined);
 assert.equal(a.sessao.size,0);
});
