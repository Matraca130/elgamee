import {conPDF,conCita} from './tutor-pdf-fixture.mjs';
import {registrarErrorTutor} from '../dist/mapa-tutor-errores.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {cargarPreguntas,filtrarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {registroParciales} from '../dist/mapa-tutor-parciales.js';
import {memoriaMapa} from '../dist/mapa-tutor-memoria.js';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';
import {vincular} from '../dist/mapa-fontes-curso.js';
import {intencaoTutor,separarRetorno} from '../dist/mapa-tutor-resposta.js';

test('uma ação por turno, inclusive se o aluno só quer uma pista',()=>{
 for(const frase of ['Ainda não lembro, só uma dica','No sé, dame una pista','sin darme la respuesta'])assert.equal(intencaoTutor(frase),'pista',frase);
 for(const frase of ['¿Qué es un satélite?','Como funciona a órbita','Não lembro','¿Y por qué?'])assert.equal(intencaoTutor(frase),'explicar',frase);
 for(const frase of ['Es la Luna, ¿está bien?','Acho que é a Lua, acertei?','No se observa','O satélite da Terra'])assert.equal(intencaoTutor(frase),'resposta',frase);
});

test('o balão e o histórico só recebem a fala, mesmo durante a transmissão',()=>{
 const fala='La Luna es un satélite natural.',s=fala+'\nNODOS=["Luna","Satélite natural"]';
 for(let i=fala.length;i<=s.length;i++)assert.equal(separarRetorno(s.slice(0,i),'resposta').fala,fala);
 assert.deepEqual(separarRetorno(s,'explicar').titulos,['Luna','Satélite natural']);
 for(const acao of ['inicio','pista'])assert.deepEqual(separarRetorno(s,acao).titulos,[]);
 for(const r of ['["hola",3]','[{"op":"apagar"}]','["A","B","C","D"]','["X"','["<br>"]','["A"] extra'])assert.deepEqual(separarRetorno(fala+'\nNODOS='+r,'resposta'),{fala,titulos:[]});
 assert.equal(separarRetorno('¿Qué ves? ¿Y por qué?','inicio').fala,'¿Qué ves?');
});

class Elemento extends EventTarget{
 partes=new Map();hijos=[];style={};value='';
 classList={add(){},remove(){},toggle(){},contains(){return false}};
 querySelector(k){
  if(k==='dialog[open]'||k==='.ma-menu:not([hidden])')return null;
  if(!this.partes.has(k))this.partes.set(k,new Elemento());
  return this.partes.get(k);
 }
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

function entorno(t){
 const doc=new Elemento(),board=new Elemento();
 const globais={document:doc,window:Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'}}),
  requestAnimationFrame:()=>1,ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}};
 for(const [k,v] of Object.entries(globais)){
  globalThis[k]=v;
  t.after(()=>{delete globalThis[k]});
 }
 doc.body=new Elemento();
 doc.createElement=doc.createElementNS=()=>new Elemento();
 doc.querySelector('#map-title-editor').hidden=true;
 doc.querySelector('#tu-proativo').checked=doc.querySelector('#tu-auto').checked=true;
 return {doc,board};
}

