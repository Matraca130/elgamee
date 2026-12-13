import test from 'node:test';
import assert from 'node:assert/strict';
import {opcionesDePalabra,validar} from '../dist/mapa-laminas-datos.js';
import {posicionLamina} from '../dist/mapa-digitar-posicion.js';

const elecciones=(t,c)=>opcionesDePalabra(t,c).opciones.map(l=>l.id);
test('la confirmación del dictado conserva la especie y las fases de la historia natural',()=>{
 for(const t of ['mis colics','es colex','escólex','proglótides']){
  assert.deepEqual(elecciones(t),['eg-adulto','taenia-anatomia']);
  assert.deepEqual(elecciones(t,'Taenia solium'),['taenia-anatomia']);
  assert.deepEqual(elecciones(t,'Echinococcus granulosus'),['eg-adulto']);
 }
 for(const t of ['VH','síndrome de punto de eficiencia']){
  const {titulo,opciones}=opcionesDePalabra(t,'VIH');
  assert.match(titulo,/historia natural/);
  assert.deepEqual(opciones.map(l=>[l.id,l.enfoque]),[['vih-historia',0],['vih-historia',2]]);
  assert.ok(elecciones(t).length>1);
 }
 assert.deepEqual(elecciones('pre-VIH'),['vih1-entrada','vih-historia']);
 assert.deepEqual(elecciones('PrEP VIH'),[]);
 assert.deepEqual(elecciones('hidatidosis'),['eg-adulto','equinococo-estadios','hidatide-corte']);
 assert.equal(elecciones('VIH','diagnóstico por edad')[0],'vih-edad');
 for(const t of ['ARCHIVO','pavih','VHB','VHC'])assert.ok(!elecciones(t).some(x=>x.startsWith('vih')));
 for(const t of ['≠3','>3','¬3','~3','3?','−3'])assert.equal(validar(t,'3'),false);
 assert.equal(validar('¬huevos','huevos'),false);
});

test('la miniatura reserva los trazos ya calculados a cada escala sin mover la vista',()=>{
 for(const width of [390,768,1440])for(const z of [.4,1,1.25,2.4]){
  const limites={left:0,right:width,top:0,bottom:780};
  const campo={left:width/2-38,right:width/2+38,top:348,bottom:392};
  const view=Object.freeze({x:38,y:-43,z});
  const ruta={x:(campo.right-view.x)/z,y:(370-view.y)/z};
  const graph={rutas:{reservarTrazos(rect,recibir){
   assert.ok(rect.l<ruta.x&&rect.r>ruta.x&&rect.t<ruta.y&&rect.b>ruta.y);
   recibir(ruta,{...ruta,x:ruta.x+130/z});
  }}};
  const p=posicionLamina({campo,limites,view,graph});
  assert.ok(p.tam>=60&&p.tam<=80);
  assert.ok(p.x>=0&&p.x+p.tam<=width&&p.y>=0&&p.y+p.tam<=780);
  assert.ok(p.x+p.tam<=campo.left||p.y+p.tam<campo.top||p.y>campo.bottom);
 }
});
test('un mapa poblado admite un icono pequeño sin tapar nodos',()=>{
 const limites={left:0,top:0,bottom:800,right:1440};
 const campo={left:650,top:380,right:750,bottom:420};
 const obstaculos=Array.from({length:3000},(_,i)=>({left:50+i%26,right:95+i%26,top:i%770,bottom:i%770+22}));
 obstaculos.push({left:0,right:649,top:0,bottom:800},{left:795,right:1440,top:0,bottom:800},
  {left:649,right:795,top:0,bottom:378},{left:649,right:795,top:422,bottom:800});
 const p=posicionLamina({campo,limites,obstaculos});
 assert.equal(p.tam,34);
 assert.ok(p.x>=campo.right&&p.x+p.tam<=795);
});
