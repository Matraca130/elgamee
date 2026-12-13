import {conPDF,conCita} from './tutor-pdf-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';

class Elemento extends EventTarget{
 partes=new Map();style={};value='';children=[];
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
 replaceChildren(...els){this.children=els}
 append(...els){this.children.push(...els)}
 focus(){document.activeElement=this}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose?.()}
 remove(){}
}

async function esperar(listo){
 for(let i=0;i<250&&!listo();i++)await pausa(10);
 assert.ok(listo(),'el Tutor terminó de responder');
}

async function entorno(t){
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
 doc.body=new Elemento();
 doc.createElement=doc.createElementNS=()=>new Elemento();
 doc.querySelector('#map-title-editor').hidden=true;
 doc.querySelector('#tu-auto').checked=doc.querySelector('#tu-proativo').checked=true;
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 return {board,doc,abrir:op=>(tutor=tutorMapa({board,autorizar:async()=>true,
  vista:()=>({graph:{map:new Map()}}),permitido:()=>true,notify(){},...op}))};
}

test('el Tutor ofrece la estructura inicial sin un clic y respeta Descartar',async t=>{
 const {board,abrir}=await entorno(t);
 const p=mapaLibre('Herpes'),antes=structuredClone(p);
 t.mock.method(globalThis,'fetch',async()=>Response.json({enabled:false}));
 const tutor=abrir({page:()=>p,selecionado:()=>p.nodes[0],configurar(){},editar(){assert.fail('Sin confirmar')}});
 const idea=board.caixa.querySelector('.tu-idea');
 tutor.ligar(true,true);
 await esperar(()=>idea.hidden===false);
 assert.match(idea.querySelector('.tu-rotulo').textContent,/Vista previa · Estructura/);
 assert.match(idea.querySelector('.tu-incorporar').textContent,/9 nodos/);
 idea.querySelector('.tu-omitir').onclick();
 tutor.atualizar();
 assert.equal(idea.hidden,true);
 assert.deepEqual(p,antes);
});

