import {conCita} from './tutor-pdf-fixture.mjs';
import {registrarErrorTutor} from '../dist/mapa-tutor-errores.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';
import {cargarPreguntas,filtrarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {registroParciales} from '../dist/mapa-tutor-parciales.js';
import {bancoTutor} from '../dist/mapa-tutor-banco.js';

class Elemento extends EventTarget{
 partes=new Map();style={};value='';children=[];dataset={};
 classList={add(){},remove(){},toggle(){},contains(){return false}};
 querySelector(k){
  if(k==='dialog[open]'||k==='.ma-menu:not([hidden])')return null;
  if(!this.partes.has(k))this.partes.set(k,new Elemento());
  return this.partes.get(k);
 }
 after(fio,caixa){this.caixa=caixa;this.anexo=fio}
 cloneNode(){return new Elemento()}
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

function pagina(titulo='VIH'){
 const p=mapaLibre(titulo);
 makeNode(p,p.nodes[0],'Diagnóstico');
 return p;
}

// Los pasajes son sintéticos. El simulador sólo cita texto que recibió
// del índice real, incluso cuando cambia el nodo o la pregunta de examen.
const apuntes={
 vih:'El capítulo del VIH incluye los genes gag, pol y env y la proteína p24. El algoritmo diagnóstico de VIH en menores de 18 meses se estudia por separado del de adultos. La sección A precede a la B. Los métodos diagnósticos incluyen PCR. El esquema de evolución destaca el recuento de linfocitos T CD4.',
 'dengue-1':'En dengue, el diagnóstico y la interpretación de la serología se estudian según el día de la consulta. La guía compara los métodos directos e indirectos.',
 uncinarias:'Uncinarias. Morfología en la anemia ferropénica. Necator americanus tiene placas cortantes. Los dos pares de dientes son de Ancylostoma duodenale. Al fijarse al intestino, ambos pueden causar pérdida crónica de sangre y anemia ferropénica.'
};
async function escenario(t,conNodos=false,tema='vih',titulo='VIH',{preparar,simulaciones=[],docs=[{id:'guia',title:titulo,pages:[apuntes[tema]]}],memoria=false}={}){
 const doc=new Elemento(),control=k=>doc.querySelector('#tu-'+k);
 const localStorage=almacen(),sessionStorage=almacen();
 const window=Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'},localStorage,sessionStorage});
 const globals={document:doc,window,localStorage,sessionStorage,requestAnimationFrame:()=>1,cancelAnimationFrame(){},
  ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}};
 const pedidos=[],fuentes=[],original=pagina(titulo),ediciones=[];
 preparar?.(original);
 const vinculo=conNodos?['Gag','p24']:[];
 for(const nombre of vinculo)makeNode(original,original.nodes[0],nombre);
 const antes=structuredClone(original);
 let p=original,tutor,board,fallar=false,veredicto='correcta',nueva='';
 t.after(()=>tutor?.ligar(false,true));
 for(const [k,v] of Object.entries(globals)){
  const previo=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>previo?Object.defineProperty(globalThis,k,previo):delete globalThis[k]);
 }
 doc.createElement=doc.createElementNS=()=>new Elemento();
 const editor=doc.querySelector('#map-title-editor');
 editor.hidden=true;
 // Se puede pedir la ronda aunque no se quiera una pregunta con cada clic en un nodo.
 control('auto').checked=false;
 control('proativo').checked=true;
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const banco=filtrarPreguntas(await cargarPreguntas(),{tema,origen:'parcial'});
 const porId=new Map(banco.map(q=>[q.id,q.pregunta]));
 assert.equal(porId.size,tema==='vih'?28:15);
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  assert.ok(JSON.parse(opt.body).pregunta.length<=2000);
  pedidos.push(JSON.parse(JSON.parse(opt.body).contexto));
  if(fallar){fallar=false;return Response.json({error:'Error simulado'},{status:503})}
  const estado=veredicto;
  veredicto='correcta';
  // El elogio en el texto no reemplaza el veredicto estructurado.
  const falta={incorrecta:'Revisá la función.',incompleta:'Falta el segundo inciso.',duda:'No puedo comprobarlo.'}[estado]||'';
  const comentario=falta||'Muy bien.';
  const nodos=estado==='incompleta'?'':'\nNODOS=["Concepto","¿Qué otra cosa recordarías?"]';
  const evaluacion=estado==='ausente'?'':estado==='truncada'?'\nEVALUACION={"estado":"correcta"':
   '\nEVALUACION='+JSON.stringify({estado,falta,nueva,vinculo});
  nueva='';
  const respuesta=simulaciones.shift()??(comentario+nodos+evaluacion);
  const texto=respuesta.startsWith('CITA=')?respuesta:conCita(respuesta,pedidos.at(-1));
  return new Response(JSON.stringify({delta:texto})+'\n'+JSON.stringify({texto})+'\n');
 });
 const el=k=>board.caixa.querySelector('.tu-'+k),captura=()=>tutor.capturar();
 async function encender(){
  board=new Elemento();
  tutor=tutorMapa({board,guardarError:memoria?dato=>registrarErrorTutor(p,dato):undefined,autorizar:async()=>true,page:()=>p,selecionado:()=>p.nodes[1],
   edicion:()=>editor.hidden?null:{id:'borrador',focoId:p.nodes[1].id,nuevo:true},
   cerrarBorrador(){editor.hidden=true;editor.value=''},
   vista:()=>({graph:{map:new Map(p.nodes.map(n=>[n.id,{el:{isConnected:true}}]))}}),
   docs:()=>docs,conectado:()=>!!docs.length,permitido:()=>true,notify(){},abrirBanco:(...args)=>fuentes.push(args),
   editar(plan){
    ediciones.push(plan);
    aplicarEdicaoTutor(p,plan);
    tutor.atualizar();
   }});
  doc.querySelector('#tutor-toggle').onclick();
  await esperar(()=>captura()&&!tutor.ocupacao(),'se encendió el tutor');
 }
 function cuenta(n){
  const texto=control('cuenta').textContent;
  assert.doesNotMatch(texto,/\d+\s*(?:de|\/)\s*\d+/);
  const falta=banco.length-n;
  if(falta)assert.ok(texto.includes(falta+(falta===1?' pendiente':' pendientes')+' de parcial'),texto);
  else assert.match(texto,/práctica continua/i);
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
  assert.doesNotMatch(el('resumo').querySelector('span').textContent,/CITA=|EVALUACION=|NODOS=/);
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
 return {ocupado:()=>tutor.ocupacao(),primera,porId,pedidos,fuentes,cuenta,el,control,pregunta,captura,consultar,enviar,escribir,continuar,
  editor,trazo:()=>board.caixa.anexo,
  original,antes,cambiar,encender,ediciones,actualizar:()=>tutor.atualizar(),fallo:()=>{fallar=true},evaluar:estado=>{veredicto=estado},proponer:s=>{nueva=s},
  cerrarCampo:()=>board.caixa.onkeydown({key:'Escape',preventDefault(){},stopPropagation(){}})};
}

