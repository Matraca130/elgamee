import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {pedidoDeFoco,lecturaTutor,consultaTutor,temaTutor,escolherPergunta,perguntaLivre,fonteTutor} from '../dist/mapa-tutor-estudo.js';
import {pedidoVacunas} from '../dist/mapa-tutor-vacunas.js';
import {preguntaPertinente} from '../dist/mapa-tutor-foco.js';
import {perguntaDoNo} from '../dist/mapa-tutor-nos.js';

const banco=await cargarPreguntas();
function turno(raiz,rama,preguntas=banco){
 const p=mapaLibre(raiz);
 const no=rama.split('/').reduce((padre,titulo)=>makeNode(p,padre,titulo),p.nodes[0]);
 const tema=temaTutor(p,no);
 const opcion=escolherPergunta({p,no,tema,banco:preguntas});
 const pergunta=opcion.pergunta||opcion.q?.pregunta||perguntaLivre(no,0);
 const visible=perguntaDoNo({...opcion,no,tema,titulo:no.title,vez:0,pergunta});
 return {p,no,tema,q:opcion.q,visible};
}

for(const [raiz,rama,foco] of [
 ['Dengue','NS1',/\bNS1\b/i],
 ['VIH','Gag',/\bgag\b/i],
 ['Influenza A','NA',/\bNA\b|neuraminidasa/i],
 ['Varicela','Latencia',/laten[ct]/i],
 ['Toxoplasmosis','Diagnóstico/Avidez',/avidez/i],
 ['Taenia solium','Morfología/Proglótides',/progl[oó]tid/i]
]){
 test(raiz+' / '+rama+' conserva el foco en la consigna y el globo',()=>{
  const {q,visible}=turno(raiz,rama);
  assert.match(visible,foco);
  if(q)assert.match(q.pregunta,foco);
 });
}

test('NS1 aprovecha la pregunta pertinente y descarta genoma si queda sola',()=>{
 const dengue=banco.filter(q=>q.temas.includes('dengue-1'));
 const genoma=dengue.find(q=>/genoma del virus del dengue/i.test(q.pregunta));
 const ns1=dengue.find(q=>/\bNS1\b/i.test(q.pregunta));
 assert.ok(genoma&&ns1);
 assert.equal(turno('Dengue','NS1',[genoma,ns1]).q?.id,ns1.id);
 const {q,visible}=turno('Dengue','NS1',[genoma]);
 assert.ok(!q);
 assert.match(visible,/\bNS1\b/i);
});

const paginas=['Dengue. Genoma. Proteínas estructurales.',
 'Dengue. Diagnóstico de sospecha. Pruebas del laboratorio.',
 'NS1. Pruebas de laboratorio que detectan antígenos.'];
function referenciaNS1(pages){
 const {p,no,tema,q}=turno('Dengue','Diagnóstico/NS1');
 return fonteTutor([{id:'a',title:'Dengue',pages}],p,no,tema,q);
}

test('el PDF prioriza la página sobre NS1 frente al capítulo general de diagnóstico',async()=>{
 const referencia=await referenciaNS1(paginas);
 assert.equal(referencia?.pagina,3);
 assert.match(referencia.snippet,/\bNS1\b/i);
});

test('si falta NS1 en el PDF, el tutor omite las referencias genéricas',async()=>{
 const referencia=await referenciaNS1(paginas.slice(0,2));
 assert.ok(!referencia);
});


