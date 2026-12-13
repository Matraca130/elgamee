import test from 'node:test';
import assert from 'node:assert/strict';
import {borradoDoble,teclaBorrar,raicesParaBorrar} from '../dist/mapa-borrar.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {orientedPage} from '../dist/mapa-trazos.js';
import {page,rootOf,makeNode,removeBranch} from '../dist/mapa-modelo.js';

function mapa(t){
 t.mock.timers.enable({apis:['setTimeout']});
 const p=page('Ascaris'),raiz=rootOf(p),rama=makeNode(p,raiz,'Morfología');
 const huevo=makeNode(p,rama,'huevo'),hoja=makeNode(p,huevo,'corticado');
 const otra=makeNode(p,raiz,'Hospedadores');
 rama.collapsed=true;
 p.links.push({a:hoja.id,b:otra.id});
 const avisos=[],borrados=[];
 const limpiar=t.mock.fn();
 const acciones=borradoDoble({
  avisar:(n,cantidad,control)=>avisos.push([n,cantidad,control]),
  limpiar,
  borrar:(actual,n)=>{
   borrados.push([actual,n]);
   for(const nodo of Array.isArray(n)?n:[n])removeBranch(actual,nodo.id);
  }
 });
 return {p,raiz,rama,huevo,hoja,otra,avisos,borrados,limpiar,...acciones};
}

test('Dos Delete sobre la carpeta plegada borran el grupo real aunque el trazado invierta su lado',t=>{
 const {p,raiz,rama,huevo,otra,avisos,borrados,pulsar}=mapa(t);
 huevo.agrupado=true;
 rama.route={exit:'right'};
 const indice=gruposVisuais(orientedPage(p).nodes),g=indice.destinos.get(rama.id);
 assert.notEqual(g.pai,rama);
 const antes=structuredClone(p);
 const tecla=()=>pulsar(p,raicesParaBorrar(p,indice,g),'Delete');
 tecla();
 assert.deepEqual(p,antes);
 assert.deepEqual(avisos,[[[rama],2,'Delete']]);
 tecla();
 assert.deepEqual(borrados,[[p,[rama]]]);
 assert.deepEqual(p.nodes,[raiz,otra]);
 assert.deepEqual(p.links,[]);
});

test('Cambiar de grupo reinicia el aviso y conserva el padre compartido y sus otras palabras',t=>{
 const {p,raiz,rama,huevo,otra,pulsar,borrados}=mapa(t);
 huevo.agrupado=true;
 const otro=makeNode(p,rama,'Otro');
 makeNode(p,rama,'Larva','',{agrupado:true});
 const humano=makeNode(p,otra,'Humano','',{agrupado:true});
 const indice=gruposVisuais(p.nodes);
 const tecla=n=>pulsar(p,raicesParaBorrar(p,indice,indice.destinos.get(n.id)),'Delete');
 tecla(otra);
 tecla(rama);
 assert.equal(borrados.length,0);
 tecla(rama);
 assert.equal(borrados.length,1);
 assert.deepEqual(p.nodes,[raiz,rama,otra,otro,humano]);
});

test('El grupo del centro se borra con dos pulsaciones de ⌫ y deja la raíz intacta',t=>{
 const {p,raiz,rama,otra,pulsar,borrados}=mapa(t);
 rama.agrupado=otra.agrupado=true;
 const indice=gruposVisuais(p.nodes),g=indice.destinos.get(raiz.id);
 for(let i=0;i<2;i++)pulsar(p,raicesParaBorrar(p,indice,g),'Backspace');
 assert.deepEqual(borrados,[[p,[rama,otra]]]);
 assert.deepEqual(p.nodes,[raiz]);
});

test('Delete avisa cuántos descendientes tiene la rama plegada y la segunda pulsación la elimina',t=>{
 const {p,raiz,rama,otra,avisos,borrados,pulsar}=mapa(t);
 const antes=structuredClone(p);
 pulsar(p,rama,'Delete');
 assert.deepEqual(p,antes);
 assert.deepEqual(avisos,[[rama,2,'Delete']]);
 assert.equal(borrados.length,0);
 pulsar(p,rama,'Delete');
 assert.deepEqual(borrados,[[p,rama]]);
 assert.deepEqual(p.nodes,[raiz,otra]);
 assert.deepEqual(p.links,[]);
});

