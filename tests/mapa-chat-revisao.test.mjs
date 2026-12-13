import assert from 'node:assert/strict';
import test from 'node:test';
import {setImmediate as turno} from 'node:timers/promises';
import {abrirChat} from '../dist/mapa-chat.js';
import {page,makeNode} from '../dist/mapa-modelo.js';

function revisar(t,{modelo,openai,voz,windows=false,esSitio=false,consulta=false,pdf,fetch,textoPropio,chat,localStorage}={}){
 const campos={},eventos={};
 const dialog={
  setAttribute(){},showModal(){this.open=true},close(){this.open=false},remove(){},
  querySelector(selector){
   const nombre=selector.match(/data-mc="([^"]+)"/)?.[1]??selector;
   return campos[nombre]??={value:'',textContent:'',dataset:{},after(){},scrollIntoView(){},select(){this.seleccion=this.value},focus(){},
    add(opt){if(!this.value)this.value=opt.value},click(){return this.onclick({preventDefault(){}})},
    classList:{toggle(){}},replaceChildren(...hijos){this.hijos=hijos},
    setAttribute(){},getAttribute(){},querySelector:()=>({})};
  }
 };
 const document={querySelector:s=>!esSitio&&s.includes('atlas-progresso-local'),createElement:tag=>tag==='li'?{}:dialog,
  body:{append(){}},addEventListener(){}};
 const window={addEventListener(k,fn){eventos[k]=fn},openai,SpeechRecognition:voz};
 if(windows){
  window.top=window;
  window.location={origin:'https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site'};
  window.open=url=>{campos.popup=url;return null};
 }
 const Option=class{constructor(label,value){this.value=value}};
 const navigator={platform:windows?'Win32':'',clipboard:{async writeText(text){campos.copiado=text}}};
 for(const [k,v] of Object.entries({document,window,navigator,Option,LanguageModel:modelo,fetch,localStorage})){
  const old=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{configurable:true,value:v});
  t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
 }
 abrirChat({pageId:'prueba',page:page('Ensayo'),title:'Ensayo',pdf,all:'Ensayo — Una nota.',
  explicaciones:textoPropio!==undefined,review:consulta?undefined:textoPropio??'Mi explicación y un fragmento de los apuntes.',...chat});
 t.after(()=>dialog.onclose());
 return Object.assign(campos,{eventos});
}

test('el chat resuelve el pedido de nodos sin reenviarlo ni guardarlo, y pide confirmación en la rama original',async t=>{
 const mapa=page('Ejemplos'),rama=makeNode(mapa,mapa.nodes[0],'L');
 const consultas=[],guardados=[],borradores=[];
 const localStorage={getItem(){},removeItem(){},setItem(k,v){borradores.push(v)}};
 const ui=revisar(t,{consulta:true,localStorage,chat:{page:mapa,selectedId:rama.id,current:()=>mapa,
  branch:{title:rama.title,text:'Ejemplos'},apply:copia=>guardados.push(copia),notify(){}},
  modelo:{availability:async()=>'available',create:async()=>({
   prompt:async entrada=>{consultas.push(JSON.parse(entrada));return 'Lago y Luna.'},destroy(){}
  })}});
 ui.motor.value='browser';ui.motor.onchange();
 ui.question.value='¿Qué palabras empiezan con esta letra?';ui.question.oninput();ui.send.onclick();
 await turno();
 assert.equal(ui.reply.textContent,'Lago y Luna.');
 const pedir=()=>{
  ui.question.value='para adicionar los nodos correspondientes a la respuesta de mi pregunta';
  ui.question.oninput();
  ui.question.onkeydown({key:'Enter',preventDefault(){}});
 };
 pedir();
 assert.equal(ui.plan.hidden,false);
 assert.equal(ui.ask.hidden,true);
 assert.deepEqual(ui.items.hijos.map(n=>n.textContent),['Crear «Lago»','Crear «Luna»']);
 assert.equal(ui.question.value,'');
 assert.equal(guardados.length,0);
 ui.cancel.onclick();
 assert.equal(mapa.nodes.length,2);
 pedir();ui.approve.onclick();ui.approve.onclick();
 assert.equal(consultas.length,1);
 assert.match(borradores.join(''),/palabras empiezan/);
 assert.doesNotMatch(borradores.join(''),/adicionar los nodos/);
 assert.equal(guardados.length,1);
 assert.deepEqual(guardados[0].nodes.slice(2).map(n=>n.parent),[rama.id,rama.id]);
});

