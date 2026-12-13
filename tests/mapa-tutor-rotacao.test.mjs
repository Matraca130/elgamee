import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {pedidoDeFoco,escolherPergunta,consultaTutor,lacunaPDF} from '../dist/mapa-tutor-estudo.js';
import {perguntaDoNo} from '../dist/mapa-tutor-nos.js';
import {microSessao} from '../dist/mapa-tutor-sessao.js';
import {practicaVacunas} from '../dist/mapa-tutor-vacunas.js';
import {preguntaBancoNueva,repetida,pediuReformular,siguienteTurno,variarPergunta} from '../dist/mapa-tutor-rotacao.js';

test('distingue pedidos de avance, cambio de consigna y dudas',()=>{
 const t={tema:'chagas'};
 for(const s of ['outra pergunta','nova pergunta','pergunta nova','me faz outra pergunta','pergunta outra coisa','seguí','siguiente pregunta','dame otra pregunta','preguntame otra cosa','mais uma pergunta']){
  assert.equal(pedidoDeFoco(s,t,'resposta')?.seguir,true,s);
 }
 for(const s of ['reformulá','reformula a pergunta','pergunta de outra forma','preguntame con otras palabras'])assert.ok(pediuReformular(s),s);
 for(const s of ['otra pista','não lembro','No me acuerdo','preguntame por el diagnóstico','me da uma dica','el ciclo sigue con otra forma']){
  assert.ok(!pedidoDeFoco(s,t,'resposta')?.seguir&&!pediuReformular(s),s);
 }
});

test('un mismo concepto rota por tarea y se detiene en lugar de reciclar a ciegas',()=>{
 const p=mapaLibre('Influenza A'),no=makeNode(p,p.nodes[0],'NA');
 let t={no,pergunta:'¿Qué función cumple la neuraminidasa?',falas:[],foco:{detalle:'NA'}};
 const preguntas=new Set([t.pergunta]);
 for(let i=0;i<6;i++){
  const antes=siguienteTurno(t);
  assert.ok(repetida('¿Para qué sirve NA?',antes.historico));
  t={...antes,vez:i+1,no,foco:t.foco,falas:[],titulo:'NA'};
  t.pergunta=variarPergunta(p,no,t);
  if(t.esgotado)break;
  assert.match(t.pergunta,/NA/);
  assert.doesNotMatch(t.pergunta,/función|papel/);
  preguntas.add(t.pergunta);
 }
 assert.ok(t.esgotado);
 assert.ok(preguntas.size>=4);
 assert.match(t.pergunta,/Repasar/);
});

test('el punto de partida respeta el inciso y no se mezcla con el resto del examen',()=>{
 const p=mapaLibre('Dengue'),no=makeNode(p,p.nodes[0],'Diagnóstico');
 const q={id:'documento',temas:['dengue-1'],pregunta:'¿Qué tipo de genoma tiene? ¿Qué muestra usarías para el diagnóstico?',refs:{p25:'42'},respuesta:'Solución del examen'};
 const eleccion=escolherPergunta({p,no,tema:'dengue-1',banco:[q]});
 const t={...eleccion,tema:'dengue-1',pergunta:q.pregunta,perguntaVisivel:eleccion.inciso,base:{texto:eleccion.inciso,origen:'Parcial',qid:q.id},falas:[],reformular:true};
 const pedido=consultaTutor(p,no,t,'inicio');
 assert.match(pedido.pergunta,/objetivo actual/);
 assert.doesNotMatch(pedido.contexto,/genoma|Solución del examen|documento/);
 assert.match(JSON.parse(pedido.contexto).puntoDePartida.consigna,/muestra/);
});

test('el título de una transformación se lee como un cambio y no se recorta a la mitad',()=>{
 const p=mapaLibre('Chagas'),padre=makeNode(p,p.nodes[0],'Ciclo');
 const no=makeNode(p,padre,'se transforma de tripomastigote a amastigote');
 const t={...escolherPergunta({p,no,tema:'chagas',banco:[]}),no,vez:0,titulo:no.title,falas:[]};
 t.pergunta=perguntaDoNo(t);
 assert.match(t.pergunta,/tripomastigote a amastigote/);
 const otra=variarPergunta(p,no,{...t,...siguienteTurno(t),vez:1});
 assert.match(otra,/tripomastigote a amastigote/);
 assert.notEqual(otra,t.pergunta);
});

