import {conPDF,conCita} from './tutor-pdf-fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as pausa} from 'node:timers/promises';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';

class Elemento extends EventTarget{
 partes=new Map();hijos=[];style={};value='';dataset={};
 clases=new Set();
 classList={add:k=>this.clases.add(k),remove:k=>this.clases.delete(k),
  toggle:(k,v)=>v?this.clases.add(k):this.clases.delete(k),contains:k=>this.clases.has(k)};
 querySelector(k){
  if(k==='dialog[open]'||k==='.ma-menu:not([hidden])')return null;
  if(!this.partes.has(k))this.partes.set(k,new Elemento());
  return this.partes.get(k);
 }
 after(fio,caixa){this.caixa=caixa;this.anexo=fio}
 setAttribute(k,v){this[k]=v}
 removeAttribute(k){delete this[k]}
 replaceChildren(...els){this.hijos=els}
 append(...els){this.hijos.push(...els)}
 getBoundingClientRect(){
  const left=parseFloat(this.style.left)||0,top=parseFloat(this.style.top)||0;
  return {left,top,right:left+this.offsetWidth,bottom:top+this.offsetHeight};
 }
 focus(){}
}

test('Enter deja una propuesta junto a la respuesta escrita en la rama pedida. Solo el botón de confirmación la incorpora',async t=>{
 const doc=new Elemento(),board=new Elemento(),editor=doc.querySelector('#map-title-editor');
 let cuadro,tutor;
 t.after(()=>tutor?.ligar(false,true));
 const globales={document:doc,window:Object.assign(new EventTarget(),{location:{origin:'http://127.0.0.1:47831'}}),
  requestAnimationFrame:fn=>{cuadro=fn;return 1},ResizeObserver:class {observe(){}},MutationObserver:class {observe(){} disconnect(){}}};
 for(const [k,v] of Object.entries(globales)){
  const previo=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:v,configurable:true});
  t.after(()=>previo?Object.defineProperty(globalThis,k,previo):delete globalThis[k]);
 }
 const dialogos=[];
 doc.createElement=tag=>{
  const el=new Elemento();
  if(tag==='dialog')dialogos.push(el);
  return el;
 };
 doc.createElementNS=()=>new Elemento();
 editor.hidden=true;
 doc.querySelector('#tu-proativo').checked=doc.querySelector('#tu-auto').checked=true;
 const {tutorMapa}=await import('../dist/mapa-tutor.js');
 await cargarPreguntas();
 const p=mapaLibre('Dengue'),rama=makeNode(p,p.nodes[0],'Diagnóstico');
 let elegido=makeNode(p,p.nodes[0],'Morfología'),aplicados=0;
 const etiquetas=['Antígeno','¿Qué detecta la prueba de NS1?'];
 const respuestas=['¿Qué forma tiene?','¿Qué antígeno recordarías para el diagnóstico?','¡Correcto!\nNODOS='+JSON.stringify(etiquetas)];
 const consultas=[];
 t.mock.method(globalThis,'fetch',async(url,opt)=>{
  if(url==='/plan/estado')return Response.json({active:'prueba',enabled:true});
  if(url==='/plan/modelos')return Response.json({models:[{slug:'modelo'}]});
  assert.equal(url,'/plan/responder');
  const datos=JSON.parse(JSON.parse(opt.body).contexto);
  const texto=conCita(respuestas[consultas.length],datos);
  consultas.push(datos);
  return new Response(JSON.stringify({texto})+'\n');
 });
 const esperar=async fn=>{for(let i=0;i<250&&!fn();i++)await pausa(10);assert.ok(fn())};
 const w=1100,h=750;
 Object.assign(board,{clientWidth:w,clientHeight:h,offsetWidth:w,offsetHeight:h});
 function vista(){
  const l=board.clientWidth/2-45;
  const el=Object.assign(new Elemento(),{isConnected:true,offsetHeight:40,offsetWidth:90,style:{left:l+'px',top:'350px'}});
  const punto={n:elegido,el,box:{l,r:l+90,t:350,b:390}};
  return {graph:{map:new Map([[elegido.id,punto]]),visible:[punto]},view:{x:0,y:0,z:1},frame:{w,top:40,bottom:50,cy:h/2}};
 }
 tutor=tutorMapa({board,autorizar:async()=>true,page:()=>p,selecionado:()=>elegido,vista,
  ...conPDF('Dengue. Morfología del virus con envoltura. Diagnóstico por detección del antígeno NS1.'),permitido:()=>true,notify(){},
  editar(plano){aplicarEdicaoTutor(p,plano);aplicados++;tutor.atualizar()}});
 const caja=board.caixa,el=k=>caja.querySelector('.tu-'+k),idea=el('idea');
 Object.assign(caja,{offsetWidth:226,offsetHeight:255,scrollHeight:253});
 board.anexo.firstElementChild=new Elemento();
 board.anexo.lastElementChild=new Elemento();
 tutor.ligar(true,true);
 await esperar(()=>consultas.length===1&&!tutor.ocupacao());
 el('responder').onclick();
 el('tentativa').querySelector('input').value='Preguntame sobre el diagnóstico de dengue';
 el('tentativa').onsubmit({preventDefault(){}});
 await esperar(()=>consultas.length===2&&!tutor.ocupacao());
 assert.equal(tutor.capturar().no,rama.id);
 assert.equal(tutor.capturar().pedidoFoco.eje,'diagnostico');
 // Enter confirma el hijo que escribió el alumno y abre un borrador vacío para seguir.
 elegido=makeNode(p,rama,'NS1');
 const antes=structuredClone(p);
 tutor.atualizar();
 editor.hidden=false;editor.value='';
 editor.dispatchEvent(new Event('focus'));
 await esperar(()=>consultas.length===3&&!tutor.ocupacao());
 assert.equal(consultas[2].ultimo,'NS1');
 assert.deepEqual(consultas[2].dialogo.at(-1),['Vos','NS1']);
 assert.equal(tutor.capturar().no,elegido.id);
 assert.equal(el('resumo').querySelector('span').textContent,'¡Correcto!');
 cuadro();
 assert.equal(idea.hidden,false);
 assert.equal(caja.anexo.hidden,false,'en una pantalla amplia se proyecta el par en el mapa');
 // En celular el editor vacío tampoco debe minimizar la sugerencia.
 board.clientWidth=board.offsetWidth=380;
 tutor.posicionar();cuadro();
 assert.equal(caja.style.visibility,'visible');
 assert.equal(caja.classList.contains('tu-sinal'),false);
 const arbol=idea.querySelector('.tu-arbol');
 assert.ok(!caja.anexo.hidden||!arbol.hidden,'la vista previa se ve aunque el siguiente campo esté vacío');
 const visibles=arbol.hidden?caja.anexo:arbol;
 const borradores=visibles.hijos.filter(n=>n.onclick);
 assert.deepEqual(borradores.map(b=>b.querySelector('span').textContent),etiquetas);
 assert.equal(typeof idea.querySelector('.tu-omitir').onclick,'function');
 assert.deepEqual(p,antes);
 // Al tocar fuera del editor, el mapa cierra el campo vacío antes del clic.
 editor.hidden=true;editor.dispatchEvent(new Event('blur'));
 borradores[0].onclick();
 assert.equal(borradores[0]['aria-pressed'],'false');
 assert.equal(aplicados,0);
 assert.deepEqual(p,antes);
 borradores[0].onclick();
 assert.equal(borradores[0]['aria-pressed'],'true');
 const confirmar=idea.querySelector('.tu-incorporar').onclick;
 confirmar();confirmar();
 assert.equal(aplicados,1);
 assert.equal(p.nodes.length,antes.nodes.length+2);
 assert.equal(p.nodes.filter(n=>n.title==='NS1').length,1);
 assert.deepEqual(p.nodes.filter(n=>n.parent===elegido.id).map(n=>n.title),etiquetas);
 assert.equal(idea.hidden,true);
 assert.equal(dialogos.length,0);
 assert.equal(consultas.length,3);
});
