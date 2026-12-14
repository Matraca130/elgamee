import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre} from '../dist/mapa-modelo.js';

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
const control=s=>{
 if(!controles.has(s))controles.set(s,new Elemento());
 return controles.get(s);
};
globalThis.document={addEventListener(){},querySelector:control,querySelectorAll:()=>[],createElement:()=>new Elemento(),body:new Elemento()};
globalThis.window=new EventTarget();
globalThis.cancelAnimationFrame=()=>{};
globalThis.ResizeObserver=class {observe(){}};
globalThis.matchMedia=()=>({matches:false});
globalThis.Option=class {constructor(text,value){this.text=text;this.value=value}};
const {memoria}=await import('../dist/mapa-memoria.js');

function iniciar(){
 globalThis.window=new EventTarget();
 control('#recall').hidden=true;
 const entradas=[];
 const p=mapaLibre('Chagas');
 globalThis.indexedDB={open:()=>{const open={};entradas.push(open);return open}};
 const m=memoria({page:()=>p,selected:()=>null,notify(){},fit(){},escape:s=>s});
 return {m,entradas,p};
}

function completar(open,docs){
 let guardados;
 const tx={objectStore:()=>({get:()=>({result:docs}),put:lote=>{guardados=lote;return {}}})};
 open.result={transaction:()=>tx,close(){}};
 open.onsuccess();tx.oncomplete();
 return guardados;
}
const modulo={id:'modulo-8-inmunoprofilaxis',title:'Inmunoprofilaxis',pages:['Componentes de las vacunas.']};
const guia={id:'gp-cursada',title:'Guía',pages:Array(280).fill('')};
guia.pages[266]='Chagas';
guia.pages[276]='Toxoplasma';
const propio={id:'apunte-propio',title:'Apunte',pages:['Texto elegido manualmente.']};
const importar=docs=>control('#json-in').onchange({target:{files:[{text:async()=>JSON.stringify({type:'atlas-fontes-v1',docs})}]}});

const turno=()=>new Promise(resolve=>setImmediate(resolve));

test('El tutor espera el acervo, filtra el curso y permite elegir otro PDF sin perder los capítulos conocidos',async()=>{
 const {m,entradas}=iniciar();
 let listo=false;
 m.fontesProntas.then(()=>listo=true);
 await turno();
 assert.equal(listo,false);
 completar(entradas[0],[guia,modulo,propio]);
 await m.fontesProntas;
 assert.equal(m.conectado(),true);
 assert.deepEqual(m.fontesTutor('Inmunoprofilaxis').map(d=>d.id),[modulo.id]);
 assert.deepEqual(m.fontesTutor('Chagas').map(d=>d.id),[guia.id]);
 control('#source-choice').value='2';
 assert.deepEqual(m.fontesTutor('Vacunas').map(d=>d.id),[propio.id]);
 control('#source-choice').value='0';
 const [g]=m.fontesTutor('Chagas');
 assert.equal(g.pages[266],'Chagas');
 assert.equal(g.pages[276],undefined);
 control('#source-choice').value='*';
 assert.equal(m.fontesTutor('Chagas').length,3);
 assert.equal(m.fontesTutor('Chagas')[0].pages[276],undefined);
});

test('El tutor queda disponible aunque falle la apertura o la transacción de IndexedDB',async()=>{
 const primero=iniciar();
 primero.entradas[0].onerror();
 await primero.m.fontesProntas;
 assert.equal(primero.m.conectado(),false);
 const {m,entradas}=iniciar();
 entradas[0].result={transaction(){throw Error('sin acceso')},close(){}};
 entradas[0].onsuccess();
 await m.fontesProntas;
 assert.equal(m.conectado(),false);
 await importar([modulo]);
 assert.equal(m.fontesTutor('Vacunas')[0].id,modulo.id);
});

test('Una apertura bloqueada libera al tutor y aún acepta el índice tardío',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const {m,entradas}=iniciar();
 t.mock.timers.tick(2001);
 await m.fontesProntas;
 assert.equal(m.conectado(),false);
 completar(entradas[0],[modulo]);
 await turno();
 assert.equal(m.fontesTutor('Vacunas')[0].id,modulo.id);
});

test('La importación durante la carga conserva la selección y guarda el acervo combinado con la copia más reciente',async()=>{
 const {m,entradas}=iniciar();
 const primero=importar([modulo,propio]);
 await turno();
 assert.equal(m.conectado(),true);
 assert.equal(entradas.length,1);
 control('#source-choice').value='1';
 const lote=importar([{...modulo,pages:['Nueva versión.']}]);
 await turno();
 completar(entradas[0],[guia,modulo]);
 await m.fontesProntas;
 await turno();
 assert.deepEqual(m.fontesTutor('Vacunas').map(d=>d.id),[propio.id]);
 assert.equal(entradas.length,2);
 const guardados=completar(entradas[1]);
 await Promise.all([primero,lote]);
 assert.deepEqual(guardados.map(d=>d.id),[guia.id,modulo.id,propio.id]);
 assert.deepEqual(guardados[1].pages,['Nueva versión.']);
});


test('la Guía puede explorar todos los PDF en automático y solo el elegido en manual',async()=>{
 const {m,entradas}=iniciar();
 completar(entradas[0],[guia,modulo,propio]);
 await m.fontesProntas;
 assert.deepEqual(m.acervoGuia().docs.map(d=>d.id),[guia.id,modulo.id,propio.id]);
 assert.equal(m.acervoGuia().manual,false);
 control('#source-choice').value='1';
 assert.equal(m.acervoGuia().manual,true);
 assert.deepEqual(m.acervoGuia().docs.map(d=>d.id),[modulo.id]);
 control('#source-choice').value='*';
 assert.equal(m.acervoGuia().manual,false);
 assert.equal(m.acervoGuia().docs.length,3);
});
