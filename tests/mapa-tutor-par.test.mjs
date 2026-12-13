import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {proporEdicaoTutor,aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {sugerirEstudio,sugerirMapa} from '../dist/mapa-tutor-sugerir.js';
import {practicaVacunas} from '../dist/mapa-tutor-vacunas.js';

function ejemplo(){
 const p=mapaLibre('Astronomía'),no=makeNode(p,p.nodes[0],'Tierra');
 const t={no,pagina:p.id,titulo:no.title,rotulo:'ChatGPT',acao:'resposta',respondido:true,
  perguntaVisivel:'¿Cuál es su satélite natural?',ultimaTentativa:'Luna',exibido:'¡Correcto!'};
 return {p,t,no};
}
function borradores(p,t){
 const antes=structuredClone(p);
 const propuesta=sugerirEstudio(p,t);
 assert.ok(propuesta);
 const {acoes}=propuesta;
 assert.ok(acoes.every(a=>a.op==='criar'));
 for(const cambios of [acoes,...acoes.map(a=>[a])]){
  const copia=structuredClone(p),plan=proporEdicaoTutor(copia,cambios);
  assert.ok(!plan.error,plan.error);
  assert.deepEqual(copia,antes);
  aplicarEdicaoTutor(copia,plan);
  assert.equal(copia.nodes.length,antes.nodes.length+cambios.length);
  assert.deepEqual(copia.nodes.slice(antes.nodes.length).map(n=>n.title),cambios.map(a=>a.titulo));
 }
 assert.deepEqual(p,antes);
 return acoes;
}

test('una confirmación breve sin títulos permite elegir la respuesta y su pregunta por separado',()=>{
 const {p,t,no}=ejemplo();
 for(const exhibido of ['¡Correcto!','Exacto.','Muy bien','Sí, es correcto.','Sí.']){
  const a=borradores(p,{...t,exibido:exhibido});
  assert.deepEqual(a.map(x=>x.titulo),['Luna',t.perguntaVisivel]);
  assert.equal(a[0].nota,t.perguntaVisivel);
  assert.equal(a[1].nota,'Luna');
  assert.ok(a.every(x=>x.pai===no.id));
 }
});

test('la nueva pregunta no recibe como nota la respuesta anterior',()=>{
 const {p,t}=ejemplo();
 const repaso='¿Qué explica las fases de la Luna?';
 const a=borradores(p,{...t,exibido:'Correcto. La Luna es el satélite natural de la Tierra.',
  sugestoes:['Luna','Satélite natural','Tierra'],repaso});
 assert.deepEqual(a.map(x=>x.titulo),['Luna',repaso]);
 assert.equal(a[0].nota,'La Luna es el satélite natural de la Tierra.');
 assert.equal(a[1].nota,undefined);
});

test('la respuesta guardada como nodo con nota no se duplica ni pierde su texto',()=>{
 const {p,t,no}=ejemplo();
 const luna=makeNode(p,no,'La Luna','Apunte personal');
 const repaso='¿Cómo explicarías las fases de la Luna?';
 const turno={...t,no:luna,titulo:luna.title,ultimaTentativa:'La Luna — Apunte personal',sugestoes:['Luna','Tierra'],repaso};
 const a=borradores(p,turno);
 assert.deepEqual(a,[{op:'criar',pai:luna.id,titulo:repaso}]);
 makeNode(p,luna,repaso);
 assert.equal(sugerirEstudio(p,turno),null);
});

test('si no hay otra pregunta, se conservan dos conceptos nuevos o se aprovecha una explicación',()=>{
 const {p,t}=ejemplo();
 const explicacion={...t,acao:'explicar',exibido:'La Luna es un satélite natural.'};
 const a=borradores(p,{...explicacion,sugestoes:['Luna','Lúna','Satélite natural','Órbita']});
 assert.deepEqual(a.map(x=>x.titulo),['Luna','Satélite natural']);
 const b=borradores(p,explicacion);
 assert.deepEqual(b.map(x=>x.titulo),['Luna',t.perguntaVisivel]);
 assert.equal(b[0].nota,explicacion.exibido);
});

test('el intento incorrecto no se incorpora como respuesta ni como título',()=>{
 const {p,t}=ejemplo();
 const a=borradores(p,{...t,ultimaTentativa:'Marte',exibido:'No. Es la Luna.',sugestoes:['Marte','Luna']});
 assert.deepEqual(a.map(x=>x.titulo),['Luna',t.perguntaVisivel]);
 assert.doesNotMatch(JSON.stringify(a),/Marte/);
});

test('sin respuesta, con pista o con un turno vencido no se adelanta una solución',()=>{
 const {p,t}=ejemplo();
 for(const ajuste of [{respondido:false},{omitida:true},{rotulo:'Conexión'},{pendenteIA:'resposta'},{acao:'pista'},
  {acao:'inicio'},{pagina:'otro mapa'},{titulo:'otro nodo'},{exibido:'No puedo confirmar la respuesta.'},{exibido:'No sé qué contestar.'},
  {exibido:'{"op":"apagar","id":"10"}'},{exibido:'NODOS=["otro"]'}]){
  assert.equal(sugerirEstudio(p,{...t,sugestoes:['Luna'],repaso:'¿Qué dato recordarías?',...ajuste}),null);
 }
});

test('un foco virtual conserva el destino seguro y el calendario conserva sus fuentes',()=>{
 const p=mapaLibre('Dengue'),no=makeNode(p,p.nodes[0],'Morfología');
 const pedidoFoco={tema:'dengue-1',eje:'diagnostico',detalle:'NS1'};
 const t={no,pedidoFoco,acao:'explicar',respondido:true,rotulo:'ChatGPT',exibido:'Una explicación para la prueba.',sugestoes:['Otra cosa']};
 assert.deepEqual(sugerirEstudio(p,t),sugerirMapa(p,t));
 assert.deepEqual(sugerirEstudio(p,t).acoes.map(a=>a.titulo),['Diagnóstico','NS1']);
 assert.equal(sugerirEstudio(p,{...t,pedidoFoco:{...pedidoFoco,tema:'chagas'}}),null);
 const m=mapaLibre('Vacunas'),pedidoVacunal='¿Qué vacunas corresponden al recién nacido?';
 const turno={...t,no:m.nodes[0],pedidoFoco:null,pedidoVacunal,...practicaVacunas([m.nodes[0],{title:pedidoVacunal,pedido:true}])};
 assert.deepEqual(sugerirEstudio(m,turno),sugerirMapa(m,turno));
 assert.ok(sugerirEstudio(m,turno).acoes.some(a=>a.nota?.includes('Argentina 2026')));
});

test('una respuesta corta es un concepto útil y no se confunde una negación con falta de datos',()=>{
 const {p,t}=ejemplo();
 const a=borradores(p,{...t,acao:'explicar',exibido:'Es la Luna.'});
 assert.deepEqual(a.map(x=>x.titulo),['Luna',t.perguntaVisivel]);
 const b=borradores(p,{...t,ultimaTentativa:'Luna, ¿está bien?'});
 assert.equal(b[0].titulo,'Luna');
 const nota='No se obtiene la misma orientación sin el instrumento.';
 const c=borradores(p,{...t,acao:'explicar',exibido:nota,sugestoes:['Brújula']});
 assert.equal(c[0].nota,nota);
});

test('se respeta la polaridad en dos rótulos similares',()=>{
 const {p,t}=ejemplo();
 const a=borradores(p,{...t,acao:'explicar',exibido:'Los dos rótulos usan signos distintos.',sugestoes:['X+','X−']});
 assert.deepEqual(a.map(x=>x.titulo),['X+','X−']);
});

test('ante un acierto sin metadatos el Tutor busca otro objetivo del mismo ramo',()=>{
 const p=mapaLibre('Dengue'),no=makeNode(p,p.nodes[0],'Diagnóstico');
 const turno={no,titulo:no.title,pagina:p.id,rotulo:'ChatGPT',acao:'resposta',respondido:true,
  perguntaVisivel:'¿Qué método de diagnóstico elegirías?',ultimaTentativa:'PCR',exibido:'¡Correcto!',
  foco:{eje:'diagnostico',etiqueta:'Diagnóstico'},repaso:'¿Qué método de diagnóstico elegirías?'};
 const a=borradores(p,turno);
 assert.equal(a[0].titulo,'PCR');
 assert.match(a[1].titulo,/muestra/);
 assert.notEqual(a[1].titulo,turno.perguntaVisivel);
 assert.equal(a[1].nota,undefined);
});
