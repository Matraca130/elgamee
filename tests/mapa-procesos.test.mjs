import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode,find,readBook,conectarFlecha} from '../dist/mapa-modelo.js';
import {propuesta,autorizacion,planConversacion,pideDesarrollo} from '../dist/mapa-chat-control.js';
import {sugerirEstudio,nodosDeRespuesta} from '../dist/mapa-tutor-sugerir.js';
import {seleccionNodos} from '../dist/mapa-tutor-previa.js';
import {aplicarEdicaoTutor,proporEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {comandoTutor,ubicarAltas} from '../dist/mapa-tutor-comandos.js';
import {instrucoesTutor} from '../dist/mapa-tutor-estudo.js';
import {querEditarMapa} from '../dist/mapa-tutor-pedido.js';

const ejemplo=['- Lectura > Explorar → ★ Resumir → Repasar',
 '- Lectura > Resumir > Palabras clave — Con tus palabras',
 '- Recursos > Fichas','- Repasar ↗ Fichas'].join('\n');
const automatica=(p,texto=ejemplo,pregunta='')=>propuesta(p,p.nodes[0].id,'',texto,'automatica',{pregunta});
const pasos=p=>p.secuencias?.map(r=>r.ids.map(id=>find(p,id).title));
function guardar(p,plan){
 assert.ok(plan&&!plan.error,plan?.error);
 const permiso=autorizacion(p,plan);
 let copia;
 assert.ok(permiso.confirmar(p,resultado=>{copia=resultado}));
 assert.equal(permiso.confirmar(p,()=>assert.fail()),false);
 return copia;
}

test('la guía mezcla pasos, detalles, notas, estrellas y relaciones en una sola revisión local',()=>{
 const p=mapaLibre('Proyecto de lectura'),r=makeNode(p,p.nodes[0],'Lectura');
 const b=makeNode(p,r,'Resumir','Anotación propia');
 const antes=structuredClone(p),vista=automatica(p);
 assert.deepEqual(p,antes);
 assert.match(vista.summary,/5 nodos nuevos · 1 secuencia · 1 conexión · 1 esencial/);
 assert.ok(vista.items.includes('Secuencia · Explorar → Resumir → Repasar'));
 assert.ok(Object.isFrozen(vista.estructura.relaciones[0].ids));
 const copia=guardar(p,vista);
 assert.deepEqual(p,antes);
 assert.deepEqual(pasos(copia),[['Explorar','Resumir','Repasar']]);
 assert.equal(find(copia,b.id).note,'Anotación propia');
 assert.equal(find(copia,b.id).pulse,true);
 const hijo=copia.nodes.find(n=>n.title==='Palabras clave');
 assert.equal(hijo.parent,b.id);
 assert.equal(hijo.note,'Con tus palabras');
 assert.equal(copia.links.length,1);
 assert.equal(find(copia,copia.links[0].a).title,'Repasar');
 assert.equal(find(copia,copia.links[0].b).title,'Fichas');
 assert.deepEqual(pasos(readBook({v:1,pages:[copia]}).pages[0]),pasos(copia));
 assert.ok(automatica(copia).error);
});

test('conserva los procesos de varios turnos y una secuencia dentro de otra etapa sin numerar detalles',()=>{
 const p=mapaLibre('Lectura y escritura'),id=p.nodes[0].id;
 const turnos=[{prompt:'¿Qué pasos hay?',text:ejemplo},
  {prompt:'¿Y el segundo paso?',text:'- Lectura > Resumir > Seleccionar → Redactar'},
  {prompt:'Desarrollá el mapa con secuencias y conectá los temas',text:ejemplo}];
 assert.ok(pideDesarrollo(turnos.at(-1).prompt));
 const copia=guardar(p,planConversacion(p,id,turnos));
 assert.deepEqual(pasos(copia),[['Explorar','Resumir','Repasar'],['Seleccionar','Redactar']]);
 assert.equal(copia.nodes.filter(n=>n.title==='Resumir').length,1);
 assert.equal(find(copia,copia.secuencias[1].ids[0]).parent,copia.secuencias[0].ids[1]);
 assert.equal(copia.links.length,1);
 const simple=guardar(p,planConversacion(p,id,[...turnos,{prompt:'Organizá todo sin secuencias',text:''}]));
 assert.ok(!simple.secuencias?.length);
});

test('distingue una lista de atributos y una enumeración temporal con una rama lateral',()=>{
 const p=mapaLibre('Mapa libre');
 const contenido='1. Preparar\n2. Revisar\n   - Condiciones\n3. Cerrar';
 const copia=guardar(p,automatica(p,contenido,'¿Cuáles son los pasos?'));
 assert.deepEqual(pasos(copia),[['Preparar','Revisar','Cerrar']]);
 assert.equal(copia.nodes.find(n=>n.title==='Condiciones').parent,copia.secuencias[0].ids[1]);
 assert.ok(!automatica(p,'1. Tamaño\n2. Color\n3. Forma','Características').estructura.relaciones);
 assert.ok(!automatica(p,'- Tema > A → B → C','Solo ramas, sin flechas').estructura.relaciones);
 assert.equal(propuesta(p,p.nodes[0].id,'Creá las ramas y usá secuencia para los pasos'),null);
});

test('una secuencia literal reutiliza puntos de ramas distintas y se puede ampliar en el mismo recorrido',()=>{
 const p=mapaLibre('Ejemplo'),r=p.nodes[0],a=makeNode(p,r,'Grupo uno'),b=makeNode(p,r,'Grupo dos');
 const x=makeNode(p,a,'Inicio','Original'),y=makeNode(p,b,'Medio');
 const plan=propuesta(p,r.id,'Creá una secuencia: Inicio → Medio');
 const q=guardar(p,plan);
 assert.deepEqual(q.secuencias[0].ids,[x.id,y.id]);
 const orden='Crie uma sequência: Inicio -> Medio -> Cierre';
 assert.ok(querEditarMapa(orden));
 const acciones=comandoTutor(q,r.id,orden),anterior=q.secuencias[0].id;
 aplicarEdicaoTutor(q,proporEdicaoTutor(q,acciones));
 assert.deepEqual(pasos(q),[['Inicio','Medio','Cierre']]);
 assert.equal(q.secuencias[0].id,anterior);
 assert.equal(find(q,x.id).parent,a.id);
 assert.equal(find(q,y.id).parent,b.id);
 assert.equal(find(q,x.id).note,'Original');
});

test('cancelar, cambiar la página, repetir un nodo o cruzar una flecha existente no da permiso para guardar',()=>{
 const p=mapaLibre('Proyecto'),r=p.nodes[0];
 const a=makeNode(p,r,'Inicio'),b=makeNode(p,r,'Fin');
 const pedir=()=>propuesta(p,r.id,'Creá una secuencia: Inicio → Fin');
 const cancelada=autorizacion(p,pedir());cancelada.cancelar();
 assert.equal(cancelada.confirmar(p,()=>assert.fail()),false);
 const vieja=autorizacion(p,pedir());b.note='Modificada';
 assert.throws(()=>vieja.confirmar(p,()=>assert.fail()),/cambió/);
 conectarFlecha(p,b.id,a.id);
 assert.match(pedir().error,/duplicaría/);
 assert.ok(propuesta(p,r.id,'Creá una secuencia: Inicio → Fin → Inicio').error);
 makeNode(p,b,'Inicio');
 assert.match(pedir().error,/varios/);
 assert.ok(!p.secuencias);
});

test('las rutas completas distinguen homónimos y admiten las siglas de las ramas de conjunto',()=>{
 const p=mapaLibre('Herpes');
 const copia=guardar(p,automatica(p,'- HSV-1 > Ciclo > Inicio → Medio → Final\n- HSV-2 > Ciclo > Inicio → Medio → Final'));
 assert.deepEqual(pasos(copia),Array(2).fill(['Inicio','Medio','Final']));
 const rama=id=>find(copia,find(copia,find(copia,id).parent).parent).title;
 assert.deepEqual(copia.secuencias.map(s=>rama(s.ids[0])),['VHS-1','VHS-2']);
});

test('el Tutor propone el mismo orden al responder y al pedir nodos. Quitar el medio no crea un salto',()=>{
 const p=mapaLibre('Estudio'),no=p.nodes[0],antes=structuredClone(p);
 const t={no,pagina:p.id,titulo:no.title,rotulo:'ChatGPT',respondido:true,acao:'explicar',
  exibido:'Explorar → Resumir → Repasar',rutas:['Lectura › Explorar','Lectura › Resumir','Lectura › Repasar']};
 const {acoes}=sugerirEstudio(p,t);
 assert.deepEqual(nodosDeRespuesta(p,t).acoes,acoes);
 const ui=seleccionNodos(()=>p,acoes),medio=acoes.findIndex(a=>a.titulo==='Resumir'),orden=acoes.findIndex(a=>a.op==='sequencia');
 assert.ok(orden>medio&&medio>=0);
 ui.alternar(medio);
 assert.equal(ui.marcada(orden),false);
 const parcial=ui.confirmar();
 ui.alternar(orden);
 assert.ok(ui.marcada(medio));
 assert.throws(()=>aplicarEdicaoTutor(p,parcial));
 assert.deepEqual(p,antes);
 aplicarEdicaoTutor(p,ui.confirmar());
 assert.deepEqual(pasos(p),[['Explorar','Resumir','Repasar']]);
});

test('la edición conserva las referencias de un paso existente y permite elegir la estrella y la conexión',()=>{
 const p=mapaLibre('Proceso'),r=p.nodes[0],n=makeNode(p,r,'Leer','Original'),z=makeNode(p,r,'Otro');
 const acciones=ubicarAltas(p,[{op:'criar',pai:r.id,titulo:'Leer',ref:'$1'},
  {op:'criar',pai:r.id,titulo:'Revisar',ref:'$2'},{op:'sequencia',ids:['$1','$2']},
  {op:'essencial',id:'$1',valor:true},{op:'conectar',de:'$2',para:z.id}]);
 const ui=seleccionNodos(()=>p,acciones);
 ui.alternar(2);
 aplicarEdicaoTutor(p,ui.confirmar());
 assert.deepEqual(pasos(p),[['Leer','Revisar']]);
 assert.equal(find(p,n.id).note,'Original');
 assert.ok(!find(p,n.id).pulse);
 assert.equal(p.links[0].b,z.id);
 assert.match(instrucoesTutor('editar'),/sequencia.*agrupar.*conectar.*essencial/);
});
