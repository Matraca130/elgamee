import {test} from 'node:test';
import assert from 'node:assert/strict';
import {consultarPDF} from '../dist/mapa-consulta-pdf.js';
import {vincular} from '../dist/mapa-fontes-curso.js';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {consultaTutor,fonteTutor,temaTutor} from '../dist/mapa-tutor-estudo.js';
import {validarCitas} from '../dist/mapa-tutor-evidencia.js';
import {pistasDoNo,fragmentosChat} from '../dist/mapa-guia-pdf.js';
import {inferirRelacion} from '../dist/mapa-tutor-inferencia.js';

const a='Ascaris lumbricoides. El ciclo se señala con un círculo verde.';
const b='Giardia intestinalis. El ciclo se señala con un cuadrado azul.';
const c='Trichuris trichiura. El ciclo se señala con un triángulo amarillo.';
const apuntes=[
 {id:'a',title:'Ascaris',pages:['Índice de Ascaris y su ciclo.',a],pdf:'enlace-privado'},
 {id:'b',title:'Giardia',pages:[b],ocr:true},
 {id:'c',title:'Trichuris',pages:[c]},
 {id:'d',title:'Toxoplasma',pages:['El ciclo de Toxoplasma usa una etiqueta violeta.']}
];
const resolver=lista=>titulo=>vincular(lista,titulo).fontes;
function consulta(actual,lista=apuntes,anterior=''){
 return consultarPDF({base:'Ascaris',actual,anterior,docs:resolver(lista)});
}

test('busca en dos archivos, conserva la página y el OCR y valida una cita por tema',()=>{
 const {texto,fonte,faltan}=consulta('Compará el ciclo con Giardia');
 assert.deepEqual(faltan,[]);
 assert.equal(fonte.pagina,2);
 assert.equal(fonte.snippet,a);
 assert.equal(fonte.complementos[0].snippet,b);
 assert.ok(fonte.complementos[0].trechoOCR);
 assert.doesNotMatch(texto,/privado|Índice|triángulo|violeta/);
 const p=mapaLibre('Ascaris');
 const datos=JSON.parse(consultaTutor(p,p.nodes[0],{falas:[],fonte},'explicar').contexto);
 for(const citas of [[a],[b],[a,a],[b,c]])assert.equal(validarCitas(citas,datos),null);
 assert.deepEqual(validarCitas([b,a],datos).map(r=>r.titulo),['Giardia','Ascaris']);
});

test('el tercer agente sustituye al par anterior y no rescata documentos no seleccionados',()=>{
 const r=consulta('Ahora el ciclo de Trichuris',apuntes,'Ascaris y Giardia');
 assert.equal(r.fonte.snippet,c);
 assert.doesNotMatch(r.texto,/Ascaris|Giardia|Toxoplasma/);
 const incompleta=consulta('Compará con Giardia',apuntes.slice(0,1));
 assert.deepEqual(incompleta.faltan,['Giardia intestinalis']);
 assert.equal(incompleta.texto,'');
 assert.equal(incompleta.fonte,undefined);
});

test('la explicación de cada capítulo prevalece sobre una lista y sobre la primera mención de una página larga',()=>{
 const pages=[];
 pages[0]='Ascaris, Strongyloides y Necator. Compará las formas infectantes. Panorama sobre capacidad infectante.';
 pages[2]='Recuadro azul. El texto sobre el huevo describe el estadio L 2 o L-3. Puede variar según la fuente.';
 pages[7]='[Manuscrito · lectura parcial] Larva filariforme. Forma infectante.';
 pages[8]='Larva filariforme. '+'Texto de relleno. '.repeat(150)+'Recuadro violeta. Larva de prueba (forma infectante).';
 pages[10]='Recuadro verde. La etiqueta de la larva dice «infectante».';
 pages[11]='Strongyloides. Diagnóstico. Para confirmar la etiqueta «larva filariforme» ver los métodos de diagnóstico.';
 const libro={id:'study-intestinales',title:'Ensayo',pages,ocr:true};
 const resumen={id:'general',title:'General',pages:[pages[0]]};
 const anterior='Ascaris, Strongyloides y Necator';
 for(const actual of ['Compará las formas infectantes de '+anterior,'¿Y la forma infectante de cada uno?',
   'Qual é a forma infectante?','Quiero confirmar la forma infectante de '+anterior]){
  const {fonte,texto}=consulta(actual,[resumen,libro],anterior);
  assert.deepEqual([fonte,...fonte.complementos].map(h=>h.pagina),[3,11,9]);
  assert.match(texto,/L 2 o L-3. Puede variar/);
  assert.match(texto,/Recuadro violeta/);
  assert.doesNotMatch(texto,/Panorama|Manuscrito/);
  assert.ok(texto.length<4600);
 }
 const grupo=consulta('Formas infectantes de los geohelmintos',[resumen,libro]);
 assert.deepEqual([grupo.fonte,...grupo.fonte.complementos].map(h=>h.pagina).sort((a,b)=>a-b),[3,9,11]);
});

