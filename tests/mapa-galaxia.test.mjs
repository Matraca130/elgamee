import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {nebulosa,estrellas,dimensiones,perspectiva} from '../dist/mapa-galaxia.js';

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
 const zoom=codigo.split('function zoom(z){')[1].split('function revisar()')[0];
 assert.doesNotMatch(zoom,/transform|scale|translate|width|height|left|top/);
});
test('El cielo oscuro no crea constelaciones por palabra, estelas ni pulsos en el centro',()=>{
 const codigo=readFileSync(new URL('../dist/mapa-galaxia.js',import.meta.url),'utf8');
 const css=readFileSync(new URL('../dist/mapa-galaxia.css',import.meta.url),'utf8');
 assert.match(css,/#board\{background:#02040c\}/);
 assert.match(css,/\.fx-universo #stars i\{display:none\}/);
 assert.doesNotMatch(codigo,/constelaciones|paso-estelar|centro\.animate|pointermove/);
 const actualizar=codigo.split('function actualizar({id,nodes})')[1];
 assert.match(actualizar,/nodes\.map\(\(\{id,parent\}\)/);
 assert.doesNotMatch(actualizar,/title|note|color|fillRect|createElement/);
});
test('El mapa usa las capas galácticas sin sustituir el control de movimientos ni la vuelta de subciclos',()=>{
 const leer=nombre=>readFileSync(new URL('../dist/mapa-'+nombre,import.meta.url),'utf8');
 const principal=leer('mental.js'),html=leer('mental.html');
 assert.ok(principal.includes('movimento.organizar(page().id'));
 assert.ok(principal.includes('universo.actualizar(page())'));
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

test('Los planetas reciben el gesto y el crecimiento del disco no aplica zoom al núcleo',()=>{
 const js=readFileSync(new URL('../dist/mapa-galaxia.js',import.meta.url),'utf8');
 const css=readFileSync(new URL('../dist/mapa-galaxia.css',import.meta.url),'utf8');
 assert.match(js,/paralaje\(board,\{sol,planetas,vista:observador\(\)\}\)/);
 assert.match(css,/--frente-disco:calc\(100% \* var\(--radio\)\)/);
 assert.match(css,/mask-image:var\(--velo\)/);
 assert.match(css,/transition:--frente-disco/);
 assert.doesNotMatch(css,/scale:.*(?:--radio|--masa|--frente-disco)|transition:scale/);
});
