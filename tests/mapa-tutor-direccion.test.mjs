import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {cargarPreguntas,nombreTema} from '../dist/mapa-preguntas-indice.js';
import {escolherPergunta} from '../dist/mapa-tutor-estudo.js';
import {pesoParcial} from '../dist/mapa-tutor-orientar.js';
import {preguntaDeEnlace} from '../dist/mapa-tutor-hilo.js';
import {registroParciales} from '../dist/mapa-tutor-parciales.js';
import {variaciones} from '../dist/mapa-tutor-variar.js';
import {preguntaPropuesta} from '../dist/mapa-tutor-continuar.js';

const banco=await cargarPreguntas();
function elegir(tema,rama,ultimaTentativa){
 const p=mapaLibre(nombreTema(tema)),no=makeNode(p,p.nodes[0],rama);
 return escolherPergunta({p,no,tema,banco,ultimaTentativa}).q;
}

test('en el mapa prima una consigna histórica compatible sin prohibir la práctica específica',()=>{
 const ciclo=elegir('chagas','Ciclo');
 assert.ok(ciclo.parcial);
 assert.match(ciclo.pregunta,/triatomino y en el ser humano/);
 assert.match(elegir('dengue-1','Clínica').pregunta,/cuadro clínico/);
 assert.match(elegir('dengue-1','Diagnóstico','Séptimo día de evolución').pregunta,/séptimo día/);
 assert.match(elegir('vih','Diagnóstico','Algoritmo en menores de 18 meses').pregunta,/menores de 18 meses/);
});

test('las fuentes mixtas cuentan como parciales y los simulacros no suman otra referencia histórica',()=>{
 const una={parcial:true,refs:{p25:'45'}};
 assert.equal(pesoParcial({...una,practica:true,refs:{...una.refs,simulacro:'1, 2'}}),pesoParcial(una));
 assert.ok(pesoParcial({...una,refs:{p25:'45, 87'}})>pesoParcial(una));
 assert.equal(pesoParcial({practica:true,refs:{simulacro:'45, 87'}}),0);
});

test('una palabra del título no desplaza el parcial, una idea del alumno sí puede profundizarse',()=>{
 const q={pregunta:'Compará los métodos directos e indirectos para diagnosticar dengue.',parcial:true};
 const tema='dengue-1',respuesta='Primero pensaría en NS1 y después en IgM.';
 const ajena='¿Quién acuñó el nombre dengue?',util='¿Qué cambia al interpretar la prueba de NS1 con el paso de los días?';
 const paso={tema,op:{ultimaTentativa:respuesta},punto:{opcion:{q,foco:{},inciso:q.pregunta},vista:()=>false}};
 assert.equal(preguntaDeEnlace(ajena,{tema,q,respuesta}),'');
 assert.equal(preguntaDeEnlace(util,{tema,q,respuesta}),util);
 assert.equal(preguntaPropuesta(paso,ajena),false);
 assert.equal(preguntaPropuesta(paso,util),true);
});

test('una propuesta con los mismos números pero otra población no sustituye al parcial',()=>{
 const preguntas=['Nombrá tres genes del VIH.','Explicá el algoritmo diagnóstico de VIH en mayores de 18 meses y adultos.']
  .map((pregunta,i)=>({id:'q'+i,pregunta,parcial:true}));
 const ronda=registroParciales(null).abrir('m',{tema:'vih',preguntas}),v=variaciones(ronda);
 const t={q:preguntas[0]};
 v.preparar(t,'evaluar');
 ronda.contestar(t.q.id);
 const nueva='En menores de 18 meses y adultos, ¿cómo aplicarías el algoritmo diagnóstico de VIH?';
 assert.equal(v.despues(t,{estado:'correcta',nueva}).texto,preguntas[1].pregunta);
});

test('anticipar el destino no mueve la cola y respeta las consignas pospuestas y los refuerzos',()=>{
 const preguntas=['Algoritmo neonatal','Gag','Pol','Env','Serología','ELISA']
  .map((pregunta,i)=>({id:'q'+i,pregunta,parcial:true}));
 const ronda=registroParciales(null).abrir('m',{tema:'vih',preguntas}),v=variaciones(ronda);
 ronda.aplazar('q0');
 ronda.reintentar('q1',{estado:'incompleta',falta:'Gag'});
 const antes=ronda.pendientes();
 const t={q:antes[0],ultimaTentativa:'El algoritmo neonatal y Gag'};
 const propuesta=v.preparar(t,'evaluar');
 assert.deepEqual(ronda.pendientes(),antes);
 assert.equal(propuesta.siguiente,antes[1].pregunta);
 assert.equal(ronda.estado().hechas,0);
});

test('un cambio de gen en la variante no recibe la fuente ni la clave de la pregunta pendiente',()=>{
 const preguntas=['Describí el ciclo del VIH.','¿Qué proteínas codifica el gen pol del VIH y cuál es la función de cada una?']
  .map((pregunta,i)=>({id:'q'+i,pregunta,parcial:true}));
 const ronda=registroParciales(null).abrir('m',{tema:'vih',preguntas}),v=variaciones(ronda);
 const t={q:preguntas[0]};
 v.preparar(t,'evaluar');
 ronda.contestar(t.q.id);
 const nueva='En relación al gen env del VIH, ¿qué proteínas codifica y qué función corresponde a los diferentes productos de este gen?';
 assert.equal(v.despues(t,{estado:'correcta',nueva}).texto,preguntas[1].pregunta);
});

test('la última respuesta del banco orienta también el primer parcial afín',async()=>{
 const {bancoTutor}=await import('../dist/mapa-tutor-banco.js');
 const datos=await bancoTutor('dengue',{almacen:null});
 const ronda=registroParciales(null).abrir('m',datos),v=variaciones(ronda);
 for(const q of datos.preguntas.slice(0,-1))ronda.contestar(q.id);
 const t={q:ronda.estado().actual,ultimaTentativa:'Al principio del cuadro pediría PCR.'};
 v.preparar(t,'evaluar');
 ronda.contestar(t.q.id);
 const proxima=v.despues(t,{estado:'correcta'});
 assert.equal(ronda.estado().actual.vinculo,'PCR');
 assert.equal(proxima.texto,ronda.estado().actual.pregunta);
 assert.equal(ronda.estado().hechas,15);
});
