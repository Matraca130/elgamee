import test from 'node:test';
import assert from 'node:assert/strict';
import {fuenteObjetivo} from '../dist/mapa-tutor-fuentes-objetivo.js';
import {vincular} from '../dist/mapa-fontes-curso.js';
import {consultaTutor} from '../dist/mapa-tutor-estudo.js';
import {validarCitas,marcasPDF,citasDelTurno} from '../dist/mapa-tutor-evidencia.js';
import {mapaLibre} from '../dist/mapa-modelo.js';

const a='Ascaris lumbricoides. El ciclo se señala con un círculo verde.';
const b='Trichuris trichiura. El ciclo se señala con un triángulo amarillo.';
const c='Giardia intestinalis. El ciclo se señala con un cuadrado azul.';
const buscar=(lista,op={})=>fuenteObjetivo({docs:n=>vincular(lista,n).fontes,titulo:'Ascaris',eje:'ciclo',...op});

test('un objetivo atraviesa los capítulos sin consultar la raíz ni exponer enlaces o documentos completos',()=>{
 const p=mapaLibre('Mapa libre'),antes=structuredClone(p),consultas=[];
 const fuentes=[{id:'a',title:'Manual',pages:['Dato privado sin relación.',c,'',a,b],ocr:true,pdf:'enlace-privado'}];
 const docs=(titulo,porTema)=>{
  consultas.push([titulo,porTema]);
  return vincular(fuentes,titulo).fontes;
 };
 for(const [titulo,pagina,frase] of [['Ascaris lumbricoides',4,a],['Giardia intestinalis',2,c],['Trichuris trichiura',5,b]]){
  const fonte=fuenteObjetivo({docs,titulo,eje:'ciclo',pregunta:'Quiero estudiar todos los ciclos de los parásitos'});
  assert.deepEqual(fonte,{id:'a',titulo:'Manual',tema:titulo,trechoOCR:true,pagina,snippet:frase});
  const {contexto}=consultaTutor(p,p.nodes[0],{falas:[],fonte},'explicar');
  assert.doesNotMatch(contexto,/enlace-privado|Dato privado/);
  const datos=JSON.parse(contexto),refs=validarCitas([frase],datos);
  assert.equal(refs[0].pagina,pagina);
  assert.equal(validarCitas([frase===a?b:a],datos),null);
  const marcas=marcasPDF(refs,fonte);
  assert.equal(citasDelTurno({fonte,marcasPDF:marcas})[0].cita,frase);
  assert.deepEqual(citasDelTurno({fonte:{...fonte,snippet:'Cambio de documento'},marcasPDF:marcas}),[]);
 }
 assert.deepEqual(consultas,[['Ascaris lumbricoides',true],['Giardia intestinalis',true],['Trichuris trichiura',true]]);
 assert.deepEqual(p,antes);
});

test('recupera continuaciones en el capítulo correcto y separa dos especies en la transición',()=>{
 const pages=[];
 pages[2]='El ciclo se ilustra mediante una ficha naranja en este capítulo.';
 pages[4]='Ascaris lumbricoides. Morfología y aspecto de la figura. '+b;
 pages[14]='Una etapa sin nombre en una página compartida.';
 pages[21]=a;
 const material=[{id:'study-intestinales',title:'Guía',pages}];
 const ascaris=buscar(material);
 assert.equal(ascaris.pagina,3);
 assert.equal(ascaris.complementos,undefined);
 const trichuris=buscar(material,{titulo:'Trichuris trichiura'});
 assert.equal(trichuris.pagina,5);
 assert.equal(trichuris.snippet,b);
 assert.equal(buscar(material,{titulo:'Giardia'}),undefined);
});

test('ignora preguntas sin desarrollo, títulos, otros ejes y material fuera de la selección manual',()=>{
 const paginas=['Índice. Ascaris y su ciclo.','¿Cuál es la etapa del ciclo de Ascaris?',
  'Actividad 1. Describa el ciclo de Ascaris.', 'Ver todos los ciclos de los parásitos.',
  'Ascaris lumbricoides. Ciclo biológico.',b,'Ascaris. El diagnóstico se ilustra con una cruz.'];
 const seleccion=[{id:'a',title:'Ascaris',pages:paginas}];
 assert.equal(buscar(seleccion),undefined);
 assert.equal(buscar(seleccion,{eje:'diagnostico'}).pagina,7);
 assert.equal(buscar([]),undefined);
 assert.equal(buscar(seleccion,{titulo:''}),undefined);
});

test('la última respuesta actualiza el orden de evidencias sin duplicados y con un máximo de tres páginas',()=>{
 const otra='Ascaris. La etapa con una estrella roja aparece en el margen.';
 const docs=[{id:'a',title:'Ascaris',pages:[a,a,'El ciclo también se representa con una espiral.', 'El ciclo incluye dos símbolos en la lámina.']},
  {id:'f',title:'Otro apunte',pages:[otra]}];
 const hit=buscar(docs,{intento:'Creo que corresponde a la estrella roja.'});
 assert.equal(hit.snippet,otra);
 const pasajes=[hit,...hit.complementos];
 assert.equal(pasajes.length,3);
 assert.equal(new Set(pasajes.map(h=>h.snippet)).size,3);
 docs.pop();
 assert.doesNotMatch(JSON.stringify(buscar(docs,{intento:'estrella roja'})),/estrella/);
});

test('una búsqueda de etapa localiza un detalle tardío sin repetir el nombre del agente ni copiar todo el apunte',()=>{
 const texto='Introducción sin conexión. '.repeat(135)+'La migración se muestra con una estrella roja en el ejemplo.';
 const r=buscar([{id:'a',title:'Ascaris',pages:[texto]}],{pregunta:'¿Qué indica la estrella?'});
 assert.match(r.snippet,/migración/);
 assert.ok(r.snippet.length<=1460);
 assert.equal(r.pagina,1);
});

test('un encabezado lejano no desplaza el eje solicitado ni avala otra sección',()=>{
 const relleno='Tema introductorio bastante extenso. '.repeat(100);
 const inicio='Ascaris lumbricoides. '+relleno;
 const fin='Ciclo. Una referencia local al final del capítulo.';
 const valido=buscar([{id:'a',title:'Apunte',pages:[inicio+fin]}]);
 assert.ok(valido.snippet.endsWith(fin));
 assert.ok(valido.snippet.length<=1460);
 assert.equal(buscar([{id:'a',title:'Apunte',pages:[inicio+'Trichuris trichiura. '+relleno+fin]}]),undefined);
});