test('en un mapa libre el Tutor distribuye una respuesta entre dos ramas y continúa dentro de lo recién agregado',async t=>{
 const {board,abrir}=await entorno(t);
 let guardados=0;
 const p=mapaLibre('Sistema solar'),raiz=p.nodes[0],rocosos=makeNode(p,raiz,'Planetas rocosos');
 const mercurio=makeNode(p,rocosos,'Mercurio'),marte=makeNode(p,rocosos,'Marte','Mi apunte');
 const tierra=makeNode(p,rocosos,'Tierra','No entra en la pregunta');
 marte.collapsed=true;
 const antes=structuredClone(p),consultas=[];
 const pregunta='¿Qué cuenca destaca en Mercurio y qué satélites tiene Marte?';
 const respuesta='En Mercurio destaca la cuenca Caloris. Los satélites de Marte son Fobos y Deimos.';
 const seguimiento='¿Y qué cráter se destaca en Fobos?',detalle='En Fobos destaca el cráter Stickney.';
 const respuestas=['¿Qué planetas rocosos conocés?',
  respuesta+'\nNODOS=["Mercurio › Caloris","Marte › Satélites › Fobos","Marte › Satélites › Deimos","¿Qué diferencia hay entre los satélites de Marte?"]',
  detalle+'\nNODOS=["Marte › Satélites › Fobos › Stickney"]'];
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  const datos=JSON.parse(JSON.parse(opt.body).contexto);
  const texto=conCita(respuestas[consultas.length],datos);
  consultas.push(datos);
  return new Response(JSON.stringify({delta:texto})+'\n'+JSON.stringify({texto})+'\n');
 });
 const tutor=abrir({page:()=>p,selecionado:()=>raiz,
  ...conPDF('Sistema solar. Planetas rocosos. '+respuesta+' '+detalle),
  editar(plano){guardados++;aplicarEdicaoTutor(p,plano);tutor.atualizar()}});
 const el=k=>board.caixa.querySelector('.tu-'+k),idea=el('idea'),form=el('tentativa');
 const agregar=idea.querySelector('.tu-incorporar');
 const botones=()=>idea.querySelector('.tu-arbol').children.filter(b=>b['aria-label']);
 const rutas=()=>botones().map(b=>b['aria-label']).sort();
 const pulsar=nombre=>botones().find(b=>b['aria-label'].startsWith(nombre+' · ')).onclick();
 function enviar(texto){
  if(form.hidden)el('responder').onclick();
  form.querySelector('input').value=texto;
  form.onsubmit({preventDefault(){}});
 }
 tutor.ligar(true,true);
 await esperar(()=>consultas.length===1&&!tutor.ocupacao());
 enviar(pregunta);
 await esperar(()=>tutor.capturar()?.conversa.exibido===respuesta&&!tutor.ocupacao());
 assert.deepEqual(consultas[1].dialogo.at(-1),['Vos',pregunta]);
 assert.equal(idea.hidden,false);
 const ruta='Sistema solar › Planetas rocosos › ';
 const previstas=['Caloris · En '+ruta+'Mercurio','Satélites · En '+ruta+'Marte',
  'Fobos · En '+ruta+'Marte › Satélites','Deimos · En '+ruta+'Marte › Satélites'].sort();
 assert.deepEqual(rutas(),previstas);
 pulsar('Satélites');
 assert.equal(agregar.textContent,'Agregar 1 nodo','al omitir el grupo quedan fuera sus dos satélites');
 pulsar('Fobos');
 assert.equal(agregar.textContent,'Agregar 3 nodos','elegir un hijo vuelve a incluir el grupo');
 assert.deepEqual(p,antes);
 idea.querySelector('.tu-omitir').onclick();
 assert.equal(idea.hidden,true);
 const dialogo=structuredClone(tutor.capturar().conversa.falas);
 enviar('Adiciona los nodos correspondientes a la respuesta de mi pregunta');
 assert.equal(consultas.length,2);
 assert.deepEqual(tutor.capturar().conversa.falas,dialogo);
 assert.equal(idea.hidden,false);
 assert.deepEqual(rutas(),previstas);
 assert.equal(agregar.textContent,'Agregar 4 nodos');
 assert.equal(guardados,0);
 assert.deepEqual(p,antes);
 const confirmar=agregar.onclick;
 confirmar();confirmar();
 assert.equal(guardados,1);
 const hijos=n=>p.nodes.filter(h=>h.parent===n.id);
 const nombres=n=>hijos(n).map(h=>h.title).sort();
 assert.deepEqual(nombres(raiz),['Planetas rocosos']);
 assert.deepEqual(nombres(rocosos),['Marte','Mercurio','Tierra']);
 assert.deepEqual(nombres(mercurio),['Caloris']);
 assert.deepEqual(nombres(marte),['Satélites']);
 const [satelites]=hijos(marte),fobos=hijos(satelites).find(n=>n.title==='Fobos');
 assert.deepEqual(nombres(satelites),['Deimos','Fobos']);
 assert.match(hijos(mercurio)[0].note,/Caloris/);
 assert.doesNotMatch(hijos(mercurio)[0].note,/Marte/);
 assert.match(fobos.note,/Fobos/);
 assert.doesNotMatch(fobos.note,/Mercurio/);
 const intermedio=structuredClone(p);
 enviar(seguimiento);
 await esperar(()=>tutor.capturar()?.conversa.exibido===detalle&&!tutor.ocupacao());
 assert.equal(consultas.length,3);
 assert.deepEqual(consultas[2].dialogo.at(-1),['Vos',seguimiento]);
 assert.deepEqual(rutas(),['Stickney · En '+ruta+'Marte › Satélites › Fobos']);
 assert.equal(agregar.textContent,'Agregar 1 nodo');
 assert.deepEqual(p,intermedio);
 agregar.onclick();
 assert.equal(guardados,2);
 assert.deepEqual(nombres(fobos),['Stickney']);
 assert.equal(p.nodes.length,antes.nodes.length+5);
 assert.deepEqual(p.nodes.find(n=>n.id===tierra.id),tierra);
 assert.deepEqual(p.nodes.find(n=>n.id===marte.id),{...marte,collapsed:false});
});
