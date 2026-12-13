import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNode,mapaLibre} from '../dist/mapa-modelo.js';
import {temaTutor} from '../dist/mapa-tutor-estudo.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {memoriaMapa} from '../dist/mapa-tutor-memoria.js';
import {preguntaCentro} from '../dist/mapa-tutor-centro.js';

const banco=await cargarPreguntas();
const chagas=banco.filter(q=>q.temas.includes('chagas'));
const formas=chagas.find(q=>q.pregunta.startsWith('¿Qué formas de Trypanosoma'));
const enlace=chagas.find(q=>q.pregunta.startsWith('Relacioná las teorías inmunitarias'));
const directa=chagas.find(q=>q.pregunta.startsWith('Desarrollá cuatro hipótesis inmunitarias'));
const elegir=(p,datos={})=>preguntaCentro(p,temaTutor(p),{banco,usadas:new Set(),marca:()=>'',memoria:memoriaMapa(null,null),...datos});

test('el centro conecta el ciclo con la inmunidad que falta, aunque ya se estudió patogenia y serología',()=>{
 for(const titulo of ['Chagas','Trypanosoma cruzi','Protozoa','Protozoarios']){
  const p=mapaLibre(titulo),no=p.nodes[0];
  for(const texto of ['Morfología','Ciclo','Patogenia','Serología','Clínica','Hospedadores','Transmisión'])makeNode(p,no,texto);
  const antes=structuredClone(p);
  const pregunta=elegir(p,{anterior:formas.pregunta,usadas:new Set([formas.id])});
  assert.equal(pregunta.q.id,enlace.id,titulo);
  assert.equal(pregunta.pergunta,enlace.pregunta);
  assert.match(pregunta.centro,/Parcial 2024 · Inmunidad/);
  assert.deepEqual(p,antes);
 }
});

test('respeta parciales contestados, marcas del banco y preguntas incompletas. Conserva el enunciado directo si falta el enlace',()=>{
 const p=mapaLibre('Chagas');
 const hechas=chagas.filter(q=>q.parcial&&q!==directa&&q!==enlace).map(q=>q.id);
 const repaso={hechas,cola:[directa.id,enlace.id]},antes=structuredClone(repaso);
 const pregunta=elegir(p,{repaso,marca:id=>id===enlace.id?'hecha':''});
 assert.equal(pregunta.q,directa);
 assert.equal(pregunta.pergunta,directa.pregunta);
 assert.deepEqual(repaso,antes);
 const incompleta=chagas.find(q=>q.pregunta.includes('[incompleta]'));
 assert.equal(elegir(p,{banco:[incompleta,directa]}).q,directa);
});

test('al reabrir, reconoce la fuente de una pregunta reformulada en una rama sin guardar su texto ni dar crédito',()=>{
 const datos=new Map(),local={getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)};
 const p=mapaLibre('Chagas'),no=makeNode(p,p.nodes[0],'Ciclo');
 const memoria=memoriaMapa(local,null);
 const texto='¿Qué papel le darías al sistema inmune en la patogenia?';
 memoria.registrar(p,{no,q:enlace,perguntaVisivel:texto});
 const vuelta=memoriaMapa(local,null);
 const dos=[enlace,directa];
 assert.equal(elegir(p,{memoria:vuelta,banco:dos}).q,directa);
 assert.equal(vuelta.respondidos(p).size,0);
 assert.ok(![...datos.values()].some(s=>s.includes(texto)||s.includes(enlace.id)));
 assert.equal(elegir({...p,id:'otro'},{memoria:vuelta,banco:dos}).q,enlace);
 vuelta.limpar(p);
 assert.equal(elegir(p,{memoria:vuelta,banco:dos}).q,enlace);
});

test('rota las consignas originales antes de practicar y no duplica la última al agotarlas',()=>{
 const p=mapaLibre('Chagas'),no=p.nodes[0],memoria=memoriaMapa(null,null);
 const grupo=[formas,directa,enlace,chagas.find(q=>!q.parcial)];
 const leidas=new Set();
 for(let i=0;i<grupo.length;i++){
  const t=elegir(p,{memoria,banco:grupo});
  assert.equal(t.q.parcial,i<3);
  assert.ok(!leidas.has(t.q.id));
  leidas.add(t.q.id);
  memoria.registrar(p,{no,...t});
 }
 let previa;
 for(let i=0;i<6;i++){
  const t=elegir(p,{memoria,banco:grupo});
  assert.equal(t.q,undefined);
  assert.equal(t.centro,'Práctica');
  assert.ok(t.pergunta&&t.pergunta!==previa);
  memoria.registrar(p,{no,...t});previa=t.pergunta;
 }
 assert.equal(memoria.respondidos(p).size,0);
});

test('la prioridad se adapta a otros temas y no insiste en inmunidad si falta otro eje',()=>{
 const p=mapaLibre('Chagas');
 makeNode(p,p.nodes[0],'Sistema inmune');
 const dx=chagas.find(q=>q.pregunta.startsWith('Compará los estudios'));
 assert.equal(elegir(p,{banco:[directa,enlace,dx]}).q,dx);
 const d=mapaLibre('Dengue'),tema=temaTutor(d);
 const objetivo=banco.find(q=>q.temas.includes(tema)&&q.parcial&&q.pregunta.includes('genoma'));
 const hechas=banco.filter(q=>q.temas.includes(tema)&&q!==objetivo).map(q=>q.id);
 assert.equal(elegir(d,{repaso:{hechas}}).q,objetivo);
 assert.equal(elegir(mapaLibre('Vacunas')),undefined);
 assert.equal(elegir(mapaLibre('Astronomía')),undefined);
});

test('una ficha de error sincronizada orienta el centro sin volver a presentar la misma consigna',()=>{
 const p=mapaLibre('Chagas');
 p.erroresTutor=[{pregunta:enlace.pregunta,falta:'Respuesta inmune',repasado:false}];
 const antes=structuredClone(p);
 const pregunta=elegir(p,{banco:[enlace,directa]});
 assert.equal(pregunta.q,directa);
 assert.deepEqual(p,antes);
});
