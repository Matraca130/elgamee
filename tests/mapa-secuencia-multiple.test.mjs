import test from 'node:test';
import assert from 'node:assert/strict';
import {find,makeNode,page,readBook,rootOf,setOlvido,uid} from '../dist/mapa-modelo.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {aplicarSeleccion,grupoSecuencia} from '../dist/mapa-tramo.js';
import {tramoEnMapa} from '../dist/mapa-tramo-vista.js';

function comprobar(p,tema,ids){
 const esperados=ids.slice(),nodos=p.nodes.map(n=>n.id);
 const {ancla,ids:pasos}=aplicarSeleccion(p,ids);
 assert.equal(ancla.id,tema.id);
 assert.deepEqual(pasos,esperados);
 const libro={v:1,current:p.id,pages:[p]};
 const copia=readBook(JSON.parse(JSON.stringify(libro))).pages[0];
 for(const ficha of [p,copia]){
  assert.deepEqual(ficha.nodes.map(n=>n.id),nodos);
  const ciclo=find(ficha,tema.id).ciclo;
  assert.deepEqual(ciclo.etapas.map(e=>e.id),esperados);
  assert.deepEqual(ciclo.enlaces.map(e=>[e.de,e.a]),esperados.slice(1).map((id,i)=>[esperados[i],id]));
  for(const id of esperados)assert.equal(find(ficha,id).parent,tema.id);
 }
 return copia;
}

for(const cantidad of [2,5,6,75]){
 test(`Secuencia de ${cantidad} palabras en orden de clic, sin añadir las que quedaron entre ellas`,()=>{
  const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Trayecto');
  const primera=makeNode(p,tema,'Primera');
  const suelta=makeNode(p,tema,'Aparte','Anotación',{dx:83,dy:-21});
  const resto=Array.from({length:cantidad-1},(_,i)=>makeNode(p,tema,'Paso '+(i+2)).id);
  const ids=[...resto.filter((_,i)=>i%2===0),primera.id,...resto.filter((_,i)=>i%2===1).reverse()];
  const antes=structuredClone(suelta);
  const copia=comprobar(p,tema,ids);
  assert.deepEqual(suelta,antes);
  assert.equal(find(copia,suelta.id).note,antes.note);
 });
}

test('Todo el grupo desde el título o un miembro omite hijos sin agrupar y detalles',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Recorrido');
 const agregar=nombre=>makeNode(p,tema,nombre,'',{agrupado:true});
 const a=agregar('A'),b=agregar('B');
 const suelta=makeNode(p,tema,'Fuera del grupo');
 const detalle=makeNode(p,b,'Detalle');
 const miembros=[a,b,...['C','D','E','F'].map(agregar)];
 const ids=miembros.map(n=>n.id),indice=gruposVisuais(p.nodes);
 const antes=structuredClone(p);
 for(const n of [tema,b,miembros.at(-1)])assert.deepEqual(grupoSecuencia(p,indice,[n.id]),ids);
 assert.deepEqual(p,antes);
 const copia=comprobar(p,tema,grupoSecuencia(p,indice,[b.id]));
 assert.equal(find(copia,detalle.id).parent,b.id);
 assert.equal(find(copia,suelta.id).agrupado,undefined);
 assert.deepEqual(copia.nodes.filter(n=>n.agrupado).map(n=>n.id),ids);
});

test('Una cadena anidada de seis pasos conserva el detalle, la memoria y los olvidos',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Trayecto');
 const pasos=[];
 for(let i=1;i<=6;i++)pasos.push(makeNode(p,pasos.at(-1)??tema,'Paso '+i));
 const detalle=makeNode(p,pasos[2],'Detalle','Nota lateral');
 p.memory.push({id:uid(),topic:pasos[1].id,text:'Recordar'});
 setOlvido(p,pasos[4],true,'Repasar');
 const antes=readBook({v:1,pages:[p]}).pages[0];
 const copia=comprobar(p,tema,pasos.map(n=>n.id));
 assert.equal(find(copia,detalle.id).parent,pasos[2].id);
 assert.equal(find(copia,detalle.id).note,'Nota lateral');
 assert.deepEqual(copia.memory,antes.memory);
 assert.deepEqual(copia.olvidos,antes.olvidos);
});

test('Una selección incompleta, duplicada, ausente o incompatible se rechaza sin cambios',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Uno'),otro=makeNode(p,rootOf(p),'Dos');
 const a=makeNode(p,tema,'A','',{dx:17}).id,b=makeNode(p,tema,'B').id,c=makeNode(p,otro,'C').id;
 const antes=structuredClone(p);
 for(const ids of [[],[a],[a,a],[a,b,a],[a,b,'inexistente'],[a,c],[a,b,c]]){
  assert.throws(()=>aplicarSeleccion(p,ids));
  assert.deepEqual(p,antes);
 }
});

