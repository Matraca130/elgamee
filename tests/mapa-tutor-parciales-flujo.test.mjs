import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';
import {cargarPreguntas,filtrarPreguntas} from '../dist/mapa-preguntas-indice.js';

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

function almacen(){
 const datos=new Map();
 return {getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,String(v)),removeItem:k=>datos.delete(k)};
}

async function esperar(listo,detalle){
 for(let i=0;i<300&&!listo();i++)await pausa(8);
 assert.ok(listo(),detalle);
}

function pagina(){
 const p=mapaLibre('VIH');
 makeNode(p,p.nodes[0],'Diagnóstico');
 return p;
}

async function escenario(t){
 const doc=new Elemento(),control=k=>doc.querySelector('#tu-'+k);
 const localStorage=almacen(),sessionStorage=almacen();
 const window=Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'},localStorage,sessionStorage});
 const globals={document:doc,window,localStorage,sessionStorage,requestAnimationFrame:()=>1,
  ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}};
 const pedidos=[],fuentes=[],original=pagina(),antes=structuredClone(original);
 let p=original,tutor,board,fallar=false,incompleta=false;
 t.after(()=>tutor?.ligar(false,true));
 for(const [k,v] of Object.entries(globals)){
  const previo=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>previo?Object.defineProperty(globalThis,k,previo):delete globalThis[k]);
 }
 doc.createElement=doc.createElementNS=()=>new Elemento();
 doc.querySelector('#map-title-editor').hidden=true;
 // Se puede pedir la ronda aunque no se quiera una pregunta con cada clic en un nodo.
 control('auto').checked=false;
 control('proativo').checked=true;
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const banco=filtrarPreguntas(await cargarPreguntas(),{tema:'vih',origen:'parcial'});
 const porId=new Map(banco.map(q=>[q.id,q.pregunta]));
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  pedidos.push(JSON.parse(JSON.parse(opt.body).contexto));
  if(fallar){fallar=false;return Response.json({error:'Error simulado'},{status:503})}
  // Aunque sugiera otra pregunta, la próxima consigna debe salir del banco.
  const texto=incompleta?'Falta responder el segundo inciso.':'Revisá el detalle que falta.\nNODOS=["Concepto","¿Qué otra cosa recordarías?"]';
  incompleta=false;
  return new Response(JSON.stringify({delta:texto})+'\n'+JSON.stringify({texto})+'\n');
 });
 const el=k=>board.caixa.querySelector('.tu-'+k),captura=()=>tutor.capturar();
 async function encender(){
  board=new Elemento();
  tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>p.nodes[1],
   vista:()=>({graph:{map:new Map(p.nodes.map(n=>[n.id,{el:{isConnected:true}}]))}}),
   docs:()=>[],conectado:()=>false,permitido:()=>true,notify(){},abrirBanco:(...args)=>fuentes.push(args)});
  doc.querySelector('#tutor-toggle').onclick();
  await esperar(()=>captura()&&!tutor.ocupacao(),'se encendió el tutor');
 }
 function cuenta(n){
  assert.match(control('cuenta').textContent,new RegExp('(?:^|\\D)'+n+' de '+banco.length+'\\b'));
 }
 async function pregunta(anterior){
  await esperar(()=>captura()?.q&&captura().q!==anterior&&captura().conversa.rotulo==='Pregunta','se mostró otra consigna');
  const {q,conversa}=captura();
  assert.ok(porId.has(q),'pertenece al mismo filtro Solo parciales de Preguntas por tema');
  assert.equal(conversa.perguntaVisivel,porId.get(q),'la pregunta conserva todos sus incisos');
  assert.equal(el('resumo').querySelector('span').textContent,porId.get(q));
  return q;
 }
 async function consultar(accion){
  const n=pedidos.length;
  accion();
  await esperar(()=>pedidos.length>n&&!tutor.ocupacao(),'se resolvió la consulta');
  assert.equal(pedidos.length,n+1);
  return pedidos.at(-1);
 }
 function escribir(texto){
  const form=el('tentativa');
  if(form.hidden)el('responder').onclick();
  form.querySelector('input').value=texto;
  form.onsubmit({preventDefault(){}});
 }
 const enviar=(texto='Mi respuesta para el parcial.')=>consultar(()=>escribir(texto));
 async function cambiar(destino){
  p=destino;tutor.atualizar();
  await esperar(()=>captura()&&p.nodes.some(n=>n.id===captura().no)&&!tutor.ocupacao(),'se cambió de mapa');
 }
 await encender();
 control('parciales').onclick();
 const primera=await pregunta();
 cuenta(0);
 assert.equal(pedidos.length,0);
 return {primera,porId,pedidos,fuentes,cuenta,el,control,pregunta,captura,consultar,enviar,escribir,
  original,antes,cambiar,encender,fallo:()=>{fallar=true},parcial:()=>{incompleta=true},
  cerrarCampo:()=>board.caixa.onkeydown({key:'Escape',preventDefault(){},stopPropagation(){}})};
}