test('uma única consulta traz a correção e os títulos. A prévia e a volta ao ramo não disparam outra consulta',{timeout:9000},async t=>{
 const {doc,board}=entorno(t);
 const p=mapaLibre('Astronomía'),rama=makeNode(p,p.nodes[0],'Tierra'),otra=makeNode(p,rama,'Geografía');
 const antes=structuredClone(p),pedidos=[];
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const {aplicarEdicaoTutor}=await import('../dist/mapa-tutor-edicao.js');
 let elegir=rama,aplicados=0,liberar;
 const espera=new Promise(r=>liberar=r);
 const respuestas=['¿Cuál es el satélite natural de la Tierra?','Es la Luna.\nNODOS=["Luna","Satélite natural","Tierra"]\nEVALUACION={"estado":"incorrecta","falta":"Confundiste un planeta con un satélite."}','¿Cómo se representa la superficie en Geografía?','La Luna gira alrededor de la Tierra.','¿Qué sabés de la Tierra?'];
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  const i=pedidos.push(JSON.parse(opt.body))-1;
  if(i===1)await espera;
  return new Response(JSON.stringify({texto:conCita(respuestas[i],JSON.parse(pedidos[i].contexto))})+'\n');
 });
 const esperar=async fn=>{for(let i=0;i<160&&!fn();i++)await pausa(15);assert.ok(fn())};
 let abierta;
 const tutor=tutorMapa({board,guardarError:dato=>registrarErrorTutor(p,dato),abrirErrores:id=>abierta=id,autorizar:async()=>true,page:()=>p,selecionado:()=>elegir,vista:()=>({graph:{map:new Map()}}),
  ...conPDF('Astronomía. La Luna gira alrededor de la Tierra. Es su satélite natural. Geografía de la Tierra. El mapa representa la superficie.'),
  permitido:()=>true,notify(){},
  editar(plano){aplicados++;aplicarEdicaoTutor(p,plano);tutor.atualizar()}});
 const el=k=>board.caixa.querySelector('.tu-'+k);
 const texto=()=>el('resumo').querySelector('span').textContent;
 const enviar=s=>{
  el('responder').onclick();el('tentativa').querySelector('input').value=s;
  el('tentativa').onsubmit({preventDefault(){}});
 };
 tutor.ligar(true,true);
 await esperar(()=>texto()===respuestas[0]);
 assert.equal(el('idea').hidden,true);
 enviar('Marte. Corrija em uma frase');
 await esperar(()=>pedidos.length===2);
 assert.equal(el('explicar').disabled,true);
 el('explicar').onclick();
 assert.equal(pedidos.length,2);
 liberar();await esperar(()=>texto()==='Es la Luna.');
 assert.match(pedidos[1].pregunta,/NODOS=.*EVALUACION=/);
 assert.equal(p.erroresTutor.length,1);
 const [error]=p.erroresTutor;
 assert.equal(error.topic,rama.id);
 assert.equal(error.pregunta,respuestas[0]);
 assert.equal(error.intento,'Marte. Corrija em uma frase');
 assert.equal(error.correccion,'Es la Luna.');
 assert.equal(error.falta,'Confundiste un planeta con un satélite.');
 assert.equal(error.estado,'incorrecta');
 assert.equal(el('error-memoria').hidden,false);
 el('error-memoria').onclick();
 assert.equal(abierta,error.id);
 // Los controles de la propuesta no modifican la ficha ya guardada.
 antes.erroresTutor=structuredClone(p.erroresTutor);
 const idea=el('idea'),boton=idea.querySelector('.tu-incorporar');
 const opciones=()=>idea.querySelector('.tu-arbol').hijos.filter(e=>e.onclick);
 assert.equal(idea.hidden,false);
 assert.equal(boton.textContent,'Agregar 2 nodos');
 assert.deepEqual(opciones().map(b=>b.querySelector('span').textContent),['Luna','Satélite natural']);
 assert.equal(pedidos.length,2);
 assert.equal(doc.body.hijos.length,0);
 const caduca=boton.onclick;
 opciones()[1].onclick();
 enviar('Hacé los nodos');
 assert.equal(pedidos.length,2);
 assert.equal(idea.hidden,false);
 assert.equal(doc.querySelector('#tu-menu').hidden,true);
 assert.equal(boton.textContent,'Agregar 1 nodo');
 assert.deepEqual(p,antes);
 elegir=otra;tutor.focar(otra.id);
 await esperar(()=>texto()===respuestas[2]);
 const foco=JSON.parse(pedidos[2].contexto).sesion;
 assert.equal(foco.nodo,'Tierra');
 assert.ok(foco.preferencias.includes('respuestas breves'));
 assert.equal(foco.intercambio.at(-1)[1],'Es la Luna.');
 elegir=rama;tutor.focar(rama.id);
 await esperar(()=>texto()==='Es la Luna.');
 assert.equal(pedidos.length,3);
 assert.equal(idea.hidden,false);
 caduca();assert.deepEqual(p,antes);
 assert.equal(doc.body.hijos.length,0);
 opciones()[1].onclick();
 assert.equal(boton.textContent,'Agregar 1 nodo');
 boton.onclick();
 assert.equal(aplicados,1);assert.equal(p.nodes.length,antes.nodes.length+1);
 assert.equal(p.nodes.at(-1).parent,rama.id);assert.equal(p.nodes.at(-1).title,'Luna');
 assert.equal(texto(),'Es la Luna.');assert.equal(el('idea').hidden,true);
 assert.equal(pedidos.length,3);
 doc.querySelector('#source-choice').dispatchEvent(new Event('change'));
 await pausa(30);assert.equal(pedidos.length,3);
 enviar('¿Qué movimiento hace?');
 await esperar(()=>texto()===respuestas[3]);
 assert.equal(el('error-memoria').hidden,true);
 assert.deepEqual(p.erroresTutor,antes.erroresTutor);
 const datos=JSON.parse(pedidos[3].contexto);
 assert.equal(datos.preguntaEnElMapa,respuestas[0]);
 assert.match(pedidos[3].pregunta,/respuesta directa/);
 assert.doesNotMatch(pedidos[3].contexto,/NODOS=/);
 const salvo=structuredClone(p),aceptar=boton.onclick;
 idea.querySelector('.tu-omitir').onclick();aceptar();
 assert.equal(idea.hidden,true);assert.deepEqual(p,salvo);
 assert.equal(texto(),respuestas[3]);
 enviar('Hacé los nodos de la respuesta');
 assert.equal(idea.hidden,false);
 assert.ok(opciones().length);
 assert.equal(pedidos.length,4);
 idea.querySelector('.tu-omitir').onclick();
 enviar('Creá los nodos “Eje” y “Rotación”');
 assert.equal(idea.hidden,false);
 assert.equal(doc.body.hijos.length,0,'el pedido literal de dos nodos tampoco abre un diálogo');
 assert.equal(boton.textContent,'Agregar 2 nodos');
 idea.querySelector('.tu-omitir').onclick();
 assert.deepEqual(p,salvo);assert.equal(pedidos.length,4);
 doc.querySelector('#tu-reiniciar').onclick();
 await esperar(()=>texto()===respuestas[4]);
 assert.equal(JSON.parse(pedidos[4].contexto).sesion,undefined);
 assert.deepEqual(JSON.parse(pedidos[4].contexto).dialogo,[]);
 const guardar=el('guardar-pregunta');
 assert.equal(guardar.hidden,false);
 const fijar=guardar.onclick;
 fijar();fijar();
 assert.equal(guardar.hidden,true);
 assert.equal(aplicados,2);
 assert.equal(p.nodes.at(-1).title,respuestas[4]);
 assert.equal(p.nodes.at(-1).parent,rama.id);
 assert.ok(!p.nodes.at(-1).note);
 assert.equal(pedidos.length,5);
 assert.equal(doc.body.hijos.length,0);
 tutor.ligar(false,true);
 tutor.ligar(true,false);
 await esperar(()=>!!texto()&&!tutor.ocupacao());
 enviar('Hacé los nodos Norte, Sur y Este');
 assert.equal(boton.textContent,'Agregar 3 nodos');
 doc.querySelector('#source-choice').dispatchEvent(new Event('change'));
 await pausa(65);
 assert.equal(idea.hidden,false);
 assert.ok(tutor.ocupacao());
 assert.equal(aplicados,2);
 tutor.ligar(false,true);
});

