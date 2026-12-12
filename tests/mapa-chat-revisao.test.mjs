import assert from 'node:assert/strict';
import test from 'node:test';
import {setImmediate as turno} from 'node:timers/promises';
import {abrirChat} from '../dist/mapa-chat.js';

function revisar(t,{modelo,openai}={}){
 const campos={};
 const dialog={
  setAttribute(){},showModal(){this.open=true},
  querySelector(selector){
   const nombre=selector.match(/data-mc="([^"]+)"/)?.[1]??selector;
   return campos[nombre]??={value:'',textContent:'',dataset:{},after(){},scrollIntoView(){},querySelector:()=>({})};
  }
 };
 const document={querySelector:s=>s.includes('atlas-progresso-local'),createElement:()=>dialog,body:{append(){}},addEventListener(){}};
 for(const [k,v] of Object.entries({document,window:{addEventListener(){},openai},LanguageModel:modelo})){
  const old=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,value:v});
  t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
 }
 abrirChat({pageId:'prueba',review:'Mi explicación y un fragmento de los apuntes.'});
 return campos;
}

test('Revisar tudo separa la preparación del envío y avisa si falta la IA',async t=>{
 const ui=revisar(t);
 assert.match(ui.status.textContent,/sin enviar.*Enviar/);
 ui.send.onclick();
 assert.equal(ui.status.dataset.review,'busy');
 await turno();
 assert.equal(ui.status.dataset.review,'error');
 assert.match(ui.status.textContent,/no está disponible/);
 assert.equal(ui.fallback.hidden,false);
 assert.ok(ui.question.value);
});

test('solo se da por terminada la revisión cuando llega la respuesta completa',async t=>{
 const espera=Promise.withResolvers();
 const ui=revisar(t,{modelo:{
  availability:async()=>'available',
  create:async()=>({async *promptStreaming(){yield 'Primera parte.';await espera.promise;yield ' Fin.'},destroy(){}})
 }});
 ui.send.onclick();
 await turno();
 assert.match(ui.status.textContent,/Recibiendo/);
 assert.equal(ui.saveActions.hidden,true);
 espera.resolve();
 await turno();
 assert.equal(ui.status.dataset.review,'ok');
 assert.equal(ui.reply.textContent,'Primera parte. Fin.');
 assert.equal(ui.saveActions.hidden,false);
});

test('un envío al chat externo no confirma una revisión en el mapa',async t=>{
 const ui=revisar(t,{openai:{sendFollowUpMessage:async()=>{}}});
 await turno();
 assert.equal(ui.status.dataset.review,'pending');
 assert.match(ui.status.textContent,/esa conversación/);
});
