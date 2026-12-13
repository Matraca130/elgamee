import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode} from '../dist/mapa-modelo.js';
import {reconectarVista} from '../dist/mapa-reconectar-vista.js';

function elemento(selector,dataset={}){
 const clases=new Set(),atributos=new Map();
 return {
  dataset,closest(s){return s===selector?this:null},
  classList:{
   add:(...nombres)=>nombres.forEach(n=>clases.add(n)),
   remove:(...nombres)=>nombres.forEach(n=>clases.delete(n)),
   toggle:(n,activo)=>activo?clases.add(n):clases.delete(n),
   contains:n=>clases.has(n)
  },
  setAttribute:(n,v)=>atributos.set(n,v),getAttribute:n=>atributos.get(n)??null,
  removeAttribute:n=>atributos.delete(n)
 };
}

function escenario(t){
 const p=page('Mapa'),centro=rootOf(p);
 const [a,b,c,d]=['A','B','C','D'].map(titulo=>makeNode(p,centro,titulo));
 const detalle=makeNode(p,a,'Detalle');
 const lista=[a,b,c,d,detalle].map(n=>({node:n.parent,item:n.id}));
 const map=new Map(p.nodes.map((n,i)=>{
  const x=i*100,el=elemento('#nodes .node:not(.draft)',{id:n.id});
  return [n.id,{n,el,box:{x,y:50,l:x-20,r:x+20,t:35,b:65}}];
 }));
 const lineas=lista.map((_,i)=>elemento('.edge-target',{edge:String(i)}));
 const zonas=new Map(lineas.map((el,i)=>[i*100+50,el]));
 for(const q of map.values())zonas.set(q.box.x,q.el);
 const board=elemento(),barra=elemento(),guia=elemento();
 const etiqueta={},inicio={},fin={};
 board.contains=el=>el===board||[...zonas.values()].includes(el);
 barra.querySelector=s=>({output:etiqueta,'[data-do="change-origin"]':inicio,'[data-do="change-end"]':fin})[s];
 let actual=p,contador=0;
 const frames=new Map();
 for(const [clave,valor] of Object.entries({
  document:{elementFromPoint:x=>zonas.get(x)??board},
  requestAnimationFrame:fn=>{frames.set(++contador,fn);return contador},
  cancelAnimationFrame:id=>frames.delete(id)
 })){
  const anterior=Object.getOwnPropertyDescriptor(globalThis,clave);
  Object.defineProperty(globalThis,clave,{value:valor,configurable:true});
  t.after(()=>anterior?Object.defineProperty(globalThis,clave,anterior):delete globalThis[clave]);
 }
 function pintar(){
  const pendientes=[...frames.values()];frames.clear();
  for(const fn of pendientes)fn();
 }
 const vista=reconectarVista({board,barra,guia,pagina:()=>actual,grafo:()=>({map}),lista:()=>lista,
  mundo:e=>({x:e.clientX,y:e.clientY})});
 const evento=x=>({clientX:x,clientY:50,target:board});
 return {p,a,b,c,d,detalle,lista,map,lineas,barra,board,inicio,fin,guia,etiqueta,frames,pintar,
  vista,evento,cambiarPagina:nueva=>{actual=nueva}};
}

test('Soltar una rama sobre otra usa la palabra final y conserva intacta la línea receptora',t=>{
 const {p,a,b,detalle,lista,map,lineas,inicio,fin,guia,etiqueta,vista,evento,pintar}=escenario(t);
 const antes=structuredClone(p);
 vista.preparar(lista[0]);
 assert.equal(inicio.hidden,false);
 assert.equal(fin.hidden,true);
 assert.ok(vista.iniciar(lista[0]));
 vista.mover(evento(150));pintar();
 assert.ok(map.get(a.id).el.classList.contains('wire-fixed'));
 assert.ok(map.get(b.id).el.classList.contains('wire-target'));
 assert.ok(lineas[1].classList.contains('wire-over'));
 assert.match(guia.getAttribute('d'),/^M/);
 assert.equal(etiqueta.textContent,'B → A');
 assert.deepEqual(p,antes);
 const cambio=vista.soltar(evento(150));
 assert.deepEqual([cambio.origen,cambio.destino],[b.id,a.id]);
 assert.deepEqual(p,antes);
 vista.cancelar();cambio.aplicar();
 assert.equal(a.parent,b.id);
 assert.equal(detalle.parent,a.id);
 assert.deepEqual(b,{...antes.nodes[2],collapsed:false});
 assert.deepEqual(new Set(p.nodes.map(n=>n.id)),new Set(antes.nodes.map(n=>n.id)));
 assert.deepEqual(p.links,[]);
 assert.equal(guia.getAttribute('d'),null);
 assert.ok(!lineas[1].classList.contains('wire-over'));
});

