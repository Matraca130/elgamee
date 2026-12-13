import test from 'node:test';
import assert from 'node:assert/strict';
import {entradas} from '../dist/mapa-curso-indice.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {mapaLibre,makeNode,removeBranch} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {cargarPreguntas} from '../dist/mapa-preguntas-indice.js';
import {prioridadesTutor} from '../dist/mapa-tutor-prioridade.js';
import {percursoTutor} from '../dist/mapa-tutor-percurso.js';

test('el centro de un mapa libre se puede trabajar sin inventar una segunda parada',()=>{
 const p=mapaLibre('Astronomía'),raiz=p.nodes[0];
 assert.deepEqual(percursoTutor({nodes:[]},null),{proximo:null,ancla:null,total:0,hechos:0,completo:false,motivo:''});
 assert.equal(percursoTutor(p,null).proximo,raiz);
 assert.deepEqual(percursoTutor(p,raiz),{proximo:null,ancla:null,total:1,hechos:0,completo:false,motivo:''});
 assert.deepEqual(percursoTutor(p,raiz,new Set([raiz.id])),{proximo:null,ancla:null,total:1,hechos:1,completo:true,motivo:''});
});

test('sigue el detalle actual y después completa la rama antes de pasar a las otras',()=>{
 const p=mapaLibre('Astronomía'),raiz=p.nodes[0];
 const a=makeNode(p,raiz,'Tierra'),b=makeNode(p,raiz,'Marte','',{pulse:true});
 const luna=makeNode(p,a,'Luna'),fases=makeNode(p,luna,'Fases'),oceano=makeNode(p,a,'Océanos');
 const antes=structuredClone(p),hechos=new Set([a.id,luna.id]);
 let r=percursoTutor(p,luna,hechos);
 assert.equal(r.proximo,fases);
 assert.equal(r.total,5);
 assert.equal(r.hechos,2);
 hechos.add(fases.id);
 r=percursoTutor(p,fases,hechos);
 assert.equal(r.proximo,oceano);
 hechos.add(oceano.id);
 r=percursoTutor(p,oceano,hechos);
 assert.equal(r.proximo,b);
 assert.equal(r.hechos,4);
 assert.equal(r.completo,false);
 hechos.add(b.id);
 assert.equal(percursoTutor(p,b,hechos).completo,true);
 assert.deepEqual(p,antes);
});

test('respeta preguntas de parcial y lagunas al elegir entre ramas, sin reordenar el guion',async()=>{
 const p=mapaLibre('Chagas'),raiz=p.nodes[0];
 const favorito=makeNode(p,raiz,'Mi resumen','Una nota',{pulse:true});
 const morfo=makeNode(p,raiz,'Morfología');
 const banco=(await cargarPreguntas()).filter(q=>q.temas.includes('chagas')&&q.refs.p25==='61');
 const roteiro=prioridadesTutor({p,banco,modo:'parciais'});
 const antes=structuredClone(roteiro),hechos=new Set([raiz.id]);
 assert.equal(percursoTutor(p,raiz,hechos).proximo,favorito);
 const r=percursoTutor(p,raiz,hechos,{roteiro});
 assert.equal(r.proximo,morfo);
 assert.match(r.motivo,/parcial/);
 assert.deepEqual(roteiro,antes);
 const lagunas=prioridadesTutor({p,modo:'lacunas'});
 assert.equal(percursoTutor(p,raiz,hechos,{roteiro:lagunas}).proximo,morfo);
 assert.deepEqual([...hechos],[raiz.id]);
});

test('una secuencia cruza ramas, atraviesa pasos ya vistos y no sigue indefinidamente una vuelta',()=>{
 const p=mapaLibre('Estaciones'),raiz=p.nodes[0];
 const inicio=makeNode(p,raiz,'Verano');
 const otro=makeNode(p,inicio,'Solsticio','',{pulse:true});
 const medio=makeNode(p,raiz,'Otoño'),fin=makeNode(p,raiz,'Invierno');
 p.secuencias=[{id:'s1',ids:[inicio.id,medio.id,fin.id]},{id:'s2',ids:[fin.id,inicio.id]}];
 const hechos=new Set([inicio.id,medio.id]);
 const r=percursoTutor(p,inicio,hechos);
 assert.equal(r.proximo,fin);
 assert.match(r.motivo,/secuencia/);
 hechos.add(fin.id);
 assert.equal(percursoTutor(p,fin,hechos).proximo,otro);
});

