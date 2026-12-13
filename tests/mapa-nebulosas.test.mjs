import test from 'node:test';
import assert from 'node:assert/strict';
import {nebulosas} from '../dist/mapa-nebulosas.js';

function muestra(semilla,variante,w=171,h=106){
 let datos,escrituras=0;
 const ctx={
  createImageData(ancho,alto){
   assert.equal(ancho,w);assert.equal(alto,h);
   return {data:new Uint8ClampedArray(w*h*4)};
  },
  putImageData(imagen,x,y){
   assert.equal(x,0);assert.equal(y,0);
   escrituras++;datos=imagen.data;
  }
 };
 nebulosas(ctx,w,h,semilla,variante);
 assert.equal(escrituras,1);
 return datos;
}

test('Cada semilla reproduce sus nubes sin conservar estado entre páginas',()=>{
 for(let variante=0;variante<4;variante++){
  const a=muestra(4781,variante),b=muestra(4782,variante);
  assert.notDeepEqual(a,b);
  assert.deepEqual(a,muestra(4781,variante));
 }
});

test('El gas queda a los lados, con la zona de escritura limpia y las luces atenuadas',()=>{
 for(const [w,h] of [[384,240],[93,175]]){
  for(let variante=0;variante<4;variante++){
   const p=muestra(0,variante,w,h);
   let izq=0,der=0,maximo=0;
   for(let i=0;i<w*h;i++){
    const x=(i%w+.5)/w,alfa=p[i*4+3];
    if(x>.32&&x<.68)assert.equal(alfa,0);
    if(alfa>22){if(x<.5)izq++;else der++}
    maximo=Math.max(maximo,alfa);
   }
   assert.ok(izq>w*h*.01&&der>w*h*.01);
   assert.ok(maximo>48&&maximo<148);
  }
 }
});

test('Las cuatro variantes cambian la forma de emisión y el color para una misma semilla',()=>{
 const formas=[],colores=[];
 for(let variante=0;variante<4;variante++){
  const p=muestra(371,variante);
  const alfas=p.filter((_,i)=>i%4===3);
  const tono=[0,1,2].map(c=>p.reduce((n,v,i)=>i%4===c?n+v*p[i+3-c]:n,0)/alfas.reduce((a,b)=>a+b,0));
  for(const [indice,anterior] of formas.entries()){
   const diferencia=alfas.reduce((n,v,i)=>n+Math.abs(v-anterior[i]),0);
   assert.ok(diferencia>alfas.length*3);
   assert.ok(tono.some((valor,c)=>Math.abs(valor-colores[indice][c])>24));
  }
  formas.push(alfas);colores.push(tono);
 }
});
