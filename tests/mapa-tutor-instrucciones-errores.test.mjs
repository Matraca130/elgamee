import test from 'node:test';
import assert from 'node:assert/strict';
import {instrucoesTutor} from '../dist/mapa-tutor-estudo.js';
import {instruccionesRepaso,leerEvaluacion} from '../dist/mapa-tutor-correccion.js';
import {separarRetorno} from '../dist/mapa-tutor-resposta.js';

test('el Tutor de nodo y vacunación separan errores, omisiones y dudas sin calificar la ayuda',()=>{
 for(const vacunas of [false,true]){
  const prompt=instrucoesTutor('resposta',vacunas);
  assert.ok(prompt.length<=2000);
  assert.match(prompt,/NODOS=.*EVALUACION=.*incorrecta.*incompleta.*correcta.*duda/);
  for(const accion of ['inicio','explicar','pista','editar']){
   assert.doesNotMatch(instrucoesTutor(accion,vacunas),/EVALUACION=/);
  }
 }
 const texto='Revisá el orden de los pasos.\nNODOS=["Inicio › Registro","¿Qué sigue?"]';
 for(const estado of ['incorrecta','incompleta']){
  const ev=leerEvaluacion(texto+'\nEVALUACION='+JSON.stringify({estado,falta:'Orden de los pasos'}));
  assert.equal(ev.estado,estado);
  assert.deepEqual(separarRetorno(ev.texto,'resposta',true),{
   fala:'Revisá el orden de los pasos.',rutas:['Inicio › Registro'],titulos:['¿Qué sigue?']});
 }
});

test('una corrección de Idea libre se identifica sin puntuar la consigna ni inferir el error del texto',()=>{
 const idea=instruccionesRepaso('explicar','idea');
 assert.ok(idea.length<=2000);
 assert.match(idea,/No califiques.*duda.*errorIdea/);
 assert.doesNotMatch(instruccionesRepaso('explicar','ayuda'),/errorIdea/);
 const evaluar=datos=>leerEvaluacion('Invertiste los pasos.\nEVALUACION='+JSON.stringify({estado:'duda',falta:'',...datos}));
 const errorIdea='Orden de los pasos';
 assert.equal(evaluar({errorIdea}).errorIdea,errorIdea);
 assert.equal(evaluar({errorIdea}).estado,'duda');
 for(const datos of [{},{errorIdea:' '},{errorIdea:'<div>'},{errorIdea:'x'.repeat(121)},{errorIdea:42},
   {errorIdea,estado:'correcta'},{errorIdea,estado:'incorrecta'}]){
  const ev=evaluar(datos);
  assert.equal(ev.errorIdea,undefined);
  assert.equal(ev.estado,'duda');
 }
});
