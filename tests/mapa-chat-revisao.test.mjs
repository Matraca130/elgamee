import assert from 'node:assert/strict';
import test from 'node:test';
import {setImmediate as turno} from 'node:timers/promises';
import {abrirChat} from '../dist/mapa-chat.js';
import {page} from '../dist/mapa-modelo.js';

function revisar(t,{modelo,openai,voz,esSitio=false,consulta=false,fetch}={}){
 const campos={},eventos={};
 const dialog={
  setAttribute(){},showModal(){this.open=true},remove(){},
  querySelector(selector){
   const nombre=selector.match(/data-mc="([^"]+)"/)?.[1]??selector;
   return campos[nombre]??={value:'',textContent:'',dataset:{},after(){},scrollIntoView(){},select(){},focus(){},
    add(opt){if(!this.value)this.value=opt.value},click(){return this.onclick({preventDefault(){}})},
    setAttribute(){},getAttribute(){},querySelector:()=>({})};
  }
 };
 const document={querySelector:s=>!esSitio&&s.includes('atlas-progresso-local'),createElement:()=>dialog,
  body:{append(){}},addEventListener(){}};
 const window={addEventListener(k,fn){eventos[k]=fn},openai,SpeechRecognition:voz};
 const Option=class{constructor(label,value){this.value=value}};
 const navigator={clipboard:{async writeText(text){campos.copiado=text}}};
 for(const [k,v] of Object.entries({document,window,navigator,Option,LanguageModel:modelo,fetch})){
  const old=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,value:v});
  t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
 }
 abrirChat({pageId:'prueba',page:page('Ensayo'),title:'Ensayo',all:'Ensayo — Una nota.',
  review:consulta?undefined:'Mi explicación y un fragmento de los apuntes.'});
 t.after(()=>dialog.onclose());
 return Object.assign(campos,{eventos});
}

test('Mi ChatGPT es la primera opción y no consulta la IA del navegador ni incluye apuntes en URL',async t=>{
 let llamadas=0;
 const ui=revisar(t,{modelo:{availability:async()=>{llamadas++;return 'available'},create(){}}});
 assert.equal(ui.motor.value,'chatgpt');
 assert.match(ui.status.textContent,/sin enviar/);
 assert.equal(ui.copiado,undefined);
 ui.send.onclick();
 await turno();
 assert.equal(llamadas,0);
 assert.equal(ui.open.href,'https://chatgpt.com/');
 assert.match(ui.copiado,/Mi explicación/);
 assert.equal(ui.status.dataset.review,'pending');
 assert.match(ui.status.textContent,/Pegalo en ChatGPT/);
});

test('La IA del navegador se elige expresamente y avisa si falta',async t=>{
 const ui=revisar(t);
 ui.motor.value='browser';ui.motor.onchange();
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
 ui.motor.value='browser';ui.motor.onchange();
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

test('un envío al chat externo solo ocurre tras la confirmación y no confirma una revisión en el mapa',async t=>{
 const mensajes=[];
 const ui=revisar(t,{openai:{sendFollowUpMessage:async m=>mensajes.push(m)}});
 await turno();
 assert.equal(mensajes.length,0);
 ui.send.onclick();
 await turno();
 assert.match(mensajes[0].prompt,/Mi explicación/);
 assert.equal(ui.status.dataset.review,'pending');
 assert.match(ui.status.textContent,/esa conversación/);
});

test('la consulta por voz espera al usuario y la búsqueda en apuntes queda disponible sin conexión',async t=>{
 const mensajes=[];
 let microfono;
 const ui=revisar(t,{consulta:true,openai:{sendFollowUpMessage:async m=>mensajes.push(m)},
  voz:class{start(){microfono=this}abort(){}}});
 microfono.onresult({results:[[{transcript:'Resumí mis apuntes'}]]});
 await turno();
 assert.equal(mensajes.length,0);
 assert.equal(ui.question.value,'Resumí mis apuntes');
 ui.motor.value='notes';ui.motor.onchange();ui.send.onclick();
 await turno();
 assert.equal(ui.source.textContent,'Tus apuntes');
 assert.match(ui.reply.textContent,/Una nota/);
 assert.equal(mensajes.length,0);
});

test('con el complemento la respuesta vuelve solo si corresponde al pedido de revisión',async t=>{
 let thread=null,envio;
 const ui=revisar(t,{esSitio:true,openai:{sendFollowUpMessage:async m=>{envio=m.prompt}},
  fetch:async(url,opts)=>{
   assert.equal(url,'/api/mapa-chat');
   if(opts.method==='POST')thread={...JSON.parse(opts.body),answer:''};
   return Response.json({thread});
  }});
 await turno();
 assert.equal(thread,null);
 ui.send.onclick();
 await turno();
 assert.ok(envio.includes(thread.id));
 assert.ok(!envio.includes(thread.context));
 assert.equal(ui.status.dataset.review,'busy');
 thread.answer='Revisión terminada.';
 ui.eventos.focus();
 await turno();
 assert.equal(ui.status.dataset.review,'ok');
 assert.equal(ui.source.textContent,'ChatGPT');
 assert.equal(ui.reply.textContent,thread.answer);
});
