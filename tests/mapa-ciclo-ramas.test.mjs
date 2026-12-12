import test from 'node:test';
import assert from 'node:assert/strict';
import {find,makeNode,mapaLibre,readBook,rootOf} from '../dist/mapa-modelo.js';
import {fichaNueva,progreso} from '../dist/mapa-estudio.js';
import {aplicarPlantilla,ejemplo,plantillas,plantillaDe,ramaCiclo} from '../dist/mapa-ciclo-plantillas.js';
import {conexionesPalabra} from '../dist/mapa-explorar.js';
import {crearRecorrido} from '../dist/mapa-predecir.js';

function rutas(p){
 const etapa=nombre=>p.nodes.find(n=>n.title===nombre).id;
 const salidas=nombre=>conexionesPalabra(p,etapa(nombre)).despues.map(e=>e.nodo.title);
 return {etapa,salidas};
}

test('Hidatidosis admite las dos ramas del ejemplo de Larvas. Solo la rama animal vuelve al perro',()=>{
 const {p}=ejemplo(plantillas.hidatidosis),antes=structuredClone(p);
 const {etapa,salidas}=rutas(p);
 assert.deepEqual(salidas('Huevos'),['Huevo ingerido','Oncosfera en la oveja']);
 assert.deepEqual(salidas('Huevo ingerido'),['Larvas']);
 assert.deepEqual(salidas('Larvas'),['Hígado','Pulmón']);
 assert.deepEqual(salidas('Quiste hidatídico'),[]);
 assert.deepEqual(salidas('Oncosfera en la oveja'),['Quiste fértil ovino']);
 assert.deepEqual(salidas('Quiste fértil ovino'),['Protoescólices']);
 assert.deepEqual(salidas('Protoescólices'),['Adulto en el perro']);
 const r=crearRecorrido(p,etapa('Larvas'));
 const elegir=nombre=>r.avanzar(r.opciones().find(n=>n.nombre===nombre));
 assert.equal(elegir('Quiste hidatídico'),false);
 assert.equal(r.actual().nombre,'Larvas');
 for(const destino of ['Hígado','Pulmón']){
  assert.ok(elegir(destino));
  assert.ok(elegir('Quiste hidatídico'));
  assert.ok(r.fin());
  assert.equal(r.vuelta,false);
  assert.equal(r.otraRama(),destino==='Hígado');
 }
 assert.deepEqual(p,antes);
});

test('Chagas distingue las dos entradas posibles y los destinos de la forma sanguínea',()=>{
 const {p}=ejemplo(plantillas.chagas);
 const {salidas}=rutas(p);
 assert.deepEqual(salidas('Tripomastigota metacíclico'),['Piel lesionada','Conjuntiva']);
 for(const entrada of ['Piel lesionada','Conjuntiva'])assert.deepEqual(salidas(entrada),['Amastigota']);
 assert.deepEqual(salidas('Amastigota'),['Tripomastigota sanguíneo']);
 assert.deepEqual(salidas('Tripomastigota sanguíneo'),['Amastigota','Epimastigota']);
 assert.deepEqual(salidas('Epimastigota'),['Tripomastigota metacíclico']);
});

test('La aplicación conserva los apuntes, las flechas y el avance sin vincular mapas libres',()=>{
 for(const modelo of Object.values(plantillas)){
  assert.equal(plantillaDe(mapaLibre(modelo.nombre)),undefined);
  const p=fichaNueva(modelo.personaje),ancla=ramaCiclo(p);
  const apunte=makeNode(p,ancla,'Detalle anterior','Mi texto',{forgot:true});
  rootOf(p).note='Texto de la ficha';
  const inicial=progreso(p),previa=ejemplo(modelo);
  const ids=aplicarPlantilla(p,ancla,modelo);
  assert.equal(find(p,apunte.id),apunte);
  assert.equal(apunte.note,'Mi texto');
  assert.ok(apunte.forgot);
  assert.deepEqual(progreso(p),inicial);
  assert.ok(ids.every(id=>!find(previa.p,id)));
  const libro=readBook({v:1,current:p.id,pages:[p]});
  const enlaces=({p,ancla})=>ancla.ciclo.enlaces.map(({de,a,texto})=>[find(p,de).title,find(p,a).title,texto]);
  assert.deepEqual(enlaces({p:libro.pages[0],ancla:ramaCiclo(libro.pages[0])}),enlaces(previa));
  const guardada=structuredClone(p);
  assert.throws(()=>aplicarPlantilla(p,ancla,modelo),/ciclo vacío/);
  assert.deepEqual(p,guardada);
 }
});