async function conGuiaIntestinal(t,pages,prueba){
 const {doc,board}=entorno(t);
 doc.querySelector('#tu-proativo').checked=doc.querySelector('#tu-auto').checked=false;
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const p=mapaLibre('Ascaris'),antes=structuredClone(p),consultas=[];
 const guia={id:'study-intestinales',title:'Intestinales',pages};
 let respuesta;
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  consultas.push(JSON.parse(JSON.parse(opt.body).contexto));
  return new Response(JSON.stringify({texto:respuesta})+'\n');
 });
 const tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>p.nodes[0],
  vista:()=>({graph:{map:new Map()}}),docs:titulo=>vincular([guia],titulo).fontes,
  conectado:()=>true,permitido:()=>true,notify(){}});
 const el=k=>board.caixa.querySelector('.tu-'+k);
 async function esperar(listo){
  for(let i=0;i<200&&!listo();i++)await pausa(10);
  assert.ok(listo(),el('resumo').querySelector('span').textContent);
 }
 async function preguntar(texto,esperados,frase){
  const i=consultas.length,paginas=Object.keys(esperados).map(Number);
  respuesta='CITA='+JSON.stringify(paginas.map(n=>pages[n-1]))+'\n'+frase;
  el('responder').onclick();
  el('tentativa').querySelector('input').value=texto;
  el('tentativa').onsubmit({preventDefault(){}});
  await esperar(()=>consultas.length>i&&!tutor.ocupacao());
  const {fuente,extracto,fragmentos=[]}=consultas[i];
  const pasajes=[{...fuente,extracto},...fragmentos];
  assert.deepEqual(pasajes.map(x=>x.pagina).sort((a,b)=>a-b),paginas);
  for(const x of pasajes){
   assert.equal(x.extracto,pages[x.pagina-1]);
   assert.equal(x.tema,esperados[x.pagina]);
  }
  assert.equal(el('resumo').querySelector('span').textContent,frase);
  assert.equal(consultas.length,i+1,'una sola llamada por mensaje');
 }
 tutor.ligar(true,true);
 try{
  await esperar(()=>tutor.capturar()?.ligado&&!tutor.ocupacao());
  await prueba(preguntar,el);
  assert.deepEqual(p,antes);
 }finally{tutor.ligar(false,true)}
}

