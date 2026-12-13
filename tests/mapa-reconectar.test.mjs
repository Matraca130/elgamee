import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,find,readBook} from '../dist/mapa-modelo.js';
import {guardarSecuencia} from '../dist/mapa-secuencias-libres.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';
import {opcionesCambio,resolverCambio} from '../dist/mapa-reconectar.js';

function ejemplo(){
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Tema');
 const [a,b,c,d,e]=['A','B','C','D','E'].map(t=>makeNode(p,tema,t).id);
 return {p,tema,a,b,c,d,e};
}
const recargar=p=>readBook(JSON.parse(JSON.stringify({v:1,current:p.id,pages:[p]}))).pages[0];
function rechazar(p,edge,extremo,id,mensaje=/./){
 const antes=structuredClone(p);
 const cambio=resolverCambio(p,edge,extremo,id);
 assert.match(cambio.error,mensaje);
 assert.equal(cambio.aplicar,undefined);
 assert.deepEqual(p,antes);
}
function aplicar(p,edge,extremo,id,origen,destino){
 const antes=structuredClone(p);
 const cambio=resolverCambio(p,edge,extremo,id);
 assert.deepEqual(p,antes);
 assert.equal(cambio.error,undefined);
 assert.deepEqual([cambio.origen,cambio.destino],[origen,destino]);
 cambio.aplicar();
 return recargar(p);
}

test('Mover cualquier extremo de un enlace conserva su dirección, trazado y posición en la lista',()=>{
 for(const flecha of [false,true])for(const extremo of ['origen','destino']){
  const {p,a,b,c,d}=ejemplo();
  const item={a,b,route:{exit:'left',style:'curve'},...(flecha?{arrow:true}:{})};
  p.links.push({a:c,b:d},item,{a:b,b:d});
  const edge={node:a,item},antes=structuredClone(p);
  assert.deepEqual(opcionesCambio(p,edge),['destino','origen']);
  const x=extremo==='origen'?c:a,y=extremo==='destino'?c:b;
  const copia=aplicar(p,edge,extremo,c,x,y);
  assert.equal(p.links[1],item);
  Object.assign(antes.links[1],{a:x,b:y});
  assert.deepEqual(p,antes);
  assert.deepEqual(copia.links,p.links);
 }
});

test('No se elimina ni tapa otra conexión y se rechaza una selección obsoleta',()=>{
 const {p,tema,a,b,c,d,e}=ejemplo();
 const item={a,b,arrow:true},edge={node:a,item};
 p.links.push(item,{a:c,b:a});
 guardarSecuencia(p,null,[d,a]);
 const f=makeNode(p,tema,'F').id;
 ordenarSecuencia(p,tema,[e,a,f]);
 for(const id of [a,b,c,d,e,f,tema.id,'ausente',null])rechazar(p,edge,'destino',id);
 rechazar(p,edge,'otro',c);
 const falsa={node:a,item:{...item}};
 assert.deepEqual(opcionesCambio(p,falsa),[]);
 rechazar(p,falsa,'origen',c);
 p.links.shift();
 assert.deepEqual(opcionesCambio(p,edge),[]);
 rechazar(p,edge,'origen',c);
});

test('Mover una rama traslada el árbol completo con trazado, notas, marcas y ciclo intactos',()=>{
 const {p,tema,a,b,c,d}=ejemplo();
 const hijo=find(p,a),nuevo=makeNode(p,rootOf(p),'Otra rama');
 hijo.note='Nota';hijo.forgot=true;hijo.agrupado=true;hijo.route={exit:'top',style:'z'};
 const x=makeNode(p,hijo,'X'),y=makeNode(p,hijo,'Y'),detalle=makeNode(p,x,'Detalle');
 ordenarSecuencia(p,hijo,[x.id,y.id],true);
 p.links.push({a:x.id,b,arrow:true});
 guardarSecuencia(p,null,[a,c,d]);
 nuevo.collapsed=true;
 const edge={node:tema.id,item:a},antes=structuredClone(p);
 assert.deepEqual(opcionesCambio(p,edge),['origen']);
 rechazar(p,edge,'destino',nuevo.id);
 rechazar(p,edge,'origen',detalle.id,/sí misma/);
 rechazar(p,edge,'origen',a);
 rechazar(p,edge,'origen',tema.id);
 const q=aplicar(p,edge,'origen',nuevo.id,nuevo.id,a);
 assert.equal(find(q,nuevo.id).collapsed,false);
 assert.equal(find(q,a).parent,nuevo.id);
 assert.equal(find(q,a).agrupado,undefined);
 assert.deepEqual(find(q,a).route,{exit:'top',style:'z'});
 assert.equal(find(q,a).note,'Nota');
 assert.equal(find(q,a).forgot,true);
 assert.deepEqual(find(q,a).ciclo,find(antes,a).ciclo);
 assert.equal(find(q,x.id).parent,a);
 assert.equal(find(q,y.id).side,nuevo.side);
 assert.deepEqual(q.links,antes.links);
 assert.deepEqual(q.secuencias,antes.secuencias);
 const vuelta=aplicar(p,{node:nuevo.id,item:a},'origen',rootOf(p).id,rootOf(p).id,a);
 assert.equal(find(vuelta,a).parent,rootOf(p).id);
});