test('varía el fragmento de estudio y conserva la palabra oculta',()=>{
 const no={title:'Astronomía'},fonte={snippet:'Una galaxia reúne estrellas que orbitan un centro común. El telescopio permite observar algunos cuerpos distantes.'};
 const a=lacunaPDF(fonte,no),b=lacunaPDF(fonte,no,1);
 assert.notEqual(a.breve,b.breve);
 for(const f of [a,b]){assert.match(f.breve,/_____/);assert.ok(!f.breve.includes(f.palavra))}
});

test('en vacunación se pasa del listado a una dosis para la misma edad',()=>{
 const camino=[{title:'Vacunas'},{title:'2 meses'}];
 const preguntas=[0,1,2].map(i=>practicaVacunas(camino,[],i).pergunta);
 assert.match(preguntas[0],/vacunas/);
 assert.match(preguntas[1],/dosis/);
 assert.notEqual(preguntas[1],preguntas[2]);
 assert.ok(preguntas.every(s=>s.includes('2 meses')));
});

test('la pestaña conserva las consignas y los objetivos recientes y descarta datos ajenos',()=>{
 const p=mapaLibre('Mapa'),no=p.nodes[0],datos=new Map();
 const storage={getItem:k=>datos.get(k),setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)};
 const t={no,pergunta:'Pregunta visible',tema:'prueba',historico:Array(23).fill({pergunta:'Anterior',objetivo:'momento',token:'privado'}),
  vistos:['momento'],base:{texto:'Consigna original',qid:'examen',respuesta:'privado'}};
 microSessao(storage).guardar(p,t);
 const memoria=microSessao(storage),previo=memoria.retomar(p,no,t.tema);
 assert.equal(previo.historico.length,16);
 assert.equal(previo.base.texto,t.base.texto);
 assert.deepEqual(previo.vistos,t.vistos);
 assert.doesNotMatch(JSON.stringify(previo),/privado/);
 memoria.limpar(p);assert.equal(datos.size,0);
});

test('las consignas de la raíz y de una rama no vuelven a preguntar lo mismo con otro orden',()=>{
 for(const [a,b] of [
  ['¿Qué alteración aparece primero?','¿Cuál es el primer cambio que produce?'],
  ['¿Qué mecanismo explica el daño?','¿Cómo explica esa alteración el daño?'],
  ['¿Cómo reconocerías cada forma en un dibujo?','¿Qué rasgo morfológico permite reconocerlo?'],
  ['¿Qué estructura marcarías en un dibujo?','¿Qué estructuras rotularías en un dibujo de este agente?'],
  ['¿Qué buscarías en esa fase?','¿Qué buscarías en la muestra?'],
  ['¿Cuál es la vía de entrada?','¿Cómo llega al hospedador?'],
  ['¿Cuál es la primera etapa del ciclo?','¿Cómo empieza el ciclo?'],
  ['¿Qué cambia de una etapa a otra?','¿Qué cambia en la siguiente etapa del ciclo?'],
  ['¿Qué signo o síntoma destacarías?','¿Qué manifestación orienta más en este cuadro?']
 ]){
  assert.ok(repetida(b,[{pergunta:a}]),b);
  assert.ok(repetida(a,[{pergunta:b}]),a);
 }
 assert.ok(!repetida('¿Qué mecanismo explica el daño?',[{pergunta:'¿Qué alteración aparece primero?'}]));
 assert.ok(!repetida('¿Qué muestra elegirías?',[{pergunta:'¿Qué buscarías en la muestra?'}]));
});

test('Toxoplasma gondii desde el centro conserva la patogenia y descarta el primer cambio ya preguntado',()=>{
 const p=mapaLibre('Toxoplasma gondii'),no=p.nodes[0],tema='toxoplasma',vez=1;
 const historico=[{pergunta:'¿Qué alteración aparece primero?'}];
 const params={p,no,tema,vez,historico,usadas:new Set(),ejeInicial:'patogenia',
  banco:[{id:'variante',temas:[tema],refs:{},pregunta:'Explicá la patogenia.'}]};
 const t=escolherPergunta({...params,aceitar:item=>preguntaBancoNueva(params,item)});
 assert.equal(t.q,undefined);
 const proxima=variarPergunta(p,no,{...t,no,vez,tema,historico});
 assert.doesNotMatch(proxima,/primer cambio|primero/);
 assert.match(proxima,/patogenia/);
});
