import test from 'node:test';
import assert from 'node:assert/strict';
import {consultarMapa} from '../dist/mapa-chat-consulta.js';
import {initial} from '../dist/mapa-exemplos.js';
import {page,makeNode,outline,rootOf,connect} from '../dist/mapa-modelo.js';

const pagina=p=>'Página “'+rootOf(p).title+'”\n'+outline(p,rootOf(p).id);
const [cruzi,gondii]=initial().pages;

test('lista las ramas directas de la página y del tema nombrado en ES y PT',()=>{
 const ctx=pagina(cruzi);
 for(const q of ['¿Qué ramas hay?', '¿Qué ramas tiene esta página?', 'Quais são os tópicos desta página?']){
  assert.deepEqual(consultarMapa(q,ctx).split('\n').slice(1),
   ['• Morfologia','• Ciclo biológico','• Transmissão','• Hospedeiros']);
 }
 const respuesta=consultarMapa('¿Qué ramas hay en morfología?',ctx);
 assert.match(respuesta,/Tripomastigota/);
 assert.doesNotMatch(respuesta,/Vetorial/);
 assert.match(consultarMapa('Quais são os ramos de transmissão?',ctx),/Congênita/);
});

test('recupera notas y sinónimos dentro del contexto elegido, sin ampliar el alcance',()=>{
 const ctx=pagina(gondii);
 assert.match(consultarMapa('¿Qué es el ooquiste?',ctx),/Oocisto — Forma ambiental/);
 assert.match(consultarMapa('¿Qué anoté sobre transmisión?',ctx),/Via placentária/);
 assert.match(consultarMapa('¿Qué dice de la morfología?',ctx),/Taquizoíto/);
 assert.match(consultarMapa('¿Qué es la vinchuca?',pagina(cruzi)),/Barbeiro \(triatomíneo\)/);
 assert.match(consultarMapa('O que tenho em morfologia?',ctx),/Multiplicação rápida/);
 assert.match(consultarMapa('¿Qué tengo en ciclo biológico?',ctx),/Reprodução sexuada/);
 assert.match(consultarMapa('¿Qué anoté sobre felídeos?',ctx),/Gato e outros felídeos/);
 const rama=gondii.nodes.find(n=>n.title==='Morfologia');
 const selected='Ramo “Morfologia” em “Toxoplasma gondii”\nToxoplasma gondii\n'+outline(gondii,rama.id);
 for(const q of ['Resumí','Me faz um resumo desse ramo','¿Qué anoté?', '¿Qué ramas hay?']){
  const result=consultarMapa(q,selected);
  assert.match(result,/Bradizoíto/);
  assert.doesNotMatch(result,/Toxoplasma|Via placentária/);
 }
 assert.equal(consultarMapa('¿Qué anoté sobre transmisión?',selected),'');
});

test('separa notas de varias líneas, conexiones y relaciones del ciclo',()=>{
 const p=page('Mapa de prueba'), a=makeNode(p,rootOf(p),'Brote','Día uno\nDía dos');
 const b=makeNode(p,rootOf(p),'Fruta');
 connect(p,a.id,b.id);
 const ctx=pagina(p)+'\n1. Brote → 2. Fruta';
 assert.match(consultarMapa('¿Qué es un brote?',ctx),/Día uno Día dos/);
 assert.equal(consultarMapa('Qué ramas hay',ctx),'Ramas en tus apuntes\n• Brote\n• Fruta');
});

test('no inventa material con una pregunta ajena, sin notas o sin contexto',()=>{
 const ctx=pagina(gondii);
 for(const q of ['¿Cuál es la capital de Francia?','¿Qué es el ooquiste azul?', '¿Qué es el virus X?', '', null]){
  assert.equal(consultarMapa(q,ctx),'');
 }
 for(const empty of ['',undefined,'Página “Prueba”\nPrueba'])assert.equal(consultarMapa('Resumí',empty),'');
 const p=page('Ejemplo');
 makeNode(p,rootOf(p),'Vacío');
 assert.equal(consultarMapa('Qué es vacío',pagina(p)),'');
});

test('resumen breve incluso con anotaciones extensas',()=>{
 const p=page('Proyecto');
 for(let i=0;i<12;i++)makeNode(p,rootOf(p),'Idea '+i,'detalle '.repeat(500));
 const result=consultarMapa('Resumí esta página',pagina(p));
 assert.ok(result.length<=1050);
 assert.match(result,/detalle/);
 assert.match(result,/…/);
});
