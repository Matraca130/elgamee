import test from 'node:test';
import assert from 'node:assert/strict';
import {cargarPreguntas,temaValido} from '../dist/mapa-preguntas-indice.js';
import {objetivoColectivo,nombreObjetivo,preguntasObjetivo} from '../dist/mapa-tutor-objetivo.js';

const ciclo='objetivo:parasitologia:ciclo';
const viral='objetivo:virologia:ciclo';
const banco=await cargarPreguntas();

test('un pedido de estudio indica el grupo y el eje en español o portugués',()=>{
 for(const frase of [
  'Quiero estudiar todos los ciclos de los parásitos','Ver todos los ciclos de los parásitos.',
  'Preguntame lo que ya tomaron sobre todos los ciclos de los parásitos',
  'Quiero estudiar todos los ciclos de los parásitos con preguntas de parciales anteriores.',
  'Quero revisar os ciclos dos parasitas com questões de provas anteriores',
  'Repasemos los ciclos biológicos de todos los parásitos','Quero estudar todos os ciclos dos parasitas',
  'Vamos revisar o ciclo de vida de todos os parasitos','Preguntame sobre el ciclo de todos los parásitos'
 ])assert.equal(objetivoColectivo(frase),ciclo,frase);
 assert.equal(objetivoColectivo('Repasar la replicación de todos los virus'),viral);
 assert.equal(objetivoColectivo('Quero estudar os ciclos de replicação dos vírus.'),viral);
 assert.equal(objetivoColectivo('Tomame el diagnóstico de todos los parásitos'),'objetivo:parasitologia:diagnostico');
 assert.equal(objetivoColectivo('Quero revisar a morfologia de todos os vírus'),'objetivo:virologia:morfologia');
 assert.equal(nombreObjetivo(ciclo),'Ciclos de los parásitos');
 assert.equal(nombreObjetivo(viral),'Replicación de los virus');
});

test('una duda, una explicación o una respuesta no inician otro repaso',()=>{
 for(const texto of [
  'Todos los ciclos de los parásitos empiezan con un huevo','Mi respuesta es estudiar todos los ciclos de los parásitos',
  '¿Cuáles son los ciclos de los parásitos?','Explicame todos los ciclos de los parásitos',
  'Me explica o ciclo dos parasitas','No quiero estudiar todos los ciclos de los parásitos',
  'Quiero repasar el ciclo de Ascaris','Ver el diagnóstico del virus','Ver los ciclos de los parásitos intestinales',
  'Quiero estudiar todos los ciclos de los parásitos y todos los virus','Quiero estudiar al parásito'
 ])assert.equal(objetivoColectivo(texto),'',texto);
 for(const id of ['parasitologia','objetivo:parasitologia:desconocido',ciclo+':otro',null,'__proto__']){
  assert.equal(nombreObjetivo(id),'');
  assert.deepEqual(preguntasObjetivo(id,banco),[]);
 }
});

test('los parciales de ciclo van antes de los aspectos relacionados y de la práctica',()=>{
 const lista=preguntasObjetivo(ciclo,banco),historicas=lista.filter(q=>q.parcial);
 assert.ok(historicas.length>15);
 assert.equal(new Set(lista.map(q=>q.id)).size,lista.length);
 assert.ok(lista.length>historicas.length);
 assert.deepEqual(lista.slice(0,historicas.length),historicas);
 assert.match(lista[0].pregunta,/ciclo/i);
 const especies=['ascaris-lumbricoides-adulto','giardia-intestinalis-trofozoito','taenia-solium-adulto','chagas','trichinella-spiralis'];
 for(const tema of especies)assert.ok(historicas.some(q=>q.temaObjetivo===tema&&/ciclo/i.test(q.pregunta)),tema);
 assert.ok(historicas.some(q=>q.practica&&q.refs.testimonios));
 assert.ok(historicas.some(q=>q.temaObjetivo==='toxoplasma-gondii-taquizoito'&&q.refs.memoria));
 assert.ok(historicas.findIndex(q=>!/ciclo/i.test(q.pregunta))>historicas.findLastIndex(q=>/ciclo/i.test(q.pregunta)));
 for(const q of lista){
  const original=banco.find(x=>x.id===q.id);
  assert.notEqual(q,original);
  assert.ok(!Object.hasOwn(original,'temaObjetivo'));
  assert.ok(temaValido(q.temaObjetivo)&&q.temas.includes(q.temaObjetivo)&&!q.afines.includes(q.temaObjetivo));
  assert.ok(!q.temas.includes('virologia'));
 }
});

test('la replicación viral no se confunde con las etapas clínicas o de diagnóstico',()=>{
 const lista=preguntasObjetivo(viral,banco);
 assert.ok(lista.some(q=>q.parcial&&q.temaObjetivo==='herpes'&&/ciclo de replicación/i.test(q.pregunta)));
 assert.ok(lista.some(q=>q.parcial&&q.temaObjetivo==='virologia'&&/infección viral productiva/i.test(q.pregunta)));
 assert.ok(!lista.some(q=>/etapa corresponde el perfil|evoluciona a cirrosis|ciclo selvático|ciclo celular/.test(q.pregunta)));
 assert.ok(!lista.some(q=>q.temas.includes('helmintos')||q.temas.includes('protozoos')));
});

test('solo entran consignas completas y del grupo pedido, sin atribuir una práctica a una prueba',()=>{
 const q={id:'uno',temas:['chagas'],pregunta:'Describí el ciclo de Trypanosoma cruzi.',parcial:true};
 const simulacro={...q,id:'dos',parcial:false,practica:true};
 const datos=[simulacro,{...q,id:'tres',pregunta:'Ciclo [incompleta]'},{...q,incompleta:true},
  {...q,temas:['virus-andes','chagas'],afines:['chagas']},{...q,pregunta:'¿Cómo se diagnostica el Chagas?'},q];
 assert.deepEqual(preguntasObjetivo(ciclo,datos).map(x=>x.id),['uno','dos']);
 assert.deepEqual(preguntasObjetivo('objetivo:parasitologia:diagnostico',datos).map(x=>x.pregunta),['¿Cómo se diagnostica el Chagas?']);
});
