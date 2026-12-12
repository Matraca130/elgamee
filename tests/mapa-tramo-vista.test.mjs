import test from 'node:test';
import assert from 'node:assert/strict';
import {page,makeNode,rootOf,readBook,find} from '../dist/mapa-modelo.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {tramoEnMapa} from '../dist/mapa-tramo-vista.js';

function mapa(t){
 let p=page('Prueba');
 const pasos=['A','B','C'].map(titulo=>makeNode(p,rootOf(p),titulo));
 const control=()=>({setAttribute(){},removeAttribute(){}});
 const controles=Object.fromEntries(['output','.tr-lista','.tr-reiniciar','.tr-intervalo','.tr-conectar','.tr-grupo'].map(k=>[k,control()]));
 const barra={querySelector:s=>controles[s]};
 const eventos={},avisos=[],guardados=[],ediciones=[];
 const board={classList:{add(){},remove(){}},focus(){},addEventListener:(k,fn)=>eventos[k]=fn};
 let elementos;
 const original=Object.getOwnPropertyDescriptor(globalThis,'document');
 t.after(()=>original?Object.defineProperty(globalThis,'document',original):delete globalThis.document);
 Object.defineProperty(globalThis,'document',{configurable:true,value:{getElementById:id=>elementos.get(id)}});
 const tramo=tramoEnMapa({board,barra,page:()=>p,grupos:()=>gruposVisuais(p.nodes),notify:m=>avisos.push(m),
  salir:()=>tramo.cancelar(),editar:n=>ediciones.push(n),
  commit:fn=>{
   fn();
   guardados.push(readBook(JSON.parse(JSON.stringify({v:1,pages:[p]}))).pages[0]);
   render();
  }
 });
 function render(oculto){
  elementos=new Map(p.nodes.filter(n=>n.id!==oculto).map(n=>['n-'+n.id,{...control(),dataset:{id:n.id}}]));
  tramo.repintar();
 }
 render();
 return {tramo,barra,controles,pasos,avisos,guardados,ediciones,render,
  actualizar(fn=()=>{}){p=structuredClone(p);fn(p);render();return p},
  marcas:()=>pasos.map(n=>elementos.get('n-'+n.id)?.dataset.trPaso),
  sobre:n=>eventos.pointerover({target:{closest:()=>elementos.get('n-'+n.id)}})
 };
}

test('la secuencia atraviesa un redibujado y una actualización antes del segundo clic',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 tramo.activar();ui.controles['.tr-intervalo'].onclick();tramo.elegir(a);
 ui.render();
 assert.deepEqual(ui.marcas(),[1,undefined,undefined]);
 ui.sobre(c);
 assert.deepEqual(ui.marcas(),[1,2,3]);
 const actual=ui.actualizar(p=>find(p,a.id).title='Nuevo inicio');
 assert.deepEqual(ui.marcas(),[1,2,3]);
 assert.match(ui.controles.output.textContent,/Nuevo inicio/);
 assert.equal(ui.guardados.length,0);
 tramo.elegir(c);
 assert.equal(ui.guardados.length,1);
 const ciclo=rootOf(ui.guardados[0]).ciclo;
 assert.deepEqual(ciclo.etapas.map(e=>e.id),[a.id,b.id,c.id]);
 assert.deepEqual(ciclo.enlaces.map(e=>[e.de,e.a]),[[a.id,b.id],[b.id,c.id]]);
 assert.deepEqual(rootOf(actual).ciclo,ciclo);
 assert.equal(ui.barra.hidden,true);
 assert.ok(ui.marcas().every(x=>x===undefined));
});

test('un segundo clic sobre el mismo ID desmarca y Editar lista usa el nodo vigente',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b]}=ui;
 tramo.activar([a.id]);
 const nueva=ui.actualizar();
 tramo.elegir(find(nueva,a.id));
 assert.ok(ui.controles['.tr-lista'].hidden);
 assert.ok(ui.marcas().every(x=>x===undefined));
 tramo.elegir(b);
 const actual=ui.actualizar();
 ui.controles['.tr-lista'].onclick();
 assert.equal(ui.ediciones[0],find(actual,b.id));
 assert.equal(ui.guardados.length,0);
});