test('cambiar el alcance o interrumpir la respuesta impide reutilizar otro turno',async t=>{
 const espera=Promise.withResolvers();
 let llamadas=0;
 const ui=revisar(t,{consulta:true,modelo:{availability:async()=>'available',create:async()=>({
  async *promptStreaming(){llamadas++;yield 'Lago y Luna.';if(llamadas===2)await espera.promise},destroy(){}
 })}});
 ui.motor.value='browser';ui.motor.onchange();
 async function enviar(texto){ui.question.value=texto;ui.question.oninput();ui.send.onclick();await turno()}
 const pedido='Agregá los nodos de la respuesta';
 await enviar('¿Qué palabras conocés?');
 await enviar('¿Y ahora?');
 ui.stop.onclick();espera.resolve();
 await enviar(pedido);
 assert.match(ui.status.textContent,/respuesta completa/);
 assert.equal(ui.question.value,pedido);
 assert.equal(ui.plan.hidden,true);
 await enviar('¿Qué otra palabra conocés?');
 ui.scope.value='none';ui.scope.onchange();
 await enviar(pedido);
 assert.match(ui.status.textContent,/respuesta completa/);
 assert.equal(ui.question.value,pedido);
 assert.equal(ui.plan.hidden,true);
 assert.equal(llamadas,3);
});

