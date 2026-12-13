import {conPDF,conCita} from './tutor-pdf-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';

class Elemento extends EventTarget{
 partes=new Map();hijos=[];style={};value='';
 classList={add(){},remove(){},toggle(){},contains(){return false}};
 querySelector(k){
  if(k==='dialog[open]'||k==='.ma-menu:not([hidden])')return null;
  if(!this.partes.has(k))this.partes.set(k,new Elemento());
  return this.partes.get(k);
 }
 querySelectorAll(){return []}
 after(fio,caixa){this.caixa=caixa}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 replaceChildren(...els){this.hijos=els}
 append(...els){this.hijos.push(...els)}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 remove(){}
 focus(){document.activeElement=this}
}

const pedido='para adicionar los nodos correspondientes a la respuesta de mi pregunta';
async function esperar(listo){
 for(let i=0;i<250&&!listo();i++)await pausa(10);
 assert.ok(listo(),'el Tutor completó el turno');
}

const ejemploPDF='Abecedario. Las palabras Lago y Luna empiezan con la letra L y tienen cuatro letras. Son ejemplos de uso de la letra L.';

async function escenario(t,pregunta,respuesta,{material=conPDF(ejemploPDF),simulada}={}){
 const doc=new Elemento(),board=new Elemento();
 let tutor;
 t.after(()=>tutor?.ligar(false,true));
 const globales={document:doc,window:Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'}}),
  requestAnimationFrame:()=>1,ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}};
 for(const [k,v] of Object.entries(globales)){
  const previo=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>previo?Object.defineProperty(globalThis,k,previo):delete globalThis[k]);
 }
 doc.createElement=doc.createElementNS=()=>new Elemento();
 doc.body=new Elemento();
 doc.querySelector('#map-title-editor').hidden=true;
 doc.querySelector('#tu-proativo').checked=doc.querySelector('#tu-auto').checked=false;
 const p=mapaLibre('Abecedario'),grupo=makeNode(p,p.nodes[0],'Letras'),rama=makeNode(p,grupo,'L');
 const antes=structuredClone(p),consultas=[],cambios=[],avisos=[];
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  consultas.push(JSON.parse(JSON.parse(opt.body).contexto));
  const texto=simulada??conCita(respuesta,consultas.at(-1));
  return new Response(JSON.stringify({delta:texto})+'\n'+JSON.stringify({texto})+'\n');
 });
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>rama,
  vista:()=>({graph:{map:new Map()}}),...material,
  permitido:()=>true,notify:mensaje=>avisos.push(mensaje),
  editar(plan){cambios.push(plan);aplicarEdicaoTutor(p,plan);tutor.atualizar()}});
 const el=k=>board.caixa.querySelector('.tu-'+k),idea=el('idea');
 const agregar=idea.querySelector('.tu-incorporar');
 function enviar(texto){
  el('responder').onclick();
  const form=el('tentativa');
  form.querySelector('input').value=texto;
  form.onsubmit({preventDefault(){}});
 }
 tutor.ligar(true,true);
 await esperar(()=>tutor.capturar()?.ligado&&!tutor.ocupacao());
 if(pregunta){
  enviar(pregunta);
  await esperar(()=>consultas.length===1&&!tutor.ocupacao());
  assert.deepEqual(consultas[0].dialogo.at(-1),['Vos',pregunta]);
  assert.equal(tutor.capturar().conversa.exibido,respuesta.split('\n')[0]);
 }
 assert.equal(idea.hidden,true,'las sugerencias automáticas están apagadas');
 return {tutor,p,antes,rama,consultas,cambios,avisos,enviar,el,idea,agregar,doc};
}

test('el pedido sobre la última respuesta recupera sus conceptos en la rama de origen y espera confirmación',async t=>{
 const {tutor,p,antes,rama,consultas,cambios,enviar,idea,agregar,doc}=await escenario(t,
  '¿Qué dos palabras empiezan con esta letra?','Lago y Luna.\nNODOS=["Lago","Luna","¿Qué otra palabra conocés?"]');
 const charla=structuredClone(tutor.capturar().conversa.falas);
 enviar(pedido);
 assert.equal(consultas.length,1,'no se envía la orden al plan como otro intento');
 assert.equal(doc.body.hijos.length,0,'la vista previa se abre en el mapa');
 assert.equal(idea.hidden,false);
 const opciones=idea.querySelector('.tu-arbol').hijos.filter(b=>b.onclick);
 assert.deepEqual(opciones.map(b=>b.querySelector('span').textContent),['Lago','Luna']);
 assert.equal(agregar.textContent,'Agregar 2 nodos');
 assert.equal(cambios.length,0);
 assert.deepEqual(p,antes);
 const confirmar=agregar.onclick;
 confirmar();confirmar();
 assert.equal(cambios.length,1);
 assert.equal(p.nodes.length,antes.nodes.length+2);
 assert.deepEqual(p.nodes.filter(n=>n.parent===rama.id).map(n=>n.title),['Lago','Luna']);
 assert.deepEqual(tutor.capturar().conversa.falas,charla);
 assert.equal(consultas.length,1);
});

