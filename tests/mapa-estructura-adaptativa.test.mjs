import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode,find} from '../dist/mapa-modelo.js';
import {planEstructura} from '../dist/mapa-estructura.js';
import {familiaMapa,esCabeceraFamilia,ramasMencionadas} from '../dist/mapa-familias.js';
import {sugerirEstudio,nodosDeRespuesta} from '../dist/mapa-tutor-sugerir.js';
import {esquemaAutomatico} from '../dist/mapa-tutor-esquema.js';
import {seleccionNodos} from '../dist/mapa-tutor-previa.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {proponerRamas,aplicarRamas} from '../dist/mapa-chat-ramas.js';

const turno=(p,exibido,extra={})=>({no:p.nodes[0],titulo:p.nodes[0].title,pagina:p.id,rotulo:'ChatGPT',respondido:true,
 acao:'explicar',exibido,pergunta:'¿Cómo se organiza?',...extra});
function aceptar(p,acciones){
 const seleccion=seleccionNodos(()=>p,acciones);
 assert.ok(seleccion);
 aplicarEdicaoTutor(p,seleccion.confirmar());
}
function rutas(p){
 return p.nodes.slice(1).map(n=>{
  const camino=[];
  for(;n.parent;n=find(p,n.parent))camino.unshift(n.title);
  return camino.join(' › ');
 });
}

test('al entrar a una familia se prepara una estructura completa sin alterar el mapa',()=>{
 const p=mapaLibre('Herpes'),antes=structuredClone(p);
 const esquema=esquemaAutomatico(p);
 assert.deepEqual(p,antes);
 assert.deepEqual(esquema.acciones.map(a=>a.titulo),['Herpes general','VHS-1','VHS-2','Varicela-zóster','Epstein-Barr','Citomegalovirus','VHH-6','VHH-7','VHH-8']);
 aceptar(p,esquema.acciones);
 assert.equal(esquemaAutomatico(p),undefined);
 assert.deepEqual(esquemaAutomatico(mapaLibre('Aedes aegypti')).acciones.map(a=>a.titulo),['Morfología','Ciclo biológico','Hábitat','Transmisión']);
 assert.equal(familiaMapa(mapaLibre('Herpes simple 1')),'');
 assert.equal(familiaMapa(mapaLibre('Hepatitis B')),'');
});

test('la respuesta automática invierte ejes mal ubicados y unifica siglas sin crear cajones ni preguntas',()=>{
 const p=mapaLibre('Herpesvirus'),r=p.nodes[0],uno=makeNode(p,r,'HSV-1','Mi apunte');
 const t=turno(p,'VHH-1: dato uno. VHH-2: dato dos. CMV: dato tres.',{
  rutas:['Por organizar › VHH-1 › Latencia › Dato uno','VHS-2 › Latencia › Dato dos','Transmisión › CMV › Dato tres'],
  repaso:'¿Qué sigue?',pergunta:'¿En qué se diferencian HSV-1 y HSV-2?'});
 const antes=structuredClone(p),a=sugerirEstudio(p,t);
 assert.deepEqual(a.acoes,nodosDeRespuesta(p,t).acoes);
 assert.deepEqual(p,antes);
 aceptar(p,a.acoes);
 assert.equal(find(p,uno.id).note,'Mi apunte');
 assert.deepEqual(rutas(p),['HSV-1','HSV-1 › Latencia','HSV-1 › Latencia › Dato uno','VHS-2','VHS-2 › Latencia','VHS-2 › Latencia › Dato dos',
 'Citomegalovirus','Citomegalovirus › Transmisión','Citomegalovirus › Transmisión › Dato tres']);
 assert.equal(sugerirEstudio(p,t),null);
});

test('una descripción en la rama de un agente conserva su contexto aunque el eje ya exista en otro',()=>{
 const p=mapaLibre('Herpes'),r=p.nodes[0],uno=makeNode(p,r,'VHH-1 (Herpes simple tipo 1)');
 const dos=makeNode(p,r,'HSV-2');
 makeNode(p,dos,'Descripción general');
 const t=turno(p,'Detalle local.',{no:uno,titulo:uno.title,rutas:['Descripción general › Detalle local']});
 aceptar(p,sugerirEstudio(p,t).acoes);
 assert.equal(rutas(p).at(-1),uno.title+' › Descripción general › Detalle local');
 const g=turno(p,'Dato compartido.',{pergunta:'¿Qué tienen en común todos los herpes?',sugestoes:['Dato compartido']});
 aceptar(p,sugerirEstudio(p,g).acoes);
 assert.equal(rutas(p).at(-1),'Herpes general › Características › Dato compartido');
 assert.equal(sugerirEstudio(p,turno(p,'Primero vamos a hablar de lo común.')),null);
 assert.equal(sugerirEstudio(p,turno(p,'No me acuerdo nada.')),null);
 assert.equal(esCabeceraFamilia('herpes','¿VHS-1?'),'');
 assert.equal(ramasMencionadas('herpes','VHS-1 y 2').length,2);
});