test('el Tutor compara dos capítulos del mismo PDF y sigue con Giardia sin arrastrar Ascaris',async t=>{
 const pages=[];
 pages[1]='Ascaris lumbricoides. La transmisión se representa con el símbolo azul en el ejemplo.';
 pages[16]='Giardia intestinalis. El esquema del ciclo señala cómo se transmite. La transmisión lleva el símbolo verde.';
 pages[21]='Otro capítulo. La transmisión se representa con el símbolo rojo en este esquema.';
 await conGuiaIntestinal(t,pages,async(preguntar,el)=>{
  const giardia={17:'Giardia intestinalis'};
  await preguntar('¿Qué diferencia hay entre Ascaris y Giardia en su transmisión?',
   {2:'Ascaris lumbricoides',...giardia},'El esquema compara los símbolos azul y verde.');
  el('pdf').onclick();
  assert.match(el('fonte').querySelector('p').textContent,/símbolo azul/);
  el('fonte').querySelector('.otra-fuente').onclick();
  assert.match(el('fonte').querySelector('p').textContent,/símbolo verde/);
  await preguntar('¿Cómo es el ciclo de Giardia?',giardia,'El ciclo está señalado en verde.');
  await preguntar('¿Y cómo se transmite?',giardia,'La transmisión usa el símbolo verde.');
 });
});

test('el Tutor reserva un pasaje por agente en una consulta de tres temas y descarta la lista general',async t=>{
 const pages=[];
 pages[0]='Parásitos intestinales. Lista general de temas. Ascaris lumbricoides, Strongyloides stercoralis, Necator americanus.';
 pages[2]='Ascaris lumbricoides. El recuadro azul reúne las palabras «huevo infectante», «larva», «L2» y «L3».';
 pages[8]='Necator americanus. El recuadro violeta contiene las etiquetas «forma infectante» y «larva filariforme».';
 pages[10]='Strongyloides stercoralis. El recuadro verde contiene las etiquetas «forma infectante» y «larva filariforme».';
 await conGuiaIntestinal(t,pages,preguntar=>preguntar(
  '¿El huevo infectante de Ascaris contiene una larva L2 o L3? ¿La forma infectante de Strongyloides y Necator es la larva filariforme?',
  {3:'Ascaris lumbricoides',9:'Necator americanus',11:'Strongyloides stercoralis'},
  'Las etiquetas están en los recuadros azul, verde y violeta.'));
});

async function centro(t){
 const {doc,board}=entorno(t);
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const p=mapaLibre('Chagas'),raiz=p.nodes[0];
 makeNode(p,raiz,'Es un organismo protozoario');
 const datos=new Map();
 const local={getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)};
 globalThis.localStorage=window.localStorage=local;
 doc.querySelector('#tu-hover').checked=true;
 t.after(()=>{delete globalThis.localStorage});
 t.mock.timers.enable({apis:['setTimeout','Date'],now:10000});
 t.mock.method(performance,'now',()=>Date.now());
 const avanzar=async ms=>{t.mock.timers.tick(ms);await pausa(0)};
 const nodo=Object.assign(new Elemento(),{isConnected:true,dataset:{id:raiz.id},
  closest:s=>s.startsWith('.node')?nodo:null,
  getBoundingClientRect:()=>({left:100,right:200,top:120,bottom:160})});
 board.contains=e=>e===nodo;
 board.getBoundingClientRect=()=>({left:0,right:340,top:0,bottom:420,width:340,height:420});
 const boton=doc.querySelector('#tu-chamar');
 Object.assign(boton,{dataset:{},offsetWidth:32,contains:e=>e===boton,style:{setProperty(){}}});
 function emitir(tipo){
  const e=Object.assign(new Event(tipo),{pointerType:'mouse',pointerId:1,clientX:150,clientY:140});
  Object.defineProperty(e,'target',{value:nodo});
  board.dispatchEvent(e);
  return e;
 }
 const tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>raiz,vista:()=>({graph:{map:new Map([[raiz.id,{el:nodo}]])}}),
  ...conPDF('Chagas. El agente es un protozoario. Trypanosoma cruzi tiene distintas formas durante su ciclo.'),permitido:()=>true,notify(){}});
 const texto=()=>board.caixa.querySelector('.tu-resumo').querySelector('span').textContent;
 function clic(){
  emitir('pointerdown');
  if(!tutor.consumiu(emitir('pointerup')))tutor.focar(raiz.id);
 }
 return {p,raiz,tutor,local,emitir,clic,texto,avanzar};
}

