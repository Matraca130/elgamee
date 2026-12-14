import test from 'node:test';
import assert from 'node:assert/strict';
import {cargarPreguntas,filtrarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {pasajesBanco,referenciasBanco,resolverBanco} from '../dist/mapa-preguntas-ia.js';
const banco=await cargarPreguntas();
const q=filtrarPreguntas(banco,{tema:'respiratorios'})[21];
const pagina='El metapneumovirus humano pertenece a la familia Pneumoviridae y puede causar neumonía.';
const docs={fontesTutor:()=>[{id:'resp',title:'Respiratorios',pages:['',pagina]}]};
const opciones=(enviar,signal=new AbortController().signal)=>({signal,conectar:async()=>({nombre:'ChatGPT',enviar})});
const valido='CITA='+JSON.stringify([pagina])+'\nPneumoviridae. Puede causar neumonía.';

test('Parcial 2025, 97 conserva posición, ID, clave vacía y una referencia sin conexión',async()=>{
 assert.equal(q.refs.p25,'97');
 assert.equal(q.respuesta,'');
 const r=await resolverBanco(q,docs,{signal:new AbortController().signal,conectar:async()=>null});
 assert.equal(r.desconectada,true);
 assert.equal(r.fonte.pagina,2);
 assert.match(referenciasBanco.get(q.id).texto,/Pneumoviridae.*neumonía/);
});

test('busca por la consigna después de cargar los PDF y verifica la página sin revelar un borrador o el mapa',async()=>{
 let listo=false,llamadas=0;
 const memoria={fontesProntas:Promise.resolve().then(()=>{listo=true}),fontesTutor:(tema,porTema)=>{
  assert.ok(listo&&porTema);assert.match(tema,/metapneumovirus/i);return docs.fontesTutor();
 }};
 const r=await resolverBanco({...q,texto:'privado',respuesta:'clave original'},memoria,opciones(async({pergunta,contexto,tutor})=>{
  llamadas++;
  assert.ok(tutor);assert.match(pergunta,/CITA=/);
  assert.equal(JSON.parse(contexto).consigna,q.pregunta);
  assert.doesNotMatch(contexto,/privado|clave original/);
  return valido;
 }));
 assert.equal(llamadas,1);
 assert.equal(r.texto,'Pneumoviridae. Puede causar neumonía.');
 assert.deepEqual(r.refs.map(x=>[x.titulo,x.pagina,x.id]),[['Respiratorios',2,'resp']]);
});

test('ninguna respuesta con citas ausentes, falsas o insuficientes se presenta como verificada',async()=>{
 for(const raw of ['CITA=[]','CITA=["esta es una cita inventada"]\nMensaje','Mensaje sin formato',valido+' pág. 80']){
  const r=await resolverBanco(q,docs,opciones(async()=>raw));
  assert.ok(r.aviso);assert.equal(r.texto,undefined);assert.equal(r.permiteGeneral,raw==='CITA=[]');
 }
});

test('el banco sin PDF espera un pedido explícito para la Guía y no inventa referencias',async()=>{
 let n=0;
 const op=opciones(async({contexto,tutor})=>{
  n++;assert.equal(tutor,false);assert.equal(JSON.parse(contexto).extracto,undefined);return 'Ejemplo de la Guía';
 });
 const r=await resolverBanco(q,{},op);
 assert.equal(r.permiteGeneral,true);assert.equal(n,0);
 const libre=await resolverBanco(q,{},{...op,general:true});
 assert.equal(libre.general,true);assert.equal(libre.refs,undefined);assert.equal(n,1);
});

test('la IA del navegador recibe alternativas sin la clave ni el índice correcto',async t=>{
 const seleccion=banco.find(x=>x.opciones);
 let datos;
 const anterior=globalThis.LanguageModel;
 t.after(()=>{if(anterior)globalThis.LanguageModel=anterior;else delete globalThis.LanguageModel});
 globalThis.LanguageModel={availability:async()=>'available',create:async()=>({destroy(){},prompt:async input=>{
  datos=JSON.parse(JSON.parse(input).apuntes);return 'Ejemplo';
 }})};
 const r=await resolverBanco(seleccion,{},{general:true,signal:new AbortController().signal});
 assert.equal(r.nombre,'IA del navegador');
 assert.deepEqual(datos.opciones,seleccion.opciones);
 assert.deepEqual(Object.keys(datos).sort(),['consigna','opciones','tema']);
});

test('se descartan resultados tardíos al cambiar de pregunta y se puede cancelar antes de enviar',async()=>{
 for(const antes of [true,false]){
  const ac=new AbortController();let envio=false;
  if(antes)ac.abort();
  await assert.rejects(resolverBanco(q,docs,opciones(async()=>{
   envio=true;ac.abort();return valido;
  },ac.signal)),{name:'AbortError'});
  assert.equal(envio,!antes);
 }
});

test('todas las preguntas admiten una búsqueda local con índice vacío',async()=>{
 const signal=new AbortController().signal;
 for(const fila of banco)assert.ok(!await pasajesBanco(fila,{fontesTutor:()=>[]},signal),fila.id);
});

test('la consulta integrada de ChatGPT usa el ID del turno, valida la cita y devuelve la respuesta en el panel',async t=>{
 const anterior=globalThis.window;
 t.after(()=>{if(anterior)globalThis.window=anterior;else delete globalThis.window});
 let id='',prompt='',envio;
 globalThis.window={openai:{callTool:()=>{},sendFollowUpMessage:async data=>{prompt=data.prompt}}};
 t.mock.method(globalThis,'fetch',async(url,op)=>{
  assert.equal(url,'/api/mapa-chat');
  if(op.method==='POST'){
   envio=JSON.parse(op.body);
   id=envio.id;
   return Response.json({thread:{id}});
  }
  return Response.json({thread:{id,answer:valido}});
 });
 const r=await resolverBanco(q,docs,{signal:new AbortController().signal});
 assert.ok(id&&prompt.includes(id));assert.match(prompt,/únicamente los fragmentos del PDF/);
 assert.equal(JSON.parse(envio.context).consigna,q.pregunta);
 assert.ok(envio.question.includes('CITA='));
 assert.equal(r.nombre,'ChatGPT');assert.equal(r.refs[0].pagina,2);
 assert.equal(r.texto,'Pneumoviridae. Puede causar neumonía.');
});