test('Todo el grupo amplía la secuencia existente sin perder el orden ni el cierre',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Lista');
 const ids=['A','B','C','D','E','F'].map(s=>makeNode(p,tema,s).id);
 const [a,b,c,d,e,f]=ids;
 aplicarSeleccion(p,[b,a]);
 tema.ciclo.enlaces.push({de:a,a:b,texto:'Vuelta'});
 tema.ciclo.etapas[0].lugar='Nota';
 const todos=grupoSecuencia(p,gruposVisuais(p.nodes),[a]);
 assert.deepEqual(todos,[b,a,c,d,e,f]);
 aplicarSeleccion(p,todos);
 assert.deepEqual(tema.ciclo.etapas.map(e=>e.id),todos);
 assert.equal(tema.ciclo.etapas[0].lugar,'Nota');
 assert.equal(tema.ciclo.enlaces.length,6);
 assert.deepEqual(tema.ciclo.enlaces[1],{de:a,a:c,texto:'Vuelta'});
 assert.deepEqual(tema.ciclo.enlaces.at(-1),{de:f,a:b,texto:''});
});

test('Un rectángulo que incluye un grupo y sus detalles no desarma la jerarquía',()=>{
 const p=page('Mapa'),tema=makeNode(p,rootOf(p),'Grupo 1');
 const a=makeNode(p,tema,'A'),b=makeNode(p,tema,'B'),detalle=makeNode(p,b,'Detalle');
 const antes=structuredClone(p);
 assert.throws(()=>aplicarSeleccion(p,[a.id,b.id,detalle.id]));
 assert.throws(()=>aplicarSeleccion(p,[tema.id,a.id,b.id]));
 assert.deepEqual(p,antes);
});


test('Los clics numeran y guardan cada paso, Todo el grupo amplía la misma ruta sin tocar el ciclo',t=>{
 let p=page('Mapa');
 const tema=makeNode(p,rootOf(p),'Grupo 1');
 const seis=['A','B','C','D','E','F'].map(s=>makeNode(p,tema,s));
 const elementos=new Map();
 const el=k=>{
  if(!elementos.has(k))elementos.set(k,{dataset:{},setAttribute(){},removeAttribute(){},classList:{toggle(){}}});
  return elementos.get(k);
 };
 Object.assign(el('.tr-rutas'),{selectedOptions:[],replaceChildren(...opciones){this.opciones=opciones}});
 Object.assign(el('.tr-pasos'),{childElementCount:0,replaceChildren(...botones){
  this.children=botones;this.childElementCount=botones.length;
 }});
 for(const [k,value] of Object.entries({
  document:{getElementById:el,createElement:()=>({setAttribute(){}})},Option:class{constructor(text,value){this.text=text;this.value=value}}
 })){
  const anterior=Object.getOwnPropertyDescriptor(globalThis,k);
  t.after(()=>anterior?Object.defineProperty(globalThis,k,anterior):delete globalThis[k]);
  Object.defineProperty(globalThis,k,{value,configurable:true});
 }
 const board={addEventListener(){},classList:{add(){},remove(){}},focus(){}};
 const barra={querySelector:el};
 const guardados=[];
 const vista=tramoEnMapa({board,barra,page:()=>p,grupos:()=>gruposVisuais(p.nodes),
  commit:fn=>{fn();guardados.push(readBook({v:1,pages:[p]}).pages[0])},notify(){},salir:()=>vista.cancelar()});
 const numeros=()=>seis.map(n=>el('n-'+n.id).dataset.trPaso);
 vista.activar();
 for(const i of [2,4,0,3,1,5,4])vista.elegir(seis[i]);
 assert.equal(guardados.length,7);
 assert.equal(tema.ciclo,undefined);
 const id=guardados[0].secuencias[0].id;
 assert.deepEqual(guardados.at(-1).secuencias,[{id,ids:[2,0,3,1,5].map(i=>seis[i].id)}]);
 assert.deepEqual(numeros(),[2,4,1,3,undefined,5]);
 p=structuredClone(p);
 assert.ok(vista.vigente());
 vista.repintar();
 assert.deepEqual(numeros(),[2,4,1,3,undefined,5]);
 assert.equal(el('.tr-grupo').hidden,false);
 el('.tr-grupo').onclick();
 assert.deepEqual(numeros(),[1,2,3,4,5,6]);
 assert.deepEqual(el('.tr-pasos').children.map(b=>b.textContent),seis.map((n,i)=>(i+1)+'. '+n.title));
 assert.deepEqual(guardados[7].secuencias,[{id,ids:seis.map(n=>n.id)}]);
 assert.equal(el('.tr-grupo').hidden,true);
 el('.tr-conectar').onclick();
 assert.equal(guardados.length,8);
 assert.ok(barra.hidden);
 assert.equal(find(p,tema.id).ciclo,undefined);
 assert.ok(numeros().every(n=>n===undefined));
 vista.activar([seis[0].id,seis[1].id]);
 vista.cancelar();
 assert.equal(guardados.length,9);
 assert.deepEqual(p.secuencias[0],guardados[7].secuencias[0]);
 assert.deepEqual(p.secuencias[1].ids,[seis[0].id,seis[1].id]);
});
