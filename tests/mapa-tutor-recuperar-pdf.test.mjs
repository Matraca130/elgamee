import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {vincular} from '../dist/mapa-fontes-curso.js';
import {fonteTutor,temaTutor} from '../dist/mapa-tutor-estudo.js';

function buscar(tema,rama,docs,pregunta,intento=''){
 const p=mapaLibre(tema);
 const no=rama.reduce((padre,titulo)=>makeNode(p,padre,titulo),p.nodes[0]);
 return fonteTutor(docs,p,no,temaTutor(p,no),null,undefined,null,0,null,pregunta,intento);
}

test('una pregunta precisa pesa más que el nombre del PDF y se combinan apuntes del mismo tema',async()=>{
 const docs=[
  {id:'a',title:'VIH',pages:['Diagnóstico general. Comparación de distintas edades.']},
  {id:'b',title:'Guía del curso',pages:['','Diagnóstico en menores de 18 meses. El apunte describe la población del ejemplo.']},
  {id:'c',title:'Hepatitis C',pages:['Diagnóstico en menores de 18 meses. El caso se refiere a otro agente.']}
 ];
 const h=await buscar('VIH',['Diagnóstico'],docs,'¿Cómo es el diagnóstico en menores de 18 meses?');
 assert.equal(h.id,'b');
 assert.equal(h.pagina,2);
 assert.deepEqual(h.complementos.map(x=>x.id),['a']);
});

test('conserva una página cuando el diagnóstico está antes de la ventana corta de búsqueda',async()=>{
 const pagina='Diagnóstico serológico. '+('texto de relleno '.repeat(23))+
  'En el estudio, VCA y EBNA son marcadores del ejemplo. '+('texto final '.repeat(50));
 const h=await buscar('Herpes',['Diagnóstico'],[{id:'a',title:'Herpes',pages:[pagina]}],
  '¿Qué indican VCA y EBNA?');
 assert.equal(h.pagina,1);
 assert.match(h.snippet,/Diagnóstico serológico/);
 assert.match(h.snippet,/VCA y EBNA/);
});

test('la sigla de la última intervención recupera una página que el índice general no detecta',async()=>{
 const docs=[{id:'a',title:'Dengue',ocr:true,pages:[
  'Diagnóstico de dengue. Pruebas e interpretación.',
  'Introducción. '.repeat(180)+'Estudio de laboratorio. En esta sección se interpreta NS‑1.'
 ]}];
 const h=await buscar('Dengue',['Diagnóstico'],docs,'¿Qué buscarías?','Al principio, pediría NS 1.');
 assert.equal(h.pagina,2);
 assert.equal(h.trechoOCR,true);
 assert.match(h.snippet,/NS‑1/);
 assert.ok(h.snippet.length<=1460);
 assert.equal(h.complementos[0].pagina,1);
});

test('las equivalencias del dictado no cambian la cita ni recuperan fuera del capítulo',async()=>{
 const pages=[];
 pages[211]='Dengue. Diagnóstico. Solo menciona serología.';
 pages[218]='La sección de sorologia enumera los anticorpos Ig M.';
 pages[223]='Dengue. Diagnóstico por IgM. Ejemplo fuera del recorte.';
 const docs=vincular([{id:'gp-cursada',title:'Guía',pages}],'Dengue').fontes;
 const h=await buscar('Dengue',['Diagnóstico','IgM'],docs,'¿Qué anticuerpo se menciona?');
 assert.equal(h.pagina,219);
 assert.equal(h.snippet,pages[218]);
 assert.equal(h.complementos,undefined);
});

test('la consigna del taller y el título del capítulo no prueban un dato ausente',async()=>{
 const docs=[{id:'a',title:'VIH',pages:[
  'Índice. Método de diagnóstico por PCR.',
  'Actividad. ¿Qué técnica utilizarías para el diagnóstico por PCR?',
  'Diagnóstico. Introducción al tema general.'
 ]}];
 assert.equal(await buscar('VIH',['Diagnóstico'],docs,'¿Qué dice sobre la PCR?'),undefined);
 docs[0].pages.push('Diagnóstico. La tabla describe el método P.C.R. en el ejemplo.');
 const h=await buscar('VIH',['Diagnóstico'],docs,'¿Qué dice sobre la PCR?');
 assert.equal(h.pagina,4);
 assert.equal(h.complementos,undefined);
});

test('una sigla del nodo también encuentra su forma desarrollada en el documento',async()=>{
 const docs=[{id:'a',title:'Apunte',pages:[
  'Reacción en cadena de la polimerasa. Desarrollo del ejemplo en la guía.'
 ]}];
 const h=await buscar('VIH',['Diagnóstico','PCR'],docs,'¿Qué explica sobre PCR?');
 assert.equal(h.snippet,docs[0].pages[0]);
});

test('en vacunas se buscan las edades solicitadas en los PDF, sin confundirlas con la actividad o con otra visita',async()=>{
 const docs=[
  {id:'modulo-8-inmunoprofilaxis',title:'Inmunoprofilaxis',pages:[...Array(36).fill(''),
   'Actividad. ¿Qué vacunas y refuerzos corresponden a los 3 y 6 meses?']},
  {id:'a',title:'Calendario',pages:['Vacunas a los 5 meses. Ejemplo distinto.','Vacunas a los 3 meses. Dosis del ejemplo A.']},
  {id:'b',title:'Segundo apunte',pages:['Vacunas a los 6 meses. Dosis del ejemplo B.']}
 ];
 const h=await buscar('Vacunas',['3 y 6 meses'],docs,'¿Qué vacunas corresponden a los 3 y 6 meses?');
 assert.deepEqual([h,...h.complementos].map(x=>[x.id,x.pagina]).sort(),[['a',2],['b',1]]);
 const unica=await buscar('Vacunas',['6 meses'],docs,'¿Qué vacunas corresponden a los 6 meses?');
 assert.equal(unica.id,'b');
 assert.equal(unica.complementos,undefined);
 assert.equal(await buscar('Vacunas',['6 meses'],docs.slice(0,2),'¿Qué vacunas corresponden a los 6 meses?'),undefined);
});
