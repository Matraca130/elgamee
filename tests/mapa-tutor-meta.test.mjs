import test from 'node:test';
import assert from 'node:assert/strict';
import {planObjetivo,esObjetivo} from '../dist/mapa-tutor-objetivo.js';
import {iniciarMeta,guardarMeta,leerMeta,borrarMeta,pasoActual,contextoMeta,posponerMeta,evaluarMeta,ramasDeMeta,preguntaDeMeta} from '../dist/mapa-tutor-meta.js';
import {elegirSinFuente} from '../dist/mapa-tutor-planificar.js';
const plan=planObjetivo('Quiero estudiar todos los ciclos de los parásitos');
const nueva=()=>iniciarMeta(plan,'pagina','raiz','');
test('una misma dificultad se intercala sin borrar el progreso de otras etapas',()=>{
 const m=nueva(),primero=pasoActual(m),error={estado:'incorrecta',falta:'Orden de las etapas',repregunta:'¿Qué etapa del ciclo viene antes?'};
 evaluarMeta(m,'¿Con qué empieza el ciclo?','mi etapa',{estado:'correcta',completo:false});
 assert.equal(evaluarMeta(m,'¿Cómo sigue el ciclo?','mi intento',error).pregunta,error.repregunta);
 assert.equal(pasoActual(m),primero);
 evaluarMeta(m,error.repregunta,'otro intento',error);
 assert.notEqual(pasoActual(m),primero);
 assert.equal(contextoMeta(m).avances.length,0);
 for(let i=0;i<2;i++)evaluarMeta(m,'¿Cómo ordenarías el ciclo?','las etapas',{estado:'correcta',completo:true});
 assert.equal(pasoActual(m),primero);
 assert.deepEqual(contextoMeta(m).avances,['mi etapa']);
 assert.equal(contextoMeta(m).dificultad,error.falta);
 assert.equal(contextoMeta(m).completados,2);
 assert.equal(new Set([...m.orden,...m.hechos]).size,18);
});
test('el plan se retoma solo en la pestaña y el mapa correctos sin conservar mensajes ni pasajes',t=>{
 const datos=new Map();
 globalThis.window={sessionStorage:{getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)}};
 t.after(()=>delete globalThis.window);
 const m=nueva();
 evaluarMeta(m,'pregunta de prueba','intento privado',{estado:'correcta',completo:true});
 posponerMeta(m);m.pausa=true;guardarMeta(m);
 assert.equal(leerMeta('otra'),undefined);
 const anterior=leerMeta(m.pagina);
 assert.doesNotMatch(JSON.stringify(anterior),/privado|pregunta de prueba/);
 assert.equal(anterior.pausa,true);
 const despues=iniciarMeta(plan,'pagina','raiz','',anterior);
 assert.deepEqual(despues.hechos,m.hechos);assert.deepEqual(despues.orden,m.orden);
 borrarMeta(m.pagina);assert.equal(leerMeta(m.pagina),undefined);
});
test('el contexto vuelve a leer ramas plegadas, sin copiar otros agentes, identificadores ni notas',()=>{
 const p={nodes:[
  {id:'a',title:'Ascaris lumbricoides'},
  {id:'b',title:'Ciclo biológico',parent:'a',collapsed:true},
  {id:'c',title:'Primera etapa',parent:'b',note:'nota privada'},
  {id:'d',title:'Diagnóstico',parent:'a'},
  {id:'e',title:'Otro eje',parent:'d'}
 ],olvidos:[{topic:'c'}]};
 const libro=[{nodes:[{id:'n',title:'Trichuris trichiura'},{id:'privado',parent:'n',title:'Otra especie'}]},p];
 const tema=pasoActual(nueva());
 assert.deepEqual(ramasDeMeta(libro,tema,'ciclo'),['Ciclo biológico › Primera etapa (Olvidos)','Ciclo biológico']);
 p.nodes[2].title='Etapa revisada';
 assert.match(ramasDeMeta(libro,tema,'ciclo')[0],/Etapa revisada/);
});
test('no muestra texto libre al elegir una tarea sin evidencia ni admite preguntas ajenas',()=>{
 const m=nueva();
 for(const s of ['{"opcion":-1}','{"opcion":1,"texto":"cita"}','{"opcion":0,"opcion":1}','{"opcion":3}','CITA=[]'])assert.equal(elegirSinFuente(s,['a','b']),undefined);
 assert.equal(elegirSinFuente('{"opcion":1}',['a','b']),'b');
 for(const q of ['¿Cómo es el ciclo de Trichuris trichiura?','¿Qué hacen los lisosomas?','¿Con qué concepto podrías confundir «Ver todos los ciclos de los parásitos.»?'])assert.equal(preguntaDeMeta(q,m),false);
 assert.equal(esObjetivo('Preguntame sobre el diagnóstico de dengue'),false);
 assert.equal(esObjetivo('Quiero que me hagas preguntas sobre todos los ciclos de los parásitos'),true);
});
