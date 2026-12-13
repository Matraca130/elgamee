import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {entradas} from '../dist/mapa-curso-indice.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {temaTutor,tituloPDF,escolherPergunta,consultaTutor} from '../dist/mapa-tutor-estudo.js';
import {perguntaDoNo} from '../dist/mapa-tutor-nos.js';

const banco=await cargarPreguntas();
function turno(p,no=p.nodes[0],vez=0,preguntas=banco){
 const tema=temaTutor(p,no);
 assert.equal(tema,'vacunas',no.title);
 assert.equal(tituloPDF(tema),'Inmunoprofilaxis');
 const opcion=escolherPergunta({p,no,tema,banco:preguntas,vez});
 assert.ok(opcion.vacunas,no.title);
 const t={...opcion,tema,no,titulo:no.title,vez,falas:[]};
 t.perguntaVisivel=perguntaDoNo(t);
 assert.ok(t.perguntaVisivel);
 assert.doesNotMatch(t.perguntaVisivel,/202[45]|serolog|marcador|anti-HB|HBsAg|patoge|replicaci|genoma|diagnóst|morfolog|etapa interrumpe|rama anterior/i);
 return t;
}

test('Vacunación y vacinação empiezan con recuperación breve del calendario, incluso sin banco',()=>{
 for(const titulo of ['Vacuna','Vacinação','Vacunas','Vacina','Calendario de vacunación','Inmunoprofilaxis']){
  const p=mapaLibre(titulo);
  for(const preguntas of [banco,[]]){
   const t=turno(p,p.nodes[0],0,preguntas);
   assert.match(t.perguntaVisivel,/vacun|dosis|refuerzo|naci|meses|edad|aplica/i);
   assert.doesNotMatch(t.perguntaVisivel,/contraindic|adyuvante|inmunidad|antitoxina|efectividad|ESAVI/i);
   assert.ok((t.perguntaVisivel.match(/\?/g)||[]).length<=1);
  }
 }
});

test('La rama de vacunación de hepatitis B conserva su vacuna sin cambiar el diagnóstico vecino',()=>{
 for(const p of [mapaLibre('Hepatite B'),fichaNueva(entradas.get('hepatitis-b').portada)]){
  const raiz=p.nodes[0];
  const prevencion=p.nodes.find(n=>n.title==='Prevención')||makeNode(p,raiz,'Prevenção');
  const vacunacion=makeNode(p,prevencion,'Vacina');
  const dosis=makeNode(p,vacunacion,'Dosis');
  const dx=p.nodes.find(n=>n.title==='Diagnóstico')||makeNode(p,raiz,'Diagnóstico');
  const antes=structuredClone(p);
  for(const no of [vacunacion,dosis]){
   const t=turno(p,no);
   assert.match(t.perguntaVisivel,/hepatitis B|VHB|HBV/i);
   const {contexto}=consultaTutor(p,no,t,'inicio');
   assert.doesNotMatch(contexto,/12 horas/i);
   assert.match(t.vacunas.calendario[0].esquema,/12 horas/i);
  }
  assert.equal(temaTutor(p,dx),'hepatitis-b');
  assert.equal(temaTutor(p,raiz),'hepatitis-b');
  assert.ok(!escolherPergunta({p,no:dx,tema:temaTutor(p,dx),banco}).vacunas);
  assert.deepEqual(p,antes);
 }
});

test('Una edad o una vacuna concreta limita la pregunta aun cuando el banco ofrece un parcial de otro tema',()=>{
 const p=mapaLibre('Vacinas');
 const impropias=banco.filter(q=>q.temas.includes('vacunas')&&/HBsAg|antitoxina|efectividad/i.test(q.pregunta));
 assert.ok(impropias.length);
 for(const [titulo,esperado] of [
  ['Recién nacido',/recién nacido|nacer|nacimiento|neonatal/i],
  ['12 meses',/12 meses|año de vida|al año|un año/i],
  ['BCG',/\bBCG\b/i],
  ['Tríplice viral',/triple viral|SRP/i],
  ['Embarazo',/embaraz|gesta/i]
 ]){
  const no=makeNode(p,p.nodes[0],titulo);
  for(const preguntas of [banco,impropias]){
   const t=turno(p,no,0,preguntas);
   assert.match(t.perguntaVisivel,esperado,titulo);
   assert.ok(!t.q||!impropias.includes(t.q));
  }
 }
});

test('La consulta del plan conserva la consigna y el PDF sin importar las soluciones del calendario',()=>{
 const p=mapaLibre('Vacunación'),no=makeNode(p,p.nodes[0],'Triple viral');
 const t=turno(p,no);
 t.fonte={titulo:'Módulo 8',pagina:37,snippet:'Esquema de la triple viral y sus dosis.'};
 for(const acao of ['inicio','pista','resposta','explicar']){
  const {contexto,pergunta}=consultaTutor(p,no,t,acao);
  const d=JSON.parse(contexto);
  assert.ok(pergunta.length<=2000&&contexto.length<=16000);
  assert.match(pergunta,/español/i);
  assert.equal(d.calendario.pais,"Argentina");
  assert.doesNotMatch(contexto,/15.{0,8}18 meses|argentina\.gob\.ar/i);
  assert.equal(d.calendario.esquemas,undefined);
  assert.equal(d.preguntaEnElMapa,t.perguntaVisivel);
  assert.equal(d.extracto,t.fonte.snippet);
  assert.equal(d.fuente.pagina,37);
 }
});

