import test from 'node:test';
import assert from 'node:assert/strict';
import {pideNodosRespuesta,listaDeRespuesta} from '../dist/mapa-nodos-respuesta.js';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {nodosDeRespuesta} from '../dist/mapa-tutor-sugerir.js';
import {practicaVacunas} from '../dist/mapa-tutor-vacunas.js';
import {instrucoesTutor} from '../dist/mapa-tutor-estudo.js';

test('separa órdenes de seguimiento, títulos, preguntas de estudio y pedidos de otro destino',()=>{
 for(const texto of [
  'Para adicionar los nodos correspondientes a la respuesta de mi pregunta.',
  'Agregá los nodos de tu respuesta','¿Podrías agregar al mapa los nodos de la respuesta?',
  'Añadí los nodos de lo que me respondiste','Creame los nodos correspondientes',
  'Agregalo al mapa','Pasá la respuesta a mi pregunta al mapa','Convertí eso en nodos',
  '¿Podés poner la última respuesta en nodos, por favor?','Quiero que agregues los conceptos de tu explicación',
  'Pode adicionar os nós da resposta da minha pergunta?', 'Crie os ramos com isso'
 ])assert.ok(pideNodosRespuesta(texto),texto);
 for(const texto of [
  '¿Cómo agregar nodos de una respuesta?', 'No agregues los nodos de la respuesta',
  '¿Qué es la respuesta?','Creá un nodo llamado respuesta','Agregá “la respuesta” al mapa',
  'Agregá los nodos de tu respuesta debajo de Luna','Borrá la respuesta','Agregá la respuesta y borrá este nodo',
  '¿Me explicás eso?', 'Creá las ramas A y B', 'Agregá un nodo sobre la respuesta inmune'
 ])assert.equal(pideNodosRespuesta(texto),false,texto);
});

test('las enumeraciones simples son conceptos individuales sin perder condiciones o negaciones',()=>{
 assert.deepEqual(listaDeRespuesta('Los ejemplos son Lago, Luna y Lupa.'),['Lago','Luna','Lupa']);
 assert.deepEqual(listaDeRespuesta('X+ y X−.'),['X+','X−']);
 for(const texto of ['No son Lago y Luna.', 'Entre marzo y abril.', 'Es una unidad y no dos.',
  'Se aplica a los 4 y 6 meses.','La Luna gira y refleja luz.','Si llueve, cambia la fecha.']){
  assert.deepEqual(listaDeRespuesta(texto),[],texto);
 }
});

function caso(){
 const p=mapaLibre('Abecedario'),grupo=makeNode(p,p.nodes[0],'Letras'),no=makeNode(p,grupo,'L');
 const t={no,titulo:no.title,pagina:p.id,respondido:true,rotulo:'ChatGPT',acao:'explicar',
  perguntaVisivel:'¿Qué palabras empiezan con L?',exibido:'Los ejemplos son Lago, Luna y Lupa.'};
 return {p,t,no};
}

test('un elemento ya guardado no se convierte en padre de los otros ni pierde su nota',()=>{
 const {p,t,no}=caso();
 makeNode(p,no,'Luna','Mi nota');
 const antes=structuredClone(p);
 const r=nodosDeRespuesta(p,{...t,rotulo:'Pregunta',exibido:t.perguntaVisivel,omitida:true,
  falas:[{de:'Vos',texto:t.perguntaVisivel},{de:'ChatGPT',texto:t.exibido}]});
 assert.deepEqual(r.acoes.map(x=>x.titulo),['Lago','Lupa']);
 assert.ok(r.acoes.every(x=>x.pai===no.id&&x.nota===t.exibido));
 assert.deepEqual(p,antes);
});

test('la última duda del alumno determina la rama y una ruta ambigua queda sin plan',()=>{
 const {p,t}=caso(),h=makeNode(p,p.nodes[0],'Especiales'),luna=makeNode(p,h,'Luna');
 const turno={...t,no:p.nodes[0],titulo:p.nodes[0].title,exibido:'Rotación.',falas:[{de:'Vos',texto:'¿Qué movimiento hace la Luna?'}]};
 assert.equal(nodosDeRespuesta(p,turno).acoes[0].pai,luna.id);
 makeNode(p,p.nodes[0],'Luna');
 assert.match(nodosDeRespuesta(p,turno).error,/varios/);
});

test('una explicación en vacunas conserva la rama elegida y no la sustituye por el calendario',()=>{
 const p=mapaLibre('Vacunas'),g=makeNode(p,p.nodes[0],'Mis fichas'),no=makeNode(p,g,'Triple viral');
 const t={no:p.nodes[0],titulo:p.nodes[0].title,pagina:p.id,respondido:true,rotulo:'ChatGPT',acao:'explicar',
  ...practicaVacunas([p.nodes[0],g,no]),perguntaVisivel:'¿Qué ejemplos anoté en Triple viral?',exibido:'Los ejemplos son Alfa, Beta y Gamma.'};
 const {acoes}=nodosDeRespuesta(p,t);
 assert.deepEqual(acoes.map(a=>a.titulo),['Alfa','Beta','Gamma']);
 assert.ok(acoes.every(a=>a.pai===no.id&&a.nota===t.exibido));
 for(const v of [t.vacunas,undefined])for(const accion of ['explicar','resposta']){
  const s=instrucoesTutor(accion,v);
  assert.ok(s.length<=2000);assert.match(s,/NODOS=/);
 }
});

test('no recupera intentos incorrectos, pistas, errores, datos de otra página ni otra pregunta',()=>{
 const {p,t}=caso();
 for(const otra of [{pagina:'otra'},{titulo:'otro'},{rotulo:'Conexión'},{pendenteIA:'explicar'},{acao:'inicio'},
  {acao:'pista'},{respondido:false},{exibido:'No puedo confirmar el dato.'},{exibido:'¿Seguimos?'},
  {exibido:'{"op":"apagar"}'},{exibido:'El extracto no permite verificar esa respuesta.'}]){
  assert.ok(nodosDeRespuesta(p,{...t,...otra,sugestoes:['Lago']}).error,JSON.stringify(otra));
 }
 const turno={...t,acao:'resposta',ultimaTentativa:'Sol',exibido:'No. Es la Luna.',sugestoes:['Sol','Luna']};
 assert.deepEqual(nodosDeRespuesta(p,turno).acoes.map(a=>a.titulo),['Luna']);
 assert.doesNotMatch(JSON.stringify(nodosDeRespuesta(p,turno)),/Sol/);
});
