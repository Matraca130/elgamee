import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {conPDF,conCita} from './tutor-pdf-fixture.mjs';

class Elemento extends EventTarget{
 partes=new Map();style={};value='';children=[];dataset={};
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

const titulo='Ver todos los ciclos de los parásitos.';
const pedido='Quiero estudiar todos los ciclos de los parásitos';
const inicio='¿Cómo ordenarías las etapas del ciclo de Ascaris lumbricoides?';
const segunda='¿Cómo reconstruís el ciclo biológico de Trichuris trichiura?';
const repregunta='¿Qué etapa del ciclo de Ascaris lumbricoides pondrías primero?';
const acierto='Correcto. Reconstruiste la secuencia completa.';
const error='Revisá el orden de las etapas iniciales.';
const evaluar=(texto,estado,completo,otros={})=>texto+'\nEVALUACION='+JSON.stringify({estado,falta:'',completo,...otros});
const completo=evaluar(acierto,'correcta',true);

async function esperar(listo,mensaje){
 for(let i=0;i<300&&!listo();i++)await pausa(10);
 assert.ok(listo(),mensaje);
}

async function escenario(t,desdeNodo,respuestas,{sinSeleccion=false,sinPasaje=false,escritura=false,reintentar=false,objetivo=desdeNodo?titulo:pedido}={}){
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
 control('auto').checked=control('guia').checked=control('geral').checked=desdeNodo;
 control('proativo').checked=true;
 control('ordem').value='essencial';
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const p=mapaLibre('Parasitología'),centro=p.nodes[0];
 let elegido=desdeNodo?makeNode(p,centro,objetivo):centro;
 const ascaris=makeNode(p,centro,'Ascaris lumbricoides');
 if(escritura)elegido=ascaris;
 const antes=structuredClone(p),pedidos=[],errores=[];
 // Solo se sustituye el transporte. El Tutor busca cada página, comprueba
 // la cita y decide si avanzar con el mismo controlador del mapa.
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  const {contexto,pregunta}=JSON.parse(opt.body),datos=JSON.parse(contexto);
  pedidos.push(datos);
  assert.ok(contexto.length<=16000&&pregunta.length<=2000);
  const respuesta=respuestas.shift();
  assert.ok(respuesta,'no hay consultas duplicadas');
  const texto=sinPasaje||respuesta.startsWith('CITA=')?respuesta:conCita(respuesta,datos);
  return new Response(JSON.stringify({delta:texto})+'\n'+JSON.stringify({texto})+'\n');
 });
 tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>sinSeleccion?null:elegido,
  vista:()=>({graph:{map:new Map(p.nodes.map(n=>[n.id,{el:{isConnected:true}}]))}}),
  ...conPDF(sinPasaje?'Material que no menciona el tema.':'Ascaris lumbricoides. Ciclo biológico. En el ejercicio se ordenan las etapas de la primera a la última.',
   'Trichuris trichiura. Ciclo biológico. En el ejemplo se describe el orden de las etapas del desarrollo.'),
  guardarError:datos=>{errores.push(datos)},permitido:()=>true,notify(){}});
 const el=k=>board.caixa.querySelector('.tu-'+k),form=el('tentativa');
 const visible=()=>el('resumo').querySelector('span').textContent;
 function enviar(valor){
  if(form.hidden)el('responder').onclick();
  form.querySelector('input').value=valor;
  form.onsubmit({preventDefault(){}});
 }
 doc.querySelector('#tutor-toggle').onclick();
 if(!desdeNodo){
  await esperar(()=>tutor.capturar()&&!tutor.ocupacao(),'se encendió el tutor');
  if(escritura){
   elegido=makeNode(p,ascaris,'');
   tutor.atualizar();
   elegido.title=objetivo;
   tutor.atualizar();
  }else enviar(objetivo);
 }
 await esperar(()=>pedidos.length&&visible()===(sinPasaje?pedidos[0].meta?.opciones?.[1]:inicio),'la primera pregunta procede de la IA');
 assert.equal(pedidos.length,reintentar?2:1);
 const [primera]=pedidos;
 assert.equal(primera.meta.objetivo,objetivo);
 assert.equal(primera.meta.eje,'ciclo');
 assert.equal(primera.meta.actual,'Ascaris lumbricoides');
 assert.equal(primera.meta.completados,0);
 assert.ok(primera.meta.total>1);
 if(!sinPasaje){
  assert.match(primera.extracto,/Ascaris lumbricoides/);
  assert.equal(primera.fuente.pagina,1);
 }
 assert.doesNotMatch(primera.preguntaEnElMapa||'',/Ver todos los ciclos|Quiero estudiar|podrías confundir/i);
 assert.doesNotMatch(el('roteiro').querySelector('span').textContent||'',/Rama sin detalles/);
 return {pedidos,errores,el,visible,enviar,p,antes,tutor,control};
}