test('una comparación no asigna el primer virus por defecto y una instrucción manual gana',()=>{
 const p=mapaLibre('Herpes'),personal=makeNode(p,p.nodes[0],'Mis comparaciones');
 const plan=planEstructura(p,null,[{titulo:'Latencia'}],{tutor:true,contexto:{pregunta:'¿Qué cambia entre VHS-1/2?'}});
 assert.match(plan.error,/Elegí/);
 const explicito=proponerRamas(p,null,'Creá la rama “Latencia” debajo de “Mis comparaciones”');
 aplicarRamas(p,explicito);
 assert.equal(p.nodes.at(-1).parent,personal.id);
 const viejo=makeNode(p,p.nodes[0],'Por organizar');
 makeNode(p,viejo,'VHH-3 (Varicela-zóster)');
 const antes=structuredClone(p);
 assert.equal(esquemaAutomatico(p).pedido,'Organizar por virus');
 assert.deepEqual(p,antes);
});

test('una ruta abreviada sigue la entidad mencionada en un mapa libre y no roba el encabezado ajeno',()=>{
 const p=mapaLibre('Sistema solar'),grupo=makeNode(p,p.nodes[0],'Planetas');
 const marte=makeNode(p,grupo,'Marte'),jupiter=makeNode(p,grupo,'Júpiter');
 makeNode(p,jupiter,'Lunas');
 const t=turno(p,'Fobos.',{pergunta:'¿Qué lunas tiene Marte?',rutas:['Lunas › Fobos']});
 aceptar(p,sugerirEstudio(p,t).acoes);
 const luna=find(p,p.nodes.at(-1).parent);
 assert.equal(luna.title,'Lunas');assert.equal(luna.parent,marte.id);
 assert.equal(sugerirEstudio(p,t),null);
});

test('un tema libre reconoce por sí solo las secciones repetidas de las otras ramas',()=>{
 const p=mapaLibre('Literatura'),r=p.nodes[0];
 for(const nombre of ['Novela A','Novela B']){
  const obra=makeNode(p,r,nombre);
  makeNode(p,obra,'Narrador','Texto privado');
  makeNode(p,obra,'Época','Descripción privada');
 }
 const c=makeNode(p,r,'Novela C'),antes=structuredClone(p);
 const esquema=esquemaAutomatico(p);
 assert.deepEqual(p,antes);
 assert.deepEqual(esquema.acciones.map(a=>[a.pai,a.titulo]),[[c.id,'Narrador'],[c.id,'Época']]);
 assert.doesNotMatch(JSON.stringify(esquema),/privad/);
 aceptar(p,esquema.acciones);
 assert.equal(esquemaAutomatico(p),undefined);
});

test('una sugerencia sin ruta hereda la organización de ramas vecinas al confirmar una respuesta',()=>{
 const p=mapaLibre('Obras'),r=p.nodes[0];
 for(const nombre of ['Novela A','Novela B'])makeNode(p,makeNode(p,r,nombre),'Autor','Apunte personal');
 const n=makeNode(p,r,'Novela C');
 const t=turno(p,'Nombre de prueba.',{no:n,titulo:n.title,pergunta:'¿Quién es el autor?',sugestoes:['Nombre de prueba'],proximaPregunta:''});
 aceptar(p,sugerirEstudio(p,t).acoes);
 assert.equal(rutas(p).at(-1),'Novela C › Autor › Nombre de prueba');
 assert.equal(sugerirEstudio(p,t),null);
});

