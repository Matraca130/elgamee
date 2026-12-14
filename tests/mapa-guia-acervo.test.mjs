import {test} from 'node:test';
import assert from 'node:assert/strict';
import {consultaGuiaPDF} from '../dist/mapa-guia-pdf.js';
import {vincular} from '../dist/mapa-fontes-curso.js';

const apuntes=[
 {id:'apunte-respiratorio',title:'Apunte · Virus respiratorios',pdf:'privado',pages:[
  'Influenza. El ciclo figura en el recuadro verde.','Influenza. El diagnóstico figura en el margen superior.']},
 {id:'apunte-vih',title:'Apunte · VIH',pages:[
  'VIH. El ciclo figura en el recuadro azul. El marcador p24 ocupa una fila.','VIH. El diagnóstico tiene un dibujo rectangular.']},
 {id:'apunte-herpes',title:'Apunte · Herpesvirus',ocr:true,pages:[
  'Herpesvirus. VCA y EBNA tienen dos filas independientes.','Herpesvirus. El diagnóstico ocupa el cuadro amarillo.']},
 {id:'libre',title:'Guía · Astronomía',pages:['','Júpiter y sus lunas se muestran en el cuadro del capítulo.','Órbitas descritas con la etiqueta semieje.']}
];
function preguntar(actual,anterior='',lista=apuntes,op={}){
 const acervo={docs:lista,manual:lista.length===1};
 return consultaGuiaPDF({base:'Influenza',actual,anterior,acervo,docs:t=>vincular(lista,t).fontes,...op});
}

test('el inventario usa las páginas con texto, sin citas y sin perder el foco de la charla',()=>{
 for(const q of ['¿Tenés acceso automático a todos los PDFs vinculados?',
  '¿Tenés acceso a todos los PDFs para responder las preguntas de parciales de 2025?',
  '¿Qué PDFs podés consultar?', '¿A qué PDFs tenés acceso ahora?', '¿Tenés todos los PDFs?',
  '¿Cuántos PDF hay?', '¿Qué otros PDF podés ver?', 'Quais PDFs estão disponíveis?']){
  const r=preguntar(q,'VIH');
  assert.equal(r.soloInventario,true,q);
  assert.equal(r.totalPDF,4);assert.equal(r.paginas,8);
  assert.equal(r.consultados,0);
  assert.deepEqual(r.temas,['VIH']);
  assert.equal(r.texto,'');
  assert.match(r.inventario,/Astronomía \(2\/3 pág/);
  assert.match(r.inventario,/Virus respiratorios/);
  assert.match(r.inventario,/Herpesvirus/);
  assert.doesNotMatch(r.inventario,/privado|recuadro|EBNA|Júpiter/);
 }
 const sin=preguntar('¿Cuántos PDF hay?','',[]);
 assert.equal(sin.conectado,false);assert.equal(sin.totalPDF,0);assert.equal(sin.texto,'');
});

test('la conversación cambia y compara capítulos, sigue con una pregunta implícita y vuelve al mapa',()=>{
 const antes=structuredClone(apuntes);
 const a=preguntar('Ahora el ciclo de VIH','Influenza');
 assert.deepEqual(a.temas,['VIH']);assert.equal(a.consultados,1);
 assert.match(a.texto,/azul/);assert.doesNotMatch(a.texto,/verde/);
 const b=preguntar('¿Y su diagnóstico?',a.temas.join(' y '));
 assert.equal(b.pasajes[0].pagina,2);assert.match(b.texto,/rectangular/);
 const c=preguntar('Comparalo con Influenza',b.temas.join(' y '));
 assert.deepEqual(c.temas,['VIH','Influenza']);assert.equal(c.consultados,2);
 assert.equal(c.pasajes.length,2);
 assert.deepEqual(c.pasajes.map(p=>p.titulo),['Apunte · VIH','Apunte · Virus respiratorios']);
 assert.deepEqual(preguntar('¿Y el diagnóstico de ambos?',c.temas.join(' y ')).pasajes.map(p=>p.pagina),[2,2]);
 assert.deepEqual(preguntar('Volvamos al mapa','VIH').temas,['Influenza']);
 assert.deepEqual(apuntes,antes);
});

test('un marcador o una frase fuera del capítulo cambian la fuente y la nueva referencia se conserva',()=>{
 const r=preguntar('¿Qué significa el marcador EBNA?', 'VIH');
 assert.deepEqual(r.temas,['Herpesvirus']);
 assert.match(r.texto,/VCA y EBNA/);assert.doesNotMatch(r.texto,/p24/);
 assert.ok(r.pasajes[0].trechoOCR);
 assert.match(preguntar('¿Y su diagnóstico?',r.temas.join(' y ')).texto,/amarillo/);
 const libre=preguntar('¿Cómo se define semieje?','VIH');
 assert.equal(libre.pasajes[0].pagina,3);
 assert.equal(libre.pasajes[0].tema,'Astronomía');
 assert.match(preguntar('¿Y las lunas?',libre.temas.join(' y ')).texto,/Júpiter/);
 assert.match(preguntar('Pasemos al PDF de Astronomía','VIH').texto,/Astronomía · pág\. 2/);
 assert.equal(preguntar('Compará con Astronomía','VIH').consultados,2);
});

test('la reconsulta busca en el acervo habilitado sin ampliar una selección manual ni completar comparaciones parciales',()=>{
 for(const op of [{reconsulta:true},{}]){
  const q=op.reconsulta?'VCA EBNA':'Buscá VCA y EBNA en todos los PDFs';
  assert.match(preguntar(q,'VIH',apuntes,op).texto,/VCA y EBNA/);
  const restringida=preguntar(q,'VIH',[apuntes[1]],op);
  assert.equal(restringida.totalPDF,1);
  assert.match(restringida.inventario,/Selección manual/);
  assert.doesNotMatch(JSON.stringify(restringida),/Herpesvirus|Astronomía|EBNA/);
  assert.equal(restringida.texto,'');
 }
 const incompleta=preguntar('Compará el ciclo con VIH','Influenza',[apuntes[0]]);
 assert.deepEqual(incompleta.faltan,['VIH']);
 assert.deepEqual(incompleta.pasajes,[]);
 assert.equal(incompleta.texto,'');
});

test('el inventario grande y la recuperación tienen presupuestos independientes y no exportan enlaces',()=>{
 const docs=Array.from({length:100},(_,i)=>({id:'d'+i,title:'Manual '+i+' https://privado.local/test '+'x'.repeat(165),pdf:'privado',
  pages:['Detalle de astronomía '+i+' '+'relleno '.repeat(420)]}));
 const r=preguntar('astronomía','',docs,{reconsulta:true});
 assert.equal(r.totalPDF,100);assert.equal(r.paginas,100);
 assert.equal(r.pasajes.length,3);assert.equal(r.consultados,3);
 assert.ok(r.pasajes.every(h=>h.snippet.length<=1460));
 assert.ok(r.inventario.length<=1500);assert.match(r.inventario,/más\./);
 assert.ok(r.texto.length<=5000);
 assert.doesNotMatch(JSON.stringify(r),/privado/);
});
