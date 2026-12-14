import test from 'node:test';
import assert from 'node:assert/strict';
import {instalarPuente} from '../dist/mapa-chatgpt-widget.js';
import {consultarChatApp} from '../dist/mapa-chatgpt-app.js';

test('el componente envía solo las rutas del mapa al conector autenticado', async()=>{
 const calls=[],externas=[];
 const win={location:{origin:'https://widget.test',href:'https://widget.test/map'},
  document:{baseURI:'https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/'},setTimeout,
  fetch:async(url)=>{externas.push(String(url));return new Response('externo')},
  openai:{toolResponseMetadata:{mcp_tool_result:{_meta:{atlas:{sesion:'sesion-de-prueba'}}}},
   async callTool(name,args){calls.push({name,args});return {_meta:{atlas:{status:200,body:{ok:true}}}}}}};
 const retirar=instalarPuente(win);
 const response=await win.fetch('/api/mapas?revision=4');
 assert.deepEqual(await response.json(),{ok:true});
 assert.deepEqual(calls[0],{name:'atlas_datos_interfaz',args:{recurso:'mapa',metodo:'GET',revision:4,sesion:'sesion-de-prueba'}});
 await win.fetch('/api/mapa-chat',{method:'POST',body:JSON.stringify({question:'q'})});
 assert.deepEqual(calls[1].args,{recurso:'conversacion',metodo:'POST',datos:{question:'q'},sesion:'sesion-de-prueba'});
 await win.fetch('https://other.test/api/mapas');
 assert.deepEqual(externas,['https://other.test/api/mapas']);
 await assert.rejects(win.fetch('/api/mapas?revision=4x'),/Revisión inválida/);
 const ctrl=new AbortController();ctrl.abort();
 await assert.rejects(win.fetch('/api/mapas',{signal:ctrl.signal}),{name:'AbortError'});
 retirar();
 assert.equal(await (await win.fetch('/api/mapas')).text(),'externo');
});

test('el Tutor comparte la consulta, espera la respuesta correspondiente y conserva su formato', async t=>{
 const priorWindow=globalThis.window,priorFetch=globalThis.fetch;
 t.after(()=>{globalThis.window=priorWindow;globalThis.fetch=priorFetch});
 let thread,hostPrompt;
 globalThis.window={openai:{callTool(){},async sendFollowUpMessage({prompt}){
  hostPrompt=prompt;
  thread.answer='CITA=[{"titulo":"Apunte","pagina":2,"texto":"fragmento literal"}]\nRespuesta';
 }}};
 globalThis.fetch=async(url,options={})=>{
  assert.equal(url,'/api/mapa-chat');
  if(options.method==='POST')thread={...JSON.parse(options.body),answer:''};
  return Response.json({thread});
 };
 const seen=[];
 const answer=await consultarChatApp({pergunta:'Respondé con CITA',contexto:'{"extracto":"fragmento literal"}',
  intervalo:1,parcial:text=>seen.push(text)});
 assert.equal(answer,thread.answer);
 assert.deepEqual(seen,[thread.answer]);
 assert.match(hostPrompt,/ler_pergunta_mapa/);
 assert.match(hostPrompt,/responder_pergunta_mapa/);
 assert.ok(hostPrompt.includes(thread.id));
});

test('el Tutor rechaza una respuesta de otra consulta y respeta la cancelación', async t=>{
 const priorWindow=globalThis.window,priorFetch=globalThis.fetch;
 t.after(()=>{globalThis.window=priorWindow;globalThis.fetch=priorFetch});
 let thread;
 globalThis.window={openai:{callTool(){},async sendFollowUpMessage(){thread={id:crypto.randomUUID(),answer:'ajena'}}}};
 globalThis.fetch=async(url,options={})=>{
  if(options.method==='POST')thread={...JSON.parse(options.body),answer:''};
  return Response.json({thread});
 };
 await assert.rejects(consultarChatApp({pergunta:'Pregunta',intervalo:1}),/Otra consulta reemplazó/);
 const controller=new AbortController();controller.abort();
 await assert.rejects(consultarChatApp({pergunta:'Pregunta',signal:controller.signal}),{name:'AbortError'});
});