test('Mi ChatGPT es la primera opción y no consulta la IA del navegador ni incluye apuntes en URL',async t=>{
 let llamadas=0;
 const ui=revisar(t,{modelo:{availability:async()=>{llamadas++;return 'available'},create(){}}});
 assert.equal(ui.motor.value,'chatgpt');
 assert.match(ui.question.value,/PDF/);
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

test('las explicaciones muestran el pedido completo sin micrófono ni envío automático',async t=>{
 const mensajes=[],textoPropio='Palabra 1\nMi primera idea.\n\nPunto 2\nMi segunda idea.';
 let grabaciones=0;
 const ui=revisar(t,{textoPropio,voz:class{start(){grabaciones++}abort(){}},
  openai:{sendFollowUpMessage:async m=>mensajes.push(m)}});
 assert.equal(ui.preview.open,true);
 assert.match(ui.question.value,/en conjunto/);
 assert.match(ui.question.value,/qué faltó/);
 assert.match(ui.question.value,/corregir/);
 assert.doesNotMatch(ui.intro.textContent+ui.message.value,/PDF|Una nota/);
 assert.equal(ui.message.value,ui.question.value+'\n\n'+textoPropio);
 assert.equal(grabaciones,0);
 assert.equal(ui.copiado,undefined);
 assert.deepEqual(mensajes,[]);
 ui.question.value='Explicame qué faltó.';ui.question.oninput();
 assert.equal(ui.message.value,'Explicame qué faltó.\n\n'+textoPropio);
 ui.send.onclick();
 await turno();
 assert.deepEqual(mensajes,[{prompt:ui.message.value}]);
});

test('Copiar todo conserva hasta la última palabra incluso si se supera el límite de escritorio',async t=>{
 const textoPropio='Observaciones\n'+'á'.repeat(64001)+'\nÚltimo punto.';
 const ui=revisar(t,{textoPropio});
 await ui.copyAll.click();
 assert.equal(ui.copiado,ui.question.value+'\n\n'+textoPropio);
 assert.equal(ui.copiado,ui.message.value);
 assert.equal(ui.open.href,'https://chatgpt.com/');
 navigator.clipboard.writeText=async()=>{throw Error('Bloqueado')};
 ui.preview.open=false;
 await ui.copyAll.click();
 assert.equal(ui.preview.open,true);
 assert.equal(ui.message.seleccion,ui.copiado);
 assert.match(ui.status.textContent,/seleccionado/);
});

test('un contexto largo se envía completo a la conversación sin reemplazar el pedido del complemento',async t=>{
 const textoPropio='a'.repeat(20001)+' Fin.',metodos=[],mensajes=[];
 const ui=revisar(t,{textoPropio,esSitio:true,openai:{sendFollowUpMessage:async m=>mensajes.push(m)},
  fetch:async(url,opts)=>{metodos.push(opts.method);return Response.json({thread:null})}});
 await turno();
 assert.deepEqual(metodos,['GET']);
 ui.send.onclick();
 await turno();
 assert.deepEqual(metodos,['GET']);
 assert.deepEqual(mensajes,[{prompt:ui.question.value+'\n\n'+textoPropio}]);
});

test('la IA del navegador recibe solo las explicaciones y la vista previa sigue disponible al terminar',async t=>{
 let datos;
 const textoPropio='Fase S\nMi explicación.\n\nPunto 2\nMi conclusión.';
 const ui=revisar(t,{textoPropio,modelo:{availability:async()=>'available',create:async()=>({
  prompt:async entrada=>{datos=JSON.parse(entrada);return 'Revisión de ambas ideas.'},destroy(){}
 })}});
 const pregunta=ui.question.value;
 ui.motor.value='browser';ui.motor.onchange();ui.send.onclick();
 await turno();
 assert.deepEqual(datos,{apuntes:textoPropio,pregunta,turnoAnterior:''});
 assert.equal(ui.status.dataset.review,'ok');
 await ui.copyAll.click();
 assert.equal(ui.copiado,pregunta+'\n\n'+textoPropio);
});

test('si el navegador no tiene espacio, conserva la explicación completa para copiar',async t=>{
 const textoPropio='Una idea. Otra idea.';
 const ui=revisar(t,{textoPropio,modelo:{availability:async()=>'available',create:async()=>({
  contextWindow:10,measureContextUsage:async()=>11,destroy(){}
 })}});
 ui.motor.value='browser';ui.motor.onchange();ui.send.onclick();
 await turno();
 assert.equal(ui.status.dataset.review,'error');
 assert.match(ui.status.textContent,/espacio/);
 assert.equal(ui.copiado,undefined);
 await ui.copyAll.click();
 assert.equal(ui.copiado,ui.question.value+'\n\n'+textoPropio);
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

test('en Windows el sitio usa el plan local, nunca abre un chat externo por un fallo de conexión',async t=>{
 const ui=revisar(t,{windows:true,esSitio:true,fetch:async()=>Response.json({thread:null})});
 assert.equal(ui.motor.value,'pc');
 assert.match(ui.destino.textContent,/conectá la pestaña/);
 assert.equal(ui.connect.hidden,false);
 ui.send.onclick();
 await turno();
 assert.equal(ui.popup,undefined);
 ui.motor.value='ventana';ui.motor.onchange();
 const pregunta=ui.question.value;
 ui.send.onclick();
 await turno();
 assert.equal(ui.popup,'http://127.0.0.1:47831/mapa-mental.html?revisaoPC=1&consultaPC=1');
 assert.equal(ui.copiado,undefined);
 assert.equal(ui.question.value,pregunta);
 assert.equal(ui.status.dataset.review,'error');
 ui.motor.value='chatgpt';ui.motor.onchange();
 ui.send.onclick();
 await turno();
 assert.match(ui.copiado,/Mi explicación/);
});

test('Proponer ramas conserva la consulta y usa el plan del PC sin activar una creación literal',async t=>{
 const ui=revisar(t,{windows:true,esSitio:true,consulta:true,fetch:async()=>Response.json({thread:null})});
 ui.question.value='la morfo de trypa';
 ui.create.onclick();
 assert.equal(ui.question.value,'Proponé ramas sobre la morfo de trypa');
 ui.send.onclick();
 await turno();
 assert.ok(ui.plan.hidden);
 assert.equal(ui.popup,undefined);
 assert.equal(ui.connect.hidden,false);
 assert.equal(ui.question.value,'Proponé ramas sobre la morfo de trypa');
});

test('los fragmentos se previsualizan por pregunta, quedan fuera de la copia externa y se quitan al cambiar alcance',async t=>{
 const ui=revisar(t,{windows:true,esSitio:true,consulta:true,pdf:q=>'Página PDF 4 '+q,fetch:async()=>Response.json({thread:null})});
 ui.motor.value='ventana';ui.motor.onchange();
 ui.question.value='Morfo';
 ui.question.oninput();
 assert.equal(ui.pdfBox.hidden,false);
 ui.attach.onclick();
 assert.equal(ui.pdfText.textContent,'Página PDF 4 Morfo');
 assert.doesNotMatch(ui.message.value,/Página PDF/);
 ui.question.value='Más';
 ui.question.oninput();
 assert.equal(ui.pdfText.textContent,'');
 ui.attach.onclick();
 ui.scope.value='none';ui.scope.onchange();
 assert.equal(ui.pdfBox.hidden,true);
 assert.equal(ui.pdfText.textContent,'');
});

test('el chat directo no activa el micrófono al abrir ni abre ventanas al enviar',async t=>{
 let inicios=0;
 const ui=revisar(t,{windows:true,esSitio:true,consulta:true,voz:class{start(){inicios++}abort(){}},fetch:async()=>Response.json({thread:null})});
 assert.equal(inicios,0);
 ui.question.value='la morfo de trypa';
 ui.send.onclick();
 assert.equal(ui.popup,undefined);
 assert.equal(ui.plan.hidden,true);
 assert.equal(ui.connect.hidden,false);
 ui.mic.onclick();
 assert.equal(inicios,1);
});

for(const bloqueada of [false,true])test('Enter en modo manual mantiene la pestaña con el portapapeles '+(bloqueada?'bloqueado':'disponible'),async t=>{
 const ui=revisar(t,{consulta:true});
 if(bloqueada)navigator.clipboard.writeText=async()=>{throw Error('bloqueado')};
 ui.question.value='Explicame este punto';
 ui.question.oninput();
 ui.open.click=ui.relay.click=()=>assert.fail('No debe seguir un enlace');
 ui.question.onkeydown({key:'Enter',preventDefault(){}});
 await turno();
 assert.equal(ui.question.value,'Explicame este punto');
 assert.equal(ui.manual.hidden,bloqueada);
 if(bloqueada){
  assert.equal(ui.preview.open,true);
  assert.match(ui.message.seleccion,/Explicame este punto/);
 }else assert.match(ui.copiado,/Explicame este punto/);
});