test('el tutor recorre todas las consignas del tema y recupera la aplazada antes de cerrar',async t=>{
 const {primera,porId,pedidos,cuenta,el,pregunta,enviar,original,antes}=await escenario(t);
 assert.equal(el('outra').hidden,false);
 el('outra').onclick();
 let actual=await pregunta(primera);
 cuenta(0);
 const vistos=new Set();
 for(let i=1;i<=porId.size;i++){
  assert.ok(!vistos.has(actual),'no repite una pregunta ya contestada');
  vistos.add(actual);
  assert.equal(actual===primera,i===porId.size,'la pregunta aplazada queda pendiente hasta el final');
  const datos=await enviar();
  assert.equal(datos.consigna,porId.get(actual));
  cuenta(i);
  assert.equal(el('fin').hidden,i!==porId.size);
  if(i===porId.size)break;
  assert.equal(el('proxima').hidden,false);
  el('proxima').onclick();
  actual=await pregunta(actual);
  assert.equal(el('tentativa').hidden,false);
 }
 assert.deepEqual(vistos,new Set(porId.keys()));
 assert.equal(pedidos.length,porId.size,'abrir la siguiente pregunta no consume otra consulta');
 assert.match(el('fin').textContent,/Repaso completo/i);
 assert.equal(el('proxima').hidden,true);
 assert.deepEqual(original,antes);
});

test('una pista, una explicación o una corrección fallida no suman respuestas',async t=>{
 const {primera,cuenta,el,captura,consultar,enviar,fallo}=await escenario(t);
 el('mais').onclick();
 await consultar(()=>el('pista').onclick());
 cuenta(0);
 await consultar(()=>el('explicar').onclick());
 cuenta(0);
 assert.equal(captura().q,primera);
 fallo();
 await enviar();
 cuenta(0);
 assert.equal(captura().q,primera);
 await consultar(()=>el('ia').onclick());
 cuenta(1);
 assert.equal(el('proxima').hidden,false);
});

test('el avance sobrevive a pausar, apagar, reabrir y pasar por otro mapa del mismo título',async t=>{
 const {primera,cuenta,el,control,pregunta,captura,enviar,encender,cambiar,original,cerrarCampo}=await escenario(t);
 await enviar();
 cuenta(1);
 el('proxima').onclick();
 const pendiente=await pregunta(primera);
 cerrarCampo();
 control('parciales').onclick();
 await esperar(()=>captura()?.conversa.manual,'al pausar vuelve el tutor habitual');
 control('parciales').onclick();
 assert.equal(await pregunta(),pendiente);
 cuenta(1);
 control('desligar').onclick();
 assert.equal(captura(),null);
 await encender();
 assert.equal(await pregunta(),pendiente);
 cuenta(1);
 await cambiar(pagina());
 assert.ok(captura().conversa.manual);
 control('parciales').onclick();
 await pregunta();
 cuenta(0);
 await cambiar(original);
 assert.equal(await pregunta(),pendiente);
 cuenta(1);
});

test('el pedido desde cero reinicia solo la ronda sin enviar la orden como respuesta',async t=>{
 const {primera,cuenta,el,pregunta,enviar,escribir,pedidos,original,antes}=await escenario(t);
 await enviar();
 cuenta(1);
 el('proxima').onclick();
 const segunda=await pregunta(primera);
 escribir('Quiero repasar este bicho desde cero');
 assert.equal(await pregunta(segunda),primera);
 cuenta(0);
 assert.equal(pedidos.length,1);
 assert.deepEqual(original,antes);
});

test('una respuesta que deja un inciso pendiente exige otro intento para contar la consigna',async t=>{
 const {primera,cuenta,el,captura,enviar,parcial}=await escenario(t);
 parcial();
 await enviar('Mi respuesta al primer inciso.');
 assert.equal(captura().q,primera);
 cuenta(0);
 await enviar('Mi respuesta al segundo inciso.');
 cuenta(1);
 assert.equal(el('proxima').hidden,false);
});

test('sin ChatGPT se puede consultar el original y registrar la respuesta de forma explícita',async t=>{
 const {primera,control,el,fuentes,pedidos,cuenta,pregunta,escribir}=await escenario(t);
 control('conexao').onclick();
 el('indice').querySelector('button').onclick();
 assert.deepEqual(fuentes,[['vih','',primera]]);
 el('explicar').onclick();
 assert.equal(el('contar').hidden,true);
 cuenta(0);
 escribir('Mi respuesta sin corrección.');
 await esperar(()=>!el('contar').hidden,'permite confirmar después del intento');
 cuenta(0);
 const registrar=el('contar').onclick;
 registrar();
 cuenta(1);
 assert.equal(el('proxima').hidden,false);
 el('proxima').onclick();
 await pregunta(primera);
 registrar();
 cuenta(1);
 assert.equal(pedidos.length,0);
});
