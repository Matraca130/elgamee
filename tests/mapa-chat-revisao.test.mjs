import assert from 'node:assert/strict';
import test from 'node:test';
import {setImmediate as turno} from 'node:timers/promises';
import {abrirChat} from '../dist/mapa-chat.js';
import {consultarPDF} from '../dist/mapa-consulta-pdf.js';
import {vincular} from '../dist/mapa-fontes-curso.js';
import {page,makeNode} from '../dist/mapa-modelo.js';

function revisar(t,{modelo,openai,voz,windows=false,esSitio=false,consulta=false,pdf,fetch,textoPropio,chat,localStorage}={}){
 const campos={},eventos={};
 const dialog={
  setAttribute(){},showModal(){this.open=true},close(){this.open=false},remove(){},
  querySelector(selector){
   const nombre=selector.match(/data-mc="([^"]+)"/)?.[1]??selector;
   return campos[nombre]??={hidden:nombre==='result',value:'',textContent:'',dataset:{},after(){},scrollIntoView(){},select(){this.seleccion=this.value},focus(){},
    add(opt){if(!this.value)this.value=opt.value},click(){return this.onclick({preventDefault(){}})},
    classList:{toggle(){}},replaceChildren(...hijos){this.hijos=hijos},
    setAttribute(){},getAttribute(){},querySelector:()=>({})};
  }
 };
 const document={querySelector:s=>!esSitio&&s.includes('atlas-progresso-local'),createElement:tag=>['li','summary','ul','details'].includes(tag)?{append(...hijos){this.hijos=hijos}}:dialog,
  body:{append(){}},addEventListener(){}};
 const window={addEventListener(k,fn){eventos[k]=fn},openai,SpeechRecognition:voz};
 if(windows){
  window.top=window;
  window.location={origin:'https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site'};
  window.open=url=>{campos.popup=url;return null};
 }
 const Option=class{constructor(label,value){this.value=value}};
 const navigator={platform:windows?'Win32':'',clipboard:{async writeText(text){campos.copiado=text}}};
 for(const [k,v] of Object.entries({document,window,navigator,Option,LanguageModel:modelo,fetch,localStorage,sessionStorage:undefined})){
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
 assert.equal(ui.subscription.hidden,true);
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

test('los fragmentos se previsualizan por pregunta y se quitan al cambiar alcance',async t=>{
 const ui=revisar(t,{windows:true,esSitio:true,consulta:true,pdf:q=>'Página PDF 4 '+q,fetch:async()=>Response.json({thread:null})});
 ui.motor.value='ventana';ui.motor.onchange();
 ui.question.value='Morfo';
 ui.question.oninput();
 assert.equal(ui.pdfBox.hidden,false);
 await ui.attach.onclick();
 assert.equal(ui.pdfText.textContent,'Página PDF 4 Morfo');
 assert.match(ui.message.value,/Página PDF 4 Morfo/);
 ui.question.value='Más';
 ui.question.oninput();
 assert.equal(ui.pdfText.textContent,'');
 await ui.attach.onclick();
 ui.scope.value='none';ui.scope.onchange();
 assert.equal(ui.pdfBox.hidden,true);
 assert.equal(ui.pdfText.textContent,'');
});

test('cada consulta busca el PDF y envía su pasaje antes de responder',async t=>{
 const consultas=[],busquedas=[];
 const ui=revisar(t,{consulta:true,pdf:q=>{
  busquedas.push(q);
  return {conectado:true,vinculado:true,texto:'Apunte de prueba · pág. 7\nDetalle comprobable de '+q};
 },modelo:{availability:async()=>'available',create:async()=>({
  prompt:async entrada=>{consultas.push(JSON.parse(entrada));return 'Respuesta del ejemplo.'},destroy(){}
 })}});
 ui.motor.value='browser';ui.motor.onchange();
 ui.question.value='Primer tema';ui.question.oninput();ui.send.onclick();await turno();
 assert.equal(busquedas[0],'Primer tema');
 assert.match(consultas[0].apuntes,/Apunte de prueba · pág\. 7/);
 assert.match(consultas[0].apuntes,/solo la información que respaldan/);
 ui.question.value='Segundo tema';ui.question.oninput();ui.send.onclick();await turno();
 assert.equal(busquedas[1],'Segundo tema');
 assert.match(consultas[1].apuntes,/Detalle comprobable de Segundo tema/);
 assert.doesNotMatch(consultas[1].apuntes,/Detalle comprobable de Primer tema/);
 ui.scope.value='none';ui.scope.onchange();
 ui.question.value='Sin apuntes';ui.question.oninput();ui.send.onclick();await turno();
 assert.equal(busquedas.length,2);
 assert.equal(consultas[2].apuntes,'');
});

test('Hablar con IA cambia de capítulo, conserva el foco previo y nunca acumula los adjuntos',async t=>{
 const pages=[],consultas=[],previos=[],guardados=[];
 pages[1]='Ascaris lumbricoides. Ciclo y diagnóstico de ejemplo del primer capítulo.';
 pages[16]='Giardia intestinalis. Ciclo y diagnóstico de ejemplo del segundo capítulo.';
 const docs=titulo=>vincular([{id:'study-intestinales',title:'Guía',pages}],titulo).fontes;
 const mapa=page('Ascaris'),antes=structuredClone(mapa);
 const ui=revisar(t,{consulta:true,chat:{page:mapa,title:'Ascaris',all:'Ascaris'},
  pdf(actual,ramo,anterior){
   previos.push(anterior);
   return consultarPDF({docs,base:'Ascaris',actual,anterior,ramo});
  },localStorage:{getItem(){},setItem(k,v){guardados.push(v)},removeItem(){}},
  modelo:{availability:async()=>'available',create:async()=>({
   prompt:async entrada=>{consultas.push(JSON.parse(entrada));return 'Respuesta del ejemplo.'},destroy(){}
  })}});
 ui.motor.value='browser';ui.motor.onchange();
 const escribir=q=>{ui.question.value=q;ui.question.oninput()};
 async function enviar(q){escribir(q);ui.send.onclick();await turno()}
 escribir('Relacioná con Giardia');await ui.attach.onclick();
 assert.match(ui.attach.textContent,/2 temas/);
 assert.match(ui.pdfText.textContent,/pág\. 2\b[\s\S]*pág\. 17/);
 ui.send.onclick();await turno();
 assert.equal(previos.length,1);
 assert.match(consultas[0].apuntes,/primer capítulo[\s\S]*segundo capítulo/);
 await enviar('Ahora estudiemos Giardia');
 escribir('Volvamos al mapa');await ui.attach.onclick();
 assert.match(ui.pdfText.textContent,/primer capítulo/);
 await enviar('¿Y su ciclo?');
 await enviar('¿Y su diagnóstico?');
 for(const turno of consultas.slice(1)){
  assert.match(turno.apuntes,/segundo capítulo/);
  assert.doesNotMatch(turno.apuntes,/primer capítulo/);
 }
 assert.equal(previos.at(-1),'Giardia intestinalis');
 await enviar('Compará con Chagas');
 assert.match(ui.status.textContent,/Trypanosoma cruzi/);
 assert.equal(ui.question.value,'Compará con Chagas');
 assert.equal(consultas.length,4);
 await enviar('Volvamos al mapa');
 assert.match(consultas.at(-1).apuntes,/primer capítulo/);
 assert.doesNotMatch(consultas.at(-1).apuntes,/segundo capítulo/);
 escribir('¿Y su ciclo?');await ui.attach.onclick();ui.clearContext.onclick();
 assert.equal(ui.pdfText.textContent,'');
 await enviar('Ahora estudiemos Giardia');
 assert.equal(previos.at(-1),'');
 assert.deepEqual(mapa,antes);
 assert.doesNotMatch(guardados.join(''),/primer capítulo|segundo capítulo|Giardia intestinalis/);
});

test('la consulta móvil reserva espacio para ambos temas sin enviar otras ramas',async t=>{
 let thread=null;
 const pasaje='Contenido documental. '.repeat(60);
 const ui=revisar(t,{consulta:true,esSitio:true,chat:{all:'Otra rama privada',branch:{title:'Ciclo',text:'Ciclo\n'+'a'.repeat(22000)}},
  openai:{sendFollowUpMessage:async()=>{}},
  pdf:()=>({temas:['Ascaris','Giardia'],texto:'Apunte A · pág. 4\n'+pasaje+'\nApunte B · pág. 7\n'+pasaje}),
  fetch:async(url,opts)=>{
   if(opts.method==='POST')thread={...JSON.parse(opts.body),answer:''};
   return Response.json({thread});
  }});
 await turno();
 ui.question.value='Compará Ascaris y Giardia';ui.question.oninput();await ui.attach.onclick();
 assert.match(ui.message.value,/Mapa abreviado/);
 ui.send.onclick();await turno();
 assert.ok(thread.context.length<=20000);
 assert.match(thread.context,/Rama “Ciclo”[\s\S]*Mapa abreviado[\s\S]*Apunte A[\s\S]*Apunte B/);
 assert.doesNotMatch(thread.context,/Otra rama privada/);
});

test('si no hay un PDF vinculado, conserva la pregunta y no inventa una respuesta',async t=>{
 let llamadas=0;
 const ui=revisar(t,{consulta:true,pdf:()=>({conectado:true,vinculado:false,texto:''}),
  modelo:{availability:async()=>{llamadas++;return 'available'},create:async()=>({})}});
 ui.motor.value='browser';ui.motor.onchange();
 ui.question.value='Mi pregunta';ui.question.oninput();ui.send.onclick();await turno();
 assert.equal(llamadas,0);
 assert.equal(ui.question.value,'Mi pregunta');
 assert.match(ui.status.textContent,/No encontré un PDF vinculado/);
});

test('la consulta espera que se carguen los PDF y descarta una pregunta cambiada',async t=>{
 const espera=Promise.withResolvers(),busquedas=[];
 const ui=revisar(t,{consulta:true,chat:{fontesProntas:espera.promise},pdf:q=>{busquedas.push(q);return 'Un pasaje.'},
  modelo:{availability:async()=>'available',create:async()=>({prompt:async()=> 'Respuesta.',destroy(){}})}});
 ui.motor.value='browser';ui.motor.onchange();
 ui.question.value='Anterior';ui.question.oninput();ui.send.onclick();
 ui.question.value='Actual';ui.question.oninput();
 espera.resolve();await turno();
 assert.deepEqual(busquedas,[]);
 ui.send.onclick();await turno();
 assert.deepEqual(busquedas,['Actual']);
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

test('Hablar con IA desarrolla los turnos completos en distintas ramas aunque esté seleccionada Prevención',async t=>{
 const mapa=page('Ejemplos'),r=mapa.nodes[0],rama=makeNode(mapa,r,'Prevención'),dx=makeNode(mapa,r,'Diagnóstico','Mi nota');
 const antes=structuredClone(mapa),consultas=[],guardados=[];
 const respuestas=['- Diagnóstico > Métodos > Prueba A — detalle A','- Prevención > Grupo B — detalle B',
  'Estás bien encaminado.\n- Clínica > Signo C — detalle C\n- Prevención > Grupo B — detalle B'];
 const ui=revisar(t,{consulta:true,chat:{page:mapa,selectedId:rama.id,current:()=>mapa,
  branch:{title:rama.title,text:'Ejemplos'},apply:copia=>guardados.push(copia),notify(){}},
  modelo:{availability:async()=>'available',create:async()=>({
   prompt:async entrada=>{consultas.push(JSON.parse(entrada));return respuestas.shift()},destroy(){}
  })}});
 ui.motor.value='browser';ui.motor.onchange();
 async function enviar(q){ui.question.value=q;ui.question.oninput();ui.send.onclick();await turno()}
 await enviar('¿Cómo se diagnostica?');
 await enviar('¿Qué sabemos de prevención?');
 assert.equal(ui.plan.hidden,false);assert.equal(ui.result.hidden,false);
 ui.cancel.onclick();
 assert.equal(ui.plan.hidden,true);assert.equal(ui.result.hidden,false);
 await enviar('Desarrollá el mapa con todas las ramas y todos los temas que hablamos');
 assert.match(consultas.at(-1).turnoAnterior,/Prueba A[\s\S]*Grupo B/);
 assert.equal(ui.plan.hidden,false);assert.equal(ui.result.hidden,false);
 assert.match(ui.reply.textContent,/Estás bien encaminado/);
 assert.match(ui.planTitle.textContent,/conversación/);
 const lista=ui.items.hijos.map(li=>li.textContent).join(' ');
 assert.doesNotMatch(lista,/encaminado/);
 assert.match(lista,/Prueba A/);assert.match(lista,/Grupo B/);assert.match(lista,/Signo C/);
 assert.deepEqual(mapa,antes);assert.equal(guardados.length,0);
 ui.approve.onclick();ui.approve.onclick();
 assert.equal(guardados.length,1);
 const ns=guardados[0].nodes;
 const nodo=t=>ns.find(n=>n.title===t);
 assert.equal(nodo('Prueba A').parent,nodo('Métodos').id);
 assert.equal(nodo('Métodos').parent,dx.id);
 assert.equal(nodo('Diagnóstico').note,'Mi nota');
 assert.equal(nodo('Grupo B').parent,rama.id);
 assert.equal(ns.filter(n=>n.title==='Grupo B').length,1);
 assert.equal(nodo('Signo C').parent,nodo('Clínica').id);
 assert.equal(nodo('Clínica').parent,r.id);
 assert.doesNotMatch(JSON.stringify(ns),/encaminado/);
});

test('una devolución sola se queda en el chat y la guía puede ordenar respuestas previas sin otra consulta',async t=>{
 const mapa=page('Ejemplos'),respuestas=['Estás bien encaminado.','**Grupo A**\n- Concepto A\n**Grupo B**\n- Concepto B'];
 const ui=revisar(t,{consulta:true,chat:{page:mapa},pdf:async q=>q.startsWith('Armá')?'':'Ejemplo',
  modelo:{availability:async()=>'available',create:async()=>({prompt:async()=>respuestas.shift(),destroy(){}})}});
 ui.motor.value='browser';ui.motor.onchange();
 async function enviar(q){ui.question.value=q;ui.question.oninput();ui.send.onclick();await turno()}
 await enviar('¿Cómo voy?');
 assert.equal(ui.plan.hidden,true);assert.equal(ui.note.hidden,true);
 await enviar('¿Qué grupos hay?');
 assert.equal(ui.plan.hidden,false);
 await enviar('Armá el mapa con todo lo que hablamos');
 assert.equal(ui.plan.hidden,false);
 assert.deepEqual(ui.items.hijos.map(li=>li.textContent),['+ Grupo A','+ Concepto A','+ Grupo B','+ Concepto B']);
 assert.equal(mapa.nodes.length,1);
 ui.clearContext.onclick();
 await enviar('Armá el mapa con todo lo que hablamos');
 assert.equal(ui.plan.hidden,true);
});

test('al pegar una respuesta con dos secciones la previa se abre sola y usa el padre común',t=>{
 const mapa=page('Herpes'),general=makeNode(mapa,mapa.nodes[0],'Herpes general');
 const prev=makeNode(mapa,general,'Prevención'),dx=makeNode(mapa,general,'Diagnóstico');
 const ui=revisar(t,{consulta:true,chat:{page:mapa,selectedId:prev.id,branch:{title:prev.title,text:'Prevención'}}});
 const antes=structuredClone(mapa);
 ui.answer.value='Estás bien encaminado.\n- Prevención > Grupo uno > Ejemplo A — nota A\n- Diagnóstico > Grupo dos > Ejemplo B — nota B';
 ui.answer.oninput({inputType:'insertFromPaste'});
 assert.equal(ui.plan.hidden,false);
 assert.deepEqual(ui.items.hijos.map(li=>li.textContent),['Herpes general','Prevención','+ Grupo uno','+ Ejemplo A — nota A','Diagnóstico','+ Grupo dos','+ Ejemplo B — nota B']);
 ui.cancel.onclick();
 assert.equal(ui.plan.hidden,true);
 assert.match(ui.answer.value,/Ejemplo A/);
 assert.equal(dx.parent,general.id);
 assert.deepEqual(mapa,antes);
});

test('pedir un ciclo en Hablar con IA presenta todas las rutas dentro del mapa y las confirma en un clic',async t=>{
 const mapa=page('Redacción'),guardados=[],consultas=[];
 const ejemplo='- Ciclo > Ruta breve: Leer → Resumir → Revisar ↺\n- Ciclo > Ruta larga: Leer → Resumir → Contrastar → Revisar ↺\n- Ciclo > Resumir > Elegir → Sintetizar';
 const ui=revisar(t,{consulta:true,chat:{page:mapa,current:()=>mapa,notify(){},
  apply:copia=>guardados.push(copia)},modelo:{availability:async()=>'available',create:async()=>({
   prompt:async entrada=>{consultas.push(JSON.parse(entrada));return ejemplo},destroy(){}
  })}});
 ui.motor.value='browser';ui.motor.onchange();
 async function enviar(q){ui.question.value=q;ui.question.oninput();ui.send.onclick();await turno()}
 await enviar('Armá el ciclo de redacción');
 assert.ok(consultas[0].pregunta.length<=2000);
 assert.match(consultas[0].pregunta,/Ciclo > Ruta directa/);
 assert.equal(ui.plan.hidden,false);assert.equal(ui.orbita,undefined);
 assert.equal(ui.approve.textContent,'Crear ciclo');
 assert.equal(ui.cycle.hidden,true);
 assert.equal(ui.ask.hidden,true);
 assert.match(ui.items.hijos[0].textContent,/Ruta breve/);
 assert.match(ui.items.hijos[1].textContent,/Ruta larga/);
 ui.cancel.onclick();
 assert.equal(guardados.length,0);assert.equal(mapa.nodes.length,1);
 await enviar('Crie o ciclo da redação');
 ui.approve.onclick();ui.approve.onclick();
 assert.equal(guardados.length,1);
 const [breve,larga]=guardados[0].secuencias;
 assert.equal(breve.ids[1],larga.ids[1]);
 assert.equal(larga.cerrado,true);
});


test('los pasos escritos ya tienen una propuesta local. Un clic guarda la última versión sin otra ventana',async t=>{
 const p=page('Biología'),guardados=[];
 const ui=revisar(t,{consulta:true,windows:true,esSitio:true,chat:{page:p,current:()=>p,notify(){},apply:c=>guardados.push(c)}});
 ui.question.value='Armame el ciclo celular: G1 → S → G2';
 ui.question.oninput();
 assert.equal(guardados.length,0);
 assert.equal(ui.send.hidden,true);
 assert.equal(ui.approve.textContent,'Crear ciclo');
 ui.question.value+=' → M ↺';
 ui.question.oninput();
 assert.equal(ui.open.hidden,true);
 assert.equal(ui.plan.hidden,false);
 assert.match(ui.items.hijos[0].textContent,/G1 → S → G2 → M → G1/);
 ui.approve.onclick();
 assert.equal(guardados.length,1);
 const ciclo=guardados[0].nodes.find(n=>n.title==='Ciclo celular').ciclo;
 assert.equal(ciclo.etapas.length,4);
 assert.equal(ciclo.enlaces.length,4);
 assert.equal(ui.popup,undefined);
});

test('sin conexión el pedido de ciclo permanece en la pestaña incluso con el canal anterior',async t=>{
 const p=page('Biología');
 const ui=revisar(t,{consulta:true,windows:true,esSitio:true,chat:{page:p,current:()=>p}});
 ui.question.value='Armá el ciclo celular';ui.question.oninput();
 ui.motor.value='ventana';ui.motor.onchange();
 ui.send.onclick();await turno();
 assert.equal(ui.popup,undefined);
 assert.equal(ui.question.value,'Armá el ciclo celular');
 assert.match(ui.status.textContent,/pestaña/);
});

function almacenGuia(){
 const datos=new Map(),escrituras=[];
 return {
  get length(){return datos.size},
  key:i=>[...datos.keys()][i]??null,
  getItem:k=>datos.get(k)??null,
  setItem(k,v){datos.set(k,v);if(k.startsWith('atlas-guia-hilo-'))escrituras.push(v)},
  removeItem:k=>datos.delete(k),
  escrituras,
  resumenes:()=>[...datos].filter(([k])=>k.startsWith('atlas-guia-hilo-')).map(([,v])=>v).join('\n')
 };
}

test('la Guía muestra el inventario real, valida el nuevo PDF y conserva las dificultades al cambiar de tema',async t=>{
 const {consultaGuiaPDF}=await import('../dist/mapa-guia-pdf.js');
 const a='El primer dibujo aparece en la fila naranja.';
 const b='La segunda figura aparece en la fila verde.';
 const c='El último ejemplo está en el cuadro azul.';
 const docs=[{id:'apunte-respiratorio',title:'Virus respiratorios',pages:['Influenza. '+a]},
  {id:'apunte-vih',title:'VIH',pages:['VIH. '+b]},{id:'apunte-herpes',title:'Herpesvirus',pages:['Herpesvirus. EBNA. '+c]}];
 const envios=[],localStorage=almacenGuia(),mapa=page('Influenza');
 const ui=revisar(t,{consulta:true,chat:{page:mapa,title:'Influenza',all:'Influenza',acervoGuia:()=>({docs})},
  pdf:(actual,ramo,anterior,op)=>consultaGuiaPDF({actual,ramo,anterior,base:'Influenza',docs:t=>vincular(docs,t).fontes,acervo:{docs},...op}),
  localStorage,
  modelo:{availability:async()=>'available',create:async()=>({destroy(){},prompt:async entrada=>{
   const dato=JSON.parse(entrada);
   envios.push({...dato,ctx:JSON.parse(dato.apuntes)});
   if(envios.length===1)return 'BUSCAR=EBNA';
   const foco=envios.length===3?b:c;
   return 'CITA='+JSON.stringify([foco])+'\nHILO='+JSON.stringify(envios.length===2?
    {objetivo:'Distinguir los dibujos',duda:'Reconocer la figura',pendiente:foco}:{punto:'Interpretación'})+'\nRespuesta de estudio.';
  }})}});
 ui.motor.value='browser';ui.motor.onchange();
 async function enviar(q){ui.question.value=q;ui.question.oninput();ui.send.onclick();await turno()}
 await enviar('¿Tenés acceso automático a todos los PDFs vinculados?');
 assert.match(ui.reply.textContent,/3 PDF/);
 assert.doesNotMatch(ui.reply.textContent,/fila naranja|fila verde/);
 assert.equal(envios.length,0);
 await enviar('Explicame el ejemplo de influenza');
 assert.equal(envios.length,2,ui.status.textContent);
 assert.match(envios[0].ctx.indice,/Herpesvirus/);
 assert.doesNotMatch(envios[0].ctx.extracto,/segunda figura/);
 assert.equal(ui.reply.textContent,'Respuesta de estudio.');
 assert.match(ui.pages.textContent,/Herpesvirus · pág. 1/);
 assert.match(ui.progress.textContent,/Reconocer la figura/);
 assert.doesNotMatch(ui.reply.textContent,/BUSCAR=|CITA=|HILO=/);
 await enviar('Ahora quiero estudiar VIH');
 assert.match(envios[2].ctx.extracto,/segunda figura/);
 assert.match(envios[2].turnoAnterior,/Reconocer la figura/);
 assert.doesNotMatch(envios[2].apuntes,/cuadro azul/);
 await enviar('Tomame la pregunta 97 del parcial de 2025');
 assert.match(ui.reply.textContent,/metapneumovirus humano/);
 assert.equal(envios.length,3);
 await enviar('Volvamos a lo que me costó');
 assert.match(envios[3].ctx.extracto,/cuadro azul/);
 assert.match(localStorage.resumenes(),/Reconocer la figura/);
 assert.doesNotMatch(localStorage.escrituras.join('\n'),/fila naranja|cuadro azul|fila verde|Respuesta de estudio|Explicame el ejemplo|Ahora quiero estudiar|Tomame la pregunta|Volvamos a lo que|BUSCAR=|CITA=|HILO=/);
 ui.clearContext.onclick();
 assert.equal(ui.study.hidden,true);
 assert.equal(ui.progress.textContent,'');
});

test('la Guía retoma un resumen local al abrir otra pestaña sin historial ni almacenamiento de sesión',async t=>{
 const {consultaGuiaPDF}=await import('../dist/mapa-guia-pdf.js');
 const {cargarPreguntas}=await import('../dist/mapa-preguntas-indice.js');
 const banco=await cargarPreguntas();
 const consigna=ref=>banco.find(q=>q.refs.p25===ref).pregunta;
 const localStorage=almacenGuia(),mapa=page('Influenza'),envios=[];
 const a='El esquema inicial tiene dos filas de colores.';
 const b='La ilustración siguiente usa tres figuras distintas.';
 const docs=[{id:'apunte-respiratorio',title:'Virus respiratorios',pages:['Influenza. '+a]},
  {id:'apunte-vih',title:'VIH',pages:['VIH. '+b]}];
 const modelo={availability:async()=>'available',create:async()=>({destroy(){},prompt:async entrada=>{
  const dato=JSON.parse(entrada);
  envios.push(dato);
  const primero=envios.length===1;
  const hilo=primero?{objetivo:'Interpretar esquemas',duda:'Distinguir las columnas'}:{punto:'Conteo de figuras'};
  return 'CITA='+JSON.stringify([primero?a:b])+'\nHILO='+JSON.stringify(hilo)+'\nComentario privado de la Guía.';
 }})};
 // Cada subprueba desmonta el diálogo y reemplaza el DOM y el objeto de mapa.
 // Solo coinciden los identificadores, el canal y el almacenamiento local.
 const abrir=(nombre,prueba)=>t.test(nombre,async sesion=>{
  const copia=structuredClone(mapa);
  const ui=revisar(sesion,{consulta:true,modelo,localStorage,
   chat:{page:copia,pageId:copia.id,title:'Influenza',all:'Influenza',acervoGuia:()=>({docs})},
   pdf:(actual,ramo,anterior,op)=>consultaGuiaPDF({actual,ramo,anterior,base:'Influenza',
    docs:t=>vincular(docs,t).fontes,acervo:{docs},...op})});
  ui.motor.value='browser';ui.motor.onchange();
  const enviar=async q=>{ui.question.value=q;ui.question.oninput();ui.send.onclick();await turno()};
  try{await prueba(ui,enviar)}finally{ui.close.click()}
 });
 await abrir('guarda la dificultad sin guardar el diálogo',async (ui,enviar)=>{
  await enviar('Explicame el esquema de influenza');
  assert.equal(envios.length,1,ui.status.textContent);
  assert.match(ui.progress.textContent,/Distinguir las columnas/);
  assert.match(localStorage.resumenes(),/Distinguir las columnas/);
  assert.doesNotMatch(localStorage.resumenes(),/Explicame el esquema|Comentario privado|filas de colores/);
 });
 await abrir('recupera la dificultad al cambiar de tema y deja pendiente la pregunta 97',async (ui,enviar)=>{
  assert.match(ui.progress.textContent,/Distinguir las columnas/);
  await enviar('Ahora estudiemos VIH');
  assert.equal(envios.length,2,ui.status.textContent);
  assert.match(envios[1].turnoAnterior,/Distinguir las columnas/);
  assert.doesNotMatch(envios[1].turnoAnterior,/Explicame el esquema|Comentario privado|filas de colores/);
  assert.match(JSON.parse(envios[1].apuntes).extracto,/tres figuras/);
  await enviar('Tomame la pregunta 97 del parcial de 2025');
  assert.equal(ui.reply?.textContent,consigna('97'),ui.status.textContent);
  assert.equal(envios.length,2);
  assert.ok(!localStorage.resumenes().includes(consigna('97')));
 });
 await abrir('recupera la consigna del banco, avanza a la 98 y permite olvidar',async (ui,enviar)=>{
  await turno();
  assert.ok(ui.resume.textContent.includes(consigna('97')),ui.resume.textContent);
  assert.equal(envios.length,2);
  await enviar('¿Dónde quedamos?');
  assert.ok(ui.reply?.textContent.includes(consigna('97')),ui.reply?.textContent||ui.status.textContent);
  assert.equal(envios.length,2);
  await enviar('Siguiente');
  assert.equal(ui.reply?.textContent,consigna('98'),ui.status.textContent);
  assert.equal(envios.length,2);
  ui.clearContext.onclick();
  assert.equal(ui.study.hidden,true);
  assert.equal(localStorage.resumenes(),'');
 });
 await abrir('el borrado sobrevive al cierre sin reanudar el parcial',async (ui,enviar)=>{
  assert.equal(ui.study.hidden,true);
  assert.equal(ui.progress.textContent,'');
  assert.equal(ui.resume.textContent,'');
  await enviar('Ahora estudiemos VIH');
  assert.equal(envios.length,3,ui.status.textContent);
  assert.equal(envios[2].turnoAnterior,'');
 });
});

test('al volver, retoma la rama de la cuenta verificada sin mezclarla con otra cuenta o Sin apuntes',async t=>{
 const {hiloGuia}=await import('../dist/mapa-guia-hilo.js?v=2');
 const localStorage=almacenGuia(),mapa=page('Ejemplos'),rama=makeNode(mapa,mapa.nodes[0],'Figuras');
 let identificar;
 const ui=revisar(t,{consulta:true,localStorage,chat:{page:mapa,selectedId:mapa.nodes[0].id,
  observarCuenta:fn=>{identificar=fn},retomarRama:id=>id===rama.id?{title:rama.title,text:'Esquema de figuras'}:null}});
 const h=hiloGuia(mapa,'chatgpt','branch',rama.id,'sitio/a');
 h.recordar({temas:['Figuras']},{pendiente:'¿Dónde empieza el dibujo?',duda:'Ubicar el inicio'});
 assert.equal(ui.progress.textContent,'');
 identificar('sitio/a');
 assert.equal(ui.scope.value,'branch');
 assert.match(ui.resume.textContent,/empieza el dibujo/);
 assert.match(ui.progress.textContent,/Ubicar el inicio/);
 identificar('sitio/b');
 assert.equal(ui.progress.textContent,'');
 assert.equal(ui.resume.hidden,true);
 identificar('sitio/a');
 ui.scope.value='none';ui.scope.onchange();
 assert.equal(ui.progress.textContent,'');
 assert.doesNotMatch(ui.message.value,/Ubicar el inicio/);
 ui.scope.value='branch';ui.scope.onchange();
 assert.match(ui.progress.textContent,/Ubicar el inicio/);
 localStorage.removeItem(h.key);
 ui.eventos.storage({key:h.key,newValue:null});
 assert.equal(ui.progress.textContent,'');
 assert.equal(ui.resume.hidden,true);
});