test('volver al centro busca el parcial pendiente una sola vez por gesto, sin responder por el alumno',async t=>{
 const {p,raiz,tutor,local,emitir,clic,texto,avanzar}=await centro(t);
 const antes=structuredClone(p);
 const preguntas=filtrarPreguntas(await cargarPreguntas(),{tema:'chagas',origen:'parcial'});
 const formas=preguntas.find(q=>q.pregunta.startsWith('¿Qué formas de Trypanosoma cruzi'));
 const inmune=preguntas.find(q=>q.pregunta.includes('cuatro hipótesis inmunitarias'));
 const repaso=registroParciales(local),ronda=repaso.abrir(p.id,{tema:'chagas',preguntas});
 for(const q of preguntas)if(q!==inmune){
  ronda.priorizar(q.id);
  assert.ok(ronda.contestar(q.id));
 }
 ronda.pausar();
 const progreso=repaso.leer(p.id,'chagas');
 assert.deepEqual(progreso.cola,[inmune.id]);

 // Se reabre la pregunta que estaba a la vista al guardar, en «Mapa completo».
 tutor.ligar(true,false,{no:raiz.id,q:formas.id,vez:0,usadas:[formas.id],hover:true,geral:true,ordem:'todos',
  conversa:{pergunta:formas.pregunta,perguntaVisivel:formas.pregunta,exibido:formas.pregunta,rotulo:'Pregunta',falas:[]}});
 await avanzar(0);
 assert.equal(texto(),formas.pregunta);
 emitir('pointerover');
 await avanzar(999);
 assert.equal(texto(),formas.pregunta);
 await avanzar(1);
 assert.equal(tutor.capturar()?.q,inmune.id);
 assert.match(texto(),/inmun/i);
 const segunda=texto();
 clic();
 await avanzar(250);
 assert.equal(texto(),segunda,'el clic que sigue al hover no salta otra pregunta');
 emitir('pointerout');
 await avanzar(1200);
 clic();
 await avanzar(250);
 assert.match(texto(),/\S/);
 assert.ok(![formas.pregunta,segunda].includes(texto()),'un clic independiente debe avanzar');
 assert.deepEqual(repaso.leer(p.id,'chagas'),progreso);
 assert.equal(memoriaMapa(local,null).respondidos(p).size,0);
 assert.deepEqual(p,antes);
 tutor.ligar(false,true);
});

test('la pregunta que tarda en llegar no reemplaza la que se pidió después en el centro',async t=>{
 const {tutor,emitir,texto,avanzar}=await centro(t);
 await cargarPreguntas();
 let soltar,primera;
 const espera=new Promise(resolve=>soltar=resolve);
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  if(!primera){primera=opt.signal;await espera}
  const respuesta=opt.signal===primera?'¿Cuál era la pregunta anterior?':texto();
  return new Response(JSON.stringify({texto:conCita(respuesta,JSON.parse(JSON.parse(opt.body).contexto))})+'\n');
 });
 tutor.ligar(true,true);
 await avanzar(100);
 const inicial=texto();
 assert.ok(inicial&&primera&&!primera.aborted);
 emitir('pointerover');
 await avanzar(1000);
 assert.equal(primera.aborted,true);
 const nueva=texto();
 assert.ok(nueva&&nueva!==inicial);
 soltar();
 await avanzar(10);
 assert.equal(texto(),nueva);
 tutor.ligar(false,true);
});
