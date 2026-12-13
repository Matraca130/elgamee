import {registrarErrorTutor} from '../dist/mapa-tutor-errores.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';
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

test('uma única consulta traz a correção e os títulos. A prévia e a volta ao ramo não disparam outra consulta',{timeout:9000},async t=>{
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
 const p=mapaLibre('Astronomía'),rama=makeNode(p,p.nodes[0],'Tierra'),otra=makeNode(p,rama,'Geografía');
 const antes=structuredClone(p),pedidos=[];
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 const {aplicarEdicaoTutor}=await import('../dist/mapa-tutor-edicao.js');
 let elegir=rama,aplicados=0,liberar;
 const espera=new Promise(r=>liberar=r);
 const respuestas=['¿Cuál es su satélite natural?','Es la Luna.\nNODOS=["Luna","Satélite natural","Tierra"]\nEVALUACION={"estado":"incorrecta","falta":"Confundiste un planeta con un satélite."}','¿Cómo se representa la superficie?','La Luna gira alrededor de la Tierra.','¿Qué sabés de la Tierra?'];
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  const i=pedidos.push(JSON.parse(opt.body))-1;
  if(i===1)await espera;
  return new Response(JSON.stringify({texto:respuestas[i]})+'\n');
 });
 const esperar=async fn=>{for(let i=0;i<160&&!fn();i++)await pausa(15);assert.ok(fn())};
 let abierta;
 const tutor=tutorMapa({board,guardarError:dato=>registrarErrorTutor(p,dato),abrirErrores:id=>abierta=id,autorizar:async()=>true,page:()=>p,selecionado:()=>elegir,vista:()=>({graph:{map:new Map()}}),
  docs:()=>[],conectado:()=>false,permitido:()=>true,notify(){},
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
