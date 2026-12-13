import test from 'node:test';
import assert from 'node:assert/strict';
import {varianteLocal} from '../dist/mapa-tutor-variantes-locales.js';
import {bancoTutor} from '../dist/mapa-tutor-banco.js';
import {cargarPreguntas,normalizar} from '../dist/mapa-preguntas-indice.js';

test('con una sola consigna de parcial separa incisos y alterna la tarea',async()=>{
 const {preguntas,practica}=await bancoTutor('hcov-229e');
 assert.equal(preguntas.length,1);
 assert.equal(practica.length,0);
 const previas=[];
 for(let i=0;i<8;i++)previas.push(varianteLocal('hcov-229e',preguntas[0],previas,i));
 assert.equal(new Set(previas).size,8);
 assert.ok(previas.every(p=>p.includes('HCoV-229E')));
 for(const n of ['S','M','E','N'])assert.ok(previas.some(p=>p.includes('proteína '+n+' ')));
 assert.ok(previas.some(p=>p.includes('diferencian')));
});

test('sin histórico, con un solo ejercicio, reutiliza primero la variante más antigua',async()=>{
 const {preguntas:[q],historicas}=await bancoTutor('leishmania');
 assert.equal(historicas.length,0);
 const previas=[];
 for(let i=0;i<50;i++){
  const pregunta=varianteLocal('leishmania',q,previas,i);
  assert.match(pregunta,/Leishmania/);
  assert.ok(!previas.slice(-5).includes(pregunta));
  previas.push(pregunta);
 }
 assert.match(previas[0],/localización/);
});

test('no reutiliza la solución ni atribuye propiedades de un agente a una materia',()=>{
 const q=Object.freeze({pregunta:'Nombrá los tres genes del VIH.',temas:['virologia','vih'],respuesta:'Dato privado',opciones:['Distractor']});
 const primera=varianteLocal('virologia',q);
 assert.match(primera,/gen de «VIH»/);
 const otra=varianteLocal('virologia',q,[normalizar(primera)]);
 assert.notEqual(primera,otra);
 assert.doesNotMatch(primera+otra,/privado|Distractor|Virología/);
 assert.match(varianteLocal('virologia',{pregunta:'Clasificá los virus por genoma.'}),/ejemplos de «Virología general»/);
});

test('cada consigna del índice admite una pregunta local de práctica distinta',async()=>{
 for(const q of await cargarPreguntas()){
  const pregunta=varianteLocal(q.temas[0],q);
  assert.match(pregunta,/^¿[^¿?\n]{3,98}\?$/);
  assert.notEqual(normalizar(pregunta),normalizar(q.pregunta));
 }
});
