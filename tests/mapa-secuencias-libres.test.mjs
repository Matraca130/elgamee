import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,readBook,layout} from '../dist/mapa-modelo.js';
import {caja} from '../dist/mapa-recorrido.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';
import {gruposVisuais} from '../dist/mapa-grupo-visual.js';
import {planDeRutas} from '../dist/mapa-rutas-limpias.js';
import {identificarFlecha,quitarFlecha} from '../dist/mapa-flecha.js';
import {guardarSecuencia,intervaloLibre,prepararSecuencias,dibujarSecuencias} from '../dist/mapa-secuencias-libres.js';

function vista(p,compact,activa){
 const sizes=new Map(p.nodes.map(n=>[n.id,{w:136,h:44}]));
 const graph=layout(p,sizes,compact);
 for(const q of graph.visible)q.box=caja(q,rootOf(p).id,compact);
 return prepararSecuencias(p,graph,activa);
}

test('una sola entrada para cada paso, desde la selección hasta quitar o cortar la secuencia',()=>{
 for(const compact of [false,true]){
  const p=page('Centro');
  const [a,b,c,d]=['Ciclo','Boca','Gastro','Pared','Transmisión','Clínica'].map(t=>makeNode(p,rootOf(p),t,'',{side:1}).id);
  const antes=structuredClone(p);
  const id=guardarSecuencia(p,null,[a]);
  assert.equal(vista(p,compact,id).sustituidas.size,0);
  guardarSecuencia(p,id,[a,b,c,d]);
  for(const activa of [id,null]){
   const {tramos,sustituidas}=vista(p,compact,activa);
   assert.deepEqual([...sustituidas],[b,c,d]);
   assert.deepEqual([...tramos.keys()],[a+'>'+b,b+'>'+c,c+'>'+d]);
  }
  assert.equal(quitarFlecha(p,{node:b,item:{secuencia:id,a:c}}),true);
  assert.deepEqual([...vista(p,compact).sustituidas],[b,d]);
  for(const r of [...p.secuencias])guardarSecuencia(p,r.id,[]);
  assert.equal(vista(p,compact).sustituidas.size,0);
  assert.deepEqual(p,antes);
 }
});

test('al subir al padre se sustituye el mismo trazo y al plegar se recupera la entrada visible',()=>{
 const p=page('Centro'),a=makeNode(p,rootOf(p),'Tema'),b=makeNode(p,a,'Detalle'),c=makeNode(p,rootOf(p),'Otro');
 guardarSecuencia(p,null,[b.id,a.id]);
 guardarSecuencia(p,null,[b.id,c.id]);
 const id=guardarSecuencia(p,null,[b.id,c.id]);
 const {tramos,sustituidas}=vista(p,false,id);
 assert.equal(tramos.size,2);
 assert.equal(tramos.get(b.id+'>'+c.id).secuencia,id);
 assert.deepEqual(sustituidas,new Set([b.id,c.id]));
 a.collapsed=true;
 const cerrada=vista(p,false);
 assert.equal(cerrada.tramos.size,0);
 assert.equal(cerrada.sustituidas.size,0);
 assert.equal(cerrada.numeros.get(c.id).texto,'2');
});

test('el intervalo sigue la dirección elegida, omite palabras fuera del contorno y conserva el ciclo',()=>{
 const p=page('Centro'),grupo=makeNode(p,rootOf(p),'Rama');
 const [a,b,c,d]=['uno','dos','suelta','tres'].map(t=>makeNode(p,grupo,t,'',{agrupado:t!=='suelta'}).id);
 const e=makeNode(p,p.nodes.at(-1),'Detalle').id;
 const pasos=(desde,hasta)=>intervaloLibre(p,gruposVisuais(p.nodes),null,desde,hasta);
 assert.deepEqual(pasos(d,a),[d,b,a]);
 assert.deepEqual(pasos(a,c),[a,c]);
 assert.deepEqual(pasos(e,grupo.id),[e,d,grupo.id]);
 assert.deepEqual(pasos(e,b),[e,b]);
 ordenarSecuencia(p,grupo,[d,a,b]);
 const antes=structuredClone(p.nodes);
 assert.deepEqual(pasos(b,d),[b,a,d]);
 guardarSecuencia(p,null,pasos(b,d));
 assert.deepEqual(p.nodes,antes);
});

