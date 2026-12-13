import test from 'node:test';
import assert from 'node:assert/strict';
import {afinesParciales} from '../dist/mapa-tutor-afines.js';
import {bancoTutor} from '../dist/mapa-tutor-banco.js';
import {registroParciales} from '../dist/mapa-tutor-parciales.js';
import {cargarPreguntas,filtrarPreguntas,normalizar,secciones} from '../dist/mapa-preguntas-indice.js';

const banco=await cargarPreguntas();
const porId=new Map(banco.map(q=>[q.id,q]));

test('los dos temas con quince originales tienen parciales relacionados y prácticas propias',async()=>{
 for(const [tema,concepto] of [['dengue','Vector biológico'],['uncinarias','Inmunidad en parasitosis']]){
  const {preguntas,practica,afines}=await bancoTutor(tema,{almacen:null});
  assert.equal(preguntas.length,15);
  assert.deepEqual(afines,await afinesParciales(tema,preguntas));
  assert.ok(afines.some(q=>q.vinculo===concepto));
  const temas=new Set(afines.map(q=>q.vinculo));
  assert.equal(new Set(afines.slice(0,temas.size).map(q=>q.vinculo)).size,temas.size);
  assert.ok(practica.length&&practica.every(q=>!q.parcial));
  assert.ok(afines.every(q=>!preguntas.some(p=>p.id===q.id)));
 }
});

test('las fuentes se abren en el tema de origen y el índice no se modifica',async()=>{
 for(const tema of new Set(secciones.flatMap(([,ids])=>ids))){
  const base=filtrarPreguntas(banco,{tema});
  const adicionales=await afinesParciales(tema,base);
  const todas=base.concat(adicionales);
  assert.equal(todas.length,new Set(todas.map(q=>q.id)).size,tema);
  assert.equal(todas.length,new Set(todas.map(q=>normalizar(q.pregunta))).size,tema);
  for(const q of adicionales){
   const original=porId.get(q.id);
   assert.ok(q.parcial&&q.afin&&q.vinculo&&!q.incompleta);
   assert.ok(original.temas.includes(q.temaFuente)&&!original.temas.includes(tema));
   assert.equal(q.pregunta,original.pregunta);
   assert.deepEqual(q.refs,original.refs);
   assert.deepEqual(q.origenes,original.origenes);
   assert.deepEqual(q.temas,original.temas);
  }
 }
 assert.ok(banco.every(q=>!('afin' in q||'vinculo' in q||'temaFuente' in q)));
});

test('un título general, una familia o la mención en una comparación no trasladan preguntas ajenas',async()=>{
 const dengue=await afinesParciales('dengue');
 assert.ok(dengue.some(q=>q.vinculo==='PCR'));
 assert.ok(dengue.every(q=>!q.temas.includes('zika')&&!q.temas.includes('fiebre-amarilla')));
 const cov=await afinesParciales('sars-cov-2');
 assert.ok(cov.every(q=>!q.temas.includes('bacterias')));
 for(const tema of ['uncinarias','toxoplasma-gondii-taquizoito']){
  assert.ok((await afinesParciales(tema)).every(q=>q.temaFuente!=='vectores'));
 }
 assert.deepEqual(await afinesParciales('Tema desconocido'),[]);
 assert.deepEqual(await afinesParciales('dengue',[],{cargar(){throw Error('Sin conexión')}}),[]);
});

test('omite consignas ya usadas aunque cambien de ID o de puntuación',async()=>{
 const [primera,segunda,...resto]=await afinesParciales('vih');
 const excluir=[primera,{id:'otra',pregunta:segunda.pregunta.toUpperCase()+'!'}];
 assert.deepEqual(await afinesParciales('vih',excluir),resto);
});

test('tras las quince, cada parcial afín conserva su turno al reabrir y da paso a la práctica',async()=>{
 const banco=await bancoTutor('dengue',{almacen:null});
 const datos=new Map(),local={getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v)};
 const retomar=()=>registroParciales(local).abrir('mapa',banco);
 let ronda=retomar();
 for(const q of banco.preguntas)assert.ok(ronda.contestar(q.id));
 for(const q of banco.afines){
  ronda=retomar();
  assert.equal(ronda.estado().actual.id,q.id);
  assert.equal(ronda.estado().hechas,15);
  assert.ok(ronda.contestar(q.id));
 }
 ronda=retomar();
 assert.equal(ronda.estado().actual.id,banco.practica[0].id);
 assert.equal(ronda.estado().hechas,15);
 assert.ok(ronda.estado().activo);
 assert.ok(ronda.pendientes().every(q=>!q.temaFuente));
});
