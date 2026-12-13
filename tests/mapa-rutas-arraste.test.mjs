import test from 'node:test';
import assert from 'node:assert/strict';
import {planDeRutas} from '../dist/mapa-rutas-limpias.js';

const caja=(x,y,w=100,h=36)=>({x,y,l:x-w/2,r:x+w/2,t:y-h/2,b:y+h/2});
const fondo=()=>Array.from({length:70},(_,i)=>caja((i%10)*180,1000+100*Math.floor(i/10)));
function cuadro(tipo,anterior,{texto=160,barra=360,x=350,w=100,grande=true}={}){
 const a=caja(0,0),b=caja(x,0,w);
 const cajas=[a,b,caja(175,texto),...(grande?fondo():[])];
 const plan=planDeRutas(cajas,anterior);
 const fija=plan.fija('M175 '+(barra-25)+' V'+(barra+25));
 const curva=tipo==='curva'?'M50 0 C140 0,160 0,'+b.l+' 0':null;
 const rama=tipo!=='secuencia'&&plan.rama(a,b,curva);
 plan.resolver();
 const linea=rama||plan.enlace(a,b,true,true);
 assert.equal(plan.aviso(),undefined);
 return {plan,linea,fija};
}

test('O arraste reaproveita apenas a geometria estável de mapas grandes',()=>{
 for(const tipo of ['rama','curva','secuencia']){
  const inicio=cuadro(tipo);
  const previo=cuadro(tipo,inicio.plan,{texto:200});
  assert.notEqual(previo.linea,inicio.linea);
  assert.equal(previo.linea.puntos,inicio.linea.puntos);
  assert.equal(previo.fija.puntos,inicio.fija.puntos);
  for(const cambio of [{x:405},{w:150}]){
   const movida=cuadro(tipo,previo.plan,cambio);
   assert.notEqual(movida.linea.puntos,inicio.linea.puntos);
   assert.equal(movida.linea.d,cuadro(tipo,null,cambio).linea.d);
  }
  const chico=cuadro(tipo,null,{grande:false});
  assert.notEqual(cuadro(tipo,chico.plan,{grande:false}).linea.puntos,chico.linea.puntos);
 }
});

test('Uma palavra ou uma linha que entra no caminho provoca desvio já no gesto',()=>{
 for(const tipo of ['rama','curva','secuencia']){
  const inicio=cuadro(tipo);
  for(const cambio of [{texto:0},{barra:0}]){
   const previa=cuadro(tipo,inicio.plan,cambio);
   assert.notEqual(previa.linea.d,inicio.linea.d);
   assert.equal(previa.linea.d,cuadro(tipo,null,cambio).linea.d);
   const vuelta=cuadro(tipo,previa.plan);
   assert.equal(vuelta.linea.puntos,inicio.linea.puntos);
  }
 }
});

test('Soltar restaura a busca completa e elimina um desvio que ficou livre',()=>{
 for(const tipo of ['rama','secuencia']){
  const inicio=cuadro(tipo,null,{texto:0});
  const arrastre=cuadro(tipo,inicio.plan);
  assert.equal(arrastre.linea.d,inicio.linea.d);
  const fin=cuadro(tipo);
  assert.equal(fin.linea.d,'M50 0 L300 0');
  assert.notEqual(arrastre.linea.d,fin.linea.d);
 }
});

test('A prévia conserva a prioridade dos ramos na bifurcação e o aviso final',()=>{
 function dibujar(anterior){
  const a=caja(0,0,240,40);
  const hijos=[caja(250,45,160),caja(589,116,112),caja(598,177,134),caja(264,352,192,50)];
  const plan=planDeRutas([a,...hijos,caja(527,5,250),...fondo()],anterior);
  const ramas=hijos.map(b=>plan.rama(a,b));
  plan.resolver();
  return {plan,ramas};
 }
 const inicio=dibujar(),previa=dibujar(inicio.plan);
 assert.ok(inicio.ramas.some(r=>r.choques>0));
 assert.deepEqual(previa.ramas,inicio.ramas);
 assert.deepEqual(previa.plan.aviso(),inicio.plan.aviso());
});
