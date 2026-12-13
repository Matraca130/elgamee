import {conPDF,conCita} from './tutor-pdf-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {calendario} from '../dist/mapa-calendario-ar.js';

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
 focus(){}
}

const vacuna=id=>calendario.find(f=>f.id===id).nombre;
const tres=[vacuna('meningococo')],seis=['quintuple','ipv','antigripal'].map(vacuna);
const pregunta='¿Qué vacunas corresponden a los 3 y 6 meses?';
const respuesta='A los 3 meses, '+tres[0]+'. A los 6 meses, '+seis.join(', ')+'.';
async function esperar(listo){
 for(let i=0;i<250&&!listo();i++)await pausa(10);
 assert.ok(listo(),'el Tutor terminó de responder');
}

for(const proactivo of [true,false]){
 const caso=proactivo?'tras descartar la primera propuesta':'con el modo proactivo apagado';
 test('«Agregá los nodos de esa respuesta» recupera ambas edades '+caso,{timeout:9000},async t=>{
  const doc=new Elemento(),board=new Elemento();
  let tutor,guardados=0;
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
  doc.querySelector('#tu-auto').checked=true;
  doc.querySelector('#tu-proativo').checked=proactivo;
  const {tutorMapa}=await import('../dist/mapa-tutor.js');
  const p=mapaLibre('Vacunas'),raiz=p.nodes[0],edades=makeNode(p,raiz,'Edades y grupos');
  const m3=makeNode(p,edades,'3 meses','Mi nota'),m6=makeNode(p,edades,'6 meses');
  const antes=structuredClone(p),consultas=[];
  t.mock.method(globalThis,'fetch',async(url,opt)=>{
   if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
   if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
   assert.equal(url,'/plan/responder');
   const datos=JSON.parse(JSON.parse(opt.body).contexto);
   consultas.push(datos);
   const texto=conCita(consultas.length===1?datos.preguntaEnElMapa:respuesta,datos);
   return new Response(JSON.stringify({texto})+'\n');
  });
  tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>raiz,
   vista:()=>({graph:{map:new Map()}}),
   ...conPDF('Vacunas del recién nacido. Se incluyen BCG y hepatitis B.','Calendario de vacunas. '+respuesta),
   permitido:()=>true,notify(){},
   editar(plano){guardados++;aplicarEdicaoTutor(p,plano);tutor.atualizar()}});
  const el=k=>board.caixa.querySelector('.tu-'+k),idea=el('idea'),form=el('tentativa');
  const enviar=texto=>{
   if(form.hidden)el('responder').onclick();
   form.querySelector('input').value=texto;
   form.onsubmit({preventDefault(){}});
  };
  tutor.ligar(true,true);
  await esperar(()=>consultas.length===1&&!tutor.ocupacao());
  enviar(pregunta);
  await esperar(()=>tutor.capturar()?.conversa.exibido===respuesta&&!tutor.ocupacao());
  assert.equal(consultas.length,2);
  assert.match(consultas.at(-1).extracto,/3 meses.*6 meses/);
  assert.equal(consultas.at(-1).calendario.esquemas,undefined);
  assert.equal(idea.hidden,!proactivo);
  if(proactivo)idea.querySelector('.tu-omitir').onclick();
  assert.equal(idea.hidden,true);
  const dialogo=structuredClone(tutor.capturar().conversa.falas);
  enviar('Agregá los nodos de esa respuesta');
  assert.equal(consultas.length,2,'la nueva vista previa es local');
  assert.equal(doc.body.hijos.length,0,'no abre el editor genérico');
  assert.equal(idea.hidden,false);
  assert.equal(doc.querySelector('#tu-proativo').checked,proactivo);
  assert.deepEqual(tutor.capturar().conversa.falas,dialogo);
  assert.equal(tutor.capturar().conversa.exibido,respuesta);
  const agregar=idea.querySelector('.tu-incorporar');
  assert.equal(agregar.textContent,'Agregar 4 nodos');
  assert.equal(guardados,0);
  assert.deepEqual(p,antes);
  const confirmar=agregar.onclick;
  confirmar();confirmar();
  assert.equal(guardados,1);
  assert.equal(consultas.length,2);
  assert.equal(p.nodes.length,antes.nodes.length+4);
  const hijos=n=>p.nodes.filter(h=>h.parent===n.id).map(h=>h.title).sort();
  for(const nodo of p.nodes.slice(-4)){
   assert.match(nodo.note,/Apunte de prueba · p\. 2/);
   assert.doesNotMatch(nodo.note,/argentina\.gob\.ar|Argentina 2026|dosis/i);
  }
  assert.deepEqual(hijos(m3),tres);
  assert.deepEqual(hijos(m6),[...seis].sort());
  assert.equal(p.nodes.find(n=>n.id===m3.id).note,'Mi nota');
 });
}
