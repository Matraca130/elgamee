import test from 'node:test';
import assert from 'node:assert/strict';
import {proyectarRelacion} from '../dist/mapa-tutor-flechas.js';

function caso(){
 const pagina={nodes:[{id:'tema'},{id:'anemia',parent:'tema'}]};
 const graph={visible:[{n:pagina.nodes[0],x:300,y:300,w:120,h:100},{n:pagina.nodes[1],x:600,y:450,w:140,h:50}]};
 const limites={left:8,right:1200,top:80,bottom:720,controles:[]},view={x:0,y:0,z:1};
 const acciones=[
  {op:'criar',pai:'tema',titulo:'Morfología',ref:'$1'},
  {op:'criar',pai:'$1',titulo:'Especie A',ref:'$2'},
  {op:'conectar',de:'$2',para:'anemia'},
  {op:'criar',pai:'$1',titulo:'Especie B',ref:'$3'},
  {op:'conectar',de:'$3',para:'anemia'}
 ];
 return {pagina,acciones,graph,view,limites};
}

test('dos ramas y dos enlaces conservan el orden de selección y las referencias de la propuesta',()=>{
 const datos=caso(),antes=structuredClone(datos);
 const plano=proyectarRelacion(datos);
 assert.deepEqual(plano.nodos.map(n=>n.i),[0,1,3]);
 assert.deepEqual(plano.flechas.map(f=>f.i),[0,1,2,3,4]);
 for(const {d} of plano.flechas){
  assert.match(d,/^M/);
  assert.doesNotMatch(d,/NaN|Infinity|undefined/);
 }
 assert.deepEqual(proyectarRelacion(datos),plano);
 assert.deepEqual(datos,antes);
});

test('una conexión entre palabras existentes usa sus cajas con el zoom actual y deja margen para la punta',()=>{
 const datos=caso();
 datos.acciones=[{op:'conectar',de:'tema',para:'anemia'}];
 datos.view={x:90,y:160,z:1.5};
 datos.graph.visible[0].box={l:20,r:100,t:90,b:110};
 Object.assign(datos.graph.visible[1],{x:400,y:100,w:100,h:20});
 const plano=proyectarRelacion(datos);
 assert.deepEqual(plano.nodos,[]);
 assert.match(plano.flechas[0].d,/^M240 310 C.+ 610 310$/);
 datos.acciones=[{op:'conectar',de:'anemia',para:'tema'}];
 assert.match(proyectarRelacion(datos).flechas[0].d,/^M615 310 C.+ 245 310$/);
 datos.limites.controles=[{left:300,right:460,top:245,bottom:380}];
 const desvio=proyectarRelacion(datos).flechas[0].d;
 assert.match(desvio,/ Q/);
 assert.match(desvio,/ 229\b| 396\b/);
 datos.limites.controles=[{left:320,right:330,top:0,bottom:730}];
 assert.equal(proyectarRelacion(datos),null);
});

test('si faltan referencias, espacio o extremos visibles se muestra la alternativa compacta completa',()=>{
 const datos=caso();
 for(const acciones of [[],[{op:'apagar'}],[{op:'conectar',de:'tema',para:'$5'}],[datos.acciones[1]]]){
  assert.equal(proyectarRelacion({...datos,acciones}),null);
 }
 datos.view.x=700;
 assert.equal(proyectarRelacion(datos),null);
 datos.view.x=0;
 datos.limites.right=325;
 assert.equal(proyectarRelacion(datos),null);
 datos.limites.right=1200;
 datos.view.z=NaN;
 assert.equal(proyectarRelacion(datos),null);
});

test('los nodos fuera de la pantalla no intervienen en la búsqueda de huecos',()=>{
 const datos=caso(),antes=proyectarRelacion(datos);
 for(let i=0;i<5000;i++){
  const n={id:'extra'+i};
  datos.pagina.nodes.push(n);
  datos.graph.visible.push({n,x:5000+i,y:330,w:50,h:30});
 }
 assert.deepEqual(proyectarRelacion(datos),antes);
});

test('la vista compacta conserva el sentido, los extremos guardados y la selección de una relación',async()=>{
 const {columnasRelacion}=await import('../dist/mapa-tutor-flechas.js');
 const {acciones}=caso();
 const {columnas,enlaces}=columnasRelacion(acciones);
 assert.deepEqual(columnas.map(ns=>ns.map(n=>n.id)),[['$1'],['$2','$3'],['anemia']]);
 assert.deepEqual(enlaces.map(e=>e.i),[1,2,3,4]);
 assert.equal(columnasRelacion([{op:'conectar',de:'a',para:'b'},{op:'conectar',de:'b',para:'a'}]),null);
});
