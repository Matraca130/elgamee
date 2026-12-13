import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {sugerirEstudio} from '../dist/mapa-tutor-sugerir.js';
import {seleccionNodos} from '../dist/mapa-tutor-previa.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';

function caso(){
 const p=mapaLibre('Astronomía'),no=makeNode(p,p.nodes[0],'Tierra');
 const t={no,pagina:p.id,titulo:no.title,rotulo:'ChatGPT',respondido:true,acao:'explicar',
  perguntaVisivel:'¿Cuál es su satélite natural?',exibido:'La Luna.',repaso:'¿Qué causa las fases de la Luna?',proximaPregunta:''};
 return {p,t};
}

test('la próxima pregunta en el globo deja una sola propuesta de respuesta, sin guardar por adelantado',()=>{
 const {p,t}=caso(),antes=structuredClone(p);
 for(const exibido of ['La Luna.','La Luna. ¿Querés seguir?','Es la Luna.']){
  const {acoes}=sugerirEstudio(p,{...t,exibido});
  assert.equal(acoes.length,1);
  assert.match(acoes[0].titulo,/^(?:La )?Luna$/);
  assert.equal(acoes[0].nota,t.perguntaVisivel);
  const previa=seleccionNodos(()=>p,acoes);
  previa.cancelar();
  assert.deepEqual(p,antes);
 }
 const plan=seleccionNodos(()=>p,sugerirEstudio(p,t).acoes).confirmar();
 assert.deepEqual(p,antes);
 aplicarEdicaoTutor(p,plan);
 assert.equal(p.nodes.at(-1).parent,t.no.id);
 assert.equal(sugerirEstudio(p,t),null);
});

test('conserva la respuesta larga validada aunque el resumen de la consulta fuera corto',()=>{
 const {p,t}=caso();
 const texto='El cambio de aspecto de la Luna que observamos desde la Tierra se explica por la porción de la cara iluminada que vemos.';
 const {acoes}=sugerirEstudio(p,{...t,acao:'resposta',exibido:'Exacto.',ultimaTentativa:texto.slice(0,18),
  falas:[{de:'Vos',texto},{de:'ChatGPT',texto:'Exacto.'}]});
 assert.equal(acoes.length,1);
 assert.ok(acoes[0].titulo.length<=80);
 assert.equal(acoes[0].nota,texto);
 makeNode(p,t.no,'Fases',texto);
 assert.equal(sugerirEstudio(p,{...t,acao:'resposta',exibido:'Muy bien.',ultimaTentativa:texto}),null);
});

test('la explicación conserva su negación aunque cierre con una pregunta y se omiten los rótulos vacíos',()=>{
 const {p,t}=caso();
 const nota='La Luna no emite luz propia.';
 const {acoes}=sugerirEstudio(p,{...t,exibido:nota+' ¿Querés otro ejemplo?',sugestoes:['Muy bien','Luz reflejada','Nueva pregunta']});
 assert.deepEqual(acoes,[{op:'criar',pai:t.no.id,titulo:'Luz reflejada',nota}]);
});

test('si hay una corrección inequívoca se guarda el dato correcto y nunca el intento',()=>{
 const {p,t}=caso();
 for(const exibido of ['No es Marte, es la Luna.','Incorrecto. Es la Luna.']){
  const {acoes}=sugerirEstudio(p,{...t,acao:'resposta',ultimaTentativa:'Marte',exibido,sugestoes:['Marte']});
  assert.equal(acoes[0].titulo,'Luna');
  assert.doesNotMatch(JSON.stringify(acoes),/Marte|Incorrecto/);
 }
});

test('no convertir una duda, elogio, pista ni advertencia del PDF en apunte',()=>{
 const {p,t}=caso();
 for(const exibido of ['¿Te acordás de la respuesta?','Pista: tiene fases.','Vas bien.','Buen intento.','Revisá el PDF.','El extracto no permite verificar la respuesta.']){
  for(const acao of ['explicar','resposta'])assert.equal(sugerirEstudio(p,{...t,acao,exibido,sugestoes:['Concepto']}),null,exibido);
 }
 for(const ultimaTentativa of ['¿Será Marte?', 'no me acuerdo','não lembro','dame una pista']){
  assert.equal(sugerirEstudio(p,{...t,acao:'resposta',ultimaTentativa,exibido:'Correcto.'}),null,ultimaTentativa);
 }
});

test('sin pregunta en el globo respeta el par y una nueva consigna elegida, sin trasladar la solución',()=>{
 const {p,t}=caso();
 const nueva='¿En cuánto tiempo completa una órbita la Luna?';
 for(const proximaPregunta of [undefined,nueva]){
  const {acoes}=sugerirEstudio(p,{...t,proximaPregunta});
  assert.deepEqual(acoes.map(x=>x.titulo),['La Luna',proximaPregunta||t.repaso]);
  assert.equal(acoes[1].nota,undefined);
 }
});

test('separa la evaluación de un dato útil y evita incorporar elogios o correcciones vacías',()=>{
 const {p,t}=caso();
 for(const exibido of ['Te faltó precisión. La respuesta correcta es la Luna.','¡Muy bien! ¿Seguimos?']){
  const {acoes}=sugerirEstudio(p,{...t,acao:'resposta',ultimaTentativa:'Luna',exibido});
  assert.equal(acoes[0].titulo,'Luna');
 }
 for(const exibido of ['Excelente trabajo.','Bien, vas por buen camino.','No es la respuesta correcta.','Todavía no.','Correcto, pero no del todo.']){
  assert.equal(sugerirEstudio(p,{...t,acao:'resposta',ultimaTentativa:'Marte',exibido}),null,exibido);
 }
});