test('un extremo final obsoleto no borra la primera elección ni se guarda',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 tramo.activar(a);ui.sobre(c);
 ui.actualizar(p=>p.nodes.pop());
 tramo.elegir(c);
 assert.deepEqual(ui.marcas(),[1,undefined,undefined]);
 assert.equal(ui.guardados.length,0);
 tramo.elegir(b);
 assert.equal(rootOf(ui.guardados[0]).ciclo.etapas.length,2);
});

for(const razon of ['cambio de página','eliminación','rama plegada']){
 test('se cancela sin guardar si el inicio deja de estar disponible por '+razon,t=>{
  const ui=mapa(t),{tramo,pasos:[a,,c]}=ui;
  tramo.activar(a);ui.sobre(c);
  if(razon==='cambio de página')ui.actualizar(p=>p.id='otra');
  else if(razon==='eliminación')ui.actualizar(p=>p.nodes.splice(1,1));
  else ui.render(a.id);
  assert.equal(ui.barra.hidden,true);
  tramo.elegir(c);
  assert.equal(ui.guardados.length,0);
  assert.ok(ui.marcas().every(x=>x===undefined));
 });
}

test('la selección manual conserva todas las marcas tras una actualización y conecta en orden de clic',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 tramo.activar([c.id,a.id]);
 const actual=ui.actualizar(p=>find(p,c.id).title='Nuevo final');
 assert.deepEqual(ui.marcas(),[2,undefined,1]);
 tramo.elegir(b);
 ui.render();
 assert.deepEqual(ui.marcas(),[2,3,1]);
 assert.equal(ui.guardados.length,0);
 ui.controles['.tr-conectar'].onclick();
 assert.equal(ui.guardados.length,1);
 assert.deepEqual(rootOf(actual).ciclo.etapas.map(e=>e.id),[c.id,a.id,b.id]);
});

test('mover una de las palabras seleccionadas a otra rama cancela sin conectar',t=>{
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 tramo.activar([a.id,b.id,c.id]);
 ui.actualizar(p=>find(p,c.id).parent=b.id);
 assert.equal(ui.barra.hidden,true);
 assert.ok(ui.marcas().every(x=>x===undefined));
 tramo.confirmar();
 assert.equal(ui.guardados.length,0);
});

test('una recarga recupera los clics pendientes en orden y Conectar limpia el borrador',t=>{
 const anterior=Object.getOwnPropertyDescriptor(globalThis,'sessionStorage');
 const datos=new Map();
 Object.defineProperty(globalThis,'sessionStorage',{configurable:true,value:{
  getItem:k=>datos.get(k)??null,setItem:(k,v)=>datos.set(k,v),removeItem:k=>datos.delete(k)
 }});
 t.after(()=>anterior?Object.defineProperty(globalThis,'sessionStorage',anterior):delete globalThis.sessionStorage);
 const ui=mapa(t),{tramo,pasos:[a,b,c]}=ui;
 tramo.activar();tramo.elegir(c);tramo.elegir(a);tramo.elegir(b);
 assert.equal(ui.guardados.length,0);
 const orden=[c.id,a.id,b.id];
 assert.deepEqual(tramo.recuperar(),{ids:orden,extremos:false});
 tramo.activar(tramo.recuperar().ids);
 tramo.confirmar();
 assert.deepEqual(rootOf(ui.guardados[0]).ciclo.etapas.map(e=>e.id),orden);
 assert.equal(tramo.recuperar(),undefined);
 tramo.activar([b.id],true);
 assert.deepEqual(tramo.recuperar(),{ids:[b.id],extremos:true});
 tramo.cancelar();
 assert.equal(tramo.recuperar(),undefined);
});