test('entra al ciclo y usa las flechas cuando el orden de creación fue distinto',()=>{
 const p=mapaLibre('Agua'),raiz=p.nodes[0];
 const ciclo=makeNode(p,raiz,'Ciclo del agua');
 const final=makeNode(p,ciclo,'Precipitación','',{pulse:true});
 const [i,m,f]=agregarEtapas(p,ciclo,[{titulo:'Evaporación'},{titulo:'Condensación'},{id:final.id}],'','cerrado');
 const hechos=new Set([ciclo.id]);
 const primero=percursoTutor(p,ciclo,hechos).proximo;
 assert.equal(primero.id,i);
 hechos.add(i);
 const segundo=percursoTutor(p,primero,hechos).proximo;
 assert.equal(segundo.id,m);
 hechos.add(m);
 assert.equal(percursoTutor(p,segundo,hechos).proximo,final);
 hechos.add(f);
 assert.equal(percursoTutor(p,final,hechos).completo,true);
});

test('un punto oculto participa en el recorrido y se ancla sin desplegar la rama ni alterar el libro',()=>{
 const p=mapaLibre('Sistema solar'),raiz=p.nodes[0];
 const a=makeNode(p,raiz,'Planetas'),b=makeNode(p,a,'Tierra'),c=makeNode(p,b,'Luna');
 a.collapsed=b.collapsed=true;
 const antes=structuredClone(p),hechos=new Set([a.id,b.id]);
 const r=percursoTutor(p,b,hechos);
 assert.equal(r.proximo,c);
 assert.equal(r.ancla,a.id);
 assert.equal(r.total,3);
 assert.equal(percursoTutor(p,b,hechos,{visivel:id=>id===raiz.id}).ancla,raiz.id);
 assert.deepEqual(p,antes);
});

test('descarta tarjetas y grupos automáticos, preserva siglas, descendientes y rótulos iguales en contextos distintos',()=>{
 const p=mapaLibre('Idioma'),raiz=p.nodes[0];
 const g=makeNode(p,raiz,'Grupo 1');
 makeNode(p,g,'Palavra-chave');
 makeNode(p,g,'…');
 const q=makeNode(p,g,'¿Qué significa esta sigla?','Repaso');
 const a=makeNode(p,q,'NA'),b=makeNode(p,raiz,'NA');
 const hechos=new Set([raiz.id,g.id,q.id,a.id]);
 const r=percursoTutor(p,a,hechos);
 assert.equal(r.total,2);
 assert.equal(r.hechos,1);
 assert.equal(r.proximo,b);
});

test('al editar el mapa solo cuentan identificadores actuales y entran las ramas agregadas',()=>{
 const p=mapaLibre('Universo'),raiz=p.nodes[0];
 const a=makeNode(p,raiz,'Planetas'),b=makeNode(p,raiz,'Estrellas');
 const hechos=new Set([a.id,b.id]);
 assert.equal(percursoTutor(p,b,hechos).completo,true);
 removeBranch(p,b.id);
 const c=makeNode(p,raiz,'Galaxias');
 const r=percursoTutor(p,b,hechos);
 assert.equal(r.total,2);
 assert.equal(r.hechos,1);
 assert.equal(r.proximo,c);
 assert.equal(r.completo,false);
});

test('empieza en el primer paso de la secuencia aunque se haya escrito después',()=>{
 const p=mapaLibre('Estaciones'),raiz=p.nodes[0];
 const fin=makeNode(p,raiz,'Invierno'),inicio=makeNode(p,raiz,'Verano'),medio=makeNode(p,raiz,'Otoño');
 p.secuencias=[{id:'s1',ids:[inicio.id,medio.id,fin.id]}];
 assert.equal(percursoTutor(p,raiz).proximo,inicio);
 assert.equal(percursoTutor(p,raiz,new Set([inicio.id])).proximo,medio);
});

test('todas las fichas de cursada permiten terminar el recorrido sin visitar dos veces el mismo punto',async()=>{
 const banco=await cargarPreguntas();
 for(const [tema,ficha] of entradas){
  const p=fichaNueva(ficha.portada),hechos=new Set();
  const roteiro=prioridadesTutor({p,banco,modo:'parciais'});
  let ruta=percursoTutor(p,p.nodes[0],hechos,{roteiro});
  while(ruta.proximo){
   const n=ruta.proximo;
   assert.equal(hechos.has(n.id),false,tema);
   hechos.add(n.id);
   ruta=percursoTutor(p,n,hechos,{roteiro});
  }
  assert.equal(ruta.completo,true,tema);
  assert.equal(ruta.hechos,p.nodes.length-1,tema);
 }
});

test('saltar no suma un acierto ni devuelve al padre si todavía quedan otros puntos',()=>{
 const p=mapaLibre('Historia'),a=makeNode(p,p.nodes[0],'Primera parte');
 const b=makeNode(p,a,'Subtema'),c=makeNode(p,p.nodes[0],'Segunda parte');
 const aplazados=new Set([a.id]);
 const r=percursoTutor(p,b,new Set(),{aplazados});
 assert.equal(r.proximo,c);
 assert.equal(r.hechos,0);
 aplazados.add(b.id);
 assert.equal(percursoTutor(p,c,new Set(),{aplazados}).proximo,a);
});