test('el foco pedido en la charla no arrastra datos de otro mapa ni crea nodos',()=>{
 const p=mapaLibre('Chagas'),no=makeNode(p,p.nodes[0],'Morfología','anotación anterior');
 const antes=structuredClone(p);
 const pedidoFoco=pedidoDeFoco('Preguntame solo sobre el diagnóstico de dengue',{tema:'chagas'},'resposta');
 assert.equal(pedidoFoco.tema,'dengue-1');
 const lectura=lecturaTutor(p,no,pedidoFoco);
 const t=escolherPergunta({...lectura,tema:pedidoFoco.tema,banco});
 assert.equal(t.foco.eje,'diagnostico');
 const datos=JSON.parse(consultaTutor(p,no,{...t,pedidoFoco,tema:pedidoFoco.tema,falas:[],
  panorama:{puntos:['Chagas']},micro:{intercambio:['anotación anterior']}},'inicio').contexto);
 assert.match(datos.camino[0],/dengue/i);
 assert.equal(datos.ultimo,'Diagnóstico');
 assert.doesNotMatch(JSON.stringify(datos),/Chagas|Morfología|anotación anterior/);
 assert.equal(datos.sinRama,true);
 assert.deepEqual(p,antes);
 assert.equal(pedidoVacunas('Agora só vacina pra gestantes',true),'inicio');
 assert.equal(pedidoDeFoco('Preguntame sobre hepatitis A',{},'resposta').tema,'hepatitis-a');
 assert.equal(pedidoDeFoco('Quero estudar o ciclo de Toxoplasma',{},'resposta').eje,'ciclo');
 assert.equal(pedidoDeFoco('¿Cómo interpretás la avidez?',{tema:'toxoplasma-gondii-taquizoito'},'explicar').accion,'explicar');
 for(const intento of ['IgM y NS1','El gen gag','Mi respuesta es PCR, ¿está bien?'])assert.equal(pedidoDeFoco(intento,{},'resposta'),undefined);
 assert.equal(pedidoDeFoco('só uma dica',{},'pista'),undefined);
});

test('usa una laguna de la rama. No vuelve a pedir lo ya trabajado ni cuenta otras ramas',()=>{
 const p=mapaLibre('Dengue'),no=makeNode(p,p.nodes[0],'Diagnóstico');
 makeNode(p,makeNode(p,p.nodes[0],'Otra rama'),'Muestra');
 const q={id:'q',temas:['dengue-1'],refs:{},pregunta:'Explicá qué muestra y qué método de diagnóstico elegirías según el momento.'};
 const params={p,no,tema:'dengue-1',banco:[q]};
 const a=escolherPergunta(params);
 assert.equal(a.paso.nombre,'muestra');
 makeNode(p,no,'Muestra');
 const b=escolherPergunta(params);
 assert.equal(b.paso.nombre,'método');
 assert.match(perguntaDoNo({...b,pergunta:q.pregunta}),/método/);
 assert.equal(escolherPergunta({...params,vistos:['método']}).paso.nombre,'momento');
 assert.equal(lecturaTutor(p,p.nodes[0],pedidoDeFoco('Quero estudar diagnóstico',{tema:'dengue-1'},'resposta')).no,no);
});

test('valida el detalle y el eje antes de cambiar la consigna visible',()=>{
 const {p,no,tema}=turno('Dengue','Diagnóstico/NS1');
 const t=escolherPergunta({p,no,tema,banco});
 assert.ok(preguntaPertinente(t,'¿Cuándo buscarías el antígeno NS1?'));
 for(const s of ['¿Cómo se replica el virus?','¿En qué fase buscarías IgM?','¿Cuál es el genoma de NS1?','¿Qué es NS1 y cómo se transmite?','¿Qué es NS1? ¿Qué más?'])assert.ok(!preguntaPertinente(t,s),s);
 const libre=mapaLibre('Cuaderno');
 assert.equal(temaTutor(libre,makeNode(libre,libre.nodes[0],'HIV')),'vih');
 assert.equal(pedidoDeFoco('agora me explica a transmissão de Chagas',{},'explicar').accion,'explicar');
});

test('la entrada del mapa y los módulos de foco usan la misma revisión aunque queden copias viejas',async()=>{
 const {readFile}=await import('node:fs/promises');
 const leer=nombre=>readFile(new URL('../dist/mapa-'+nombre,import.meta.url),'utf8');
 const revision=(await leer('mental.html')).match(/mapa-mental\.js\?v=([^"]+)/)?.[1];
 const tutor=(await leer('mental.js')).match(/mapa-tutor\.js\?v=([^']+)/)?.[1];
 assert.ok(tutor&&revision?.endsWith(tutor));
 for(const nombre of ['tutor','tutor-visual','tutor-sugerir','tutor-nos','tutor-estudo']){
  const codigo=await leer(nombre+'.js');
  const rutas=[...codigo.matchAll(/from '(\.\/mapa-tutor-(?:visual|nos|vacunas|sessao|estudo|sugerir|foco)\.js[^']*)'/g)];
  assert.ok(rutas.length,nombre);
  for(const [,ruta] of rutas)assert.equal(new URL(ruta,import.meta.url).searchParams.get('v'),tutor,ruta);
 }
});