test('al pausar un borrador sobre uncinarias durante el parcial, el tutor sugiere la relación sin responder la consigna',async t=>{
 const {editor,trazo,primera,captura,cuenta,original,antes,ediciones,pedidos}=await escenario(t,false,'uncinarias','Uncinarias',{preparar:p=>{
  const anemia=p.nodes[1];
  anemia.title='Anemia ferropénica';
  makeNode(p,anemia,'Ambas especies provocan sangrado persistente por los anticoagulantes');
  makeNode(p,anemia,'La pérdida crónica de sangre agota las reservas de hierro');
 }});
 const texto='Ese se relaciona con morfología cuando pensamos en que el *Necator americanus* tiene pares de dientes y el otro tiene el';
 assert.equal(captura().parciales,'uncinarias');
 editor.hidden=false;editor.focus();editor.value=texto;
 editor.dispatchEvent(new Event('input'));
 await esperar(()=>trazo()?.id==='tu-trazo'&&!trazo().hidden,'aparece la vista previa al dejar de escribir, sin pulsar Enter');
 const propuestas=trazo().querySelector('.tt-lista').children.filter(b=>b.onclick).map(b=>b.querySelector('span').textContent);
 assert.ok(propuestas.includes('Morfología'));
 assert.ok(!propuestas.includes('Fijación intestinal y pérdida de sangre'),'reutiliza el nodo de sangrado de la rama');
 assert.ok(propuestas.some(s=>/Necator americanus.*placas cortantes/i.test(s)));
 assert.ok(propuestas.some(s=>/Ancylostoma duodenale.*dos pares de dientes/i.test(s)));
 assert.equal(trazo().querySelector('.tt-aceptar').disabled,false);
 assert.deepEqual(original,antes);
 trazo().querySelector('.tt-cerrar').onclick();
 assert.equal(trazo().hidden,true);
 assert.equal(editor.hidden,false);
 assert.equal(editor.value,texto);
 assert.equal(document.activeElement,editor);
 assert.equal(ediciones.length,0);
 assert.deepEqual(original,antes);
 assert.equal(pedidos.length,0);
 assert.equal(captura().q,primera);
 cuenta(0);
});

