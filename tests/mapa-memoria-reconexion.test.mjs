import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre} from '../dist/mapa-modelo.js';
import {PRIVATE} from '../dist/mapa-revisao.js';

class Elemento{
 addEventListener(){} removeEventListener(){}
 value='';textContent='';hidden=true;dataset={};style={setProperty(){}};
 classList={add(){},remove(){},toggle(){},contains:()=>false};
 children=[];options=[];parentElement=this;
 setAttribute(){} after(){} append(...v){this.children.push(...v)}
 replaceChildren(...v){this.options=this.children=v}
 add(v){this.options.push(v)}
 querySelector(){return new Elemento()}
 querySelectorAll(){return []}
 getBoundingClientRect(){return {width:1200,height:720}}
}
const controles=new Map();
const el=s=>{
 if(!controles.has(s))controles.set(s,new Elemento());
 return controles.get(s);
};
globalThis.document={addEventListener(){},querySelector:el,querySelectorAll:()=>[],createElement:()=>new Elemento(),body:new Elemento()};
globalThis.window=new EventTarget();
globalThis.cancelAnimationFrame=()=>{};
globalThis.ResizeObserver=class {observe(){}};
globalThis.matchMedia=()=>({matches:false});
globalThis.Option=class {constructor(text,value){this.text=text;this.value=value}};
const {memoria}=await import('../dist/mapa-memoria.js');
const turno=()=>new Promise(resolve=>setImmediate(resolve));
const ficha={id:'apunte-respiratorio',title:'Virus respiratorios',pages:['Texto inicial.','']};
const otro={id:'study-intestinales',title:'Intestinales',pages:['Otro apunte.']};
const personal={id:'local',title:'Personal',pages:['Mi apunte.']};

// El acervo vuelve a enviar el mismo lote si la transacción aún no terminó.
// La prueba decide cuándo IndexedDB confirma o aborta cada escritura.
async function abrir(anteriores=[],desdeAcervo=false){
 const respuestas=[],escrituras=[];
 const privado={postMessage:(dato,origen)=>{assert.equal(origen,PRIVATE);respuestas.push(dato)}};
 globalThis.window=Object.assign(new EventTarget(),{open:()=>privado,opener:desdeAcervo?privado:null});
 globalThis.indexedDB={open(){
  const solicitud={};
  queueMicrotask(()=>{
   const tx={objectStore:()=>({
    get:()=>{queueMicrotask(()=>tx.oncomplete());return {result:anteriores.length?anteriores:undefined}},
    put:(docs,key)=>{assert.equal(key,'indice');escrituras.push({docs,tx});return {}}
   })};
   solicitud.result={transaction:()=>tx,close(){}};
   solicitud.onsuccess();
  });
  return solicitud;
 }};
 el('#recall').hidden=true;
 const p=mapaLibre('Virus respiratorios');
 const m=memoria({page:()=>p,selected:()=>null,notify(){},fit(){},escape:s=>s});
 await m.fontesProntas;
 if(!desdeAcervo)el('#connect').onclick();
 function enviar(docs,envio,origin=PRIVATE,source=privado){
  const data=structuredClone({type:'atlas-fontes-v1',docs,envio});
  window.dispatchEvent(Object.assign(new Event('message'),{data,source,origin}));
  return turno();
 }
 return {m,enviar,respuestas,escrituras};
}

test('una ventana puede actualizar el mismo PDF y agregar otros sin perder el índice ni la selección',async()=>{
 const {m,enviar,respuestas,escrituras}=await abrir([personal]);
 await enviar([ficha],'primero');
 await enviar([ficha],'primero');
 assert.equal(escrituras.length,1);
 assert.deepEqual(respuestas,[]);
 escrituras[0].tx.oncomplete();await turno();
 assert.deepEqual(respuestas,[{type:'atlas-fontes-ok',envio:'primero',guardado:true}]);
 await enviar([ficha],'primero');
 assert.equal(escrituras.length,1);
 assert.deepEqual(respuestas[1],respuestas[0]);
 el('#source-choice').value='1';
 assert.equal(m.fontesTutor('Influenza',true)[0].pages[0],'Texto inicial.');
 const corregido={...ficha,pages:['Texto actualizado.','']};
 await enviar([corregido,otro],'segundo');
 assert.equal(escrituras.length,2);
 assert.deepEqual(escrituras[1].docs.map(d=>d.id),[personal.id,ficha.id,otro.id]);
 assert.equal(m.acervoGuia().manual,true);
 assert.deepEqual(m.acervoGuia().docs.map(d=>d.id),[ficha.id]);
 assert.equal(m.fontesTutor('Influenza',true)[0].pages[0],'Texto actualizado.');
 escrituras[1].tx.oncomplete();await turno();
 assert.deepEqual(respuestas.at(-1),{type:'atlas-fontes-ok',envio:'segundo',guardado:true});
 const reabierto=await abrir(escrituras[1].docs);
 assert.equal(reabierto.m.acervoGuia().docs.length,3);
 assert.equal(reabierto.m.fontesTutor('Influenza')[0].pages[0],'Texto actualizado.');
});

test('con el protocolo anterior distingue un reintento de un cambio de texto desde el mismo opener',async()=>{
 const {enviar,escrituras,respuestas}=await abrir([],true);
 await enviar([ficha]);
 await enviar([ficha]);
 assert.equal(escrituras.length,1);
 await enviar([{...ficha,pages:['Texto corregido.']}]);
 assert.equal(escrituras.length,2);
 escrituras[0].tx.oncomplete();await turno();
 assert.deepEqual(respuestas,[]);
 escrituras[1].tx.oncomplete();await turno();
 assert.deepEqual(respuestas,[{type:'atlas-fontes-ok',guardado:true}]);
 assert.equal(escrituras[1].docs[0].pages[0],'Texto corregido.');
});

test('rechaza ventanas ajenas, orígenes incorrectos y documentos sin texto antes de confirmar',async()=>{
 const {m,enviar,respuestas,escrituras}=await abrir([ficha]);
 await enviar([otro],'a','https://example.org');
 await enviar([otro],'b',PRIVATE,{postMessage:()=>assert.fail('ventana ajena')});
 await enviar([{...ficha,pages:[' ','']}],'c');
 assert.equal(escrituras.length,0);
 assert.deepEqual(respuestas,[]);
 assert.deepEqual(m.acervoGuia().docs.map(d=>d.id),[ficha.id]);
 assert.equal(m.acervoGuia().docs[0].pages[0],'Texto inicial.');
});

test('si falla el guardado informa que la copia está en la pestaña y permite reintentar',async()=>{
 const {m,enviar,respuestas,escrituras}=await abrir();
 await enviar([ficha],'primero');
 escrituras[0].tx.onabort();await turno();
 assert.equal(m.conectado(),true);
 assert.match(el('#doc-status').textContent,/apenas nesta aba/);
 assert.deepEqual(respuestas,[{type:'atlas-fontes-ok',envio:'primero',guardado:false}]);
 await enviar([ficha],'segundo');
 escrituras[1].tx.oncomplete();await turno();
 assert.deepEqual(respuestas.at(-1),{type:'atlas-fontes-ok',envio:'segundo',guardado:true});
});