for(const control of ['Backspace','papelera']){
 test(control+' dos veces borra solo la palabra elegida y conserva su padre',t=>{
  const {p,huevo,hoja,avisos,borrados,pulsar}=mapa(t);
  pulsar(p,hoja,control);
  assert.deepEqual(avisos,[[hoja,0,control]]);
  assert.equal(borrados.length,0);
  pulsar(p,hoja,control);
  assert.deepEqual(borrados,[[p,hoja]]);
  assert.ok(p.nodes.includes(huevo));
  assert.ok(!p.nodes.includes(hoja));
 });
}

test('Cambiar de palabra o de control inicia una confirmación nueva',t=>{
 const {p,rama,hoja,avisos,borrados,pulsar}=mapa(t);
 pulsar(p,rama,'Delete');
 pulsar(p,hoja,'Delete');
 pulsar(p,hoja,'Backspace');
 pulsar(p,hoja,'papelera');
 assert.deepEqual(avisos,[[rama,2,'Delete'],[hoja,0,'Delete'],[hoja,0,'Backspace'],[hoja,0,'papelera']]);
 assert.equal(borrados.length,0);
 pulsar(p,hoja,'papelera');
 assert.deepEqual(borrados,[[p,hoja]]);
});

test('Una página o un nodo reemplazados no heredan la confirmación aunque conserven sus IDs',t=>{
 const {p,hoja,pulsar,borrados,avisos}=mapa(t);
 pulsar(p,hoja,'Delete');
 const otra={...p,nodes:[...p.nodes]};
 pulsar(otra,hoja,'Delete');
 const nueva={...hoja};
 otra.nodes[otra.nodes.indexOf(hoja)]=nueva;
 pulsar(otra,nueva,'Delete');
 assert.equal(borrados.length,0);
 assert.equal(avisos.length,3);
 pulsar(otra,nueva,'Delete');
 assert.equal(borrados.length,1);
 assert.equal(borrados[0][0],otra);
 assert.equal(borrados[0][1],nueva);
});

test('Ni la raíz ni una palabra que ya no existe se pueden confirmar',t=>{
 const {p,raiz,hoja,pulsar,avisos,borrados}=mapa(t);
 for(let i=0;i<2;i++)pulsar(p,raiz,'Delete');
 assert.equal(avisos.length,0);
 pulsar(p,hoja,'Delete');
 removeBranch(p,hoja.id);
 pulsar(p,hoja,'Delete');
 assert.equal(avisos.length,1);
 assert.equal(borrados.length,0);
});

test('Cancelar limpia la marca y la siguiente pulsación vuelve a avisar',t=>{
 const {p,rama,cancelar,pulsar,limpiar,avisos,borrados}=mapa(t);
 pulsar(p,rama,'Delete');
 const antes=limpiar.mock.callCount();
 cancelar();
 assert.equal(limpiar.mock.callCount(),antes+1);
 pulsar(p,rama,'Delete');
 assert.equal(avisos.length,2);
 assert.equal(borrados.length,0);
});

test('El aviso vence a los tres segundos y un temporizador anterior no cancela la selección nueva',t=>{
 const {p,rama,hoja,pulsar,limpiar,borrados,avisos}=mapa(t);
 pulsar(p,rama,'Delete');
 t.mock.timers.tick(1000);
 pulsar(p,hoja,'Delete');
 const antes=limpiar.mock.callCount();
 t.mock.timers.tick(2999);
 assert.equal(limpiar.mock.callCount(),antes);
 t.mock.timers.tick(1);
 assert.equal(limpiar.mock.callCount(),antes+1);
 pulsar(p,hoja,'Delete');
 assert.equal(avisos.length,3);
 assert.equal(borrados.length,0);
});

test('Una tecla sostenida, una combinación o la composición de texto no confirman el borrado',()=>{
 for(const key of ['Delete','Backspace']){
  assert.equal(teclaBorrar({key}),true);
  for(const flag of ['repeat','isComposing','altKey','ctrlKey','metaKey','shiftKey']){
   assert.equal(teclaBorrar({key,[flag]:true}),false,key+' con '+flag);
  }
 }
 for(const key of ['Enter','Escape','d',' '])assert.equal(teclaBorrar({key}),false);
});

