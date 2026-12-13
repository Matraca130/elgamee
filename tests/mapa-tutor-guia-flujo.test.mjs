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
 after(fio,caixa){this.caixa=caixa}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 replaceChildren(...els){this.children=els}
 append(...els){this.children.push(...els)}
 focus(){document.activeElement=this}
}

const primera='¿Cuál es el satélite natural de la Tierra?';
const segunda='¿Qué rasgo destaca en Marte?';
const tercera='¿Qué gas predomina en la atmósfera de Venus?';
const correccion='Correcto. La Luna es el satélite natural de la Tierra.';
const respuestas=[primera,correccion+'\nNODOS=["Luna","'+segunda+'"]',
 'Correcto. El tono rojizo se debe a los óxidos de hierro.\nNODOS=["Color rojizo","'+tercera+'"]',
 'Exacto. Predomina el dióxido de carbono.','¿De qué color son las nubes de Venus?'];

async function esperar(listo){
 for(let i=0;i<250&&!listo();i++)await pausa(10);
 assert.ok(listo(),'el tutor terminó la acción');
}
async function escenario(t){
 const doc=new Elemento(),board=new Elemento(),control=k=>doc.querySelector('#tu-'+k);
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
 doc.querySelector('#map-title-editor').hidden=true;
 control('auto').checked=control('proativo').checked=true;
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const p=mapaLibre('Astronomía'),[tierra,marte,venus]=['Tierra','Marte','Venus'].map(s=>makeNode(p,p.nodes[0],s));
 const pedidos=[],revelados=[],antes=structuredClone(p);
 let elegido=tierra;
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  const datos=JSON.parse(JSON.parse(opt.body).contexto);
  const texto=conCita(respuestas[pedidos.length],datos);
  pedidos.push(datos);
  return new Response(JSON.stringify({delta:texto})+'\n'+JSON.stringify({texto})+'\n');
 });
 tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>elegido,
  vista:()=>({graph:{map:new Map(p.nodes.map(n=>[n.id,{el:{isConnected:true}}]))}}),
  revelar:id=>revelados.push(id),
  ...conPDF('Astronomía. La Luna orbita la Tierra. Es su satélite natural. Marte es de color rojizo. Hay óxidos de hierro. Las nubes de Venus son claras. En su atmósfera predomina el dióxido de carbono.'),
  permitido:()=>true,notify(){},
  editar(plan){
   const copia=structuredClone(p);
   const id=aplicarEdicaoTutor(copia,plan);
   Object.assign(p,copia);
   elegido=p.nodes.find(n=>n.id===id);
   tutor.atualizar();
  }});
 const el=k=>board.caixa.querySelector('.tu-'+k),form=el('tentativa'),campo=form.querySelector('input');
 const proxima=el('proxima'),progreso=control('progreso');
 async function consultar(accion){
  const n=pedidos.length;
  accion();
  await esperar(()=>pedidos.length>n&&!tutor.ocupacao());
  assert.equal(pedidos.length,n+1,'una consulta trae la corrección y el próximo paso');
  return pedidos.at(-1);
 }
 function enviar(s){
  if(form.hidden)el('responder').onclick();
  campo.value=s;
  return consultar(()=>form.onsubmit({preventDefault(){}}));
 }
 async function abrir(nodo,pregunta){
  const n=pedidos.length;
  assert.equal(proxima.hidden,false);
  assert.ok(proxima.querySelector('strong').textContent.includes(nodo.title));
  assert.equal(proxima.querySelector('span').textContent,pregunta);
  proxima.onclick();
  await esperar(()=>tutor.capturar()?.no===nodo.id&&!form.hidden);
  assert.equal(tutor.capturar().conversa.perguntaVisivel,pregunta);
  assert.equal(el('resumo').querySelector('span').textContent,pregunta);
  assert.equal(revelados.at(-1),nodo.id);
  assert.equal(document.activeElement,campo);
  assert.equal(campo.value,'');
  assert.equal(pedidos.length,n,'la pregunta sugerida ya vino con la respuesta');
 }
 await consultar(()=>doc.querySelector('#tutor-toggle').onclick());
 assert.equal(tutor.capturar().no,tierra.id);
 assert.equal(el('resumo').querySelector('span').textContent,primera);
 control('guia').checked=true;
 control('guia').onchange();
 assert.match(progreso.textContent,/0 de 3/);
 const datos=await enviar('Luna');
 assert.equal(datos.preguntaEnElMapa,primera);
 assert.equal(datos.siguienteNodo?.nodo,'Marte');
 assert.equal(el('resumo').querySelector('span').textContent,correccion);
 assert.equal(el('idea').hidden,false);
 assert.match(progreso.textContent,/1 de 3/);
 assert.deepEqual(p,antes);
 return {p,antes,tierra,marte,venus,pedidos,tutor,el,control,progreso,proxima,enviar,abrir,consultar};
}