test('pedir todos los ciclos abre las consignas reales, consulta el capítulo de cada una y conserva el progreso al pausar',async t=>{
 const docs=['Giardia intestinalis','Ascaris lumbricoides'].map((title,i)=>({
  title,id:'guia-'+i,pages:[title+'. El ciclo biológico se presenta en el esquema de esta página.']
 }));
 const {control,el,escribir,original,antes,captura,fuentes,enviar,proponer,ocupado}=await escenario(t,false,'vih','VIH',{docs});
 const id='objetivo:parasitologia:ciclo';
 const {historicas}=await bancoTutor(id,{almacen:null});
 const [a,b]=historicas;
 const verificar=async q=>{
  await esperar(()=>captura()?.parciales===id&&captura().q===q.id&&!ocupado(),'abrió la pregunta de '+q.temaObjetivo);
  assert.equal(captura().conversa.perguntaVisivel,q.pregunta);
  assert.equal(el('resumo').querySelector('span').textContent,q.pregunta);
  assert.ok(el('resumo').title.includes(docs[q===a?0:1].title));
  assert.equal(el('indice').querySelector('button').hidden,false);
  el('indice').querySelector('button').onclick();
  assert.deepEqual(fuentes.at(-1),[q.temaObjetivo,'',q.id]);
 };
 escribir('Quiero estudiar todos los ciclos de los parásitos');
 await verificar(a);
 assert.match(control('materia').textContent,/Ciclos de los parásitos/);
 assert.equal(control('cuenta').textContent,historicas.length+' pendientes de parcial');
 proponer('¿En qué parte de esta página está el esquema del ciclo?');
 const datos=await enviar('Intento reconstruir el ciclo.');
 assert.equal(datos.fuente.titulo,docs[0].title);
 assert.equal(datos.consigna,a.pregunta);
 assert.equal(datos.repaso.enlazar,false);
 assert.equal(el('proxima').querySelector('span').textContent,b.pregunta);
 control('parciales').onclick();
 await esperar(()=>captura()&&!captura().parciales&&!ocupado(),'se pausó el repaso');
 assert.equal(control('parciales').textContent,'Retomar');
 control('parciales').onclick();
 await verificar(b);
 assert.equal((await enviar('Otra respuesta.')).fuente.titulo,docs[1].title);
 assert.deepEqual(original,antes);
});

test('¿Qué querés estudiar? permite salir de una ronda y activar la guía de IA sin puntuar el pedido',async t=>{
 const docs=[{id:'guia-1',title:'Ascaris lumbricoides',pages:['Ascaris lumbricoides. Ciclo biológico. El esquema indica el orden de las etapas del desarrollo.']}];
 const pregunta='¿Cómo ordenarías las etapas del ciclo de Ascaris lumbricoides?';
 const {control,escribir,original,antes,pedidos,ocupado,el}=await escenario(t,false,'vih','VIH',{docs,simulaciones:[pregunta]});
 control('objetivo').onclick();
 escribir('Quiero estudiar todos los ciclos de los parásitos');
 await esperar(()=>pedidos.length&&!ocupado(),'se pidió la primera pregunta a la IA');
 assert.equal(pedidos.length,1);
 assert.equal(pedidos[0].meta.actual,'Ascaris lumbricoides');
 assert.equal(pedidos[0].meta.total,18);
 assert.equal(pedidos[0].meta.completados,0);
 assert.equal(el('resumo').querySelector('span').textContent,pregunta);
 assert.deepEqual(original,antes);
});

test('un objetivo escrito en el nodo no se califica como una respuesta ni se repite como pregunta',async t=>{
 const {control,original,actualizar,captura,pedidos,ocupado}=await escenario(t);
 control('auto').checked=true;
 const n=makeNode(original,original.nodes[1],'Ver todos los ciclos de los parásitos.');
 actualizar();
 await esperar(()=>captura()?.parciales==='objetivo:parasitologia:ciclo'&&!ocupado(),'el objetivo del nodo abrió el banco');
 assert.match(captura().conversa.perguntaVisivel,/ciclo biológico de Giardia/);
 assert.doesNotMatch(captura().conversa.perguntaVisivel,/confundir|todos los ciclos/i);
 assert.equal(n.title,'Ver todos los ciclos de los parásitos.');
 assert.equal(pedidos.length,0);
});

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
  assert.ok(!datos.solucion,'una clave de examen no sustituye al texto del PDF');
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

