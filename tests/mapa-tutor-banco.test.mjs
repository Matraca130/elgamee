import assert from 'node:assert/strict';
import test from 'node:test';
import {bancoTutor} from '../dist/mapa-tutor-banco.js';
import {cargarPreguntas,filtrarPreguntas,secciones,temaSolicitado} from '../dist/mapa-preguntas-indice.js';
import {personajes} from '../dist/mapa-estudio.js';

const banco=await cargarPreguntas();
const temas=new Set(secciones.flatMap(([,ids])=>ids));
const ids=lista=>lista.map(q=>q.id);
const fallar=()=>{throw Error('Sin conexión')};
function memoria(){
 const datos=new Map();
 return {datos,getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v)};
}

test('el tutor obtiene exactamente las consignas de Solo parciales en cada tema y cada forma del personaje',async()=>{
 const historicas=new Set(),fragmentos=new Set();
 for(const tema of temas){
  const r=await bancoTutor(tema,{almacen:null});
  const esperadas=filtrarPreguntas(banco,{tema,origen:'parcial'});
  assert.equal(r.fuente,'indice',tema);
  assert.ok(r.preguntas.length,tema);
  assert.deepEqual(ids(r.historicas),ids(esperadas),tema);
  assert.deepEqual(ids(r.preguntas),ids(esperadas.length?esperadas:filtrarPreguntas(banco,{tema})),tema);
  assert.equal(new Set(ids(r.preguntas)).size,r.preguntas.length,tema);
  assert.ok(r.practica.every(q=>!q.parcial));
  for(const [i,q] of r.historicas.entries()){
   assert.equal(q.pregunta,esperadas[i].pregunta);
   assert.deepEqual(q.refs,esperadas[i].refs);
   assert.equal(q.afin,esperadas[i].afines.includes(tema));
   historicas.add(q.id);
   if(q.incompleta)fragmentos.add(q.id);
  }
 }
 assert.deepEqual(historicas,new Set(ids(banco.filter(q=>q.parcial))));
 assert.deepEqual(fragmentos,new Set(ids(banco.filter(q=>q.parcial&&q.pregunta.endsWith('[incompleta]')))));
 for(const id of personajes.keys()){
  const tema=temaSolicitado(id);
  assert.ok(temas.has(tema));
  assert.equal((await bancoTutor(id,{almacen:null})).tema,tema);
 }
});

test('mantiene agrupaciones, varias fuentes y consignas afines sin atribuir un simulacro al parcial',async()=>{
 const taenia=await bancoTutor('taenia');
 const grupo=taenia.preguntas.find(q=>q.id==='grupo-cestodos');
 assert.equal(grupo.refs.p24,'3');
 assert.ok(grupo.refs['Agrupación']);
 assert.ok((await bancoTutor('hidatidosis')).preguntas.some(q=>q.id===grupo.id));
 assert.ok(!(await bancoTutor('trichinella')).preguntas.some(q=>q.id===grupo.id));
 assert.ok((await bancoTutor('virus-laguna-negra')).preguntas.every(q=>q.afin));
 const hepatitis=await bancoTutor('hepatitis-d');
 assert.equal(hepatitis.historicas.length,0);
 assert.ok(hepatitis.preguntas.length&&hepatitis.preguntas.every(q=>!q.parcial&&q.practica));
 assert.ok(!banco.some(q=>'afin' in q||'incompleta' in q));
});

test('si no se abre el índice, reconstruye todas las relaciones históricas desde los documentos y las guarda',async()=>{
 const almacen=memoria();
 for(const tema of temas){
  const r=await bancoTutor(tema,{cargar:fallar,almacen:null});
  assert.equal(r.fuente,'reconstruido',tema);
  const originales=filtrarPreguntas(banco,{tema,origen:'parcial'});
  assert.deepEqual(ids(r.historicas),ids(originales),tema);
  for(const [i,q] of r.historicas.entries())assert.deepEqual(q.refs,originales[i].refs);
 }
 const r=await bancoTutor('naegleria',{cargar:()=>[],almacen});
 assert.equal(r.fuente,'reconstruido');
 assert.ok(r.guardado&&r.preguntas.some(q=>q.id==='grupo-libres'));
 const sinRed=await bancoTutor('chagas',{cargar:fallar,rearmar:fallar,almacen});
 assert.equal(sinRed.fuente,'local');
 assert.deepEqual(ids(sinRed.preguntas),ids(filtrarPreguntas(banco,{tema:'chagas',origen:'parcial'})));
});

