import {conPDF,conCita} from './tutor-pdf-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';
import {cargarPreguntas,normalizar} from '../dist/mapa-preguntas-indice.js';

class Elemento extends EventTarget{
 partes=new Map();style={};value='';
 classList={add(){},remove(){},toggle(){},contains(){return false}};
 querySelector(k){
  if(k==='dialog[open]'||k==='.ma-menu:not([hidden])')return null;
  if(!this.partes.has(k))this.partes.set(k,new Elemento());
  return this.partes.get(k);
 }
 after(fio,caixa){this.caixa=caixa}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 replaceChildren(...els){this.children=els}
 append(...els){(this.children??=[]).push(...els)}
 focus(){}
}

const primera='¿Qué función cumplen los lisosomas?';
const parafrasis='¿Qué papel tienen los lisosomas?';
async function escenario(t,repeticion){
 const doc=new Elemento(),board=new Elemento();
 let tutor;
 t.after(()=>tutor?.ligar(false));
 const globais={document:doc,window:Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'}}),
  requestAnimationFrame:()=>1,ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}};
 for(const [k,v] of Object.entries(globais)){
  const anterior=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>anterior?Object.defineProperty(globalThis,k,anterior):delete globalThis[k]);
 }
 doc.createElement=doc.createElementNS=()=>new Elemento();
 doc.querySelector('#map-title-editor').hidden=true;
 doc.querySelector('#tu-auto').checked=true;
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const p=mapaLibre('Tripa'),n=makeNode(p,p.nodes[0],'Lisosomas');
 // Conservar una sola consigna pertinente incluso si crece el banco.
 const banco=await cargarPreguntas();
 const unica=banco.find(q=>q.temas.includes('chagas')&&/lisosomas/i.test(q.pregunta));
 assert.ok(unica);
 const originales=banco.splice(0,banco.length,unica);
 t.after(()=>banco.splice(0,banco.length,...originales));
 const pedidos=[];
 t.mock.method(globalThis,'fetch',async(url,opciones)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  const {pregunta,contexto}=JSON.parse(opciones.body);
  pedidos.push({pregunta,datos:JSON.parse(contexto)});
  const texto=conCita(/respuesta directa/.test(pregunta)?'Explicación del punto actual.':pedidos.length===1?primera:repeticion,pedidos.at(-1).datos);
  return new Response(JSON.stringify({delta:texto})+'\n'+JSON.stringify({texto})+'\n');
 });
 tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>n,
  vista:()=>({graph:{map:new Map()}}),
  ...conPDF('Trypanosoma cruzi. En la entrada intervienen los lisosomas. Chagas. El papel de los lisosomas depende del momento.'),
  permitido:()=>true,notify(){}});
 const el=k=>board.caixa.querySelector('.tu-'+k);
 function enviar(s){
  el('responder').onclick();
  el('tentativa').querySelector('input').value=s;
  el('tentativa').onsubmit({preventDefault(){}});
 }
 async function turno(accion){
  const antes=pedidos.length;
  accion();
  for(let i=0;i<250&&(pedidos.length===antes||tutor.ocupacao());i++)await pausa(10);
  assert.equal(pedidos.length,antes+1,'una sola consulta por acción');
  assert.equal(tutor.ocupacao(),false);
  return el('resumo').querySelector('span').textContent;
 }
 const primeraVisible=await turno(()=>doc.querySelector('#tutor-toggle').onclick());
 assert.equal(primeraVisible,primera);
 return {p,n,tutor,pedidos,el,enviar,turno,primeraVisible};
}

