import test from 'node:test';
import assert from 'node:assert/strict';
import {entradas} from '../dist/mapa-curso-indice.js';
import {cargarPreguntas,temaSolicitado,temaValido} from '../dist/mapa-preguntas-indice.js';
import {esObjetivo,planObjetivo,objetivoColectivo,nombreObjetivo,preguntasObjetivo} from '../dist/mapa-tutor-objetivo.js';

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

const pedido='Quiero estudiar todos los ciclos de los parásitos';
const ascaris=temaSolicitado('ascaris');
test('el objetivo guía por agente y eje, con o sin verbo, también en portugués',()=>{
 const ids=[...entradas].filter(([,e])=>['Helmintos','Protozoos','Ectoparásitos'].includes(e.grupo)).map(([id])=>id);
 assert.equal(ids.length,18);
 for(const frase of [pedido,'Ver todos los ciclos de los parásitos.','Todos los ciclos de los parásitos',
   'Ciclos de todos los parásitos','Quero estudar todos os ciclos dos parasitas',
   'Quiero que me guíes para estudiar todos los ciclos biológicos de los parásitos']){
  assert.equal(esObjetivo(frase),true,frase);
  const plan=planObjetivo(frase,{tema:'dengue',banco});
  assert.equal(plan.texto,frase);
  assert.equal(plan.titulo,'Ciclos de parásitos · Cursada');
  assert.equal(plan.eje,'ciclo');
  assert.deepEqual(new Set(plan.pasos.map(p=>p.tema)),new Set(ids));
  assert.equal(plan.pasos.length,ids.length);
  assert.deepEqual(plan.pasos.slice(0,2).map(p=>p.nombre),['Ascaris lumbricoides','Trichuris trichiura']);
  for(const p of plan.pasos){
   assert.equal(p.foco,p.nombre+' · Ciclo biológico');
   assert.ok(p.pregunta.includes(p.nombre),p.pregunta);
   assert.doesNotMatch(p.pregunta,/podrías confundir|ver todos|quiero estudiar/i);
   if(p.q)assert.ok(banco.includes(p.q)&&p.q.temas.includes(p.tema));
  }
 }
});
test('prioriza la ficha que ya se estudia, sin duplicar estadios ni alterar el banco',()=>{
 const copia=structuredClone(banco);
 const plan=planObjetivo(pedido,{tema:'trypanosoma-cruzi-epimastigota',banco});
 assert.equal(plan.pasos[0].tema,'chagas');
 assert.match(plan.pasos[0].pregunta,/ciclo de Trypanosoma cruzi en el triatomino/);
 const primero=plan.pasos[1];
 assert.equal(primero.tema,ascaris);
 assert.equal(primero.q.parcial,true);
 assert.equal(primero.pregunta,'Describí el ciclo de Ascaris lumbricoides.');
 assert.deepEqual(banco,copia);
});
test('acepta bloques, familias, selecciones y un eje para una especie',()=>{
 for(const [frase,eje,cantidad,primero] of [
  ['Ver todos los ciclos de los parásitos intestinales','ciclo',7,ascaris],
  ['Repasar todos los ciclos de los protozoos','ciclo',3,temaSolicitado('giardia')],
  ['Quero revisar o diagnóstico de todos os herpesvírus','diagnostico',8,temaSolicitado('hsv1')],
  ['Quiero estudiar la morfología de los virus respiratorios','morfologia',9,temaSolicitado('flua')],
  ['Vamos a repasar la replicación de todas las hepatitis','ciclo',3,temaSolicitado('vha')],
  ['Quiero estudiar la clínica de Ascaris y Giardia','clinica',2,ascaris],
  ['Estudiar el ciclo de Ascaris','ciclo',1,ascaris]
 ]){
  const plan=planObjetivo(frase,{banco});
  assert.equal(plan?.eje,eje,frase);
  assert.equal(plan.pasos.length,cantidad);
  assert.equal(plan.pasos[0].tema,primero);
 }
});
test('los extras solo se suman si se piden y no desplazan a la cursada',()=>{
 const extra='toxocara-canis-huevo';
 const base=planObjetivo(pedido,{tema:extra});
 assert.equal(base.pasos.length,18);
 const plan=planObjetivo(pedido+' incluidos los extras');
 assert.ok(plan.pasos.some(p=>p.tema===extra));
 assert.match(plan.titulo,/Cursada y extras/);
 assert.deepEqual(plan.pasos.slice(0,18),base.pasos);
 assert.equal(planObjetivo(pedido+' sin incluir extras').pasos.length,18);
});
test('sin consigna aplicable no atribuye al banco preguntas ajenas ni depende de la conexión',()=>{
 const otras=[
  {temas:[ascaris],pregunta:'¿Qué diagnóstico confirmarías para Ascaris lumbricoides?',parcial:true},
  {temas:[ascaris],pregunta:'Describí el ciclo de Ascaris lumbricoides. [incompleta]'},
  {temas:[ascaris],pregunta:'Ciclo de otra especie',afines:[ascaris]},
  {temas:[ascaris,'chagas'],pregunta:'Mencioná dos parásitos de ciclo directo.'}
 ];
 const p=planObjetivo(pedido,{banco:otras}).pasos[0];
 assert.equal(p.q,null);
 assert.match(p.pregunta,/Ascaris lumbricoides.*ciclo/);
});
test('no confunde respuestas, rótulos de conceptos, edición ni repaso de parciales con objetivos',()=>{
 for(const frase of ['Ciclo biológico','Ciclo de Ascaris','Ascaris lumbricoides','Morfología de parásitos',
  'Todos los parásitos migran','Todos los ciclos de los parásitos son directos','¿Todos los ciclos de los parásitos?',
  'Quiero ver la respuesta de Ascaris','Quiero estudiar las vacunas del VIH','Ver todos los nodos de parásitos',
  'Organizá todas las ramas de los ciclos de parásitos','Agregá «Ver todos los ciclos de los parásitos»',
  'No quiero estudiar los ciclos de todos los parásitos','Quiero repasar VIH desde cero','Repasemos este bicho desde cero',
  'Quiero repasar las preguntas de parciales de los parásitos','¿Cómo es el ciclo de Ascaris?',null,'']){
  assert.equal(esObjetivo(frase),false,String(frase));
  assert.equal(planObjetivo(frase,{tema:ascaris,banco}),null);
 }
});
test('respeta un comienzo explícito, una exclusión y el alcance del nombre completo',()=>{
 const p=planObjetivo(pedido+', empezando por Giardia, excepto los ectoparásitos',{tema:ascaris});
 assert.equal(p.pasos[0].tema,temaSolicitado('giardia'));
 assert.equal(p.pasos.length,12);
 assert.equal(planObjetivo('Ver todos los ciclos parasitarios').pasos.length,18);
 assert.equal(planObjetivo('Quiero estudiar el ciclo de cada parásito').pasos.length,18);
 assert.equal(planObjetivo('Quiero estudiar la clínica del virus de la hepatitis C').pasos.length,1);
 assert.equal(planObjetivo('Repasemos la morfología de todos los virus zoonóticos').pasos.length,4);
 assert.deepEqual(planObjetivo('Quiero estudiar la transmisión de hepatitis B y C').pasos.map(p=>p.nombre),['Hepatitis B','Hepatitis C']);
});

test('el pedido de examen conserva su cola y una sola pregunta usa el foco puntual',()=>{
 for(const frase of ['Preguntame lo que ya tomaron sobre todos los ciclos de los parásitos',
   'Quiero estudiar todos los ciclos de los parásitos con preguntas de parciales anteriores.',
   'Quero revisar os ciclos dos parasitas com questões de provas anteriores']){
  assert.equal(objetivoColectivo(frase),ciclo);
  assert.equal(esObjetivo(frase),false);
 }
 assert.equal(esObjetivo('Preguntame sobre el diagnóstico de dengue'),false);
 assert.equal(esObjetivo('Preguntame sobre el ciclo de todos los parásitos'),true);
});
