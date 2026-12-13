import test from 'node:test';
import assert from 'node:assert/strict';
import {caja,cruza} from '../dist/mapa-recorrido.js';
import {separarMapa} from '../dist/mapa-espacio.js';

for(const compact of [false,true]){
 const modo=compact?'compacto':'normal',h=compact?42:50;
 test('las líneas respetan la altura de una palabra destacada o ampliada en modo '+modo,()=>{
  const q={x:320,y:100,w:150,h,kids:[],n:{parent:'tema',side:1}};
  const horizontal=(b,y)=>cruza({x:200,y},{x:440,y},b,0);
  const normal=caja(q,'centro',compact);
  for(const extra of [{pulse:true},{textSize:110},{textSize:200}]){
   const b=caja({...q,n:{...q.n,...extra}},'centro',compact);
   for(const lado of [-1,1]){
    const y=q.y+lado*(h/2-1);
    assert.equal(horizontal(normal,y),false);
    assert.equal(horizontal(b,y),true);
   }
  }
 });

 test('las estrellas de dos palabras vecinas quedan separadas en modo '+modo,()=>{
  for(const collapsed of [false,true]){
   const visible=[],map=new Map();
   function nodo(id,padre,x,y,extra={}){
    const n={id,parent:padre?.n.id,side:1,...extra};
    const q={n,x,y,w:160,h,kids:[]};
    padre?.kids.push(q);
    visible.push(q);map.set(id,q);
    return q;
   }
   const centro=nodo('centro',null,0,0);
   const tema=nodo('tema',centro,300,0);
   // La estrella de una rama con hijos va debajo, incluso cuando está plegada.
   // La de la hoja siguiente va arriba. Sin las estrellas cabrían con 9 px.
   const rama=nodo('rama',tema,600,0,{pulse:true,collapsed});
   if(!collapsed)nodo('detalle',rama,900,0);
   const hoja=nodo('hoja',tema,600,h+9,{pulse:true});
   const antes=structuredClone(visible.map(q=>q.n));
   const g=separarMapa({visible,map},compact);
   const inferior=rama.y+h/2+16,superior=hoja.y-h/2-16;
   assert.ok(Math.abs(rama.x-hoja.x)>=rama.w||superior-inferior>=9);
   assert.ok(g.espacios.some(b=>b.t<=rama.y-h/2&&b.b>=inferior&&b.l<=rama.x&&b.r>=rama.x));
   assert.ok(g.espacios.some(b=>b.t<=superior&&b.b>=hoja.y+h/2&&b.l<=hoja.x&&b.r>=hoja.x));
   assert.deepEqual(visible.map(q=>q.n),antes);
  }
 });
}