test('pedir temas o relaciones y cerrar la lista conserva la consigna y el diálogo sin evaluar',async t=>{
 const {primera,porId,pedidos,cuenta,el,captura,escribir,original,antes}=await escenario(t,false,'uncinarias','Uncinarias');
 const charla=structuredClone(captura().conversa),sesion=()=>registroParciales().leer(original.id,'uncinarias');
 const inicio=sesion();
 for(const pedido of ['Sugerime temas','¿Qué más puedo relacionar?']){
  escribir(pedido);
  await esperar(()=>el('temas').hidden===false,'se mostraron sugerencias para «'+pedido+'»');
  const opciones=el('lista-temas').children.map(b=>b.title);
  assert.ok(opciones.length>0&&opciones.length<=3);
  assert.equal(new Set(opciones).size,opciones.length);
  for(const texto of opciones)assert.ok(inicio.cola.some(id=>id!==primera&&porId.get(id)===texto),'ofrece otro parcial pendiente');
  assert.equal(captura().q,primera);
  el('cerrar-temas').onclick();
  assert.equal(el('temas').hidden,true);
  assert.equal(captura().q,primera);
  assert.deepEqual(captura().conversa,charla);
  assert.deepEqual(sesion(),inicio);
  assert.equal(pedidos.length,0);
  cuenta(0);
 }
 assert.deepEqual(original,antes);
});