for(const [caso,repetida] of [['repite',primera],['parafrasea',parafrasis]]){
 test('Otra y «outra pergunta» cambian de objetivo si el plan '+caso+' la única consigna',async t=>{
  const {p,n,tutor,pedidos,el,enviar,turno,primeraVisible}=await escenario(t,repetida);
  const antes=structuredClone(p);
  assert.equal(el('outra').hidden,false);
  const segunda=await turno(()=>el('outra').onclick());
  const tercera=await turno(()=>enviar('outra pergunta'));
  const visibles=[primeraVisible,segunda,tercera];
  const {perguntaVisivel:pendiente,acao}=tutor.capturar().conversa;
  const respuesta=await turno(()=>el('explicar').onclick());
  assert.equal(respuesta,'Explicación del punto actual.');
  assert.equal(pedidos.at(-1).datos.preguntaEnElMapa,pendiente);
  assert.deepEqual(pedidos.at(-1).datos.dialogo.at(-1),['Vos','No me acuerdo.']);
  for(const {datos} of pedidos)assert.equal(datos.ultimo,n.title);
  for(const pregunta of visibles)assert.match(pregunta,/lisosomas/i);
  assert.equal(new Set(visibles.map(normalizar)).size,3,visibles.join(' / '));
  assert.ok(!visibles.includes(parafrasis),'cambiar función por papel no cambia la pregunta');
  assert.equal(acao,'inicio','el pedido en portugués no es una tentativa');
  assert.deepEqual(p,antes);
 });
}

test('editar la nota del nodo actualiza el contexto sin volver a la misma pregunta',async t=>{
 const {n,tutor,pedidos,turno,primeraVisible}=await escenario(t,primera);
 n.note='Ya anoté su función. Me falta ubicar el momento.';
 const nueva=await turno(()=>tutor.atualizar());
 assert.equal(pedidos.at(-1).datos.nota,n.note);
 assert.equal(pedidos.at(-1).datos.ultimo,n.title);
 assert.match(nueva,/lisosomas/i);
 assert.notEqual(normalizar(nueva),normalizar(primeraVisible));
});

test('Reformular acepta otra redacción de la misma consigna. Otra cambia lo que se practica sin perder el original',async t=>{
 const {pedidos,el,turno}=await escenario(t,parafrasis);
 const inicio=pedidos[0].datos.puntoDePartida;
 assert.match(inicio.consigna,/lisosomas/i);
 assert.match(inicio.origen,/40/);
 assert.equal(el('reformular').hidden,false);
 assert.equal(await turno(()=>el('reformular').onclick()),parafrasis);
 assert.match(pedidos.at(-1).pregunta,/Reformulá/);
 assert.equal(pedidos.at(-1).datos.reformular,primera);
 const nueva=await turno(()=>el('outra').onclick());
 assert.notEqual(nueva,parafrasis);
 assert.notEqual(nueva,primera);
 assert.match(nueva,/lisosomas/i);
 assert.equal(pedidos.at(-1).datos.reformular,undefined);
 assert.deepEqual(pedidos.at(-1).datos.yaPreguntado,[parafrasis]);
 assert.ok(pedidos.every(({datos})=>datos.puntoDePartida.consigna===inicio.consigna));
 assert.match(el('origem').textContent,/Base.*40/);
});

test('una reformulación pedida por escrito no cambia la función por el lugar ni anuncia una corrección',async t=>{
 const {pedidos,enviar,turno}=await escenario(t,'¿Dónde se ubican los lisosomas?');
 assert.equal(await turno(()=>enviar('faz a pergunta de outro jeito')),primera);
 assert.match(pedidos.at(-1).pregunta,/Reformulá/);
 assert.equal(pedidos.at(-1).datos.reformular,primera);
});

test('una tentativa propia orienta la continuación y el historial sobrevive a la actualización de la pestaña',async t=>{
 const {tutor,el,pedidos,enviar,turno}=await escenario(t,primera);
 await turno(()=>enviar('Ayudan a la entrada. Me falta el momento.'));
 const siguiente=await turno(()=>el('continuar').onclick());
 assert.match(pedidos.at(-1).datos.ultimoIntento,/Ayudan a la entrada/);
 assert.match(siguiente,/momento/);
 const estado=structuredClone(tutor.capturar());
 tutor.ligar(false);tutor.ligar(true,false,estado);
 for(let k=0;k<200&&tutor.ocupacao();k++)await pausa(10);
 assert.equal(pedidos.length,3);
 const posterior=await turno(()=>el('outra').onclick());
 assert.deepEqual(pedidos.at(-1).datos.yaPreguntado,[primera,siguiente]);
 assert.notEqual(posterior,siguiente);
 assert.notEqual(posterior,primera);
 assert.deepEqual(pedidos.at(-1).datos.puntoDePartida,pedidos[0].datos.puntoDePartida);
});
