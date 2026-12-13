import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {alternativasTutor} from '../dist/mapa-tutor-alternativas.js';
import {focoDelCamino,preguntaPertinente} from '../dist/mapa-tutor-foco.js';

for(const [tema,rama,concepto] of [
 ['Chagas','Patogenia/Entrada','lisosomas'],['Chagas','Morfología','amastigote'],
 ['Chagas','Ciclo','amastigote'],['Chagas','Transmisión','vía oral'],
 ['Dengue','Clínica','fiebre'],['Dengue','Diagnóstico','NS1'],
 ['Influenza A','Genoma','neuraminidasa'],['Influenza A','','NA'],
 ['VIH','Genoma','gag'],['Apuntes','','un concepto libre']
]){
 test('las alternativas mantienen el foco de '+[tema,rama,concepto].join(' / '),()=>{
  const p=mapaLibre(tema);
  const no=[...rama.split('/').filter(Boolean),concepto].reduce((n,k)=>makeNode(p,n,k),p.nodes[0]);
  const t={tema,foco:focoDelCamino(p.nodes,false)};
  const lista=alternativasTutor(p,no,t);
  assert.ok(lista.length>=4&&lista.length<=6);
  assert.equal(new Set(lista.map(x=>x.objetivo)).size,lista.length);
  assert.ok(lista.filter(x=>!['función','momento'].includes(x.objetivo)).length>=3);
  for(const {pergunta} of lista){
   assert.ok(pergunta.includes(concepto),pergunta);
   assert.ok(preguntaPertinente(t,pergunta),pergunta);
  }
 });
}

test('prioriza lo que falta en la nota, los hijos y el último intento de esa rama',()=>{
 const p=mapaLibre('Dengue'),no=makeNode(p,p.nodes[0],'Diagnóstico');
 no.note='Muestra de sangre';
 makeNode(p,no,'PCR');
 makeNode(p,p.nodes[0],'Interpretación');
 const t={foco:{eje:'diagnostico'},ultimaTentativa:'En los primeros días. Texto no verificable.'};
 const antes=structuredClone(p);
 const opciones=alternativasTutor(p,no,t);
 assert.equal(opciones[0].objetivo,'interpretación');
 assert.ok(opciones[0].pergunta.includes('PCR'));
 assert.equal(alternativasTutor(p,no,{...t,vistos:['interpretación']})[0].objetivo,'limitación');
 assert.doesNotMatch(JSON.stringify(opciones),/Texto no verificable/);
 assert.deepEqual(p,antes);
});

test('un título libre largo con signos de pregunta conserva el límite del globo',()=>{
 const p=mapaLibre('¿Por qué?\n'+('tema '.repeat(18)));
 for(const {pergunta} of alternativasTutor(p,p.nodes[0]))assert.match(pergunta,/^¿[^¿?\n]{3,98}\?$/);
});

test('la última tentativa puede marcar un punto pendiente de la entrada',()=>{
 const p=mapaLibre('Chagas'),padre=makeNode(p,p.nodes[0],'Entrada');
 const no=makeNode(p,padre,'Lisosomas');
 const [siguiente]=alternativasTutor(p,no,{ultimaTentativa:'Ya sé su función. Me falta ubicar el momento.'});
 assert.equal(siguiente.objetivo,'momento');
 assert.match(siguiente.pergunta,/Lisosomas.*entrada/);
});
