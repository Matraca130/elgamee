import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {seleccionNodos,titulosNovos} from '../dist/mapa-tutor-previa.js';

function ejemplo(){
 const p=mapaLibre('Mapa libre'),rama=makeNode(p,p.nodes[0],'Formas');
 makeNode(p,rama,'Círculo');
 return {p,rama};
}

test('los títulos incluyen hasta tres conceptos distintos y omiten los repetidos del camino y sus hijos',()=>{
 const {p,rama}=ejemplo(),antes=structuredClone(p);
 const titulos=['  Mapa LIBRE ',{},null,'Formas','CIRCULO',' ','---','\u202eRama','a'.repeat(121),
  '  Ángulo   recto ','ángulo recto','Rombo','Hexágono','Quinto'];
 assert.deepEqual(titulosNovos(p,rama.id,titulos),['Ángulo recto','Rombo','Hexágono']);
 assert.deepEqual(titulosNovos(p,rama.id,null),[]);
 assert.deepEqual(titulosNovos(p,'inexistente',titulos),[]);
 assert.deepEqual(p,antes);
});

function preparar(){
 const {p,rama}=ejemplo(),antes=structuredClone(p);
 const ui=seleccionNodos(()=>p,['Rombo','<A>','Triángulo'].map(titulo=>({op:'criar',pai:rama.id,titulo})));
 return {p,rama,ui,antes};
}

test('los borradores sólo cambian la selección y el lote confirmado se puede aplicar una única vez',()=>{
 const {p,rama,ui,antes}=preparar();
 assert.equal(ui.cantidad(),3);
 const viejo=ui.confirmar();
 ui.alternar(0);ui.alternar(1);ui.alternar(2);
 assert.equal(ui.cantidad(),0);
 assert.equal(ui.confirmar(),undefined);
 assert.throws(()=>aplicarEdicaoTutor(p,viejo));
 ui.alternar(1);
 assert.equal(ui.cantidad(),1);
 assert.deepEqual(p,antes);
 const plan=ui.confirmar();
 aplicarEdicaoTutor(p,plan);
 assert.throws(()=>aplicarEdicaoTutor(p,plan));
 assert.deepEqual(p.nodes.filter(n=>n.parent===rama.id).map(n=>n.title),['Círculo','<A>']);
});

test('descartar retira incluso un plan pendiente y no cambia el mapa',()=>{
 const {p,ui,antes}=preparar();
 const anterior=ui.confirmar();
 ui.cancelar();ui.alternar(0);ui.cancelar();
 assert.equal(ui.confirmar(),undefined);
 assert.throws(()=>aplicarEdicaoTutor(p,anterior));
 assert.deepEqual(p,antes);
});

test('una edición simultánea invalida la propuesta incluso al modificar la selección',()=>{
 const {p,rama,ui}=preparar();
 rama.note='Una edición posterior';
 const cambio=structuredClone(p);
 assert.equal(ui.confirmar(),undefined);
 ui.alternar(0);
 assert.equal(ui.confirmar(),undefined);
 assert.deepEqual(p,cambio);
});

test('la selección mantiene los padres indispensables y no recupera hermanos descartados',()=>{
 const {p,rama}=ejemplo(),antes=structuredClone(p);
 const ui=seleccionNodos(()=>p,[
  {op:'criar',pai:rama.id,titulo:'Polígonos',ref:'$1'},
  {op:'criar',pai:'$1',titulo:'Triángulo',ref:'$2'},
  {op:'criar',pai:'$1',titulo:'Rombo'},
  {op:'criar',pai:'$2',titulo:'Cuánto suman sus ángulos'}
 ]);
 ui.alternar(0);
 assert.equal(ui.cantidad(),0);
 ui.alternar(3);
 assert.equal(ui.cantidad(),3);
 assert.equal(ui.marcada(2),false);
 assert.deepEqual(p,antes);
 aplicarEdicaoTutor(p,ui.confirmar());
 assert.deepEqual(p.nodes.slice(-3).map(n=>n.title),['Polígonos','Triángulo','Cuánto suman sus ángulos']);
 assert.equal(p.nodes.at(-1).parent,p.nodes.at(-2).id);
 assert.equal(seleccionNodos(()=>p,[{op:'apagar',id:rama.id}]),undefined);
});