test('el objetivo escrito en un nodo inicia con IA y avanza al siguiente parásito sin tocar Seguir',async t=>{
 const {pedidos,el,visible,enviar,p,antes}=await escenario(t,true,[inicio,completo,segunda]);
 enviar('Las etapas van de la primera a la última.');
 await esperar(()=>visible()===segunda,'la devolución deja visible la siguiente pregunta');
 assert.equal(pedidos.length,3);
 const [,respuesta,siguiente]=pedidos;
 assert.equal(respuesta.preguntaEnElMapa,inicio);
 assert.equal(respuesta.dialogo.at(-1)[1],'Las etapas van de la primera a la última.');
 assert.equal(respuesta.fuente.pagina,1);
 assert.equal(siguiente.fuente.pagina,2);
 assert.match(siguiente.extracto,/Trichuris trichiura/);
 assert.equal(siguiente.meta.objetivo,titulo);
 assert.equal(siguiente.meta.actual,'Trichuris trichiura');
 assert.equal(siguiente.meta.completados,1);
 assert.equal(el('devolucion').hidden,false);
 assert.match(el('devolucion').textContent,/Reconstruiste la secuencia completa/);
 assert.deepEqual(p,antes);
});

test('un objetivo en Responder no se califica y la primera confusión genera una repregunta del mismo ciclo',async t=>{
 const correccion=evaluar(error,'incorrecta',false,{falta:'Orden inicial',repregunta});
 const {pedidos,errores,el,visible,enviar,p,antes}=await escenario(t,false,[inicio,correccion]);
 assert.equal(errores.length,0);
 enviar('Primero la última etapa.');
 await esperar(()=>visible()===repregunta,'se usa la repregunta de la IA');
 assert.equal(pedidos.length,2);
 assert.equal(pedidos[1].preguntaEnElMapa,inicio);
 assert.equal(pedidos[1].fuente.pagina,1);
 assert.equal(el('fin').hidden,true);
 assert.match(el('devolucion').textContent,/Revisá el orden/);
 assert.equal(errores.length,1);
 assert.equal(errores[0].intento,'Primero la última etapa.');
 assert.deepEqual(p,antes);
});

test('una evaluación sin respaldo del PDF no acredita el objetivo ni cambia de tema',async t=>{
 const {pedidos,el,enviar,tutor}=await escenario(t,true,[inicio,'CITA=[]\n'+completo]);
 enviar('Respuesta sin verificar.');
 await esperar(()=>pedidos.length>=2&&!tutor.ocupacao(),'terminó la comprobación');
 assert.equal(pedidos.length,2);
 assert.equal(el('fin').hidden,true);
 assert.equal(tutor.capturar().conversa.perguntaVisivel,inicio);
});

test('acertar una etapa mantiene el ciclo en curso y conserva el diálogo hasta completarlo',async t=>{
 const nueva='¿Con qué etapa cerrarías el ciclo de Ascaris lumbricoides?';
 const parcial=evaluar('Esa etapa está bien ubicada.','correcta',false,{nueva});
 const {pedidos,el,enviar,visible}=await escenario(t,true,[inicio,parcial,completo,segunda]);
 enviar('Empiezo por la primera.');
 await esperar(()=>visible()===nueva,'se pide la etapa que falta');
 assert.equal(pedidos.length,2);
 assert.equal(el('fin').hidden,true);
 enviar('Cierro con la última.');
 await esperar(()=>visible()===segunda,'se cambia de especie al acreditar el ciclo entero');
 assert.equal(pedidos.length,4);
 const [,,cierre,proxima]=pedidos;
 assert.equal(cierre.preguntaEnElMapa,nueva);
 assert.equal(cierre.fuente.pagina,1);
 assert.equal(cierre.dialogo.at(-1)[1],'Cierro con la última.');
 assert.ok(cierre.meta.avances.includes('Empiezo por la primera.'));
 assert.equal(cierre.meta.completados,0);
 assert.equal(proxima.fuente.pagina,2);
});