test('cortar sólo la flecha indicada conserva ambas mitades, los demás recorridos y los enlaces',()=>{
 const p=page('Centro'),[a,b,c,d]=['uno','dos','tres','cuatro'].map(t=>makeNode(p,rootOf(p),t).id);
 p.links.push({a:b,b:c});
 const nodos=structuredClone(p.nodes);
 const id=guardarSecuencia(p,null,[a,b,c,d]);
 const extra=guardarSecuencia(p,null,[c,b]);
 const edge={node:b,item:{secuencia:id,a:c}};
 assert.equal(identificarFlecha(p,edge).secuencia.id,id);
 assert.equal(quitarFlecha(p,edge),true);
 assert.equal(quitarFlecha(p,edge),false);
 assert.deepEqual(p.secuencias.map(s=>s.ids),[[a,b],[c,b],[c,d]]);
 assert.equal(quitarFlecha(p,{node:c,item:{secuencia:extra,a:b}}),true);
 assert.deepEqual(readBook({v:1,pages:[p]}).pages[0].secuencias.map(s=>s.ids),[[a,b],[c,d]]);
 assert.deepEqual(p.nodes,nodos);
 assert.deepEqual(p.links,[{a:b,b:c}]);
});

test('un salto entre columnas opuestas puede pasar por fuera de la palabra inferior y su rama',()=>{
 const caja=(x,y)=>({x,y,l:x-90,r:x+90,t:y-22,b:y+22});
 const a=caja(0,0),b=caja(800,0),debajo=caja(0,100),centro=caja(400,0);
 for(const invertir of [false,true]){
  const plan=planDeRutas([a,b,debajo,centro]);
  plan.fija('M400 -200 V-22',centro);
  plan.fija('M400 22 V150',centro);
  plan.fija('M90 100 H320');
  plan.fija('M0 -235 V-22');
  plan.fija('M90 0 H210 V85');
  const {puntos}=invertir?plan.enlace(b,a,true,true):plan.enlace(a,b,true,true);
  assert.ok(puntos.some(p=>p.x<debajo.l));
  assert.equal(plan.aviso(),undefined);
 }
});

test('el dibujo incluye pasos visibles y oculta las flechas de pasos plegados sin saltárselos',()=>{
 const p=page('Centro'),ids=['A','B','C'].map(t=>makeNode(p,rootOf(p),t).id);
 const [a,b,c]=ids,activa=guardarSecuencia(p,null,ids);
 const visible=ids.map((id,i)=>({n:{id},el:{dataset:{},style:{setProperty(){},removeProperty(){}}},
  box:{x:100*i,y:0,l:100*i-15,r:100*i+15,t:-10,b:10}}));
 const graph={visible,map:new Map(visible.map(q=>[q.n.id,q]))};
 const dibujar=()=>{
  const aristas=[];
  dibujarSecuencias({p,graph,activa,trazos:{lineaRama(){}},plan:planDeRutas(visible.map(q=>q.box).filter(Boolean)),
   target:(d,de,item,color,punta)=>{assert.ok(punta&&!punta.includes('NaN'));aristas.push([de,item.a])}});
  return aristas;
 };
 assert.deepEqual(dibujar(),[[a,b],[b,c]]);
 assert.deepEqual(visible.map(q=>q.el.dataset.secuencia),['1','2','3']);
 delete visible[1].box;
 assert.deepEqual(dibujar(),[]);
 assert.equal(visible[2].el.dataset.secuencia,'3');
 guardarSecuencia(p,activa,[]);
 assert.deepEqual(dibujar(),[]);
 assert.ok(visible.every(q=>!q.el.dataset.secuencia));
});
