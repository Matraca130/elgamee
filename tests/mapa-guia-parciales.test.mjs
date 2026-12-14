import test from 'node:test';
import assert from 'node:assert/strict';
import {consignaGuia} from '../dist/mapa-guia-parciales.js';
import {cargarPreguntas,filtrarPreguntas} from '../dist/mapa-preguntas-indice.js';

test('busca una consigna de 2025 por referencia o tema y mantiene la redacción del banco',async()=>{
 const pregunta=await consignaGuia('Respondé la pregunta 97 del parcial de 2025 con mis PDFs');
 const q=(await cargarPreguntas()).find(q=>q.refs.p25==='97');
 assert.equal(pregunta.referencia,'Parcial 2025 · 97');
 assert.equal(pregunta.consigna,q.pregunta);
 assert.match(pregunta.consulta,/Metapneumovirus humano/);
 assert.equal(pregunta.modo,'respuesta');
 assert.equal((await consignaGuia('Preguntame sobre metapneumovirus del parcial de 2025')).consigna,q.pregunta);
 assert.equal((await consignaGuia('Parcial 2025 · 97')).consigna,q.pregunta);
 assert.equal((await consignaGuia('Parcial 2025 · 9')).referencia,'Parcial 2025 · 9a');
 assert.equal((await consignaGuia('Parcial 2025 · 9 b')).referencia,'Parcial 2025 · 9b');
 assert.equal((await consignaGuia('Parcial de 2025 pregunta 73')).referencia,'Parcial 2025 · 73');
 assert.equal(await consignaGuia('Parcial de 2025 pregunta 999'),null);
 assert.match((await consignaGuia('Parcial 2025 · 13')).consulta,/Epstein-Barr/);
});

test('repasa una de cada vez, sin copiar preguntas repetidas ni marcar el progreso',async()=>{
 const banco=await cargarPreguntas();
 const antes=structuredClone(filtrarPreguntas(banco,{origen:'p25'}));
 let turno=await consignaGuia('Quiero repasar todas las preguntas de los parciales de 2025');
 assert.equal(turno.referencia,'Parcial 2025 · 1');
 const vistas=new Set();
 for(let i=0;i<antes.length;i++){
  assert.equal(turno.modo,'pregunta');
  assert.deepEqual(Object.keys(turno.cursor).sort(),['modo','ref','tema']);
  assert.ok(!vistas.has(turno.consigna));
  vistas.add(turno.consigna);
  turno=await consignaGuia('Siguiente',turno.cursor);
 }
 assert.equal(turno,null);
 assert.deepEqual(filtrarPreguntas(banco,{origen:'p25'}),antes);
});

test('conserva la referencia para un intento, una pista o una explicación y avanza en el filtro elegido',async()=>{
 const previo=await consignaGuia('Tomame las preguntas del parcial de 2025 de Chagas');
 assert.equal(previo.referencia,'Parcial 2025 · 2');
 for(const [texto,modo] of [['Mi respuesta es la forma A','intento'],['¿Opción A?','intento'],['La respuesta es VIH','intento'],['23','intento'],['Dame una pista','pregunta'],['No me acuerdo','respuesta'],['Dame la respuesta','respuesta']]){
  const otra=await consignaGuia(texto,previo);
  assert.equal(otra.referencia,previo.referencia);
  assert.equal(otra.modo,modo);
  assert.equal(otra.consulta,previo.consulta);
 }
 const proxima=await consignaGuia('Dame la siguiente',previo.cursor);
 assert.notEqual(proxima.referencia,previo.referencia);
 assert.match(proxima.consulta,/Trypanosoma cruzi/);
 const directa=await consignaGuia('Respondé las preguntas del parcial 2025');
 assert.equal((await consignaGuia('Siguiente',directa)).modo,'respuesta');
});

test('una consulta ajena o de disponibilidad no activa el parcial ni queda atrapada en él',async()=>{
 const previo=await consignaGuia('Parcial 2025 · 97');
 for(const texto of ['¿Tenés todos los PDFs para las preguntas de los parciales de 2025?', '¿Tenés acceso a los PDFs y parciales de 2025?', '¿Cuáles son los PDFs disponibles?', 'Ahora hablemos de hepatitis B', 'Pausar', '¿Cómo se diagnostica el VIH?', 'Parcial 2024 pregunta 97','Mostrame el mapa','No quiero repasar los parciales 2025']){
  assert.equal(await consignaGuia(texto,previo),null,texto);
  assert.equal(await consignaGuia(texto),null,texto);
 }
 assert.equal(await consignaGuia('Siguiente'),null);
});