test('el contexto de cada oración distingue agentes en un mapa nuevo aun sin rutas de la IA',()=>{
 const p=mapaLibre('Herpes');
 const t=turno(p,'Para VHS-1 se menciona Alfa. Para HSV-2 se menciona Beta.',{sugestoes:['Alfa','Beta'],pergunta:'¿Cómo comparás VHS-1 y VHS-2?'});
 aceptar(p,sugerirEstudio(p,t).acoes);
 assert.ok(rutas(p).includes('VHS-1 › Características › Alfa'));
 assert.ok(rutas(p).includes('VHS-2 › Características › Beta'));
 const otro=turno(p,'Para VHS-2 se menciona Gamma.',{rutas:['VHH-1 › Gamma']});
 assert.equal(sugerirEstudio(p,otro),null);
});

test('el calendario propuesto al entrar se reutiliza en la práctica de meses sin dar respuestas anticipadas',async()=>{
 const {practicaVacunas}=await import('../dist/mapa-tutor-vacunas.js');
 const {sugerirMapa}=await import('../dist/mapa-tutor-sugerir.js');
 for(const titulo of ['Vacunación','Vacinas','Inmunoprofilaxis y vacunas','Calendario de vacunación']){
  const p=mapaLibre(titulo),no=p.nodes[0];
  const inicio=esquemaAutomatico(p);
  assert.ok(inicio.acciones.every(a=>!a.nota));
  aceptar(p,inicio.acciones);
  assert.equal(esquemaAutomatico(p),undefined);
  const edades=p.nodes.find(n=>n.title==='Edades y grupos');
  assert.ok(edades,titulo);
  const pedido='¿Qué vacunas corresponden a los 3 y 6 meses?';
  const t={...practicaVacunas([no,{title:pedido,pedido:true}]),no,pagina:p.id,tema:'vacunas',pedidoVacunal:pedido,pergunta:pedido,respondido:false};
  const propuesta=sugerirMapa(p,t);
  assert.deepEqual(propuesta.acoes.map(a=>[a.pai,a.titulo]),[[edades.id,'3 meses'],[edades.id,'6 meses']],titulo);
  aceptar(p,propuesta.acoes);
  assert.equal(sugerirMapa(p,t),null);
 }
});

test('la forma del título de un mapa libre orienta su primera propuesta sin instrucciones',()=>{
 for(const [titulo,esperado] of [['Historia del arte','Períodos'],['Ciclo del agua','Etapas'],['Inmunología','Inmunidad adaptativa'],['Bacteriología','Clasificación'],['Diagnóstico','Métodos directos'],['Bioseguridad','Riesgos'],['Malaria','Ciclo biológico']]){
  const p=mapaLibre(titulo);
  assert.ok(esquemaAutomatico(p).acciones.some(a=>a.titulo===esperado),titulo);
  assert.equal(p.nodes.length,1);
 }
 const p=mapaLibre('Comparación entre Marte y Júpiter');
 assert.deepEqual(esquemaAutomatico(p).acciones.map(a=>a.titulo),['En común','Marte','Júpiter']);
});

test('todos los temas generales del índice reciben un esquema propio y sin hermanos duplicados',async()=>{
 const {generales}=await import('../dist/mapa-preguntas-indice.js');
 for(const [id,titulo] of Object.entries(generales)){
  if(id==='otros')continue;
  const p=mapaLibre(titulo);
  const {acciones}=esquemaAutomatico(p);
  assert.ok(!acciones.some(a=>['Conceptos clave','Por organizar','Repaso'].includes(a.titulo)),titulo);
  assert.equal(new Set(acciones.map(a=>a.pai+'|'+a.titulo)).size,acciones.length,titulo);
  aceptar(p,acciones);
  assert.equal(esquemaAutomatico(p),undefined,titulo);
 }
});

test('el formulario anticipa la familia, confirma sólo sus ramas y el Tutor abre un nivel por vez',async()=>{
 const {inicioDeMapa,crearConEsquema,listaDeRamas,sugerenciaDeBarra}=await import('../dist/mapa-tutor-esquema.js');
 const vac=inicioDeMapa('Vacunación');
 assert.ok(listaDeRamas(vac.p,vac.acciones).includes('Calendario › Edades y grupos · Dosis y refuerzos'));
 assert.equal(inicioDeMapa('Mi mapa de prueba'),undefined);
 const inicio=inicioDeMapa('herpes');
 assert.equal(inicio.p.nodes.length,1);
 assert.equal(listaDeRamas(inicio.p,inicio.acciones).length,9);
 const p=crearConEsquema(inicio);
 assert.equal(sugerenciaDeBarra(p),undefined);
 assert.equal(p.nodes.length,10);
 const secciones=esquemaAutomatico(p,p.nodes[1]);
 assert.deepEqual(secciones.acciones.map(a=>a.titulo),['Morfología','Genoma y proteínas','Replicación','Latencia']);
 const ebv=p.nodes.find(n=>n.title==='Epstein-Barr'),cmv=p.nodes.find(n=>n.title==='Citomegalovirus');
 const propuestas=esquemaAutomatico(p,ebv);
 assert.ok(propuestas.acciones.every(a=>a.pai===ebv.id));
 assert.ok(propuestas.acciones.some(a=>a.titulo==='Descripción general'));
 aceptar(p,propuestas.acciones);
 assert.equal(esquemaAutomatico(p,ebv),undefined);
 assert.ok(!p.nodes.some(n=>n.parent===cmv.id));
});

