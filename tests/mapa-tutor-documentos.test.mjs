import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {vincular} from '../dist/mapa-fontes-curso.js';
import {temaTutor,escolherPergunta,fonteTutor,consultaTutor} from '../dist/mapa-tutor-estudo.js';
import {sugerirEstudio} from '../dist/mapa-tutor-sugerir.js';
import {pedidoVacunas} from '../dist/mapa-tutor-vacunas.js';
import {prioridadesTutor} from '../dist/mapa-tutor-prioridade.js';

const banco=await cargarPreguntas();
const ejercicio='Actividad 8. ¿Cuáles son los componentes de las vacunas? Enumere los componentes.';
const otro='Vacunas y vectores. Calendario de vacunación. Dosis, refuerzos y edades. '.repeat(8);
const seccion='III. COMPOSI-\nCIÓN DE LAS VACUNAS. 1. Inmunógeno. 2. Vehículo. ';
const pagina='3. Conservantes. 4. Adyuvante. Acá termina la prueba. IV. OTRO CAPÍTULO. No incluir.';
async function intento(pages,titulo='Componentes'){
 const p=mapaLibre('Vacunas'),no=makeNode(p,p.nodes[0],titulo);
 p.olvidos=[{topic:no.id,text:titulo}];
 const tema=temaTutor(p,no);
 const t={...escolherPergunta({p,no,tema,banco}),tema,respondido:true,falas:[{de:'Vos',texto:'Mi intento'}]};
 const docs=vincular([{id:'modulo-8-inmunoprofilaxis',title:'Cuaderno ficticio',ocr:true,pdf:'/privado',pages}],'Inmunoprofilaxis').fontes;
 t.perguntaVisivel=t.pergunta;
 t.fonte=await fonteTutor(docs,p,no,tema,t.q,undefined,t.vacunas,0,undefined,t.pergunta);
 const {contexto,pergunta}=consultaTutor(p,no,t,'resposta');
 assert.ok(pergunta.length<=2000&&contexto.length<=16000);
 assert.doesNotMatch(contexto,/modulo-8-inmunoprofilaxis|\/privado|OTRO CAPÍTULO/);
 return {p,no,t,d:JSON.parse(contexto)};
}

test('Olvidos conserva la rama, reúne una enumeración partida y deja fuera las actividades',async()=>{
 for(const label of ['Componentes','Composición','Adyuvantes','Inmunógeno']){
  const {p,no,t,d}=await intento([ejercicio,otro,seccion,pagina,otro],label);
  const [prioridad]=prioridadesTutor({p,banco,modo:'lacunas'});
  assert.equal(prioridad.id,no.id);
  assert.equal(prioridad.motivo,'Marcado en Olvidos');
  assert.equal(d.fuente.pagina,3);
  assert.equal(d.fuente.ocr,true);
  assert.match(d.extracto,/COMPOSICIÓN DE LAS VACUNAS.*Vehículo/);
  assert.deepEqual(d.fragmentos.map(x=>x.pagina),[4]);
  assert.match(d.fragmentos[0].extracto,/Acá termina la prueba/);
  assert.equal(d.calendario.pais,'Argentina');
  assert.equal(d.calendario.esquemas,undefined);
  assert.equal(pedidoVacunas('El inmunógeno, ¿está bien?',t.vacunas),undefined);
 }
});

test('el título manda aunque cambie de página y el contenido empiece después de un preámbulo largo',async()=>{
 const {d}=await intento([ejercicio,otro.repeat(5)+seccion+pagina,otro]);
 assert.equal(d.fuente.pagina,2);
 assert.match(d.extracto,/COMPOSICIÓN.*4. Adyuvante/);
 assert.doesNotMatch(d.extracto,/vectores|Calendario/);
 assert.equal(d.fragmentos,undefined);
});

test('un límite de capítulo no se cruza para completar una lista y el calendario solo no acredita composición',async()=>{
 const pages=Array(39).fill('');
 const {d}=await intento([...pages,seccion,pagina]);
 assert.equal(d.fuente.pagina,40);
 assert.equal(d.fragmentos,undefined);
 assert.equal((await intento([otro])).d.fuente,undefined);
 assert.equal((await intento([])).d.fuente,undefined);
});

test('otro tema recibe texto ampliado, numeración real y un máximo de dos apoyos sin identificadores',async()=>{
 const p=mapaLibre('Trypanosoma cruzi'),no=makeNode(p,p.nodes[0],'Morfología');
 const pages=['Actividad. ¿Qué morfología presenta Trypanosoma cruzi?'];
 for(let i=0;i<5;i++)pages.push('Morfología de Trypanosoma cruzi. '+'Descripción ficticia. '.repeat(32)+'Detalle final '+i+'.');
 const docs=[{id:'id-interno',title:'Apunte',pages,pdf:'url-interna'}];
 const fonte=await fonteTutor(docs,p,no,'chagas',null,undefined,null,0,null,'¿Cómo es su morfología?');
 assert.match(fonte.snippet,/Detalle final/);
 assert.ok(fonte.pagina>1);
 const t={fonte,falas:[{de:'Vos',texto:'Prueba'}],pergunta:'Pregunta',tema:'chagas'};
 const {contexto}=consultaTutor(p,no,t,'resposta');
 assert.doesNotMatch(contexto,/url-interna|id-interno/);
 const d=JSON.parse(contexto);
 assert.equal(d.extracto,fonte.snippet);
 assert.ok((d.fragmentos?.length||0)<=2);
});

test('volver a corregir usa el intento original y conserva la charla sin enviar la corrección anterior',async()=>{
 const {p,no,t}=await intento([seccion,pagina]);
 t.falas.push({de:'ChatGPT',texto:'Evaluación desactualizada'});
 const {contexto}=consultaTutor(p,no,{...t,revisarPDF:true},'resposta');
 const d=JSON.parse(contexto);
 assert.deepEqual(d.dialogo.at(-1),['Vos','Mi intento']);
 assert.doesNotMatch(contexto,/Evaluación desactualizada/);
 assert.equal(t.falas.length,2);
 assert.equal(d.fragmentos[0].pagina,2);
});

test('la vista previa no propone agregar una advertencia sobre el PDF como apunte',async()=>{
 const {p,t}=await intento([otro]);
 const original={...t,acao:'resposta',no:p.nodes[0],rotulo:'ChatGPT',exibido:'El extracto no permite confirmar la lista.'};
 assert.equal(sugerirEstudio(p,original),null);
 const libre=mapaLibre('Vacunas');
 const normal={...original,no:libre.nodes[0],exibido:'Esta es la lista del ejemplo de prueba.'};
 assert.equal(sugerirEstudio(libre,normal).acoes.at(-1).nota,normal.exibido);
 assert.equal(sugerirEstudio(libre,{...normal,exibido:original.exibido}),null);
});
