import test from 'node:test';
import assert from 'node:assert/strict';
import {bloquesDeCursada} from '../dist/mapa-bloques.js';
import {planDeEstudio} from '../dist/mapa-cursada.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {galeriaTemas,buscarMapas,tarjetaMapa} from '../dist/mapa-galeria.js';
import {page,rootOf} from '../dist/mapa-modelo.js';
import {abasDoMapa} from '../dist/mapa-versoes.js';

test('La galería muestra cada nombre de la cursada una sola vez, en su unidad',()=>{
 const {clases}=planDeEstudio([]);
 const bloques=bloquesDeCursada(clases);
 assert.deepEqual(bloques.map(b=>[b.id,b.clases.length]),[
  ['intestinales',7],['tisulares',3],['zoonoticos',3],['ectoparasitos',6],
  ['respiratorios',9],['hepatitis',3],['vih',2],['herpesvirus',8],['arbovirus',5]
 ]);
 assert.ok(bloques.slice(0,4).every(b=>b.area==='Parasitología'));
 assert.ok(bloques.slice(4).every(b=>b.area==='Virología'));
 const ids=lista=>lista.map(c=>c.id).sort();
 assert.deepEqual(ids(bloques.flatMap(b=>b.clases)),ids(clases));
 for(const [id,vector] of [['zoonoticos','triatoma-infestans'],['arbovirus','aedes-aegypti']]){
  assert.equal(bloques.find(b=>b.id===id).clases.find(c=>c.id===vector).grupo,'Vectores');
 }
});

test('Los filtros omiten bloques vacíos y conservan la forma elegida y la marca de repaso',()=>{
 const quiste=fichaNueva('giardia-intestinalis-quiste');
 const {clases}=planDeEstudio([quiste],{'giardia-intestinalis-trofozoito':true,'dengue-1':true});
 const filtradas=clases.filter(c=>c.sabe);
 const bloques=bloquesDeCursada([...filtradas,...filtradas]);
 assert.deepEqual(bloques.map(b=>b.id),['intestinales','arbovirus']);
 assert.deepEqual(bloques.flatMap(b=>b.clases),filtradas);
 assert.equal(bloques[0].clases[0].ficha,quiste.personaje);
 assert.deepEqual(bloquesDeCursada([]),[]);
});

test('La portada muestra los nueve temas, sus retratos y la cuenta de cada grupo',()=>{
 const {clases}=planDeEstudio([],{'ascaris-lumbricoides-adulto':true});
 const html=galeriaTemas(bloquesDeCursada(clases));
 assert.equal(html.match(/class="ce-tema"/g).length,9);
 assert.match(html,/Intestinales<\/strong>\s*<span class="ce-avance">1 de 7 aprendidos/);
 assert.match(html,/ascaris-lumbricoides-adulto.webp/);
 assert.equal(html.match(/class="ce-area"/g).length,2);
});

test('Mis mapas encuentra la versión abierta, otra versión y páginas libres por título o nota sin tocar el libro',()=>{
 const actual=fichaNueva('ascaris-lumbricoides-adulto'),otra=structuredClone(actual);
 otra.id='otra';rootOf(otra).title='Resumen de helmintos';
 rootOf(actual).title='Revisión <del día>';
 const libre=page('Puntos de repaso');
 rootOf(libre).note='Patogenia y clínica';
 const libro={current:actual.id,pages:[otra,libre,actual]},antes=structuredClone(libro);
 const abas=abasDoMapa(libro);
 assert.equal(buscarMapas(abas,'').length,2);
 assert.equal(buscarMapas(abas,'ascaris')[0].p,actual);
 assert.equal(buscarMapas(abas,'resumen')[0].p,otra);
 assert.equal(buscarMapas(abas,'clinica repaso')[0].p,libre);
 const tarjeta=tarjetaMapa(buscarMapas(abas,'revision')[0],actual.id,()=>'<img alt="">');
 assert.match(tarjeta,/&lt;del día&gt;/);
 assert.match(tarjeta,/aria-current="page"/);
 assert.match(tarjeta,/2 versiones/);
 assert.deepEqual(libro,antes);
});
