import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {escolherPergunta,consultaTutor,fonteTutor} from '../dist/mapa-tutor-estudo.js';
import {preguntaEnFoco,preguntaPertinente} from '../dist/mapa-tutor-foco.js';
import {esEco,preguntaEco,separarRetorno} from '../dist/mapa-tutor-resposta.js';
import {preguntaPropuesta} from '../dist/mapa-tutor-continuar.js';
import {preguntaDeEnlace} from '../dist/mapa-tutor-hilo.js';

const banco=await cargarPreguntas();

test('una oración orienta por concepto sin repetirla ni exigir todas sus palabras al PDF',async()=>{
 const p=mapaLibre('Dengue'),rama=makeNode(p,p.nodes[0],'Diagnóstico');
 const frase='Al principio, pediría NS1.',no=makeNode(p,rama,frase),tema='dengue-1';
 const t=escolherPergunta({p,no,tema,banco});
 assert.equal(t.foco.detalle,'NS1');
 assert.match(t.q.pregunta,/NS1/);
 assert.match(preguntaEnFoco(t),/NS1.*día/);
 assert.ok(preguntaPertinente(t,'¿Qué cambia con el tiempo para NS1?'));
 assert.ok(!preguntaPertinente(t,'¿Qué tipo de genoma tiene?'));
 const pages=['Diagnóstico de dengue. Serología.','Diagnóstico de dengue. Interpretación de NS1.'];
 const pdf=await fonteTutor([{id:'d',title:'Dengue',pages}],p,no,tema,t.q);
 assert.equal(pdf.pagina,2);
 assert.equal(no.title,frase);
});

test('una afirmación sobre dos conceptos o una materia libre permite justificar la relación',()=>{
 for(const [titulo,tema,rama,frase,patron] of [
  ['VIH','vih','Genoma','El gen gag codifica la proteína p24',/función.*p24.*gag/],
  ['Astronomía','','Planetas','Marte tiene dos lunas',/Marte.*justificar/]
 ]){
  const p=mapaLibre(titulo),no=makeNode(p,makeNode(p,p.nodes[0],rama),frase);
  const t=escolherPergunta({p,no,tema,banco});
  const nueva=preguntaEnFoco(t);
  assert.match(nueva,patron);
  assert.ok(!nueva.includes(frase));
  assert.equal(preguntaPertinente(t,nueva),true);
 }
});

test('solo llega el enlace del concepto citado dentro del foco y no las notas de otros nodos',()=>{
 const p=mapaLibre('Astronomía'),no=makeNode(p,p.nodes[0],'Planetas');
 const marte=makeNode(p,no,'Marte'),fobos=makeNode(p,p.nodes[0],'Fobos','nota privada');
 const ajeno=makeNode(p,p.nodes[0],'Otra región'),x=makeNode(p,ajeno,'Marte'),otro=makeNode(p,ajeno,'Dato ajeno');
 p.links.push({a:marte.id,b:fobos.id},{a:x.id,b:otro.id});
 const t={falas:[{de:'Vos',texto:'Marte tiene dos lunas'}]};
 const {pergunta,contexto}=consultaTutor(p,no,t,'resposta');
 assert.deepEqual(JSON.parse(contexto).enlacesDelMapa,[['Marte','Fobos']]);
 assert.doesNotMatch(contexto,/Dato ajeno|nota privada/);
 assert.match(pergunta,/relación concreta/);
 assert.ok(pergunta.length<=2000);
});

test('la página específica no rota a otra población y se reconocen siglas cortas',async()=>{
 const p=mapaLibre('VIH'),no=makeNode(p,p.nodes[0],'Diagnóstico');
 const pages=['VIH. Diagnóstico de mayores de 18 meses.','VIH. Diagnóstico de menores de 18 meses.'];
 for(const i of [0,1,2]){
  const hit=await fonteTutor([{id:'vih',title:'VIH',pages}],p,no,'vih',null,undefined,null,i,null,'Diagnóstico en menores de 18 meses');
  assert.equal(hit.pagina,2);
 }
 const prueba=await fonteTutor([{id:'vih',title:'VIH',pages:['VIH. Diagnóstico general.','VIH. Diagnóstico por PCR.']}],p,no,'vih',null,undefined,null,1,null,'Diagnóstico','PCR');
 assert.equal(prueba.pagina,2);
});

test('un eco disfrazado de confirmación o pregunta no sirve como repregunta',()=>{
 const respuesta='Gag codifica p24.',tema='vih',q={pregunta:'¿Qué proteína mencionaste?'};
 const eco='¿Gag codifica p24?';
 assert.equal(esEco('Exacto, como dijiste, Gag codifica p24.',respuesta),true);
 assert.equal(esEco('No, no es así.','Es así.'),false);
 assert.equal(esEco('La respuesta es 18 meses.','La respuesta es 12 meses.'),false);
 assert.equal(preguntaEco('¿Por qué elegiste p24?',respuesta),false);
 assert.equal(preguntaDeEnlace(eco,{tema,q,respuesta}),'');
 assert.equal(preguntaPropuesta({tema,op:{ultimaTentativa:respuesta},punto:{opcion:{q},vista:()=>false}},eco),false);
 assert.equal(preguntaDeEnlace('¿Qué función cumple p24?',{tema,q,respuesta}),'¿Qué función cumple p24?');
});

test('en el cierre se recupera la explicación en otra línea sin mostrar los metadatos',()=>{
 const s='La Luna.\nEs el satélite natural de la Tierra.\nNODOS=["Luna"]';
 assert.equal(separarRetorno(s,'resposta').fala,'La Luna.');
 assert.deepEqual(separarRetorno(s,'resposta',true),{fala:'La Luna. Es el satélite natural de la Tierra.',titulos:['Luna']});
 assert.equal(separarRetorno('Una idea.\nEVALUACION={"estado":"duda"}','explicar',true).fala,'Una idea.');
});

test('una idea concreta acerca un inciso real del mismo tema sin mezclar claves ni atribuirle un acierto',()=>{
 const p=mapaLibre('VIH'),no=makeNode(p,p.nodes[0],'Diagnóstico');
 const t={tema:'vih',foco:{eje:'diagnostico'},falas:[{de:'Vos',texto:'Estoy pensando en el algoritmo en menores de 18 meses'}]};
 const datos=JSON.parse(consultaTutor(p,no,t,'explicar',banco).contexto);
 assert.match(datos.parcialRelacionado.inciso,/menores de 18 meses/i);
 assert.ok(banco.some(q=>q.parcial&&q.pregunta.includes(datos.parcialRelacionado.inciso)));
 assert.ok(datos.parcialRelacionado.origen);
 assert.ok(!datos.solucion&&!datos.origen);
 for(const texto of ['VIH','Un ejemplo','Otra cosa']){
  const otra={...t,falas:[{de:'Vos',texto}]};
  assert.equal(JSON.parse(consultaTutor(p,no,otra,'explicar',banco).contexto).parcialRelacionado,undefined);
 }
});