test('Un grupo acepta la rama sin perder miembros implícitos ni convertir los hijos sueltos',()=>{
 for(const antiguo of [false,true]){
  const {p,tema,a}=ejemplo();
  const grupo=makeNode(p,rootOf(p),antiguo?'Grupo 2':'Agrupación');
  const miembro=makeNode(p,grupo,'Miembro'),otro=makeNode(p,grupo,'Otro');
  if(!antiguo)miembro.agrupado=true;
  const q=aplicar(p,{node:tema.id,item:a},'origen',grupo.id,grupo.id,a);
  assert.equal(find(q,a).agrupado,true);
  assert.equal(find(q,miembro.id).agrupado,true);
  assert.equal(!!find(q,otro.id).agrupado,antiguo);
 }
});

test('Se validan las conexiones previas y la profundidad antes de mover una rama',()=>{
 const {p,tema,a,b,c}=ejemplo(),edge={node:tema.id,item:a};
 p.links.push({a,b});
 guardarSecuencia(p,null,[a,c]);
 rechazar(p,edge,'origen',b);
 rechazar(p,edge,'origen',c);
 makeNode(p,find(p,a),'Detalle');
 let padre=rootOf(p);
 for(let i=0;i<149;i++)padre=makeNode(p,padre,String(i));
 rechazar(p,edge,'origen',padre.id,/150/);
});

test('Solo se cambian las puntas libres del recorrido, sin modificar las palabras ni otros pasos',()=>{
 const {p,a,b,c,d,e}=ejemplo();
 const ruta=guardarSecuencia(p,null,[a,b,c,d]);
 const primero={node:a,item:{secuencia:ruta,a:b}},medio={node:b,item:{secuencia:ruta,a:c}};
 const ultimo={node:c,item:{secuencia:ruta,a:d}},antes=structuredClone(p);
 assert.deepEqual(opcionesCambio(p,primero),['origen']);
 assert.deepEqual(opcionesCambio(p,medio),[]);
 assert.deepEqual(opcionesCambio(p,ultimo),['destino']);
 rechazar(p,medio,'origen',e);
 rechazar(p,primero,'destino',e);
 rechazar(p,ultimo,'origen',e);
 rechazar(p,ultimo,'destino',a);
 aplicar(p,primero,'origen',e,e,b);
 assert.deepEqual(opcionesCambio(p,primero),[]);
 const copia=aplicar(p,ultimo,'destino',a,c,a);
 assert.deepEqual(copia.secuencias,[{id:ruta,ids:[e,b,c,a]}]);
 assert.deepEqual(p.nodes,antes.nodes);
 guardarSecuencia(p,ruta,[a,b]);
 assert.deepEqual(opcionesCambio(p,primero),['destino','origen']);
});

test('Dentro de un ciclo se admite la vuelta y se conserva el texto de la flecha exacta',()=>{
 const {p,tema,a,b,c,d,e}=ejemplo();
 const ciclo=ordenarSecuencia(p,tema,[a,b,c,d]);
 ciclo.enlaces[0].texto='Avanzar';
 const linea=(de,a)=>({node:de,item:{ciclo:tema.id,de,a}});
 const primera=linea(a,b),entrada={node:a,item:{ciclo:tema.id}};
 assert.deepEqual(opcionesCambio(p,entrada),[]);
 rechazar(p,entrada,'origen',d);
 assert.deepEqual(opcionesCambio(p,primera),['destino','origen']);
 rechazar(p,primera,'destino',e,/mismo ciclo/);
 rechazar(p,primera,'origen',b);
 rechazar(p,primera,'destino',a);
 p.links.push({a:d,b});
 guardarSecuencia(p,null,[a,d]);
 rechazar(p,primera,'origen',d);
 rechazar(p,primera,'destino',d);
 const antes=structuredClone(p);
 aplicar(p,primera,'origen',c,c,b);
 assert.deepEqual(opcionesCambio(p,primera),[]);
 rechazar(p,linea(c,b),'destino',d);
 const q=aplicar(p,linea(c,b),'destino',a,c,a);
 const original=find(antes,tema.id).ciclo;
 Object.assign(original.enlaces[0],{de:c,a});
 assert.deepEqual(find(q,tema.id).ciclo,original);
 assert.deepEqual(p,antes);
});
