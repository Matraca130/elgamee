import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nebulosa,estrellas,dimensiones,constelacion,muestra,perspectiva} from '../dist/mapa-galaxia.js';
import {page,rootOf,makeNode} from '../dist/mapa-modelo.js';

test('La nebulosa deja libre el centro y la densidad del cielo tiene un máximo',()=>{
 for(const u of [.36,.5,.64])for(const v of [.36,.5,.64])assert.equal(nebulosa(u,v),0);
 assert.ok(nebulosa(.08,.07)>.12);
 assert.deepEqual(estrellas(300,400),estrellas(300,400));
 assert.equal(estrellas(8000,4200).length,960);
 for(const [w,h] of [[360,720],[1363,936],[3840,2160],[7680,4320]]){
  const [a,b]=dimensiones(w,h,3);
  assert.ok(a*b<3504000&&a<=2*w&&b<=2*h);
  for(const p of estrellas(w,h))assert.ok(p.x>=0&&p.x<w&&p.y>=0&&p.y<h&&p.brillo<.76);
 }
});
test('El zoom sólo cambia la luz del cielo y conserva la profundidad entre las cuatro galaxias',()=>{
 assert.deepEqual(perspectiva(.008),perspectiva(.41));
 assert.deepEqual(perspectiva(3),perspectiva(1.45));
 let ultima=perspectiva(3);
 for(let i=300;i>0;i--){
  const p=perspectiva(i/100);
  assert.ok(p.solar<=ultima.solar&&p.planeta<=ultima.planeta);
  assert.ok(p.cercana>=ultima.cercana&&p.media>=ultima.media&&p.lejana>=ultima.lejana);
  assert.ok(p.cercana>p.media&&p.cercana-ultima.cercana<.005);
  assert.ok(Object.values(p).every(v=>v>0&&v<=1));
  ultima=p;
 }
 const codigo=readFileSync(new URL('../dist/mapa-galaxia.js',import.meta.url),'utf8');
 const zoom=codigo.split('function zoom(z){')[1].split('function pintar(encender)')[0];
 assert.doesNotMatch(zoom,/transform|scale|translate|width|height|left|top/);
});
test('Cada alta confirmada crea una estrella estable, sin copiar títulos ni notas, incluso al plegar',()=>{
 const libro=page('Raíz'),tema=makeNode(libro,rootOf(libro),'Tema privado');
 const color=()=> '#ffe1b5';
 const lote=()=>muestra(libro.nodes,color);
 const antes=lote();
 const nuevo=makeNode(libro,tema,'Texto privado');
 nuevo.note='Nota privada';
 const despues=lote();
 assert.equal(despues.length,antes.length+1);
 assert.deepEqual(despues.slice(0,-1),antes);
 assert.deepEqual(Object.keys(despues.at(-1)),['id','padre','color']);
 tema.collapsed=true;
 assert.deepEqual(lote(),despues);
 const puntos=constelacion(despues,1363,936);
 assert.equal(puntos.get(nuevo.id).origen.id,tema.id);
 assert.deepEqual(puntos.get(tema.id),constelacion(antes,1363,936).get(tema.id));
});
test('En mapas extensos quedan las altas recientes y se reserva el área central',()=>{
 const nodos=Array.from({length:500},(_,i)=>({id:'n'+i,parent:'n'+Math.max(0,i-1)}));
 const lista=muestra(nodos,()=>'#78f0d3');
 assert.equal(lista.length,72);
 assert.equal(lista.at(-1).id,'n499');
 for(const [w,h] of [[320,600],[768,1024],[1440,900]]){
  const puntos=constelacion(lista,w,h);
  for(const {x,y} of puntos.values()){
   assert.ok(x>0&&y>0&&x<w&&y<h);
   assert.ok(x<=.2*w||x>=.8*w||y<=.25*h||y>=.75*h);
  }
 }
});
test('El mapa usa las capas galácticas sin sustituir el control de movimientos ni la vuelta de subciclos',()=>{
 const leer=nombre=>readFileSync(new URL('../dist/mapa-'+nombre,import.meta.url),'utf8');
 const principal=leer('mental.js'),html=leer('mental.html');
 assert.ok(principal.includes('movimento.organizar(page().id'));
 assert.ok(principal.includes('universo.actualizar(page(),corVisivel)'));
 assert.ok(principal.includes('universo.zoom(z)'));
 for(const modulo of ['galaxia.css','galaxia-nodos.css','galaxia-paineis.css','galaxia-ciclos.css','galaxia-ciclos.js']){
  assert.ok(html.includes('mapa-'+modulo));
 }
 assert.ok(html.indexOf('id="stars"')<html.indexOf('id="plane"'));
 const ciclo=leer('galaxia-ciclos.js');
 assert.match(ciclo,/fx-active\.fx-cosmos/);
 assert.match(ciclo,/prefers-reduced-motion/);
 assert.match(ciclo,/visibilitychange/);
 assert.ok(!ciclo.includes('preventDefault'));
});
