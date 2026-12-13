import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {bancoTutor} from '../dist/mapa-tutor-banco.js';
import {registroParciales} from '../dist/mapa-tutor-parciales.js';
import {memoriaMapa} from '../dist/mapa-tutor-memoria.js';
import {preguntaCentro} from '../dist/mapa-tutor-centro.js';
import {temasSugeridos,borradorTemas} from '../dist/mapa-tutor-temas.js';
import {temaTutor,pedidoDeFoco,lecturaTutor,escolherPergunta} from '../dist/mapa-tutor-estudo.js';
import {ramoDaPergunta} from '../dist/mapa-tutor-nos.js';
import {percursoTutor} from '../dist/mapa-tutor-percurso.js';
import {prioridadesTutor} from '../dist/mapa-tutor-prioridade.js';
import {ramaDePregunta} from '../dist/mapa-tutor-familias.js';

const banco=await cargarPreguntas(),datos=await bancoTutor('herpes',{almacen:null});
const tema='herpes',pendientes=datos.preguntas,practica=datos.practica;
const sugerir=(p,no=p.nodes[0],pedido='Sugerime temas')=>temasSugeridos({p,no,tema,pedido,pendientes,practica});

test('el centro, las sugerencias y la primera ronda empiezan por lo común sin tocar el mapa ni el índice',()=>{
 const p=mapaLibre('Herpes'),no=p.nodes[0],antes=structuredClone(p);
 const orden=pendientes.map(q=>q.id);
 const inicio=preguntaCentro(p,tema,{banco,memoria:memoriaMapa(null,null),marca:()=>'',usadas:new Set()});
 assert.match(inicio.centro,/Herpes general/);
 assert.match(inicio.q.pregunta,/herpesvirus/i);
 assert.equal(ramaDePregunta(tema,escolherPergunta({p,no,tema,banco}).q),tema);
 const opciones=sugerir(p);
 assert.deepEqual(opciones.map(op=>op.grupo),['herpes','herpes-simple-1','herpes-simple-2']);
 const borrador=borradorTemas(p,no.id,opciones);
 assert.deepEqual(borrador.acciones.map(a=>a.titulo),['Herpes general','VHS-1','VHS-2']);
 assert.ok(borrador.acciones.every(a=>a.pai===no.id));
 const registro=registroParciales(null),ronda=registro.abrir(p.id,datos);
 const secuencia=ronda.pendientes().map(q=>ramaDePregunta(tema,q));
 assert.equal(secuencia[0],tema);
 assert.equal(secuencia.indexOf('citomegalovirus')>secuencia.lastIndexOf('epstein-barr'),true);
 assert.deepEqual(new Set(ronda.pendientes().map(q=>q.id)),new Set(orden));
 assert.deepEqual(pendientes.map(q=>q.id),orden);
 const id=ronda.estado().actual.id;
 ronda.aplazar(id);ronda.pausar();
 assert.equal(registro.abrir(p.id,datos).pendientes().at(-1).id,id);
 assert.deepEqual(p,antes);
});

test('una misma descripción general admite preguntas distintas para cada uno de los ocho herpesvirus',()=>{
 const p=mapaLibre('Herpesvirus');
 const nombres=['VHH-1 (Herpes simple tipo 1)','HSV-2','VHH-3 (Varicela-zóster)','VEB','CMV','HHV-6','VHH-7','VHH-8'];
 const ids=['herpes-simple-1','herpes-simple-2','varicela-zoster','epstein-barr','citomegalovirus',
  'herpesvirus-humano-6','herpesvirus-humano-7','herpesvirus-humano-8'];
 for(const [i,titulo] of nombres.entries()){
  const rama=makeNode(p,p.nodes[0],titulo),no=makeNode(p,rama,'Descripción general');
  const id=temaTutor(p,no);
  assert.equal(id,ids[i],titulo);
  const {q}=escolherPergunta({p,no,tema:id,banco});
  assert.equal(ramaDePregunta(tema,q),id,titulo);
  assert.ok(sugerir(p,no).every(op=>op.grupo===id),titulo);
 }
});

