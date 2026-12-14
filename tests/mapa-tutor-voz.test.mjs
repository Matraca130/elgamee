import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';
import {conPDF,conCita} from './tutor-pdf-fixture.mjs';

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
 focus(){document.activeElement=this}
}

async function esperar(listo){
 for(let i=0;i<250&&!listo();i++)await pausa(10);
 assert.ok(listo());
}
async function escenario(t,voz=true){
 const doc=new Elemento(),board=new Elemento(),grabaciones=[],consultas=[];
 const memoria=new Map();
 class Speech{
  start(){grabaciones.push(this)}
  abort(){this.cancelado=true}
  decir(transcript,isFinal=true){this.onresult({results:[{0:{transcript},isFinal}]})}
 }
 const ventana=Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'},
  webkitSpeechRecognition:voz?Speech:undefined,
  localStorage:{getItem:k=>memoria.get(k),setItem:(k,v)=>memoria.set(k,v)}});
 let tutor;
 t.after(()=>tutor?.ligar(false));
 for(const [k,v] of Object.entries({document:doc,window:ventana,requestAnimationFrame:()=>1,
   ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}})){
  globalThis[k]=v;t.after(()=>{delete globalThis[k]});
 }
 doc.createElement=doc.createElementNS=()=>new Elemento();
 doc.querySelector('#map-title-editor').hidden=true;
 doc.querySelector('#tu-auto').checked=false;
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const p=mapaLibre('Astronomía'),rama=makeNode(p,p.nodes[0],'Tierra');
 t.mock.method(globalThis,'fetch',async(url,op)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  const peticion=JSON.parse(op.body),datos=JSON.parse(peticion.contexto);
  consultas.push({peticion,datos});
  const texto=conCita('Es la Luna.',datos);
  return new Response(JSON.stringify({texto})+'\n');
 });
 tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>rama,
  vista:()=>({graph:{map:new Map()}}),permitido:()=>true,notify(){},editar:plan=>aplicarEdicaoTutor(p,plan),
  ...conPDF('Astronomía. La Luna es el único satélite natural de la Tierra.')});
 const el=k=>board.caixa.querySelector('.tu-'+k),form=el('tentativa'),campo=form.querySelector('input');
 tutor.ligar(true,true);
 return {tutor,doc,board,el,form,campo,consultas,grabaciones,memoria,rama,p};
}

test('Hablar con IA conserva el turno y solo envía al Tutor el dictado revisado, con su PDF',async t=>{
 const {tutor,el,form,campo,consultas,grabaciones,memoria,rama}=await escenario(t);
 await esperar(()=>tutor.capturar()?.ligado&&!tutor.ocupacao());
 const antes=tutor.capturar();
 tutor.hablar();
 assert.equal(form.hidden,false);
 assert.equal(grabaciones[0].lang,'es-AR');
 grabaciones[0].decir('ruido de fondo',false);
 assert.equal(campo.value,'');
 assert.equal(form.querySelector('button[type=submit]').disabled,true);
 el('idioma').value='pt-BR';el('idioma').onchange();
 assert.equal(memoria.get('atlas-mapa-voz'),'pt-BR');
 assert.ok(grabaciones[0].cancelado);
 grabaciones[0].decir('sonido tardío');
 assert.equal(campo.value,'');
 campo.value='¿Cuál es';
 el('mic').onclick();
 assert.equal(grabaciones[1].lang,'pt-BR');
 form.onsubmit({preventDefault(){}});
 grabaciones[1].decir('el satélite de la Tierra?');
 assert.equal(campo.value,'¿Cuál es el satélite de la Tierra?');
 assert.deepEqual(tutor.capturar(),antes);
 assert.equal(consultas.length,0);
 campo.value='¿Cuál es el satélite natural de la Tierra?';
 campo.dispatchEvent(new Event('input'));
 form.onsubmit({preventDefault(){}});
 await esperar(()=>consultas.length&&!tutor.ocupacao());
 assert.equal(consultas.length,1);
 const [{peticion,datos}]=consultas;
 assert.equal(peticion.tutor,true);
 assert.equal(tutor.capturar().no,rama.id);
 assert.equal(datos.fuente.pagina,1);
 assert.match(datos.extracto,/La Luna/);
 assert.deepEqual(datos.dialogo.at(-1),['Vos','¿Cuál es el satélite natural de la Tierra?']);
});

test('cerrar, ocultar la pestaña o apagar el Tutor cancela el micrófono y descarta resultados tardíos',async t=>{
 const {tutor,doc,board,el,form,campo,consultas,grabaciones}=await escenario(t);
 tutor.hablar();
 await esperar(()=>tutor.capturar()&&form.hidden===false);
 assert.equal(grabaciones.length,0,'la carga diferida no enciende el micrófono');
 el('mic').onclick();
 board.caixa.onkeydown({key:'Escape',preventDefault(){},stopPropagation(){}});
 assert.ok(form.hidden);
 tutor.hablar();
 doc.hidden=true;doc.dispatchEvent(new Event('visibilitychange'));
 doc.hidden=false;doc.dispatchEvent(new Event('visibilitychange'));
 el('mic').onclick();
 tutor.ligar(false);
 assert.equal(grabaciones.length,3);
 for(const grabacion of grabaciones){
  assert.ok(grabacion.cancelado);
  grabacion.decir('no incorporar');
 }
 assert.equal(campo.value,'');
 assert.equal(consultas.length,0);
});

test('sin reconocimiento de voz, Hablar con IA abre la escritura del Tutor sin controles inactivos',async t=>{
 const {tutor,board,form,campo}=await escenario(t,false);
 await esperar(()=>tutor.capturar());
 tutor.hablar();
 assert.doesNotMatch(board.caixa.innerHTML,/tu-mic|tu-idioma/);
 assert.equal(form.hidden,false);
 assert.equal(document.activeElement,campo);
});

test('el dictado de etapas crea el ciclo con el mismo botón y sin consulta o diálogo intermedios',async t=>{
 const {tutor,form,campo,consultas,grabaciones,p}=await escenario(t);
 await esperar(()=>tutor.capturar()?.ligado&&!tutor.ocupacao());
 tutor.hablar();
 grabaciones[0].decir('Armame el ciclo celular cerrado con las fases G1, S, G2 y M');
 assert.equal(form.querySelector('button[type=submit]').textContent,'Crear ciclo');
 assert.equal(p.secuencias,undefined);
 form.onsubmit({preventDefault(){}});
 assert.equal(consultas.length,0);
 assert.equal(campo.value,'');
 assert.equal(p.secuencias.length,1);
 assert.equal(p.secuencias[0].cerrado,true);
 assert.deepEqual(p.secuencias[0].ids.map(id=>p.nodes.find(n=>n.id===id).title),['G1','S','G2','M']);
});