import {calendario} from '../dist/mapa-calendario-ar.js';
import {practicaVacunas,pedidoVacunas} from '../dist/mapa-tutor-vacunas.js';
import {fonteTutor} from '../dist/mapa-tutor-estudo.js';
import {prioridadesTutor} from '../dist/mapa-tutor-prioridade.js';
import {previstoComoResposta} from '../dist/mapa-tutor-nos.js';

test('las 18 vacunas conservan su fuente y esquema al pedir otra pregunta',()=>{
 assert.equal(new Set(calendario.map(x=>x.id)).size,18);
 for(const v of calendario){
  assert.equal(new URL(v.fuente).origin,'https://www.argentina.gob.ar');
  const p=mapaLibre('Vacunas');
  const n=makeNode(p,p.nodes[0],v.nombre);
  const intentos=[0,1,2].map(vez=>turno(p,n,vez));
  assert.notEqual(intentos[0].perguntaVisivel,intentos[1].perguntaVisivel,v.nombre);
  for(const t of intentos){
   assert.equal(t.vacunas.calendario[0].esquema,v.esquema,v.nombre);
   assert.ok(t.perguntaVisivel.length<=82,t.perguntaVisivel);
  }
 }
});

test('las preguntas de la cursada y la solución del calendario se mantienen separadas',async()=>{
 const p=mapaLibre('Vacunas'),raiz=p.nodes[0];
 const rn=turno(p),doce=turno(p,raiz,1);
 assert.equal(rn.q.refs.p25,'92');
 assert.equal(doce.q.refs.p25,'83');
 assert.match(doce.perguntaVisivel,/12 meses/);
 assert.deepEqual(doce.vacunas.calendario.map(v=>v.nombre),['Triple viral (SRP)','Hepatitis A','Antineumocócica conjugada']);
 const pages=Array(40).fill('');
 pages[1]='Marcadores de hepatitis B. Vacunación y serología. HBsAg y anti HBs.';
 pages[36]='Calendario de vacunación. Dosis y refuerzos de BCG, antihepatitis B y triple viral.';
 const docs=[{id:'modulo-8-inmunoprofilaxis',title:'Inmunoprofilaxis',pages,ocr:true,pdf:'https://example.org/guia.pdf'}];
 const respuesta=await fonteTutor(docs,p,raiz,'vacunas',rn.q,undefined,rn.vacunas);
 assert.equal(respuesta.pagina,37);
 assert.match(respuesta.link,/#page=37/);
 const t={...rn,fonte:respuesta,panorama:{puntos:['otra rama']},q:{...rn.q,respuesta:'clave anterior'}};
 const datos=JSON.parse(consultaTutor(p,raiz,t,'explicar').contexto);
 assert.equal(datos.fuente.pagina,37);
 assert.equal(datos.solucion,undefined);
 assert.equal(datos.mapa,undefined);
 assert.match(consultaTutor(p,raiz,t,'editar').pergunta,/operacoes/);
 assert.equal(await fonteTutor([{...docs[0],pages:pages.slice(0,2)}],p,raiz,'vacunas'),undefined);
});

test('las prioridades del mapa no arrastran serología ni otra materia a la rama de vacunación',()=>{
 const p=mapaLibre('Hepatitis B'),prev=makeNode(p,p.nodes[0],'Prevención');
 const vac=makeNode(p,prev,'Vacina'),ref=makeNode(p,vac,'Reforço');
 assert.equal(previstoComoResposta({no:prev},vac),false);
 const items=prioridadesTutor({p,banco,modo:'parciais'});
 for(const n of [vac,ref]){
  const item=items.find(i=>i.id===n.id);
  assert.equal(item.tema,'vacunas');
  assert.equal(item.questao,undefined);
 }
 const dx=makeNode(p,p.nodes[0],'Diagnóstico');
 const equivocado=banco.filter(q=>q.id==='doc-1853598de66a');
 assert.equal(escolherPergunta({p,no:dx,banco:equivocado,tema:'hepatitis-b'}).q,undefined);
});

test('cambia de tema a pedido y distingue una respuesta de una duda',()=>{
 assert.equal(pedidoVacunas('Quero treinar vacinas'),'inicio');
 assert.equal(pedidoVacunas('¿Cuándo se aplica la triple viral?'),'explicar');
 assert.equal(pedidoVacunas('BCG y hepatitis B',true),undefined);
 assert.equal(pedidoVacunas('¿Y en el embarazo?',true),'explicar');
 assert.equal(pedidoVacunas('No me acuerdo.',true),undefined);
 const practica=practicaVacunas([{title:'Chagas'},{title:'Quero estudar vacinas',pedido:true}]);
 assert.match(practica.pergunta,/recién nacido/);
 for(const tema of ['hepatitis C','Dengue','Influenza C']){
  const v=practicaVacunas([{title:tema},{title:'Vacuna'}]);
  assert.equal(v.vacunas.fuera,true);
  assert.deepEqual(v.vacunas.calendario,[]);
  assert.doesNotMatch(v.pergunta,/recién nacido|antigripal/);
 }
});

test('los complementos del módulo se reservan para sus títulos',()=>{
 const p=mapaLibre('Vacunas');
 for(const [titulo,re] of [['Contraindicações',/contraindicación/],['Tipos de vacinas',/atenuada/],['Composición',/componentes/],['Imunização ativa e passiva',/activa/]]){
  assert.match(turno(p,makeNode(p,p.nodes[0],titulo)).perguntaVisivel,re);
 }
});