test('la copia permite repasar otro tema sin red, conserva opciones y se actualiza cuando vuelve el banco',async()=>{
 const almacen=memoria();
 assert.ok((await bancoTutor('chagas',{almacen})).guardado);
 assert.equal(almacen.datos.size,1);
 const sinRed={almacen,cargar:fallar,rearmar:fallar};
 for(const tema of ['chikungunya','diagnostico','vih','vacunas','naegleria','hepatitis-d']){
  const r=await bancoTutor(tema,sinRed);
  const normal=await bancoTutor(tema,{almacen:null});
  assert.equal(r.fuente,'local',tema);
  assert.deepEqual(ids(r.preguntas),ids(normal.preguntas),tema);
  for(const [i,q] of r.preguntas.entries()){
   assert.deepEqual(q.opciones,normal.preguntas[i].opciones);
   assert.deepEqual(q.refs,normal.preguntas[i].refs);
  }
 }
 const primera=(await bancoTutor('chagas',sinRed)).preguntas[0];
 const nueva={...primera,id:'otra-id',pregunta:'Consigna añadida a la colección'};
 const actual=await bancoTutor('chagas',{almacen,cargar:()=>[...banco,nueva]});
 assert.ok(actual.preguntas.some(q=>q.id===nueva.id));
 assert.deepEqual(ids((await bancoTutor('chagas',sinRed)).preguntas),ids(actual.preguntas));
});

test('un tema ambiguo, el almacenamiento denegado o una copia dañada no producen un repaso ficticio',async()=>{
 const sinDatos={cargar:fallar,rearmar:fallar};
 for(const tema of ['','Tema sin ficha','__proto__','constructor','-']){
  const r=await bancoTutor(tema);
  assert.equal(r.fuente,'sin-datos');
  assert.deepEqual(r.preguntas,[]);
 }
 const bloqueado={getItem:fallar,setItem:fallar};
 const r=await bancoTutor('dengue',{almacen:bloqueado});
 assert.ok(r.preguntas.length&&!r.guardado);
 assert.equal((await bancoTutor('dengue',{...sinDatos,almacen:bloqueado})).fuente,'sin-datos');
 const almacen=memoria();
 await bancoTutor('dengue',{almacen});
 const [clave]=almacen.datos.keys();
 const copia=[{...r.preguntas[0],opciones:'dato dañado'}];
 for(const dato of ['{','[{}]','gz:!!!!',JSON.stringify(copia)]){
  almacen.setItem(clave,dato);
  assert.equal((await bancoTutor('dengue',{...sinDatos,almacen})).fuente,'sin-datos');
  assert.equal((await bancoTutor('dengue',{cargar:fallar,almacen})).fuente,'reconstruido');
 }
});

test('la práctica continua abre sin red todas las consignas, opciones y referencias de la misma edición',async()=>{
 const almacen=memoria(),sinRed={almacen,cargar:fallar,rearmar:fallar};
 const coleccion=new Set();
 assert.equal((await bancoTutor('vih',{almacen})).guardado,true);
 for(const tema of temas){
  const r=await bancoTutor(tema,sinRed);
  const originales=filtrarPreguntas(banco,{tema});
  assert.equal(r.fuente,'local');
  assert.deepEqual(ids(r.practica),ids(originales.filter(q=>!q.parcial)),tema);
  const todas=[...r.historicas,...r.practica];
  assert.deepEqual(ids(todas),ids(originales),tema);
  for(const [i,q] of todas.entries()){
   coleccion.add(q.id);
   const {busqueda,...original}=originales[i];
   const {afin,incompleta,...guardada}=q;
   assert.deepEqual(guardada,original,q.id);
  }
 }
 assert.deepEqual(coleccion,new Set(ids(banco)));
});

test('una copia anterior en JSON sigue sirviendo y un fallo de cuota no borra preguntas ni avances',async()=>{
 const almacen=memoria(),primera=filtrarPreguntas(banco,{tema:'chagas',origen:'parcial'})[0];
 almacen.setItem('atlas-tutor-banco-v1',JSON.stringify([primera]));
 almacen.setItem('progreso','mis marcas');
 const antiguo={almacen,cargar:fallar,rearmar:fallar};
 const previa=await bancoTutor('chagas',antiguo);
 assert.equal(previa.fuente,'local');
 assert.deepEqual(ids(previa.preguntas),[primera.id]);
 const sinCupo={...almacen,setItem:fallar};
 const normal=await bancoTutor('chagas',{almacen:sinCupo});
 assert.ok(!normal.guardado&&normal.practica.length);
 assert.deepEqual(ids((await bancoTutor('chagas',antiguo)).preguntas),[primera.id]);
 assert.ok((await bancoTutor('chagas',{almacen})).guardado);
 assert.deepEqual(ids((await bancoTutor('chagas',antiguo)).practica),ids(normal.practica));
 assert.equal(almacen.getItem('progreso'),'mis marcas');
});