test('el botón de temas permite elegir un parcial sin conexión y conserva el avance y las demás pendientes',async t=>{
 const {primera,porId,pedidos,fuentes,cuenta,el,control,pregunta,escribir,original,antes,encender}=await escenario(t,false,'uncinarias','Uncinarias');
 control('conexao').onclick();
 escribir('Mi respuesta al primer parcial.');
 await esperar(()=>el('contar').hidden===false,'se puede autoevaluar');
 el('contar').onclick();
 cuenta(1);
 el('proxima').onclick();
 const pendiente=await pregunta(primera);
 const sesion=()=>registroParciales().leer(original.id,'uncinarias'),previo=sesion();
 el('sugerir-temas').onclick();
 await esperar(()=>el('temas').hidden===false,'se abrió la lista sin ChatGPT');
 const opciones=el('lista-temas').children;
 assert.ok(opciones.length>0&&opciones.length<=3);
 const elegida=opciones.at(-1),id=previo.cola.find(q=>porId.get(q)===elegida.title);
 assert.ok(id&&id!==pendiente,'la elegida es otra pregunta sin resolver');
 elegida.onclick();
 assert.equal(await pregunta(pendiente),id);
 assert.equal(el('temas').hidden,true);
 el('indice').querySelector('button').onclick();
 assert.deepEqual(fuentes,[['uncinarias','',id]]);
 assert.deepEqual(sesion(),{...previo,cola:[id,...previo.cola.filter(q=>q!==id)]},'solo cambia la prioridad');
 cuenta(1);
 control('desligar').onclick();
 await encender();
 assert.equal(await pregunta(),id);
 cuenta(1);
 assert.equal(pedidos.length,0);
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

for(const [caso,docs] of [
 ['sin PDF',[]],
 ['sin coincidencias',[{id:'paisaje',title:'Paisaje',pages:['Montañas nevadas junto al lago azul.']}]]
]){
 test(caso+' el Tutor conserva el parcial pendiente y no evalúa ni registra errores',async t=>{
  const {primera,cuenta,captura,escribir,pedidos,el,original,antes,ocupado}=await escenario(t,false,'vih','VIH',{docs,memoria:true});
  const progreso=()=>registroParciales().leer(original.id,'vih'),inicial=progreso();
  escribir('Mi intento de respuesta.');
  await esperar(()=>!ocupado()&&/PDF/i.test(el('resumo').querySelector('span').textContent),'se indica qué falta para comprobar el intento');
  assert.equal(pedidos.length,0);
  assert.equal(captura().q,primera);
  assert.equal(el('proxima').hidden,true);
  assert.equal(el('error-memoria').hidden,true);
  assert.deepEqual(progreso(),inicial);
  assert.deepEqual(original,antes);
  cuenta(0);
 });
}

for(const [cita,estado,consultas] of [['[]','incorrecta',1],['["El documento inventado contradice la guía."]','correcta',2]]){
 test('una cita '+(consultas===1?'vacía':'inventada')+' impide puntuar, crear nodos o alimentar Memoria',async t=>{
  const respuesta='CITA='+cita+'\nDevolución sin respaldo.\nNODOS=["Nodo sin respaldo"]\nEVALUACION='+JSON.stringify({estado,falta:estado==='correcta'?'':'Orden incorrecto.'});
  const simulaciones=Array(consultas).fill(respuesta);
  const {primera,cuenta,captura,escribir,pedidos,el,original,antes,ocupado,enviar}=await escenario(t,false,'vih','VIH',{memoria:true,simulaciones});
  const progreso=()=>registroParciales().leer(original.id,'vih'),inicial=progreso();
  escribir('Mi intento de respuesta.');
  await esperar(()=>pedidos.length&&!ocupado(),'terminó la verificación');
  assert.equal(pedidos.length,consultas);
  assert.equal(captura().q,primera);
  const mensaje=el('resumo').querySelector('span').textContent;
  assert.match(mensaje,/PDF/i);
  assert.doesNotMatch(mensaje,/CITA=|sin respaldo|NODOS=|EVALUACION=/);
  assert.equal(el('proxima').hidden,true);
  assert.equal(el('idea').hidden,true);
  assert.equal(el('error-memoria').hidden,true);
  assert.deepEqual(progreso(),inicial);
  assert.deepEqual(original,antes);
  cuenta(0);
  const siguiente=await enviar('Ahora sí puedo justificar el dato.');
  assert.doesNotMatch(JSON.stringify(siguiente.dialogo),/sin respaldo|CITA=/);
  cuenta(1);
 });
}

test('sin ChatGPT la clave del banco no se ofrece como explicación del PDF',async t=>{
 const {primera,control,el,cuenta,pedidos,pregunta,captura,ocupado}=await escenario(t,false,'uncinarias','Uncinarias');
 control('conexao').onclick();
 const banco=filtrarPreguntas(await cargarPreguntas(),{tema:'uncinarias',origen:'parcial'});
 const ejemplo=banco.find(q=>q.respuesta);
 assert.ok(ejemplo);
 let id=primera;
 for(let i=0;i<banco.length&&id!==ejemplo.id;i++){
  el('outra').onclick();
  id=await pregunta(id);
 }
 assert.equal(id,ejemplo.id);
 el('explicar').onclick();
 await esperar(()=>!ocupado()&&captura().conversa.rotulo!=='Pregunta','la ayuda está disponible sin el plan');
 const mensaje=el('resumo').querySelector('span').textContent;
 assert.ok(!mensaje.includes(ejemplo.respuesta));
 assert.doesNotMatch(mensaje,/Referencia del banco/);
 assert.equal(pedidos.length,0);
 cuenta(0);
});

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

test('une lo que acabo de responder con una repregunta y conserva los quince originales',async t=>{
 const {el,cuenta,enviar,proponer,pedidos,control,captura,porId,fuentes}=await escenario(t,false,'dengue-1','Dengue');
 const vistos=new Set([captura().q]);
 const enlace='¿Qué cambia al interpretar la serología de dengue si cambia el día de la consulta?';
 const respuesta='Consideraría la serología y el momento de la consulta.';
 proponer(enlace);
 const inicio=await enviar(respuesta);
 assert.deepEqual(inicio.repaso.hilo,[]);
 assert.equal(inicio.repaso.enlazar,true);
 cuenta(1);
 assert.equal(el('proxima').querySelector('span').textContent,enlace);
 async function seguir(){
  assert.equal(el('proxima').hidden,false);
  el('proxima').onclick();
  await esperar(()=>captura()?.conversa.rotulo==='Pregunta','siguiente pregunta visible');
  assert.doesNotMatch(el('indice').querySelector('span').textContent,/\d+\/\d+/);
 }
 await seguir();
 assert.equal(captura().conversa.perguntaVisivel,enlace);
 assert.equal(el('indice').querySelector('button').hidden,true);
 const datos=await enviar('Según el día, revisaría los métodos directos e indirectos.');
 assert.equal(datos.preguntaEnElMapa,enlace);
 assert.equal(datos.consigna,enlace);
 assert.equal(datos.repaso.hilo.at(-1).respuesta,respuesta);
 assert.equal(datos.repaso.enlazar,false);
 assert.ok(!datos.solucion&&!datos.puntoDePartida&&!datos.origen);
 cuenta(1);
 assert.match(control('cuenta').textContent,/2 respuestas/);
 for(let i=2;i<=15;i++){
  await seguir();
  const id=captura().q;
  assert.ok(porId.has(id)&&!vistos.has(id));
  vistos.add(id);
  proponer(enlace);
  await enviar();
  cuenta(i);
 }
 assert.deepEqual(vistos,new Set(porId.keys()));
 assert.equal(pedidos.length,16);
 await seguir();
 assert.match(el('indice').querySelector('span').textContent,/Parcial afín/);
 assert.ok(!porId.has(captura().q));
 el('indice').querySelector('button').onclick();
 const [tema,,id]=fuentes.at(-1);
 assert.notEqual(tema,'dengue-1');
 const historial=filtrarPreguntas(await cargarPreguntas(),{tema,origen:'parcial'});
 assert.equal(historial.find(q=>q.id===id).pregunta,captura().conversa.perguntaVisivel);
 await enviar();
 assert.match(control('cuenta').textContent,/17 respuestas/);
 assert.equal(el('fin').hidden,true);
 assert.equal(el('proxima').hidden,false);
});

test('el razonamiento en una respuesta común orienta el siguiente parcial pendiente',async t=>{
 const {el,cuenta,enviar,proponer,captura,pregunta}=await escenario(t);
 const primera=captura().q;
 proponer('¿Cómo se relacionan las capas de la Tierra con la tectónica?');
 await enviar('También compararía el algoritmo diagnóstico de VIH en menores de 18 meses.');
 el('proxima').onclick();
 await pregunta(primera);
 assert.match(captura().conversa.perguntaVisivel,/menores de 18 meses|recién nacido/i);
 cuenta(1);
});

test('si falla una repregunta, vuelve más adelante sin gastar un original',async t=>{
 const {el,cuenta,evaluar,enviar,proponer,captura}=await escenario(t,false,'uncinarias','Uncinarias');
 const pregunta='¿Cómo relacionás la anemia con el daño por uncinarias?';
 proponer(pregunta);
 await enviar('Me acuerdo de la anemia por uncinarias.');
 for(let i=0;i<5;i++){
  el('proxima').onclick();
  await esperar(()=>captura()?.conversa.rotulo==='Pregunta','se abrió la pregunta');
  assert.equal(captura().conversa.perguntaVisivel===pregunta,i===0||i===4);
  if(!i)evaluar('incompleta');
  await enviar();
  cuenta(Math.min(i+1,4));
 }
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

test('pausar conserva la repregunta y el hilo en esta pestaña, reiniciar lo limpia',async t=>{
 const {control,el,enviar,captura,proponer,cuenta,escribir,pregunta}=await escenario(t,false,'dengue-1','Dengue');
 const enlace='¿Cómo relacionás la serología del dengue con el día de la consulta?';
 proponer(enlace);
 await enviar('La serología cambia según el día.');
 control('parciales').onclick();
 await esperar(()=>captura()?.conversa.manual,'se pausó');
 control('parciales').onclick();
 await esperar(()=>captura()?.conversa.perguntaVisivel===enlace,'se conservó la repregunta');
 cuenta(1);
 const datos=await enviar('Una respuesta tentativa.');
 assert.equal(datos.repaso.hilo.length,1);
 cuenta(1);
 el('proxima').onclick();
 const id=await pregunta();
 escribir('Repasemos este bicho desde cero');
 await pregunta(id);
 cuenta(0);
 assert.deepEqual((await enviar()).repaso.hilo,[]);
});

test('el plan recibe el parcial que se va a abrir y una repregunta libre vuelve a ese punto',async t=>{
 const {el,cuenta,captura,pregunta,enviar,proponer,pedidos}=await escenario(t);
 const libre='¿Cómo influye la edad en la elección del algoritmo diagnóstico de VIH?';
 proponer(libre);
 const datos=await enviar('También compararía el algoritmo diagnóstico de VIH en menores de 18 meses.');
 assert.match(datos.repaso.siguiente,/menores de 18 meses/);
 assert.equal(el('proxima').querySelector('span').textContent,libre);
 el('proxima').onclick();
 await esperar(()=>captura()?.conversa.perguntaVisivel===libre,'se abrió la pregunta de enlace');
 const auxiliar=await enviar('Lo relacionaría con las proteínas del gen pol.');
 assert.ok(auxiliar.repaso.practica&&!auxiliar.origen&&!auxiliar.solucion);
 el('proxima').onclick();
 await pregunta();
 assert.equal(captura().conversa.perguntaVisivel,datos.repaso.siguiente);
 cuenta(1);
 assert.equal(pedidos.length,2);
});

test('mencionar VIH en una digresión no reemplaza una pregunta de prueba sobre el algoritmo',async t=>{
 const {el,enviar,proponer,cuenta}=await escenario(t);
 proponer('¿Qué relación tiene el VIH con la economía de Canadá?');
 const {repaso}=await enviar('Me interesa el algoritmo de diagnóstico del VIH en menores de 18 meses.');
 assert.match(repaso.siguiente,/menores de 18 meses/);
 assert.equal(el('proxima').querySelector('span').textContent,repaso.siguiente);
 cuenta(1);
});


test('el eco se descarta antes de calificar y el reintento recibe la página de la última intervención',async t=>{
 const intento='Mi respuesta es el algoritmo diagnóstico en menores de 18 meses.';
 const docs=[{id:'guia',title:'VIH',pages:[
  'VIH. Algoritmo diagnóstico de adultos y mayores de 18 meses. Sección A.',
  'VIH. Algoritmo diagnóstico de menores de 18 meses. Sección B.']}];
 const simulaciones=[
  'Correcto, el algoritmo diagnóstico en menores de 18 meses.\nNODOS=["Eco"]\nEVALUACION={"estado":"correcta","falta":""}',
  'Te falta justificar el criterio de edad.\nCompará la sección B con la A.\nEVALUACION={"estado":"incompleta","falta":"Criterio"}'];
 const {escribir,pedidos,cuenta,ocupado,el,original,antes}=await escenario(t,false,'vih','VIH',{simulaciones,docs});
 escribir(intento);
 await esperar(()=>pedidos.length>0&&!ocupado(),'terminó la corrección');
 assert.equal(pedidos.length,2);
 for(const [i,consulta] of pedidos.entries()){
  assert.equal(!!consulta.reintentoPorEco,!!i);
  assert.equal(consulta.fuente.pagina,2);
  assert.deepEqual(consulta.dialogo,[['Vos',intento]]);
 }
 const globo=el('resumo').querySelector('span').textContent;
 assert.match(globo,/criterio de edad.*sección B/);
 assert.doesNotMatch(globo,/CITA=|NODOS|EVALUACION|Correcto/);
 assert.match(el('pdf').querySelector('span').textContent,/Ver cita.*p\. 2/);
 el('pdf').onclick();
 assert.equal(el('fonte').querySelector('strong').textContent,'VIH · p. 2');
 assert.equal(el('fonte').querySelector('p').textContent,'«'+docs[0].pages[1]+'»');
 el('pdf').onclick();
 assert.match(el('indice').querySelector('span').textContent,/Volverá.*1 respuesta\b/);
 cuenta(0);
 assert.deepEqual(original,antes);
});

test('dos copias seguidas conservan la consigna pendiente y no generan nodos',async t=>{
 const intento='Gag incluye la proteína p24.';
 const eco=intento+'\nNODOS=["Eco"]\nEVALUACION={"estado":"correcta","falta":""}';
 const {primera,escribir,ocupado,cuenta,pedidos,el,captura,original,antes,enviar}=await escenario(t,false,'vih','VIH',{simulaciones:[eco,eco]});
 escribir(intento);
 await esperar(()=>pedidos.length>0&&!ocupado(),'se cerró el reintento');
 assert.equal(pedidos.length,2);
 assert.equal(primera,captura().q);
 assert.doesNotMatch(el('resumo').querySelector('span').textContent,/Gag incluye|NODOS|EVALUACION/);
 assert.equal(el('proxima').hidden,true);
 assert.deepEqual(original,antes);
 cuenta(0);
 await enviar('Otro intento distinto.');
 cuenta(1);
});

test('elegir una comparación de práctica no le presta el crédito ni la fuente del parcial',async t=>{
 const {el,primera,porId,escribir,captura,cuenta,enviar,pregunta,pedidos}=await escenario(t,false,'uncinarias','Uncinarias');
 escribir('Sugerime temas relacionados con los dientes de las uncinarias');
 const b=el('lista-temas').children.find(op=>/dientes/i.test(op.title));
 assert.ok(b);
 assert.match(b.children[0].textContent,/Práctica/);
 b.onclick();
 await esperar(()=>captura()?.conversa.perguntaVisivel.startsWith(b.title),'se abrió la comparación');
 assert.equal(el('indice').querySelector('button').hidden,true);
 assert.equal(pedidos.length,0);
 cuenta(0);
 const datos=await enviar('Identificaría la especie por la cápsula bucal.');
 assert.ok(datos.repaso.practica&&!datos.origen&&!datos.solucion);
 cuenta(0);
 el('proxima').onclick();
 assert.equal(await pregunta(),primera);
 assert.equal(captura().conversa.perguntaVisivel,porId.get(primera));
});

test('un pedido de temas en el borrador sólo añade las opciones confirmadas y mantiene la consigna',async t=>{
 const {editor,trazo,captura,primera,cuenta,ediciones,pedidos,original,antes}=await escenario(t,false,'uncinarias','Uncinarias');
 editor.hidden=false;editor.value='Sugerime temas';
 editor.dispatchEvent(new Event('input'));
 await esperar(()=>trazo()&&!trazo().hidden,'propuestas de temas junto al nodo');
 assert.deepEqual(original,antes);
 const opciones=trazo().querySelector('.tt-lista').children.filter(b=>b.onclick);
 assert.ok(opciones.length>1);
 opciones[0].onclick();
 trazo().querySelector('.tt-aceptar').onclick();
 assert.equal(ediciones.length,1);
 assert.equal(original.nodes.length,antes.nodes.length+opciones.length-1);
 assert.equal(editor.hidden,true);
 assert.equal(captura().q,primera);
 assert.equal(pedidos.length,0);
 cuenta(0);
});

test('Memoria registra el intento equivocado o incompleto una sola vez y sin alterar las ramas ni Olvidos',async t=>{
 const {primera,porId,cuenta,el,control,original,antes,evaluar,enviar,pregunta}=await escenario(t,false,'vih','VIH',{memoria:true});
 evaluar('duda');
 await enviar('Un intento que no se puede verificar.');
 assert.equal(original.erroresTutor,undefined);
 evaluar('incorrecta');
 await enviar('Mi primer intento.');
 cuenta(0);
 const [e]=original.erroresTutor;
 assert.equal(e.estado,'incorrecta');
 assert.equal(e.pregunta,porId.get(primera));
 assert.equal(e.intento,'Mi primer intento.');
 assert.equal(e.correccion,'Revisá la función.');
 assert.equal(e.veces,1);
 assert.equal(el('error-memoria').hidden,false);
 el('proxima').onclick();
 await pregunta(primera);
 assert.equal(el('error-memoria').hidden,true);
 evaluar('incompleta');
 await enviar('Contesté solo una parte.');
 assert.deepEqual(original.erroresTutor.map(x=>x.estado),['incompleta','incorrecta']);
 assert.equal(original.erroresTutor[0].correccion,'Falta el segundo inciso.');
 control('desligar').onclick();
 const {erroresTutor,...mapa}=original;
 assert.equal(erroresTutor.length,2);
 assert.deepEqual(mapa,antes);
});

test('el error de Idea libre se conserva sin atribuirlo a la pregunta de examen',async t=>{
 const simulaciones=['La primera relación está invertida.\nEVALUACION={"estado":"duda","falta":"","errorIdea":"Orden de la relación"}'];
 const {original,cuenta,el,enviar,primera,porId}=await escenario(t,false,'vih','VIH',{memoria:true,simulaciones});
 el('idea-libre').onclick();
 await enviar('Mi idea sobre el primer punto.');
 cuenta(0);
 assert.equal(original.erroresTutor.length,1);
 const [e]=original.erroresTutor;
 assert.equal(e.estado,'incorrecta');
 assert.match(e.pregunta,/^Idea libre/);
 assert.notEqual(e.pregunta,porId.get(primera));
 assert.equal(e.falta,'Orden de la relación');
});

test('la afirmación de una consulta manual se guarda sin adjudicarle un parcial ni puntuar una ayuda',async t=>{
 const simulaciones=Array(2).fill('Invertiste la relación.\nEVALUACION={"estado":"incorrecta","falta":"Orden"}');
 const {control,original,enviar,captura}=await escenario(t,false,'vih','VIH',{memoria:true,simulaciones});
 control('parciales').onclick();
 await esperar(()=>captura()?.conversa.manual,'se pausó el repaso');
 await enviar('Creo que B viene antes de A, ¿está bien?');
 assert.equal(original.erroresTutor.length,1);
 assert.match(original.erroresTutor[0].pregunta,/^Idea libre/);
 await enviar('No me acuerdo.');
 assert.equal(original.erroresTutor.length,1);
 assert.equal(original.erroresTutor[0].veces,1);
});