test('Cancelar antes del cuadro pendiente limpia la guía y nunca modifica el mapa',t=>{
 const {p,a,b,lista,map,lineas,board,barra,guia,vista,evento,frames,pintar}=escenario(t);
 const antes=structuredClone(p);
 vista.iniciar(lista[0]);
 vista.mover(evento(150));pintar();
 for(const x of [250,350,410])vista.mover(evento(x));
 assert.equal(frames.size,1);
 vista.cancelar();
 assert.equal(frames.size,0);
 pintar();
 assert.equal(vista.activa(),false);
 assert.equal(vista.soltar(evento(250)),undefined);
 assert.equal(guia.getAttribute('d'),null);
 assert.ok(!map.get(a.id).el.classList.contains('wire-fixed'));
 assert.ok(!map.get(b.id).el.classList.contains('wire-target'));
 assert.ok(!lineas[1].classList.contains('wire-over'));
 assert.ok(!board.classList.contains('reconnecting'));
 assert.ok(!barra.classList.contains('changing'));
 assert.deepEqual(p,antes);
});

test('Al soltar, la última línea bajo el puntero manda aunque el cuadro aún no se haya dibujado',t=>{
 const {p,a,b,c,d,lista,vista,evento,pintar}=escenario(t);
 const item={a:a.id,b:b.id,arrow:true};
 p.links.push(item);
 const antes=structuredClone(p);
 vista.iniciar({node:a.id,item});
 vista.mover(evento(250));pintar();
 assert.equal(vista.soltar(c.id).destino,c.id);
 vista.mover(evento(350));
 const cambio=vista.soltar(evento(350));
 assert.deepEqual(p,antes);
 vista.cancelar();pintar();cambio.aplicar();
 assert.deepEqual(p.nodes,antes.nodes);
 assert.deepEqual(p.links,[{a:a.id,b:d.id,arrow:true}]);
 assert.equal(lista[3].item,d.id);
});

test('Si la página fue sustituida, ni un ID idéntico permite aplicar una propuesta anterior',t=>{
 const {p,b,lista,vista,evento,pintar,cambiarPagina}=escenario(t);
 const antes=structuredClone(p),nueva=structuredClone(p);
 vista.iniciar(lista[0]);vista.mover(evento(150));pintar();
 cambiarPagina(nueva);
 for(const e of [evento(150),b.id]){
  const resultado=vista.soltar(e);
  assert.match(resultado.error,/mapa cambió/);
  assert.equal(resultado.aplicar,undefined);
 }
 vista.cancelar();
 assert.deepEqual(p,antes);
 assert.deepEqual(nueva,antes);
});

test('Se ignoran el fondo y la propia línea, y el destino inválido no deja un cambio pendiente',t=>{
 const {p,detalle,lista,vista,map,barra,evento,pintar}=escenario(t);
 const antes=structuredClone(p);
 vista.iniciar(lista[0]);
 assert.equal(vista.soltar(evento(50)),undefined);
 assert.equal(vista.soltar(evento(99)),undefined);
 vista.mover(evento(500));pintar();
 assert.ok(barra.classList.contains('invalid'));
 assert.ok(map.get(detalle.id).el.classList.contains('wire-invalid'));
 assert.match(vista.soltar(evento(500)).error,/sí misma/);
 vista.mover(evento(200));pintar();
 assert.ok(!barra.classList.contains('invalid'));
 assert.ok(!map.get(detalle.id).el.classList.contains('wire-invalid'));
 vista.cancelar();
 assert.deepEqual(p,antes);
});
