import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,readBook} from '../dist/mapa-modelo.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';
import {quitarFlecha,mostrarRama} from '../dist/mapa-flecha.js';
import {orientedPage} from '../dist/mapa-trazos.js';

const recargar=p=>readBook(JSON.parse(JSON.stringify({v:1,current:p.id,pages:[p]}))).pages[0];
function mapa(){
 const p=page('Estudio'),c=makeNode(p,rootOf(p),'Ciclo');
 const a=makeNode(p,c,'Entrada','Nota A'),b=makeNode(p,c,'Salida','Nota B');
 const detalle=makeNode(p,a,'Detalle','Nota C',{dx:43,dy:-12,route:{exit:'top',style:'z'}});
 ordenarSecuencia(p,c,[a.id,b.id],true);
 c.ciclo.enlaces[1].texto='Vuelta';
 a.dx=-17;b.dy=52;
 p.links.push({a:a.id,b:b.id},{a:b.id,b:detalle.id});
 return recargar(p);
}

test('Quitar una rama visual deja la palabra, su padre y su trazado en el archivo',()=>{
 const p=mapa(),[,,a,,detalle]=p.nodes,esperado=structuredClone(p);
 const edge={node:a.id,item:detalle.id};
 esperado.nodes[4].route.hidden=true;
 assert.equal(quitarFlecha(p,edge),true);
 assert.equal(quitarFlecha(p,edge),false);
 assert.deepEqual(p,esperado);
 assert.deepEqual(recargar(p),esperado);
 mostrarRama(detalle);
 assert.deepEqual(detalle.route,{exit:'top',style:'z'});
});

test('Ocultar la entrada al ciclo conserva sus etapas y todas las flechas internas',()=>{
 const p=mapa(),[,c,a]=p.nodes,antes=structuredClone(p);
 const edge={node:a.id,item:{ciclo:c.id}};
 assert.equal(quitarFlecha(p,edge),true);
 assert.equal(a.route.hidden,true);
 assert.equal(quitarFlecha(p,edge),false);
 const q=recargar(p);
 assert.equal(q.nodes[2].route.hidden,true);
 assert.equal(orientedPage(q).nodes[2].route.hidden,true);
 mostrarRama(q.nodes[2]);
 assert.deepEqual(q,antes);
});

test('Quitar la ida respeta la vuelta y el enlace manual. Sin flechas las dos etapas siguen guardadas',()=>{
 const p=mapa(),[,c,a,b]=p.nodes,esperado=structuredClone(p);
 const edge=(de,a)=>({node:de.id,item:{ciclo:c.id,de:de.id,a:a.id}});
 for(const par of [edge(a,b),edge(b,a)]){
  esperado.nodes[1].ciclo.enlaces.shift();
  assert.equal(quitarFlecha(p,par),true);
  assert.equal(quitarFlecha(p,par),false);
  assert.deepEqual(p,esperado);
  assert.deepEqual(recargar(p),esperado);
 }
});

test('El enlace manual se quita por identidad sin modificar las flechas del mismo par',()=>{
 const p=mapa(),item=p.links[0],esperado=structuredClone(p);
 const edge={node:item.a,item};
 assert.equal(quitarFlecha(p,{node:item.a,item:{...item}}),false);
 assert.deepEqual(p,esperado);
 esperado.links.shift();
 assert.equal(quitarFlecha(p,edge),true);
 assert.equal(quitarFlecha(p,edge),false);
 assert.deepEqual(recargar(p),esperado);
});

test('Una entrada obsoleta, un padre equivocado o un destino inexistente no alteran la página',()=>{
 const p=mapa(),[raiz,c,a,b,detalle]=p.nodes,antes=structuredClone(p);
 for(const edge of [
  {node:b.id,item:detalle.id},{node:a.id,item:raiz.id},{node:c.id,item:'inexistente'},
  {node:b.id,item:{ciclo:c.id}},{node:a.id,item:{ciclo:c.id,de:a.id,a:detalle.id}}
 ])assert.equal(quitarFlecha(p,edge),false);
 assert.deepEqual(p,antes);
});
