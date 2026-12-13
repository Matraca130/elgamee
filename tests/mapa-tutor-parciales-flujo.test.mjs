import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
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

async function escenario(t,conNodos=false){
 const doc=new Elemento(),control=k=>doc.querySelector('#tu-'+k);
 const localStorage=almacen(),sessionStorage=almacen();
 const window=Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'},localStorage,sessionStorage});
 const globals={document:doc,window,localStorage,sessionStorage,requestAnimationFrame:()=>1,
  ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}};
 const pedidos=[],fuentes=[],original=pagina(),ediciones=[];
 const vinculo=conNodos?['Gag','p24']:[];
 for(const titulo of vinculo)makeNode(original,original.nodes[0],titulo);
 const antes=structuredClone(original);
 let p=original,tutor,board,fallar=false,veredicto='correcta';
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
 assert.equal(porId.size,28,'el índice de VIH incluye las preguntas relacionadas de parciales');
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  pedidos.push(JSON.parse(JSON.parse(opt.body).contexto));
  if(fallar){fallar=false;return Response.json({error:'Error simulado'},{status:503})}
  const estado=veredicto;
  veredicto='correcta';
  // El elogio en el texto no reemplaza el veredicto estructurado.
  const falta={incorrecta:'Revisá la función.',incompleta:'Falta el segundo inciso.',duda:'No puedo comprobarlo.'}[estado]||'';
  const comentario=falta||'Muy bien.';
  const nodos=estado==='incompleta'?'':'\nNODOS=["Concepto","¿Qué otra cosa recordarías?"]';
  const evaluacion=estado==='ausente'?'':estado==='truncada'?'\nEVALUACION={"estado":"correcta"':
   '\nEVALUACION='+JSON.stringify({estado,falta,vinculo});
  const texto=comentario+nodos+evaluacion;
  return new Response(JSON.stringify({delta:texto})+'\n'+JSON.stringify({texto})+'\n');
 });
 const el=k=>board.caixa.querySelector('.tu-'+k),captura=()=>tutor.capturar();
 async function encender(){
  board=new Elemento();
  tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>p.nodes[1],
   vista:()=>({graph:{map:new Map(p.nodes.map(n=>[n.id,{el:{isConnected:true}}]))}}),
   docs:()=>[],conectado:()=>false,permitido:()=>true,notify(){},abrirBanco:(...args)=>fuentes.push(args),
   editar(plan){
    ediciones.push(plan);
    aplicarEdicaoTutor(p,plan);
    tutor.atualizar();
   }});
  doc.querySelector('#tutor-toggle').onclick();
  await esperar(()=>captura()&&!tutor.ocupacao(),'se encendió el tutor');
 }
 function cuenta(n){
  assert.match(control('cuenta').textContent,new RegExp('(?:^|\\D)'+n+' de '+banco.length+' correctas\\b'));
 }
 async function pregunta(anterior,repreguntas){
  await esperar(()=>captura()?.q&&captura().q!==anterior&&captura().conversa.rotulo==='Pregunta','se mostró otra consigna');
  const {q,conversa}=captura();
  assert.ok(porId.has(q),'pertenece al mismo filtro Solo parciales de Preguntas por tema');
  if(!repreguntas?.has(q))assert.equal(conversa.perguntaVisivel,porId.get(q),'la pregunta conserva todos sus incisos');
  assert.ok(conversa.perguntaVisivel);
  assert.equal(el('resumo').querySelector('span').textContent,conversa.perguntaVisivel);
  return q;
 }
 async function continuar(){
  cuenta(porId.size);
  assert.match(control('cuenta').textContent,/práctica continua/i);
  assert.equal(el('fin').hidden,true);
  assert.equal(el('proxima').hidden,false);
  el('proxima').onclick();
  await esperar(()=>captura()?.conversa.rotulo==='Pregunta','se abrió la práctica extra');
  assert.ok(captura().conversa.perguntaVisivel);
  await enviar('Respuesta a la pregunta extra.');
  cuenta(porId.size);
  assert.equal(el('fin').hidden,true);
  assert.equal(el('proxima').hidden,false,'la práctica extra tiene continuidad');
 }
 async function consultar(accion){
  const n=pedidos.length;
  accion();
  await esperar(()=>pedidos.length>n&&!tutor.ocupacao(),'se resolvió la consulta');
  assert.equal(pedidos.length,n+1);
  assert.doesNotMatch(el('resumo').querySelector('span').textContent,/EVALUACION=|NODOS=/);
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
 return {primera,porId,pedidos,fuentes,cuenta,el,control,pregunta,captura,consultar,enviar,escribir,continuar,
  original,antes,cambiar,encender,ediciones,actualizar:()=>tutor.atualizar(),fallo:()=>{fallar=true},evaluar:estado=>{veredicto=estado},
  cerrarCampo:()=>board.caixa.onkeydown({key:'Escape',preventDefault(){},stopPropagation(){}})};
}