test('dos diagnósticos homónimos respetan la sigla solicitada, aun cuando falta la rama',()=>{
 const p=mapaLibre('Herpes'),raiz=p.nodes[0];
 const ebv=makeNode(p,raiz,'Epstein-Barr'),dxEBV=makeNode(p,ebv,'Diagnóstico');
 const pedido=pedidoDeFoco('Preguntame sobre el diagnóstico de VHH-5',{tema},'resposta');
 const vista=lecturaTutor(p,dxEBV,pedido);
 assert.ok(vista.virtual&&vista.mismaPagina);
 assert.deepEqual(vista.p.nodes.map(n=>n.title),['Herpes','Citomegalovirus','Diagnóstico']);
 const q=pendientes.find(q=>/diagnostica una infección por citomegalovirus/.test(q.pregunta));
 const t={q,eixo:['diagnóstico']};
 assert.equal(ramoDaPergunta(p,t,()=>true),raiz);
 const cmv=makeNode(p,raiz,'CMV');
 assert.equal(ramoDaPergunta(p,t,()=>true),cmv);
 const ops=sugerir(p,cmv,'Sugerime temas de diagnóstico');
 assert.ok(ops.length&&ops.every(op=>op.grupo==='citomegalovirus'));
 assert.ok(borradorTemas(p,cmv.id,ops).acciones.some(a=>a.pai===cmv.id&&a.titulo==='Diagnóstico'));
 assert.ok(sugerir(p,cmv,'Sugerime temas de Herpes general').every(op=>op.grupo===tema));
 const dx=makeNode(p,cmv,'Dx');
 assert.equal(lecturaTutor(p,dxEBV,pedido).no,dx);
 assert.equal(ramoDaPergunta(p,t,()=>true),dx);
 assert.equal(ramoDaPergunta(p,{...t,q:{pregunta:'Compará CMV y EBV.'}},()=>true),raiz);
 assert.equal(ramoDaPergunta(p,{...t,q:pendientes.find(q=>q.temas.includes('vacunas'))},()=>true),raiz);
});

test('la guía sigue la rama completa y omite el diálogo sin alterar lo guardado',()=>{
 const p=mapaLibre('Herpes'),raiz=p.nodes[0];
 const dos=makeNode(p,raiz,'VHS-2'),detalle=makeNode(p,dos,'Latencia');
 makeNode(p,raiz,'Primero vamos a hablar de lo que hay en común');
 const uno=makeNode(p,raiz,'VHS-1'),unoLat=makeNode(p,uno,'Latencia');
 const general=makeNode(p,raiz,'Características comunes'),genoma=makeNode(p,general,'Genoma');
 const antes=structuredClone(p),hechos=new Set(),ruta=[general,genoma,uno,unoLat,dos,detalle];
 const puntos=prioridadesTutor({p,banco,modo:'todos'});
 assert.deepEqual(puntos.map(x=>x.id),[raiz,...ruta].map(n=>n.id));
 for(const item of puntos)if(item.questao)assert.equal(ramaDePregunta(tema,item.questao),item.tema);
 let actual=raiz;
 for(const n of ruta){
  const paso=percursoTutor(p,actual,hechos);
  assert.equal(paso.proximo,n);
  hechos.add(n.id);actual=n;
 }
 assert.ok(percursoTutor(p,actual,hechos).completo);
 assert.deepEqual(p,antes);
});

test('respeta otras familias y aprende el patrón local de un tema libre sin copiar datos',()=>{
 const h=mapaLibre('Hepatitis');
 const b=makeNode(h,h.nodes[0],'VHB'),c=makeNode(h,h.nodes[0],'VHC');
 const dx=makeNode(h,c,'Diagnóstico');
 assert.equal(temaTutor(h,dx),'hepatitis-c');
 assert.equal(lecturaTutor(h,b,{tema:'hepatitis-c',eje:'diagnostico'}).no,dx);
 const p=mapaLibre('Obras'),raiz=p.nodes[0];
 for(const nombre of ['Libro A','Libro B']){
  const obra=makeNode(p,raiz,nombre);
  makeNode(p,obra,'Autor','Dato privado de '+nombre);
 }
 const no=makeNode(p,raiz,'Libro C');
 const opciones=temasSugeridos({p,no,tema:'',pedido:'Sugerime temas'});
 assert.deepEqual(opciones.map(op=>op.titulo),['Autor']);
 assert.ok(!JSON.stringify(opciones).includes('privado'));
 assert.deepEqual(borradorTemas(p,no.id,opciones).acciones.map(a=>[a.pai,a.titulo]),[[no.id,'Autor']]);
});

test('una pregunta completa nunca se convierte sola en título en el borrador de temas',()=>{
 const p=mapaLibre('Dengue'),dx=makeNode(p,p.nodes[0],'Diagnóstico');
 const opciones=[{titulo:'Diagnóstico',eje:'diagnostico',texto:'¿Qué estudio pedirías?'}];
 assert.deepEqual(borradorTemas(p,dx.id,opciones).acciones,[]);
});
