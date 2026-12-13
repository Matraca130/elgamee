import test from 'node:test';
import assert from 'node:assert/strict';
import {bancoTutor} from '../dist/mapa-tutor-banco.js';
import {pedidoOrientacion,orientarParcial} from '../dist/mapa-tutor-orientar.js';

test('los pedidos de orientación no capturan respuestas, dudas ni pedidos de pista',()=>{
 for(const s of ['Ahora quiero repasar la clínica','cambiemos de tema','te planteo un caso','lo primero que recuerdo es la serología',
  'La primera cosa de la que me acuerdo es la avidez','Caso clínico: una mujer consulta','Ahora pasemos a las proteínas',
  'Agora quero estudar o ciclo','A primeira coisa que eu lembro é o barbeiro'])
  assert.equal(pedidoOrientacion(s),true,s);
 for(const s of ['PCR','IgG e IgM positivas','La clínica incluye fiebre','En este caso se pide serología',
  'Mi respuesta es PCR, ¿está bien?','No me acuerdo','No quiero cambiar de tema','Quero uma pista','otra pregunta','¿Qué significa la avidez?'])
  assert.equal(pedidoOrientacion(s),false,s);
});

for(const [tema,pruebas] of Object.entries({
 vih:[['Gag, Pol y Env',/tres genes/],['CD4 por debajo de 500',/500/],['RN de madre con VIH',/recién nacido/],
  ['una persona con resultado ELISA reactivo',/ELISA/],['gp 120 y gp41',/gp120 y gp41/]],
 chagas:[['te planteo un caso de bloqueo de rama derecha',/bloqueo de rama derecha/],['lo primero que recuerdo es el cinetoplasto',/cinetoplasto/],
  ['vinchuca',/triatomino/],['lisossomos',/lisosomas/],['ahora quiero repasar la clínica',/caso|sospecha/]],
 toxo:[['gestante IgG e IgM positivas',/IgM e IgG positivas/],['embarazada avidez del 20 %',/20 %/],
  ['Taquizoíto',/taquizoíto/],['oocisto y bradizoíto',/ooquiste/],['ahora quiero repasar la clínica',/manifestaciones|clínica/]]
})){
 test('orienta las ideas sobre '+tema+' a preguntas pendientes reales sin cambiar el orden del banco',async()=>{
  const b=await bancoTutor(tema,{almacen:null});
  const lista=Object.freeze(b.preguntas.slice());
  for(const [texto,re] of pruebas){
   const q=orientarParcial(texto,lista,{tema:b.tema,camino:['Apuntes','Tema 2']});
   assert.ok(lista.includes(q),texto);
   assert.match(q.pregunta,re,texto);
  }
  assert.deepEqual(lista,b.preguntas);
 });
}

test('no inventa evidencia ni vuelve a proponer una pregunta retirada',async()=>{
 const {preguntas,tema}=await bancoTutor('chagas',{almacen:null});
 const base={tema,camino:['Mi mapa','Diagnóstico']};
 for(const s of ['Chagas','T. cruzi','Cambiemos de tema','otro punto','algo que no figura','x','123'])
  assert.equal(orientarParcial(s,preguntas,base),null,s);
 assert.equal(orientarParcial('el cinetoplasto',[],base),null);
 const actual=orientarParcial('lisosomas',preguntas,base);
 const siguientes=preguntas.filter(q=>q!==actual);
 assert.equal(orientarParcial('lisosomas',siguientes,{...base,actual}),null);
 assert.equal(orientarParcial('lisosomas',preguntas,{...base,actual}),actual);
});

test('el contexto del nodo desempata y un dato explícito nuevo puede cambiar de rama',()=>{
 const lista=[{id:'a',pregunta:'Explicá el ciclo de la especie A.'},{id:'b',pregunta:'Explicá el diagnóstico de la especie B.'}];
 const camino=['Tema libre','Diagnóstico'];
 assert.equal(orientarParcial('especie',lista,{camino}),lista[1]);
 assert.equal(orientarParcial('esta rama',lista,{camino}),lista[1]);
 assert.equal(orientarParcial('especie',lista,{camino,actual:lista[0]}),lista[0]);
 assert.equal(orientarParcial('ahora quiero repasar el ciclo',lista,{camino,actual:lista[1]}),lista[0]);
});