test('Una lista con una sola palabra conserva el formato de selección múltiple',t=>{
 const {p,hoja,avisos,borrados,pulsar}=mapa(t);
 pulsar(p,[hoja],'Delete');
 assert.deepEqual(avisos,[[[hoja],0,'Delete']]);
 pulsar(p,[hoja],'Delete');
 assert.deepEqual(borrados,[[p,[hoja]]]);
});

test('El aviso cuenta solo descendientes adicionales y el borrado agrupa las raíces una vez',t=>{
 const {p,raiz,rama,hoja,otra,pulsar,avisos,borrados}=mapa(t);
 const antes=structuredClone(p);
 pulsar(p,[hoja,rama,otra,hoja],'papelera');
 assert.deepEqual(p,antes);
 assert.deepEqual(avisos,[[[hoja,rama,otra],1,'papelera']]);
 pulsar(p,[otra,rama,hoja],'papelera');
 assert.deepEqual(borrados,[[p,[rama,otra]]]);
 assert.deepEqual(p.nodes,[raiz]);
 assert.deepEqual(p.links,[]);
});

test('Cambiar la selección en la misma lista exige confirmar de nuevo aunque se borren las mismas raíces',t=>{
 const {p,rama,huevo,hoja,avisos,borrados,pulsar}=mapa(t);
 const lista=[rama,huevo];
 pulsar(p,lista,'Delete');
 lista[1]=hoja;
 pulsar(p,lista,'Delete');
 assert.equal(borrados.length,0);
 assert.deepEqual(avisos,[[[rama,huevo],1,'Delete'],[[rama,hoja],1,'Delete']]);
 pulsar(p,lista,'Delete');
 assert.deepEqual(borrados,[[p,[rama]]]);
});

test('Una selección vacía, con raíz o con objetos obsoletos invalida la confirmación entera',t=>{
 const {p,raiz,hoja,otra,avisos,borrados,pulsar}=mapa(t);
 const antes=structuredClone(p);
 for(const invalida of [[],[hoja,raiz],[hoja,{...otra}],[hoja,null]]){
  pulsar(p,[hoja,otra],'Backspace');
  pulsar(p,invalida,'Backspace');
 }
 assert.equal(avisos.length,4);
 assert.equal(borrados.length,0);
 assert.deepEqual(p,antes);
});

test('Cancelar, cambiar de control o esperar tres segundos evita el borrado múltiple',t=>{
 const {p,hoja,otra,pulsar,cancelar,avisos,borrados}=mapa(t);
 const lista=[hoja,otra];
 pulsar(p,lista,'Delete');
 cancelar();
 pulsar(p,lista,'Delete');
 pulsar(p,lista,'papelera');
 t.mock.timers.tick(3000);
 pulsar(p,lista,'papelera');
 assert.equal(avisos.length,4);
 assert.equal(borrados.length,0);
});

test('Cambiar la cantidad de descendientes entre pulsaciones actualiza el aviso',t=>{
 const {p,rama,otra,avisos,borrados,pulsar}=mapa(t);
 pulsar(p,[rama,otra],'Delete');
 makeNode(p,rama,'Detalle nuevo');
 pulsar(p,[rama,otra],'Delete');
 assert.deepEqual(avisos.map(a=>a[1]),[2,3]);
 assert.equal(borrados.length,0);
});

test('Quitar varias etapas de un ciclo conserva las demás y las flechas entre ellas',t=>{
 const {p,raiz,pulsar,avisos,borrados}=mapa(t);
 const ciclo=makeNode(p,raiz,'Ciclo biológico');
 const etapas=['A','B','C','D'].map(letra=>makeNode(p,ciclo,letra));
 const [a,b,c,d]=etapas;
 makeNode(p,b,'Detalle');
 const enlaces=etapas.map((n,i)=>({de:n.id,a:etapas[(i+1)%etapas.length].id,texto:''}));
 ciclo.ciclo={etapas:etapas.map(n=>({id:n.id})),enlaces};
 pulsar(p,[b,c],'Delete');
 assert.deepEqual(avisos,[[[b,c],1,'Delete']]);
 pulsar(p,[c,b],'Delete');
 assert.deepEqual(borrados,[[p,[b,c]]]);
 assert.deepEqual(ciclo.ciclo.etapas.map(e=>e.id),[a.id,d.id]);
 assert.deepEqual(ciclo.ciclo.enlaces,[enlaces[3]]);
});
