import test from 'node:test';
import assert from 'node:assert/strict';
import {preguntasJuego} from '../dist/mapa-preguntas-juego.js';
import {entradas,cargarTema} from '../dist/mapa-curso-indice.js';
import {personajes} from '../dist/mapa-estudio.js';
import {repasos} from '../dist/mapa-repaso-datos.js';
import {sistemas,resolverCaso} from '../dist/mapa-simular-datos.js';
import {bloques} from '../dist/mapa-parcial-banco.js';
import {aulas} from '../dist/mapa-aulas.js';
import {parciales} from '../dist/mapa-cursada.js';

const filas=await preguntasJuego();
const porId=new Map(filas.map(f=>[f.id,f]));
const de=tipo=>filas.filter(f=>f.tipo===tipo);
const transversales=new Set('diagnostico loeffler uncinarias ectoparasitos vectores bacterias vacunas inmunologia cestodos trematodos protozoos geohelmintos helmintos'.split(' '));

test('Una sola ficha por enunciado y referencias válidas para todos los temas y extras',()=>{
 assert.equal(filas.length,596);
 assert.equal(porId.size,filas.length);
 const normalizar=s=>s.normalize('NFD').replace(/[^a-z0-9]/gi,'').toLowerCase();
 assert.equal(new Set(filas.map(f=>normalizar(f.pregunta))).size,filas.length);
 for(const f of filas){
  assert.match(f.id,/^[a-z0-9-]+$/);
  assert.ok(f.temas.length>0,f.id);
  assert.equal(new Set(f.temas).size,f.temas.length,f.id);
  for(const t of f.temas)assert.ok(entradas.has(t)||personajes.has(t)||transversales.has(t),f.id+' · '+t);
  for(const s of [f.fuente,f.pregunta,f.respuesta,...(f.opciones||[])]){
   assert.ok(s.trim(),f.id);
   assert.doesNotMatch(s,/<\/?[a-z][^>]*>|\bundefined\b/i,f.id);
  }
  if(f.opciones){
   assert.equal(new Set(f.opciones).size,3);
   assert.ok(Number.isInteger(f.correcta)&&f.opciones[f.correcta],f.id);
   assert.ok(f.respuesta.startsWith(f.opciones[f.correcta].replace(/[.!?]+$/,'')),f.id);
  }
 }
});

test('Los 414 casos conservan la solución original y comparten 132 enunciados con las 184 orales',async()=>{
 assert.equal(de('Caso').length,414);
 assert.equal(de('Caso').filter(f=>f.oral).length,132);
 assert.equal(de('Oral').length,52);
 assert.equal(filas.filter(f=>f.oral).length,184);
 for(const t of entradas.keys()){
  const datos=repasos[t]||await cargarTema(t),grupos=datos.grupos||sistemas[t];
  const propias=filas.filter(f=>f.temas[0]===t);
  assert.equal(propias.filter(f=>f.oral).length,4,t);
  for(const e of datos.escenas){
   const coincidencias=propias.filter(f=>f.oral&&f.pregunta.endsWith(e.pregunta));
   assert.equal(coincidencias.length,1,t+' · '+e.pregunta);
   assert.equal(coincidencias[0].respuesta,e.respuesta);
  }
  for(const g of grupos)for(const [i,c] of g.casos.entries()){
   const f=porId.get('caso-'+c.clave);
   assert.equal(f.temas[0],t);
   assert.deepEqual(f.opciones,g.opciones);
   assert.notEqual(f.opciones,g.opciones);
   assert.ok(resolverCaso(g,i,f.correcta).acierto,f.id);
   assert.ok(f.respuesta.includes(c.razon));
  }
 }
});

test('Se conservan los 20 desarrollos con sus cuatro criterios, las 95 actividades y las 15 agrupaciones',()=>{
 assert.equal(de('Simulacro').length,20);
 for(const c of bloques.flat()){
  const f=de('Simulacro').find(f=>f.pregunta===c.situacion+' '+c.consigna);
  assert.deepEqual(f.respuesta.split('\n'),c.criterios);
  assert.ok(f.fuente.includes(c.fuente));
 }
 assert.equal(de('Aula').length,95);
 for(const aula of aulas)for(const [i,p] of aula.passos.entries()){
  const f=porId.get('aula-'+aula.id+'-'+i);
  assert.ok(f.pregunta.endsWith(p.pergunta));
  assert.deepEqual(f.opciones,p.opcoes);
  assert.equal(f.correcta,p.correta);
  assert.ok(f.respuesta.endsWith(p.porque));
 }
 assert.equal(de('Agrupación').length,15);
 for(const p of parciales){
  const f=porId.get('grupo-'+p.id);
  assert.equal(f.fuente,p.fuente);
  assert.ok(f.pregunta.includes(p.cantidad+' '+p.titulo));
  for(const n of p.nombres)assert.ok(f.respuesta.includes(n.nombre));
 }
});

test('Las comparaciones y agrupaciones aparecen en las fichas pertinentes sin asignar distractores',()=>{
 const incluye=(id,...temas)=>temas.every(t=>porId.get(id).temas.includes(t));
 assert.ok(incluye('grupo-cestodos','taenia-solium-adulto','hidatidosis','taenia-saginata','hymenolepis-nana','dipylidium-caninum','diphyllobothrium-latum'));
 assert.ok(!incluye('grupo-cestodos','fasciola-hepatica'));
 assert.ok(incluye('grupo-libres','acanthamoeba','naegleria','balamuthia'));
 assert.ok(incluye('caso-vector','chagas','triatoma-infestans'));
 assert.ok(incluye('caso-zika-0-2','zika','fiebre-amarilla'));
 assert.ok(incluye('oral-herpesvirus-humano-8-3','epstein-barr','vih-1','herpesvirus-humano-8'));
 assert.ok(incluye('simulacro-inmunizacion-perinatal','hepatitis-b','vacunas','inmunologia'));
 assert.ok(incluye('aula-hepatitis-ac-1','hepatitis-b','vacunas'));
 assert.ok(!incluye('aula-hepatitis-ac-1','hepatitis-c'));
});

test('Mezclar opciones o filtrar temas no modifica la colección ni las identidades de la siguiente sesión',async()=>{
 const copia=await preguntasJuego();
 assert.deepEqual(copia,filas);
 for(const f of copia){
  f.temas.pop();
  if(f.opciones)f.opciones.reverse();
 }
 assert.deepEqual(await preguntasJuego(),filas);
});