test('se puede recuperar desde Editar mapa una respuesta sin títulos, descartarla y volver a pedirla',async t=>{
 const {tutor,p,antes,rama,consultas,cambios,enviar,el,idea,agregar,doc}=await escenario(t,
  '¿Qué palabra de cuatro letras usarías?','Luna.');
 el('editar').onclick();
 const dialogo=doc.body.hijos.at(-1);
 dialogo.querySelector('textarea').value=pedido;
 await dialogo.querySelector('form').onsubmit({preventDefault(){}});
 assert.equal(consultas.length,1);
 assert.equal(dialogo.open,false);
 assert.equal(idea.hidden,false);
 assert.equal(agregar.textContent,'Agregar 1 nodo');
 assert.equal(idea.querySelector('.tu-arbol').hijos.find(b=>b.onclick).querySelector('span').textContent,'Luna');
 const confirmar=agregar.onclick;
 idea.querySelector('.tu-omitir').onclick();
 confirmar();
 assert.equal(idea.hidden,true);
 assert.equal(cambios.length,0);
 assert.deepEqual(p,antes);
 assert.equal(tutor.capturar().conversa.exibido,'Luna.');
 enviar(pedido);
 assert.equal(idea.hidden,false);
 agregar.onclick();
 assert.equal(cambios.length,1);
 assert.equal(p.nodes.at(-1).parent,rama.id);
 assert.equal(p.nodes.at(-1).title,'Luna');
 assert.equal(consultas.length,1);
});

test('sin respuesta disponible avisa en el mapa y no inventa una consulta ni un nodo',async t=>{
 const {tutor,p,antes,consultas,cambios,avisos,enviar,idea,doc}=await escenario(t);
 const charla=structuredClone(tutor.capturar().conversa.falas),n=avisos.length;
 enviar(pedido);
 assert.equal(consultas.length,0);
 assert.equal(doc.body.hijos.length,0);
 assert.equal(idea.hidden,true);
 assert.ok(avisos.length>n);
 assert.match(avisos.at(-1),/respuesta|pregunt|explic/i);
 assert.deepEqual(tutor.capturar().conversa.falas,charla);
 assert.equal(cambios.length,0);
 assert.deepEqual(p,antes);
});

test('Nodos de la respuesta recupera los borradores y ofrece solo lo pendiente tras una selección parcial',async t=>{
 const {tutor,p,antes,rama,consultas,cambios,avisos,el,idea,agregar}=await escenario(t,
  '¿Qué ejemplos puedo usar para esta letra?','Lago es una opción. Luna también.\nNODOS=["Lago","Luna","¿Qué otras letras conocés?"]');
 const charla=structuredClone(tutor.capturar().conversa.falas);
 function pedir(){
  el('mais').onclick();
  assert.equal(el('nodos').hidden,false);
  el('nodos').onclick();
  assert.equal(consultas.length,1);
  return idea.querySelector('.tu-arbol').hijos.filter(b=>b.onclick);
 }
 const titulos=opciones=>opciones.map(b=>b.querySelector('span').textContent);
 assert.deepEqual(titulos(pedir()),['Lago','Luna']);
 idea.querySelector('.tu-omitir').onclick();
 assert.equal(idea.hidden,true);
 assert.deepEqual(p,antes);
 const opciones=pedir();
 assert.deepEqual(titulos(opciones),['Lago','Luna']);
 opciones[0].onclick();
 assert.equal(agregar.textContent,'Agregar 1 nodo');
 assert.deepEqual(p,antes);
 agregar.onclick();
 assert.equal(cambios.length,1);
 assert.equal(p.nodes.at(-1).title,'Luna');
 assert.deepEqual(titulos(pedir()),['Lago']);
 agregar.onclick();
 assert.equal(cambios.length,2);
 assert.deepEqual(p.nodes.filter(n=>n.parent===rama.id).map(n=>n.title),['Luna','Lago']);
 const n=avisos.length;
 assert.deepEqual(pedir(),[]);
 assert.equal(idea.hidden,true);
 assert.ok(avisos.length>n);
 assert.equal(p.nodes.length,antes.nodes.length+2);
 assert.deepEqual(tutor.capturar().conversa.falas,charla);
});