test('sin un pasaje de la especie la IA sigue orientando el repaso sin atribuir aciertos',async t=>{
 const {pedidos,errores,visible,enviar,el}=await escenario(t,true,['{"opcion":1}','{"opcion":0}'],{sinPasaje:true});
 assert.ok(!pedidos[0].fuente);
 assert.match(visible(),/Ascaris lumbricoides/);
 enviar('Lo primero que recuerdo es la etapa inicial.');
 await esperar(()=>pedidos.length===2&&visible()===pedidos[1].meta.opciones[0],'se adapta el paso sin corregir');
 assert.equal(pedidos[1].meta.completados,0);
 assert.equal(pedidos[1].meta.actual,'Ascaris lumbricoides');
 assert.equal(pedidos[1].dialogo.at(-1)[1],'Lo primero que recuerdo es la etapa inicial.');
 assert.ok(!pedidos[1].fuente);
 assert.equal(errores.length,0);
 assert.equal(el('fin').hidden,true);
});

test('un objetivo acotado se cumple después de verificar todos los ciclos solicitados',async t=>{
 const objetivo='Quiero estudiar los ciclos de Ascaris y Trichuris';
 const {pedidos,el,enviar,visible}=await escenario(t,false,[inicio,completo,segunda,completo],{objetivo});
 assert.equal(pedidos[0].meta.total,2);
 enviar('Las etapas van de la primera a la última.');
 await esperar(()=>visible()===segunda,'se inicia el segundo ciclo');
 assert.equal(el('fin').hidden,true);
 enviar('En esta secuencia también van en orden.');
 await esperar(()=>!el('fin').hidden,'se anuncia que ya se cubrió el objetivo');
 assert.equal(pedidos.length,4);
 assert.equal(pedidos.at(-1).meta.actual,'Trichuris trichiura');
 assert.equal(pedidos.at(-1).meta.completados,1);
});

test('Mapa completo y Guía encuentran el objetivo guardado aunque no haya un nodo seleccionado',async t=>{
 const {control,p,antes}=await escenario(t,true,[inicio],{sinSeleccion:true});
 assert.equal(control('meta').hidden,false);
 assert.match(control('meta-estado').textContent,/Ascaris lumbricoides/);
 assert.match(control('meta-lista').textContent,/Trichuris trichiura/);
 assert.deepEqual(p,antes);
});

test('pausar y retomar mantiene el ciclo pendiente y los ya acreditados',async t=>{
 const retomar='¿Qué etapas del ciclo de Trichuris trichiura podés reconstruir?';
 const {pedidos,control,visible,enviar,tutor}=await escenario(t,false,[inicio,completo,segunda,retomar]);
 enviar('Las etapas van de la primera a la última.');
 await esperar(()=>visible()===segunda,'se abre el segundo ciclo');
 control('meta-pausa').onclick();
 await esperar(()=>tutor.capturar()&&!tutor.ocupacao(),'se pausa el objetivo');
 assert.match(control('meta-estado').textContent,/En pausa/);
 assert.equal(pedidos.length,3);
 control('meta-pausa').onclick();
 await esperar(()=>visible()===retomar,'se recupera el objetivo pendiente');
 assert.equal(pedidos.length,4);
 assert.equal(pedidos.at(-1).meta.completados,1);
 assert.equal(pedidos.at(-1).meta.actual,'Trichuris trichiura');
 assert.equal(pedidos.at(-1).fuente.pagina,2);
 assert.doesNotMatch(control('meta-lista').textContent,/Ascaris/);
});

test('escribir un objetivo en un nodo nuevo con el Tutor abierto inicia la guía sin calificar el título',async t=>{
 const {p,pedidos,errores}=await escenario(t,false,[inicio],{escritura:true,objetivo:titulo});
 assert.equal(p.nodes.at(-1).title,titulo);
 assert.equal(errores.length,0);
 assert.ok(!pedidos[0].dialogo.some(([de])=>de==='Vos'));
});

test('si la IA transforma el objetivo en pregunta, el Tutor pide una pregunta pertinente antes de mostrarla',async t=>{
 const eco='¿Con qué concepto podrías confundir «Ver todos los ciclos de los parásitos.»?';
 const {pedidos,visible}=await escenario(t,true,[eco,inicio],{reintentar:true});
 assert.equal(pedidos[1].reintentoPorEco,true);
 assert.equal(pedidos[1].meta.objetivo,titulo);
 assert.equal(pedidos[1].meta.actual,'Ascaris lumbricoides');
 assert.equal(pedidos[1].fuente.pagina,1);
 assert.equal(visible(),inicio);
});
