import test from 'node:test';
import assert from 'node:assert/strict';
import {registroParciales} from '../dist/mapa-tutor-parciales.js';
import {variaciones,repeticionReciente} from '../dist/mapa-tutor-variar.js';
import {leerEvaluacion} from '../dist/mapa-tutor-correccion.js';

function iniciar(){
 const preguntas=['Describí los productos del gen principal.','Compará los algoritmos diagnósticos en mayores y menores de 18 meses.'].map((pregunta,i)=>({id:'q'+i,pregunta,parcial:true}));
 const ronda=registroParciales(new Map()).abrir('p',{tema:'vih',preguntas,historicas:preguntas,practica:[]});
 return {ronda,v:variaciones(ronda),a:preguntas[0],b:preguntas[1]};
}

test('al variar una histórica conserva el objetivo, la edad y el vínculo al original',()=>{
 const {ronda,v,a,b}=iniciar();
 const t={q:a};
 v.recordar(a.pregunta);
 const contexto=v.preparar(t,'evaluar');
 assert.equal(contexto.conservar,true);
 assert.equal(contexto.siguiente,b.pregunta);
 ronda.contestar(a.id);
 const nueva='En dos casos, ¿cómo distinguirías los algoritmos diagnósticos en menores y mayores de 18 meses y qué decisiones cambiarías?';
 assert.equal(v.despues(t,{nueva}).texto,nueva);
 assert.equal(v.despues(t,{nueva:nueva.replace('18','14')}).texto,b.pregunta);
 assert.equal(v.despues(t,{nueva:'¿Cuál sería el origen de la confusión?'}).texto,b.pregunta);
 assert.equal(ronda.estado().actual,b);
});

test('el tutor rehace el punto fallado, conserva la laguna y descarta repeticiones del modelo',()=>{
 const {ronda,v,a,b}=iniciar();
 v.recordar(a.pregunta);
 const t={q:a};
 v.preparar(t,'evaluar');
 const ev={estado:'incompleta',falta:'productos del gen',repregunta:'¿Qué productos asociás al gen principal y cómo los ordenarías?'};
 ronda.reintentar(a.id,ev);
 const otra=v.despues(t,ev);
 assert.equal(otra.id,b.id);
 v.recordar(otra.texto);
 ronda.contestar(b.id);
 assert.equal(v.propuesta().texto,ev.repregunta);
 assert.equal(v.preparar(t,'evaluar').punto,ev.falta);
 v.recordar(ev.repregunta);
 assert.notEqual(v.propuesta().texto,ev.repregunta);
 assert.equal(ronda.estado().hechas,1);
});

test('en práctica continua cambia la tarea con y sin IA sin reemplazar los aciertos',()=>{
 const {ronda,v,a,b}=iniciar();
 ronda.contestar(a.id);
 const t={q:b};
 assert.equal(v.preparar(t,'evaluar').conservar,false);
 ronda.contestar(b.id);
 const nueva='¿Cómo justificarías qué algoritmo del VIH elegir para un recién nacido?';
 const enlace=v.despues(t,{estado:'correcta',nueva});
 assert.equal(enlace.texto,nueva);
 assert.equal(enlace.puente,true);
 v.recordar(nueva);
 const cuatro=new Set();
 for(let i=0;i<10;i++){
  const anterior=ronda.estado().actual;
  const proxima=v.propuesta({nueva});
  assert.equal(proxima.practica,true);
  assert.notEqual(proxima.texto,nueva);
  assert.notEqual(proxima.texto,anterior.pregunta);
  cuatro.add(proxima.texto);
  v.recordar(proxima.texto);
  ronda.contestar(anterior.id);
 }
 assert.ok(cuatro.size>=4);
 assert.equal(ronda.estado().hechas,2);
 assert.equal(ronda.estado().activo,true);
 assert.equal(repeticionReciente('¿Qué función cumple la estructura principal?',['¿Cuál es la función de la estructura principal?']),true);
});

test('una devolución contradictoria no marca acierto',()=>{
 const ev=leerEvaluacion('Te faltó justificar el segundo inciso.\nEVALUACION={"estado":"correcta","falta":""}');
 assert.equal(ev.estado,'duda');
});