test('el recorrido conserva el hilo entre tres nodos sin consultas extra ni cambios implícitos en el mapa',async t=>{
 const {p,antes,marte,venus,pedidos,el,progreso,proxima,enviar,abrir,consultar,control}=await escenario(t);
 await abrir(marte,segunda);
 const texto='Su color rojizo.';
 const dato=await enviar(texto);
 assert.equal(dato.ultimo,'Marte');
 assert.equal(dato.preguntaEnElMapa,segunda);
 assert.deepEqual(dato.dialogo.at(-1),['Vos',texto]);
 assert.equal(dato.pasoAnterior?.nodo,'Tierra');
 assert.equal(dato.pasoAnterior.pregunta,primera);
 assert.equal(dato.pasoAnterior.respuesta,'Luna');
 assert.equal(dato.pasoAnterior.correccion,correccion);
 assert.equal(dato.siguienteNodo?.nodo,'Venus');
 assert.match(progreso.textContent,/2 de 3/);
 await abrir(venus,tercera);
 const final=await enviar('Dióxido de carbono');
 assert.equal(final.ultimo,'Venus');
 assert.equal(final.preguntaEnElMapa,tercera);
 assert.equal(final.pasoAnterior?.nodo,'Marte');
 assert.equal(final.pasoAnterior.pregunta,segunda);
 assert.equal(final.pasoAnterior.autorPregunta,'ChatGPT');
 assert.equal(final.pasoAnterior.respuesta,texto);
 assert.equal(final.siguienteNodo,undefined);
 assert.equal(el('fin').hidden,false);
 assert.match(el('fin').textContent,/3 de 3/);
 assert.equal(proxima.hidden,true);
 assert.equal(pedidos.length,4);
 const nuevo=await consultar(()=>control('reiniciar').onclick());
 assert.equal(nuevo.pasoAnterior,undefined);
 assert.match(progreso.textContent,/0 de 3/);
 assert.equal(el('fin').hidden,true);
 assert.deepEqual(p,antes);
});

test('confirmar la respuesta una vez no desplaza la pregunta sugerida ni vuelve a proponer el nodo guardado',async t=>{
 const {p,tierra,marte,proxima,el,progreso,abrir,pedidos}=await escenario(t);
 const idea=el('idea'),agregar=idea.querySelector('.tu-incorporar');
 assert.equal(agregar.textContent,'Agregar 1 nodo');
 assert.equal(proxima.querySelector('span').textContent,segunda);
 agregar.onclick();
 assert.equal(p.nodes.length,5);
 assert.equal(p.nodes.at(-1).title,'Luna');
 assert.equal(p.nodes.at(-1).parent,tierra.id);
 assert.match(progreso.textContent,/2 de 4/);
 assert.equal(idea.hidden,true);
 await abrir(marte,segunda);
 assert.equal(pedidos.length,2);
});

test('desactivar el tutor cancela el recorrido y los botones de una sugerencia anterior',async t=>{
 const {p,antes,proxima,el,tutor,pedidos,control}=await escenario(t);
 const seguir=proxima.onclick,agregar=el('idea').querySelector('.tu-incorporar').onclick;
 control('desligar').onclick();
 seguir();agregar();
 assert.equal(control('guia').checked,false);
 assert.equal(tutor.observa(),false);
 assert.equal(tutor.capturar(),null);
 assert.equal(proxima.hidden,true);
 assert.equal(pedidos.length,2);
 assert.deepEqual(p,antes);
});

test('en un mapa libre, elegir un tema sigue la rama sin exigir banco, modo proactivo ni otra llamada',async t=>{
 const {p,antes,pedidos,tutor,el,control}=await escenario(t);
 control('proativo').checked=false;control('proativo').onchange();
 const n=pedidos.length;
 const form=el('tentativa');
 el('responder').onclick();
 form.querySelector('input').value='Me sugere assuntos para estudar';
 form.onsubmit({preventDefault(){}});
 assert.equal(el('temas').hidden,false);
 const opciones=el('lista-temas').children;
 assert.ok(opciones.length>0&&opciones.length<=3);
 const op=opciones[0];
 assert.match(op.title,/Tierra/);
 op.onclick();
 await esperar(()=>tutor.capturar()?.conversa.perguntaVisivel===op.title);
 assert.equal(form.hidden,false);
 assert.equal(pedidos.length,n);
 assert.deepEqual(p,antes);
});