test('el tutor recorre todas las consignas, recupera la aplazada y sigue practicando',async t=>{
 const {primera,porId,pedidos,cuenta,el,pregunta,enviar,original,antes,continuar,control,encender}=await escenario(t);
 assert.equal(el('outra').hidden,false);
 el('outra').onclick();
 let actual=await pregunta(primera);
 cuenta(0);
 const vistos=new Set();
 for(let i=1;i<=porId.size;i++){
  assert.ok(!vistos.has(actual),'no repite una pregunta ya acertada');
  vistos.add(actual);
  assert.equal(actual===primera,i===porId.size,'la pregunta aplazada queda pendiente hasta el final');
  const datos=await enviar();
  assert.equal(datos.consigna,porId.get(actual));
  cuenta(i);
  assert.equal(el('fin').hidden,true);
  if(i===porId.size)break;
  assert.equal(el('proxima').hidden,false);
  el('proxima').onclick();
  actual=await pregunta(actual);
  assert.equal(el('tentativa').hidden,false);
 }
 assert.deepEqual(vistos,new Set(porId.keys()));
 assert.equal(pedidos.length,porId.size,'abrir la siguiente pregunta no consume otra consulta');
 await continuar();
 control('desligar').onclick();
 await encender();
 cuenta(28);
 assert.match(control('cuenta').textContent,/práctica continua/i);
 assert.equal(el('fin').hidden,true);
 assert.deepEqual(original,antes);
});