test('la rama, el Tutor y el chat recuperan la continuación sin repetir el agente y respetan el capítulo',async()=>{
 const p=mapaLibre('Ascaris'),n=makeNode(p,p.nodes[0],'Forma infectante');
 const pages=['Ascaris lumbricoides. Cuadro general de capacidad infectante.'];
 pages[2]='Ficha de ejemplo. El huevo está marcado con un estadio L 2 / L-3. Puede variar según la fuente.';
 pages[10]='Fuera del capítulo. Larva de prueba, forma infectante. Ascaris L2 y L3.';
 const docs=resolver([{id:'study-intestinales',title:'Ensayo',pages}]);
 const fuentes=docs('Ascaris'),q='¿Cuál es su forma infectante?';
 const h=await fonteTutor(fuentes,p,n,temaTutor(p),null,undefined,null,0,null,q);
 assert.equal(h.pagina,3);
 assert.equal(pistasDoNo(fuentes,p,n,'Ascaris',docs)[0].page,3);
 for(const pregunta of [q,'¿L2 o L3?']){
  const texto=fragmentosChat(fuentes,'Ascaris',pregunta);
  assert.match(texto,/^Ensayo · pág\. 3\n/);
  assert.doesNotMatch(texto,/Fuera del capítulo/);
 }
});

test('una página de transición no demuestra ambos temas. La continuación conserva el número físico',()=>{
 const pages=[];
 pages[14]=b;
 const libro={id:'study-intestinales',title:'Guía',pages};
 assert.deepEqual(consulta('Compará con Giardia',[libro]).faltan,['Ascaris lumbricoides']);
 pages[2]='El ciclo se presenta en el gráfico de la página anterior.';
 const r=consulta('Compará el ciclo con Giardia',[libro]);
 assert.deepEqual(r.faltan,[]);
 assert.deepEqual([r.fonte.pagina,r.fonte.complementos[0].pagina],[3,15]);
 assert.equal(r.texto.split(b).length,2);
});

test('la guía de un nieto utiliza el capítulo señalado sin modificar el mapa',()=>{
 const p=mapaLibre('Ascaris'),rama=makeNode(p,p.nodes[0],'Giardia');
 const ciclo=makeNode(p,rama,'Ciclo');
 const ambos=makeNode(p,p.nodes[0],'Compará con Giardia');
 const antes=structuredClone(p);
 const buscar=n=>pistasDoNo([apuntes[0]],p,n,'Ascaris lumbricoides',resolver(apuntes));
 assert.deepEqual(buscar(ciclo).map(h=>h.snippet),[b]);
 assert.deepEqual(buscar(ambos).map(h=>h.snippet),[a,b]);
 assert.deepEqual(p,antes);
});

test('una propuesta proactiva con una sola cita no acredita la comparación',async()=>{
 const p=mapaLibre('Ascaris'),antes=structuredClone(p),texto='Relacioná con Giardia';
 const turno={fonte:consulta(texto).fonte};
 for(const citas of [[a],[a,b]]){
  const r=await inferirRelacion({p,focoId:p.nodes[0].id,texto,turno,consultar:async({contexto})=>{
   const {estudo,foco}=JSON.parse(contexto);
   assert.equal(estudo.extracto,a);
   assert.equal(estudo.fragmentos[0].extracto,b);
   return JSON.stringify({mensagem:'Dos símbolos distintos.',operacoes:[{op:'criar',pai:foco,titulo:'Símbolos'}],citas});
  }});
  assert.equal(r.acciones.length,citas.length-1);
 }
 assert.deepEqual(p,antes);
});

test('tres temas conservan un fragmento cada uno dentro del límite, incluso con caracteres escapados',()=>{
 const lista=apuntes.map(d=>({...d,pages:d.pages.map(s=>s+' \u0001'.repeat(1400))}));
 const p=mapaLibre('Virología'),no=p.nodes[0];
 const {texto,fonte}=consulta('Ascaris, Giardia y Trichuris',lista);
 assert.ok(texto.length<5000);
 const falas=Array.from({length:6},()=>({de:'Vos',texto:'\u0001'.repeat(650)}));
 const {contexto}=consultaTutor(p,no,{fonte,falas,panorama:'z'.repeat(9000),pergunta:'a'.repeat(700)},'resposta');
 assert.ok(contexto.length<=16000);
 const datos=JSON.parse(contexto);
 assert.equal(datos.fragmentos.length,2);
 assert.equal(validarCitas([a,b,c],datos).length,3);
 assert.doesNotMatch(contexto,/violeta|privado/);
});
