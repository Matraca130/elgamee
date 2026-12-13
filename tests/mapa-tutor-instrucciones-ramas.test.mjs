import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {consultaTutor} from '../dist/mapa-tutor-estudo.js';
import {pedidoEdicao} from '../dist/mapa-tutor-pedido.js';
import {inferirRelacion} from '../dist/mapa-tutor-inferencia.js';
import {responderIA} from '../dist/mapa-chat-ia.js';
import {responder} from '../local/atlas-plan/respuestas.mjs';

test('el esquema del curso se comparte en el Tutor, el repaso, la edición y las relaciones sin copiar otras notas',async()=>{
 const p=mapaLibre('Herpes'),no=p.nodes[0];
 const virus=makeNode(p,no,'HSV-1','Detalle privado');
 makeNode(p,virus,'Descripción');
 const fonte={titulo:'Guía de muestra',pagina:9,snippet:'El cuadro compara VHS-1 y VHS-2.'};
 const t={no,fonte,falas:[{de:'Vos',texto:'Empecemos por lo común'}]};
 const antes=structuredClone(p);
 for(const accion of ['inicio','pista','resposta','explicar','repaso']){
  const {pergunta,contexto}=consultaTutor(p,no,{...t,parciales:accion==='repaso'},accion==='repaso'?'resposta':accion);
  const {organizacion:o}=JSON.parse(contexto);
  assert.ok(pergunta.length<=2000&&contexto.length<=16000);
  assert.match(pergunta,/Usá solo extracto y fragmentos del PDF.*CITA=/);
  assert.equal(JSON.parse(contexto).extracto,fonte.snippet);
  assert.doesNotMatch(contexto,/Detalle privado/);
  assert.equal(o.ramaComun,'Herpes general');
  assert.equal(new Set(o.ramasPrincipales).size,8);
  assert.ok(o.equivalencias.some(g=>['VHS-1','HSV-1','VHH-1'].every(s=>g.includes(s))));
  assert.ok(o.equivalencias.some(g=>['Citomegalovirus','CMV','VHH-5'].every(s=>g.includes(s))));
 }
 const edicion=pedidoEdicao(p,t,'Ordená el mapa');
 assert.ok(edicion.pergunta.length<=2000);
 assert.match(edicion.pergunta,/estudo\.organizacion/);
 assert.match(edicion.pergunta,/estudo\.extracto.*estudo\.fragmentos.*citas/);
 assert.equal(JSON.parse(edicion.contexto).estudo.organizacion.ramaComun,'Herpes general');
 const relacion=await inferirRelacion({p,turno:t,focoId:no.id,texto:'Compará VHS-1 y VHS-2',consultar:async({contexto})=>{
  const {estudo,pedido}=JSON.parse(contexto);
  assert.equal(estudo.organizacion.ramaComun,'Herpes general');
  assert.match(pedido,/de lo general a lo particular/);
  assert.match(pedido,/exclusivamente.*PDF/);
  return JSON.stringify({mensagem:'Comparación',operacoes:[],citas:[fonte.snippet]});
 }});
 assert.match(relacion.mensaje,/Guía de muestra · p\. 9/);
 const sinPDF=await inferirRelacion({p,focoId:no.id,texto:'Compará VHS-1 y VHS-2',consultar:()=>assert.fail('No debe consultar sin PDF')});
 assert.deepEqual(sinPDF.acciones,[]);
 assert.deepEqual(p,antes);
});

test('el esquema se adapta al tema sin trasladar ramas a otra familia, una ficha individual ni un foco ajeno',()=>{
 for(const titulo of ['Astronomía','Herpes simple 1','Hepatitis','Herpes']){
  const p=mapaLibre(titulo);
  const pedidoFoco=titulo==='Herpes'?{tema:'dengue-1',eje:'diagnostico'}:undefined;
  const {pergunta,contexto}=consultaTutor(p,p.nodes[0],{falas:[],pedidoFoco},'explicar');
  const datos=JSON.parse(contexto);
  if(titulo==='Hepatitis')assert.ok(datos.organizacion.ramasPrincipales.includes('Hepatitis B'));
  else assert.equal(datos.organizacion,undefined);
  assert.doesNotMatch(pergunta+contexto,/Herpes general|VHH-3/);
 }
});

test('la preinstrucción llega al modelo en el chat, el Tutor, el editor y la IA del navegador',async t=>{
 const instrucciones=[];
 const pregunta='Repasá las etapas',contexto='Mi título en un mapa libre';
 for(const canal of [{},{tutor:true},{tutor:true,acao:'editar'}]){
  await responder({token:'prueba',model:'prueba',pregunta,contexto,...canal,fetchImpl:async(_,opciones)=>{
   instrucciones.push(JSON.parse(opciones.body).instructions);
   return new Response('data: {"type":"response.output_text.delta","delta":"ok"}\n\ndata: {"type":"response.completed","response":{"status":"completed"}}\n\n');
  }});
 }
 globalThis.LanguageModel={availability:async()=>'available',create:async opciones=>{
  instrucciones.push(opciones.initialPrompts[0].content);
  return {prompt:async()=>'ok',destroy(){}};
 }};
 t.after(()=>{delete globalThis.LanguageModel});
 await responderIA({pregunta,contexto});
 assert.equal(instrucciones.length,4);
 assert.match(instrucciones[1],/exclusivamente el PDF.*CITA=/);
 assert.match(instrucciones[2],/estudo\.extracto.*estudo\.fragmentos.*citas/);
 for(const texto of instrucciones){
  assert.match(texto,/mapas libres.*de lo general a lo particular/);
  assert.match(texto,/etapas/);
  assert.match(texto,/rama general.*rama principal/);
  assert.match(texto,/sin aprobación/);
  assert.ok(!texto.includes(contexto));
 }
});