test('el patrón de dos integrantes guía al tercero sin copiar valores ni inventar secciones paralelas',async()=>{
 const {inicioDeMapa,crearConEsquema}=await import('../dist/mapa-tutor-esquema.js');
 const p=crearConEsquema(inicioDeMapa('Hepatitis'));
 for(const n of p.nodes.slice(2,4)){
  makeNode(p,n,'Diagnóstico','Nota de prueba');makeNode(p,n,'Transmisión');
 }
 const propuesta=esquemaAutomatico(p,p.nodes[4]);
 assert.deepEqual(propuesta.acciones.map(a=>a.titulo),['Descripción general','Diagnóstico','Transmisión']);
 assert.ok(propuesta.acciones.every(a=>!a.nota));
});

test('la barra recupera el mapa plano sin activar el Tutor y rechaza una vista previa obsoleta',async()=>{
 const {fichaNueva,personajes}=await import('../dist/mapa-estudio.js');
 const {copyPage}=await import('../dist/mapa-modelo.js');
 const {sugerenciaDeBarra,revisionDeMapa}=await import('../dist/mapa-tutor-esquema.js');
 for(const id of personajes.keys())assert.equal(familiaMapa(fichaNueva(id)),'',id);
 const ficha=fichaNueva('herpes-simple-1');
 for(const p of [copyPage(ficha,'herpes','template'),ficha]){
  p.nodes[0].title='herpes';
  const note=makeNode(p,p.nodes[7],'Respuesta de la IA','VCA IgM, VCA IgG, EBNA');
  const antes=structuredClone(p);
  assert.equal(sugerenciaDeBarra(p),'Organizar por virus');
  const vista=revisionDeMapa(p);
  assert.deepEqual(p,antes);
  note.note+=' IgG';
  assert.throws(()=>aplicarEdicaoTutor(p,vista.plan),/cambió/);
  aplicarEdicaoTutor(p,revisionDeMapa(p).plan);
  assert.equal(sugerenciaDeBarra(p),undefined);
  assert.ok(rutas(p).includes('Epstein-Barr › Diagnóstico › Serología'));
  assert.equal(find(p,note.id).note,note.note);
  assert.equal(p.nodes.filter(n=>n.parent===p.nodes[0].id).length,9);
 }
});

test('el título de un apunte y el nombre del miembro cumplen funciones distintas',()=>{
 assert.deepEqual(ramasMencionadas('herpes','anti VCA IgG y EBNA-1'),['epstein-barr']);
 assert.equal(esCabeceraFamilia('herpes','EBNA'),'');
 assert.equal(ramasMencionadas('herpes','CMV vs EBNA').length,2);
 assert.equal(familiaMapa(mapaLibre('Herpes simple tipo 2')),'');
 assert.equal(familiaMapa(mapaLibre('Herpes · copia')),'herpes');
});

test('la respuesta conserva las dos interpretaciones del mismo marcador y descarta el elogio',()=>{
 const p=mapaLibre('Herpes');
 const t=turno(p,'Estás bien encaminado.\n**Perfil A:**\n- VCA IgM (−)\n- VCA IgG (+)\n**Perfil B:**\n- VCA IgM (−)\n- VCA IgG (−)',
  {pergunta:'¿Cómo se interpreta la serología de EBV?'});
 const plan=sugerirEstudio(p,t);
 aceptar(p,plan.acoes);
 for(const par of ['Perfil A › VCA IgM (−)','Perfil A › VCA IgG (+)','Perfil B › VCA IgM (−)','Perfil B › VCA IgG (−)'])
  assert.ok(rutas(p).includes('Epstein-Barr › Diagnóstico › Serología › '+par),rutas(p).join('\n'));
 assert.doesNotMatch(rutas(p).join(' '),/encaminado/);
});
