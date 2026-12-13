import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,makeNode,page,rootOf} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {caja,cruza} from '../dist/mapa-recorrido.js';
import {flechasCiclo} from '../dist/mapa-ciclo-flechas.js';

function nodo(id,x,y,w=120,h=42,parent='tema',side=1){
 const q={n:{id,parent,side},x,y,w,h,kids:[]};
 q.box=caja(q,'raiz',false);
 return q;
}
function ejemplo(etapas,pares,side=1){
 const tema=nodo('tema',-side*290,110,154,50,'raiz',side);
 tema.n.ciclo={etapas:etapas.map(q=>({id:q.n.id})),enlaces:pares.map(([de,a])=>({de,a,texto:''}))};
 tema.kids=etapas;
 const visible=[tema,...etapas];
 return {visible,map:new Map(visible.map(q=>[q.n.id,q]))};
}
const puntos=d=>[...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map(m=>({x:Number(m[1]),y:Number(m[2])}));
function comprobar(f,obstaculos=[]){
 for(const d of [f.d,f.punta]){
  assert.doesNotMatch(d,/NaN|Infinity|undefined/);
  const camino=puntos(d);
  for(let i=1;i<camino.length;i++)for(const c of obstaculos)
   assert.equal(cruza(camino[i-1],camino[i],c,0),false,'la flecha no tapa otro tema');
 }
 const flecha=puntos(f.punta),camino=puntos(f.d);
 assert.equal(flecha.length,3);
 assert.deepEqual(flecha[1],camino.at(-1));
 const [inicio,fin]=camino.slice(-2);
 for(const p of [flecha[0],flecha[2]])
  assert.ok((fin.x-inicio.x)*(p.x-fin.x)+(fin.y-inicio.y)*(p.y-fin.y)<0,'la punta señala el destino');
}

test('El mapa conecta sólo los pasos enlazados, de borde a borde, sin alterar el grafo',()=>{
 const graph=ejemplo([nodo('a',30,0),nodo('b',30,104,230,80),nodo('c',30,200),nodo('d',30,278)],
  [['a','b'],['b','c']]);
 const antes=structuredClone(graph);
 for(const compact of [false,true]){
  const flechas=flechasCiclo(graph,compact);
  assert.deepEqual(flechas.map(f=>[f.ancla,f.de,f.a,f.retorno]),[['tema','a','b',false],['tema','b','c',false]]);
  assert.deepEqual(flechas.map(f=>f.d),['M30 21 L30 64','M30 144 L30 179']);
  for(const f of flechas)comprobar(f);
 }
 assert.deepEqual(graph,antes);
});

test('El cierre usa el exterior, separado de la ida aun si hay dos pasos o se arrastra a un costado',()=>{
 for(const side of [-1,1])for(const [x,y] of [[0,102],[200,0]]){
  const graph=ejemplo([nodo('a',0,0),nodo('b',x,y)],[['a','b'],['b','a']],side);
  const [ida,vuelta]=flechasCiclo(graph);
  assert.doesNotMatch(ida.d,/Q/);
  assert.match(vuelta.d,/Q/);
  assert.equal(vuelta.retorno,true);
  assert.ok(puntos(vuelta.d).some(p=>side*(y?p.x:p.y)>(y?60:21)));
  comprobar(ida);comprobar(vuelta);
 }
});

test('Saltos y retornos rodean la palabra más ancha y cambian de lado si hay una nota',()=>{
 const medio=nodo('b',0,90,270);
 const graph=ejemplo([nodo('a',0,0),medio,nodo('c',0,175)],[['a','c'],['c','a']]);
 const [salto,vuelta]=flechasCiclo(graph,true);
 comprobar(salto,[medio.box]);comprobar(vuelta,[medio.box]);
 assert.ok(puntos(salto.d).some(p=>p.x<medio.box.l));
 assert.ok(puntos(vuelta.d).some(p=>p.x>medio.box.r));
 const nota=nodo('nota',166,95,50,50,'b');
 graph.visible.push(nota);
 for(const f of flechasCiclo(graph))comprobar(f,[nota.box,medio.box]);
});

test('Al arrastrar cambian los extremos, y al plegar no quedan flechas fantasma',()=>{
 const a=nodo('a',0,0),b=nodo('b',0,100);
 const graph=ejemplo([a,b],[['a','b']]);
 const [prev]=flechasCiclo(graph);
 b.x=130;b.y=157;b.box=caja(b,'raiz',false);
 const [movida]=flechasCiclo(graph);
 assert.notEqual(movida.d,prev.d);
 comprobar(movida);
 graph.visible.pop();
 assert.deepEqual(flechasCiclo(graph),[]);
 graph.visible.push(b);
 graph.visible[0].n.collapsed=true;
 assert.deepEqual(flechasCiclo(graph),[]);
 delete graph.visible[0].n.ciclo;
 assert.deepEqual(flechasCiclo(graph),[]);
});

test('El retorno deja libre el control de los detalles y su rama lateral',()=>{
 const a=nodo('a',0,0),b=nodo('b',0,90),c=nodo('c',0,180);
 const detalle=nodo('nota',205,90,120,60,'b');
 b.kids.push(detalle);
 b.box=caja(b,'raiz',false);
 const graph=ejemplo([a,b,c],[['a','b'],['b','c'],['c','a']]);
 graph.visible.push(detalle);
 const vuelta=flechasCiclo(graph).at(-1);
 assert.ok(puntos(vuelta.d).some(p=>p.x<b.box.l));
 comprobar(vuelta,[b.box,detalle.box]);
});

test('En el plano real, nueve pasos forman ocho flechas verticales y una vuelta sin cruzar detalles',()=>{
 for(const compact of [false,true])for(const principal of [false,true]){
  const p=page('Mapa'),raiz=rootOf(p),tema=principal?raiz:makeNode(p,raiz,'Ciclo');
  const ids=agregarEtapas(p,tema,Array.from({length:9},(_,i)=>({titulo:'Paso '+(i+1)})),'','cerrado');
  makeNode(p,p.nodes.find(n=>n.id===ids[2]),'Detalle');
  const medidas=new Map(p.nodes.map((n,i)=>[n.id,{w:compact?202:250,h:i%3?52:90}]));
  const graph=layout(p,medidas,compact);
  for(const q of graph.visible)q.box=caja(q,raiz.id,compact);
  const flechas=flechasCiclo(graph,compact);
  assert.equal(flechas.length,9);
  for(const [i,f] of flechas.entries()){
   const otros=graph.visible.filter(q=>q.n.id!==f.de&&q.n.id!==f.a);
   comprobar(f,otros.map(q=>q.box));
   assert.equal(f.de,ids[i]);
   assert.equal(f.a,ids[(i+1)%ids.length]);
   if(!f.retorno){
    const [a,b]=puntos(f.d);
    assert.equal(a.x,b.x);
    assert.ok(b.y-a.y>=30);
   }
  }
 }
});
