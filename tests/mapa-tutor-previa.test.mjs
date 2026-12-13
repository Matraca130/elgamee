import test from 'node:test';
import assert from 'node:assert/strict';
import {mapaLibre,makeNode} from '../dist/mapa-modelo.js';
import {aplicarEdicaoTutor} from '../dist/mapa-tutor-edicao.js';
import {previaNodos,titulosNovos} from '../dist/mapa-tutor-previa.js';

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

class Elemento{
 hijos=[];consultas=new Map();
 classList={add(){},remove(){}};
 querySelector(k){
  if(!this.consultas.has(k))this.consultas.set(k,new Elemento());
  return this.consultas.get(k);
 }
 append(...itens){this.hijos.push(...itens)}
 setAttribute(k,v){this[k]=v}
 showModal(){this.open=true}
 close(){this.open=false;this.onclose()}
 remove(){this.removido=true}
}
function preparar(t){
 const {p,rama}=ejemplo(),antes=structuredClone(p);
 const body=new Elemento();
 const doc=globalThis.document;
 globalThis.document={body,createElement:()=>new Elemento()};
 t.after(()=>{if(doc)globalThis.document=doc;else delete globalThis.document});
 let cierres=0,cambios=0;
 const ui=previaNodos({page:()=>p,turno:{no:rama,pagina:p.id,titulo:rama.title},
  titulos:['Rombo','Círculo','<A>','Triángulo'],
  aplicar(plano){cambios++;aplicarEdicaoTutor(p,plano)},fechar(){cierres++}});
 const d=body.hijos[0],$=s=>d.querySelector(s);
 const opciones=$('ul').hijos.map(n=>n.hijos[0].hijos);
 function alternar(i){
  const campo=opciones[i][0];
  campo.checked=!campo.checked;campo.onchange();
 }
 return {p,rama,d,$,opciones,alternar,antes,ui,guardar:$('.tp-guardar'),estado:()=>[cierres,cambios]};
}

test('la simulación solo crea los hijos seleccionados, en un solo lote y con texto literal',t=>{
 const {p,rama,d,$,opciones,alternar,antes,guardar,estado}=preparar(t);
 assert.equal(d.open,true);
 assert.equal($('.tp-camino').textContent,'Mapa libre');
 assert.equal($('strong').textContent,'Formas');
 assert.deepEqual(opciones.map(([,label])=>label.textContent),['Rombo','<A>','Triángulo']);
 assert.equal(guardar.textContent,'Agregar 3 nodos');
 alternar(0);alternar(1);alternar(2);guardar.onclick();
 assert.equal(guardar.disabled,true);
 assert.deepEqual(estado(),[0,0]);
 alternar(1);
 assert.equal(guardar.textContent,'Agregar 1 nodo');
 assert.deepEqual(p,antes);
 guardar.onclick();guardar.onclick();
 assert.deepEqual(estado(),[1,1]);
 assert.equal(d.open,false);
 assert.deepEqual(p.nodes.filter(n=>n.parent===rama.id).map(n=>n.title),['Círculo','<A>']);
});

for(const [accion,cerrar] of [
 ['Cancelar',o=>o.$('.tp-cancelar').onclick()],
 ['Esc',o=>o.d.oncancel({preventDefault(){}})],
 ['Desactivar el tutor',o=>o.ui.desligar()]
]){
 test(accion+' invalida la selección y conserva el mapa',t=>{
  const o=preparar(t);
  cerrar(o);o.guardar.onclick();o.ui.desligar();
  assert.deepEqual(o.estado(),[1,0]);
  assert.deepEqual(o.p,o.antes);
 });
}

test('un cambio simultáneo no se autoriza al confirmar ni al modificar la selección',t=>{
 const {p,rama,guardar,alternar,$,estado}=preparar(t);
 rama.note='Una edición posterior';
 const cambio=structuredClone(p);
 guardar.onclick();
 assert.match($('.tp-estado').textContent,/mapa cambió/);
 alternar(0);guardar.onclick();
 assert.deepEqual(estado(),[0,0]);
 assert.deepEqual(p,cambio);
});