test('una pista, una explicación o una corrección fallida no suman aciertos',async t=>{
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

test('las incorrectas e incompletas vuelven entre sesiones y solo cuentan al acertarlas',async t=>{
 const {primera,porId,cuenta,el,pregunta,enviar,evaluar,control,encender,continuar}=await escenario(t);
 let actual=primera;
 const pendientes=new Map(),aciertos=new Set(),recuperadas=new Set();
 for(let i=0;i<porId.size+2;i++){
  assert.ok(!aciertos.has(actual),'no vuelve a pedir una que ya salió bien');
  if(i<2){
   evaluar(i===0?'incorrecta':'incompleta');
   pendientes.set(actual,i);
  }else{
   if(pendientes.has(actual)){
    assert.ok(i-pendientes.get(actual)>=4,'intercala al menos tres consignas antes del reintento');
    recuperadas.add(actual);
   }
   aciertos.add(actual);
  }
  const datos=await enviar();
  assert.equal(datos.consigna,porId.get(actual));
  if(recuperadas.has(actual)){
   assert.notEqual(datos.preguntaEnElMapa,datos.consigna,'presenta otro enfoque para el mismo examen');
   assert.equal(datos.repaso.punto,pendientes.get(actual)===0?'Revisá la función.':'Falta el segundo inciso.');
  }
  cuenta(aciertos.size);
  assert.equal(el('fin').hidden,true);
  if(aciertos.size===porId.size)break;
  assert.equal(el('proxima').hidden,false);
  if(i===2){
   // El cierre durante la devolución conserva tanto los errores como el acierto.
   control('desligar').onclick();
   await encender();
  }else el('proxima').onclick();
  actual=await pregunta(actual,pendientes);
 }
 assert.equal(pendientes.size,2);
 assert.deepEqual(recuperadas,new Set(pendientes.keys()));
 assert.deepEqual(aciertos,new Set(porId.keys()));
 await continuar();
});

for(const caso of ['duda','ausente','truncada']){
 test('el tutor no concede un acierto con evaluación '+caso,async t=>{
  const {evaluar,enviar,cuenta,el}=await escenario(t);
  evaluar(caso);
  await enviar();
  cuenta(0);
  assert.equal(el('fin').hidden,true);
 });
}

test('sin ChatGPT el alumno puede indicar que no la sabe o confirmar que la respondió bien',async t=>{
 const {primera,control,el,fuentes,pedidos,cuenta,pregunta,escribir}=await escenario(t);
 control('conexao').onclick();
 el('indice').querySelector('button').onclick();
 assert.deepEqual(fuentes,[['vih','',primera]]);
 el('explicar').onclick();
 assert.equal(el('contar').hidden,true);
 assert.equal(el('repasar').hidden,true);
 cuenta(0);
 escribir('Mi respuesta incompleta sin corrección.');
 await esperar(()=>!el('contar').hidden&&!el('repasar').hidden,'permite autoevaluar después del intento');
 const registrar=el('contar').onclick;
 el('repasar').onclick();
 cuenta(0);
 assert.equal(el('proxima').hidden,false);
 el('proxima').onclick();
 await pregunta(primera);
 registrar();
 cuenta(0);
 escribir('Mi respuesta completa sin corrección.');
 await esperar(()=>!el('contar').hidden,'permite confirmar el acierto');
 cuenta(0);
 el('contar').onclick();
 cuenta(1);
 assert.equal(el('proxima').hidden,false);
 assert.equal(pedidos.length,0);
});

test('una idea libre orienta la pregunta siguiente sin darle crédito como respuesta',async t=>{
 const {porId,pedidos,cuenta,el,pregunta,enviar,evaluar,original,antes}=await escenario(t);
 const idea='Lo primero que recuerdo es el algoritmo diagnóstico del VIH en menores de 18 meses.';
 el('idea-libre').onclick();
 assert.equal(el('tentativa').hidden,false);
 evaluar('duda');
 const datos=await enviar(idea);
 assert.equal(datos.repaso.modo,'idea');
 assert.equal(datos.dialogo.at(-1)[1],idea);
 cuenta(0);
 assert.equal(el('proxima').hidden,false);
 el('proxima').onclick();
 const id=await pregunta();
 assert.match(porId.get(id),/menores de 18 meses|recién nacido/i);
 assert.equal(pedidos.length,1);
 cuenta(0);
 await enviar();
 cuenta(1);
 assert.deepEqual(original,antes);
});

test('acertar una pregunta intermedia no resuelve el último parcial pendiente',async t=>{
 const {primera,porId,cuenta,el,pregunta,captura,enviar,evaluar,continuar}=await escenario(t);
 let actual=primera;
 for(let i=1;i<porId.size;i++){
  await enviar();
  el('proxima').onclick();
  actual=await pregunta(actual);
 }
 cuenta(27);
 evaluar('incorrecta');
 await enviar();
 cuenta(27);
 assert.equal(el('proxima').hidden,false);
 el('proxima').onclick();
 await esperar(()=>captura()?.conversa.rotulo==='Pregunta','se abrió una pregunta intermedia');
 assert.notEqual(captura().conversa.perguntaVisivel,porId.get(actual));
 await enviar();
 cuenta(27);
 assert.equal(el('proxima').hidden,false);
 el('proxima').onclick();
 assert.equal(await pregunta(null,new Set([actual])),actual);
 const ultimo=await enviar();
 assert.equal(ultimo.consigna,porId.get(actual));
 await continuar();
});

test('pedir y descartar una flecha no consume la pregunta, ni siquiera con una confirmación vieja',async t=>{
 const {original,antes,ediciones,primera,pedidos,cuenta,captura,el,escribir}=await escenario(t,true);
 escribir('Conectá Gag con p24');
 assert.equal(el('relacion').hidden,false);
 assert.equal(el('relacion').querySelector('span').textContent,'Gag → p24');
 assert.deepEqual(original,antes);
 const confirmar=el('conectar-flecha').onclick;
 el('descartar-flecha').onclick();
 confirmar();
 assert.equal(el('relacion').hidden,true);
 assert.equal(ediciones.length,0);
 assert.deepEqual(original,antes);
 assert.equal(captura().q,primera);
 assert.equal(pedidos.length,0);
 cuenta(0);
});

test('la relación de una respuesta correcta requiere confirmación y se aplica una sola vez',async t=>{
 const {original,antes,ediciones,pedidos,el,cuenta,enviar}=await escenario(t,true);
 await enviar('Gag incluye la proteína p24.');
 cuenta(1);
 assert.equal(el('relacion').hidden,false);
 assert.deepEqual(original,antes);
 const siguiente=el('proxima').querySelector('span').textContent;
 const confirmar=el('conectar-flecha').onclick;
 confirmar();
 confirmar();
 assert.equal(ediciones.length,1);
 assert.deepEqual(original.links,[{a:antes.nodes[2].id,b:antes.nodes[3].id,arrow:true}]);
 assert.equal(el('relacion').hidden,true);
 assert.equal(el('proxima').hidden,false);
 assert.equal(el('proxima').querySelector('span').textContent,siguiente);
 assert.equal(pedidos.length,1);
 cuenta(1);
});

test('una respuesta incorrecta no propone la flecha aunque la evaluación traiga ambos títulos',async t=>{
 const {original,antes,ediciones,el,cuenta,enviar,evaluar}=await escenario(t,true);
 evaluar('incorrecta');
 await enviar('Gag incluye la proteína p24.');
 assert.equal(el('relacion').hidden,true);
 assert.equal(ediciones.length,0);
 assert.deepEqual(original,antes);
 cuenta(0);
});

test('escribir un nodo durante la ronda orienta la próxima consigna sin acreditar un acierto',async t=>{
 const {original,control,cuenta,el,porId,pregunta,consultar,actualizar,evaluar}=await escenario(t);
 control('auto').checked=true;
 control('auto').onchange();
 evaluar('duda');
 const nodo=makeNode(original,original.nodes[1],'Diagnóstico del VIH en menores de 18 meses');
 const datos=await consultar(actualizar);
 assert.equal(datos.repaso.modo,'idea');
 assert.equal(datos.dialogo.at(-1)[1],nodo.title);
 cuenta(0);
 assert.equal(el('proxima').hidden,false);
 el('proxima').onclick();
 assert.match(porId.get(await pregunta()),/menores de 18 meses|recién nacido/i);
 cuenta(0);
});