for(const sinPDF of [true,false]){
 test('no muestra ni propone como nodo una respuesta '+(sinPDF?'sin PDF':'con una cita inventada'),async t=>{
  const simulada='CITA=["La letra L inicia la palabra Lirio."]\nLirio.\nNODOS=["Lirio"]';
  const material=sinPDF?{docs:()=>[],conectado:()=>false}:conPDF(ejemploPDF);
  const {tutor,p,antes,consultas,cambios,enviar,idea,el,doc}=await escenario(t,null,null,{material,simulada});
  const vistas=[],globo=el('resumo').querySelector('span');
  Object.defineProperty(globo,'textContent',{set:s=>vistas.push(s),get:()=>vistas.at(-1)});
  const proactivo=doc.querySelector('#tu-proativo');
  proactivo.checked=true;proactivo.onchange();
  enviar('¿Qué palabras empiezan con esta letra?');
  await esperar(()=>!tutor.ocupacao());
  if(sinPDF)assert.equal(consultas.length,0);
  else assert.ok(consultas.length>0&&consultas.every(datos=>datos.extracto===ejemploPDF));
  assert.match(tutor.capturar().conversa.exibido,/PDF|apunte/i);
  assert.doesNotMatch(vistas.join(' '),/Lirio|CITA=|NODOS=/,'tampoco se filtra en la transmisión');
  assert.doesNotMatch(JSON.stringify(tutor.capturar().conversa),/Lirio/);
  assert.equal(idea.hidden,true);
  enviar(pedido);
  assert.equal(idea.hidden,true);
  assert.equal(cambios.length,0);
  assert.deepEqual(p,antes);
 });
}

test('al vincular el PDF se puede revisar la consulta pendiente sin volver a escribirla',async t=>{
 let docs=[];
 const material={docs:()=>docs,conectado:()=>!!docs.length};
 const {tutor,p,antes,consultas,enviar,el,doc}=await escenario(t,null,'Lago y Luna.',{material});
 const pregunta='¿Qué palabras empiezan con esta letra?';
 enviar(pregunta);
 await esperar(()=>!tutor.ocupacao());
 assert.equal(consultas.length,0);
 docs=conPDF(ejemploPDF).docs();
 doc.querySelector('#source-choice').dispatchEvent(new Event('change'));
 await esperar(()=>!tutor.ocupacao());
 assert.equal(consultas.length,0,'el cambio de fuente no envía una consulta por sí solo');
 el('pdf').onclick();
 const revisar=el('fonte').querySelector('.revisar-pdf');
 assert.equal(revisar.hidden,false);
 revisar.onclick();
 await esperar(()=>!tutor.ocupacao());
 assert.equal(consultas.length,1);
 assert.deepEqual(consultas[0].dialogo.at(-1),['Vos',pregunta]);
 assert.equal(tutor.capturar().conversa.exibido,'Lago y Luna.');
 assert.deepEqual(p,antes);
});

test('una cita de la fuente anterior no habilita nodos al volver a la pregunta',async t=>{
 const material=conPDF(ejemploPDF);
 const {tutor,consultas,enviar,idea,el,doc}=await escenario(t,
  '¿Qué palabras empiezan con esta letra?','Lago y Luna.\nNODOS=["Lago","Luna"]',{material});
 material.docs()[0].pages[0]='Abecedario. Lupa y Llama son ejemplos de palabras con la letra L.';
 doc.querySelector('#source-choice').dispatchEvent(new Event('change'));
 await esperar(()=>!tutor.ocupacao());
 assert.match(tutor.capturar().conversa.exibido,/PDF/i);
 el('voltar').onclick();
 if(!el('voltar').hidden)el('voltar').onclick();
 assert.notEqual(tutor.capturar().conversa.exibido,'Lago y Luna.');
 enviar(pedido);
 assert.equal(idea.hidden,true);
 assert.equal(consultas.length,1);
});
