import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,makeNode,page,rootOf,find} from '../dist/mapa-modelo.js';
import {agregarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {separarMapa,etiqueta} from '../dist/mapa-espacio.js';
import {flechasCiclo,entradaCiclo} from '../dist/mapa-ciclo-flechas.js';
import {planDeRutas} from '../dist/mapa-rutas-limpias.js';
import {cruza} from '../dist/mapa-recorrido.js';

function ejemplo(compact,side,primero){
 const p=page('Centro'),raiz=rootOf(p);
 const crear=t=>makeNode(p,raiz,t,'',{side});
 const uno=crear(primero?'Ciclo':'Tema'),dos=crear(primero?'Tema':'Ciclo');
 const [ciclo,tema]=primero?[uno,dos]:[dos,uno];
 const morf=makeNode(p,tema,'MORF');
 const a=makeNode(p,morf,'Formas'),b=makeNode(p,morf,'Estadio');
 const ids=agregarEtapas(p,ciclo,Array.from({length:6},(_,i)=>({titulo:'Paso '+(i+1)})));
 const sizes=new Map(p.nodes.map(n=>[n.id,ids.includes(n.id)?{w:244,h:50}:
  n===raiz?{w:192,h:130}:n===morf?{w:52,h:36}:n===a||n===b?{w:164,h:36}:{w:140,h:66}]));
 // Reconstruir un hueco de 266 px entre los pasos 1 y 2 sin solapar tarjetas.
 // En el diseño apilado se baja el resto de la columna para dejar sitio al título.
 if(compact){
  for(const id of ids.slice(1))find(p,id).dy=230;
 }else find(p,ids[0]).dy=-230;
 const dibujar=()=>layout(p,sizes,compact);
 const g=dibujar(),etapa=g.map.get(ids[0]),rama=g.map.get(morf.id);
 morf.dx=etapa.x-side*37-rama.x;
 morf.dy=etapa.y+155-rama.y;
 return {dibujar,ids,raiz,ciclo,tema,morf,a,b,p};
}

test('el hueco entre las etapas queda libre en ambos lados y órdenes de creación',()=>{
 for(const compact of [false,true])for(const side of [-1,1])for(const primero of [false,true]){
  const {dibujar,ids,raiz,morf,a,b,p}=ejemplo(compact,side,primero);
  const antes=structuredClone(p);
  const formas=g=>[morf,a,b].map(n=>g.map.get(n.id));
  const inicial=dibujar(),original=formas(inicial);
  assert.ok(original[0].y>inicial.map.get(ids[0]).y&&original[0].y<inicial.map.get(ids[1]).y);
  const marco={w:compact?390:1280,h:800,top:65,bottom:110};
  const g=separarMapa(inicial,compact,marco);
  const cajas=g.visible.map(q=>q.box=etiqueta(q,g.map,raiz.id,compact));
  const flechas=flechasCiclo(g,compact);
  assert.equal(flechas.length,5);
  const plan=planDeRutas(cajas);
  for(const {de,a,d,punta} of flechas){
   const x=g.map.get(de),y=g.map.get(a);
   assert.equal(d,'M'+x.x+' '+(x.y+x.h/2)+' L'+y.x+' '+(y.y-y.h/2));
   plan.fija(d,x.box,y.box,punta);
  }
  assert.equal(plan.aviso(),undefined);
  const e=g.map.get(ids[0]),f=g.map.get(ids[1]);
  for(const q of formas(g))assert.ok(!cruza(e,f,q.box,0));
  const puntos=grafo=>grafo.visible.map(q=>[q.x,q.y]);
  assert.deepEqual(puntos(g),puntos(separarMapa(dibujar(),compact,marco)));
  assert.deepEqual(p,antes);
 }
});

test('la primera etapa no atrapa el título de su secuencia en una pantalla angosta',()=>{
 const {dibujar,ciclo,ids,p}=ejemplo(true,-1,false);
 for(const id of ids.slice(1))find(p,id).dy=0;
 find(p,ids[0]).dy=-230;
 ciclo.dy=360;
 const g=separarMapa(dibujar(),true),tema=g.map.get(ciclo.id),paso=g.map.get(ids[0]);
 assert.ok(paso.y-paso.h/2>tema.y+tema.h/2);
 assert.equal(find(p,ids[0]).dy,-230);
});

test('la rama lateral sale con sus detalles sin cruzar la flecha ni la entrada',()=>{
 for(const side of [1,-1]){
  const {dibujar,ids,raiz,ciclo,tema,morf,a,b}=ejemplo(false,side,true);
  const g=separarMapa(dibujar()),cajas=g.visible.map(q=>q.box=etiqueta(q,g.map,raiz.id,false));
  const plan=planDeRutas(cajas),q=n=>g.map.get(n.id);
  for(const {de,a,d,punta} of flechasCiclo(g))plan.fija(d,g.map.get(de).box,g.map.get(a).box,punta);
  const paso=g.map.get(ids[0]);
  plan.fija(entradaCiclo(q(ciclo),paso,cajas),q(ciclo).box,paso.box);
  plan.rama(q(tema).box,q(morf).box);
  for(const hijo of [a,b]){
   assert.equal(q(hijo).ajusteY,0);
   plan.rama(q(morf).box,q(hijo).box);
  }
  plan.resolver();
  assert.equal(plan.aviso(),undefined);
 }
});

test('una flecha eliminada y un ciclo plegado no reservan huecos invisibles',()=>{
 const {dibujar,ciclo,morf}=ejemplo(false,-1,true);
 ciclo.ciclo.enlaces.shift();
 const g=separarMapa(dibujar());
 assert.equal(g.map.get(morf.id).ajusteY,0);
 ciclo.collapsed=true;
 assert.ok(!separarMapa(dibujar()).espacios.some(c=>c.columna));
});

test('un rodeo largo y libre tiene prioridad sobre una diagonal con cruces',()=>{
 const caja=x=>({x,y:0,l:x-40,r:x+40,t:-20,b:20});
 const a=caja(0),b=caja(290),plan=planDeRutas([a,b]);
 plan.fija('M160 -280 V320');
 const rama=plan.rama(a,b);
 assert.equal(plan.aviso().tipo,'cruce');
 plan.resolver();
 assert.ok(rama.camino.some(p=>p.y<-280||p.y>320));
 const bounds={left:-40,right:330,top:-20,bottom:20};
 plan.incluirTrazos(bounds);
 assert.ok(rama.camino.every(p=>p.y>=bounds.top&&p.y<=bounds.bottom));
 assert.equal(bounds.h,bounds.bottom-bounds.top);
 assert.equal(plan.aviso(),undefined);
});

test('el aviso identifica el punto final de dos trazados fijos y una palabra tapada',()=>{
 const plan=planDeRutas([]);
 plan.fija('M-60 -40 L60 80');
 plan.fija('M-60 80 L60 -40');
 plan.resolver();
 assert.deepEqual(plan.aviso(),{x:0,y:20,tipo:'cruce'});
 const sobre=planDeRutas([{x:110,y:80,l:80,r:140,t:50,b:110}]);
 sobre.fija('M0 80 H230');
 assert.deepEqual(sobre.aviso(),{x:110,y:80,tipo:'texto'});
});

test('ni el tronco compartido ni la punta de su propia flecha generan un aviso',()=>{
 const plan=planDeRutas([]),a={};
 plan.fija('M0 0 H100 V40',a);
 plan.fija('M0 0 H100 V-40',a);
 plan.fija('M150 5 V50',{}, {},'M146 44 L150 50 L154 44');
 assert.equal(plan.aviso(),undefined);
 plan.fija('M140 45 H148');
 assert.equal(plan.aviso().tipo,'cruce');
});
