import test from 'node:test';
import assert from 'node:assert/strict';
import {entradas} from '../dist/mapa-curso-indice.js';
import {temasPDF} from '../dist/mapa-temas-pdf.js';

const ascaris='Ascaris lumbricoides',giardia='Giardia intestinalis',trichuris='Trichuris trichiura';
const desdeAscaris=(actual,anterior='')=>temasPDF({base:'Áscaris',actual,anterior});

test('una comparación agrega el capítulo nuevo y un cambio reemplaza el anterior',()=>{
 assert.deepEqual(desdeAscaris('Relacioná su ciclo con Giardia'),[ascaris,giardia]);
 assert.deepEqual(desdeAscaris('¿Qué tiene en común con la giardiasis?'),[ascaris,giardia]);
 assert.deepEqual(desdeAscaris('Qual a relação com Giárdia?'),[ascaris,giardia]);
 assert.deepEqual(desdeAscaris('¿Y con Giardia?'),[ascaris,giardia]);
 assert.deepEqual(desdeAscaris('¿Qué tiene que ver con Giardia?'),[ascaris,giardia]);
 assert.deepEqual(desdeAscaris('Giardia en vez de Ascaris'),[giardia]);
 assert.deepEqual(desdeAscaris('Hablemos de Giardia sin compararla con Ascaris'),[giardia]);
 assert.deepEqual(desdeAscaris('Agora vamos falar de Giárdia'),[giardia]);
 assert.deepEqual(desdeAscaris('Estaba con Ascaris, ahora pasemos a Giardia'),[giardia]);
 assert.deepEqual(desdeAscaris('Estaba con Ascaris, ahora comparalo con Giardia'),[ascaris,giardia]);
 assert.deepEqual(desdeAscaris('¿Y la dosis infectante de Giardia lamblia?'),[giardia]);
});

test('el seguimiento conserva solo el foco indicado y permite volver al mapa',()=>{
 assert.deepEqual(desdeAscaris('¿Y su ciclo?','Ahora hablemos de Giardia'),[giardia]);
 assert.deepEqual(desdeAscaris('¿Y el diagnóstico de ambos?','Comparalo con Giardia'),[ascaris,giardia]);
 assert.deepEqual(desdeAscaris('¿Y el diagnóstico de ambos?',ascaris+' y '+giardia),[ascaris,giardia]);
 assert.deepEqual(desdeAscaris('Volvamos al mapa',giardia),[ascaris]);
 assert.deepEqual(desdeAscaris('Voltando ao tema original',giardia),[ascaris]);
 assert.deepEqual(desdeAscaris('Comparalo con Trichuris',giardia),[giardia,trichuris]);
 assert.deepEqual(desdeAscaris('¿Y su ciclo?'),[]);
 assert.deepEqual(temasPDF({base:'Intestinales',ramo:'Ascaris',actual:'Compare com Giárdia'}),[ascaris,giardia]);
});

test('dos temas explícitos desplazan el anterior, se eliminan repeticiones y hay tres lugares',()=>{
 assert.deepEqual(desdeAscaris('Giardia vs Trichuris','Chagas'),[giardia,trichuris]);
 assert.deepEqual(desdeAscaris('G. intestinalis, giardiasis, Trichuris, Ascaris y Dengue'),[giardia,trichuris,ascaris]);
 assert.deepEqual(desdeAscaris('Compare T. cruzi e T. gondii'),['Trypanosoma cruzi','Toxoplasma gondii']);
 assert.deepEqual(desdeAscaris('Diferencias entre Hepatitis B y C'),['Hepatitis B','Hepatitis C']);
 assert.deepEqual(desdeAscaris('HSV-1, VHH-4 y citomegalovírus'),['Herpes simple 1','Epstein-Barr','Citomegalovirus']);
 assert.deepEqual(desdeAscaris('Compará VIH-1 y HIV2'),['VIH-1','VIH-2']);
});

test('el catálogo conserva sus títulos y las siglas no coinciden dentro de otra palabra',()=>{
 for(const {titulo} of entradas.values()){
  assert.deepEqual(desdeAscaris('Hablemos de '+titulo),[titulo],titulo);
 }
 for(const q of ['virus intestinales','VCA, PCR y EBNA','A. B.','tripa','Tripanosomiasis africana','Influenza D','VIH-3','antivih','CMVx','giardiano']){
  assert.deepEqual(desdeAscaris(q),[],q);
 }
});

test('los tres geohelmintos nombrados desplazan el tema anterior y se conservan en el seguimiento',()=>{
 const tres=[ascaris,'Strongyloides stercoralis','Necator americanus'];
 for(const consulta of ['Ascaris, Strongyloides y Necator','A. lumbricoides, S. stercoralis y N. americanus',
  'Geohelmintos, compará Áscaris, estrongiloides y Nécator','Comparar ascaríase, estrongiloidíase e Necator']){
  assert.deepEqual(desdeAscaris(consulta,giardia),tres,consulta);
  assert.deepEqual(desdeAscaris('¿Y los tres?',consulta),tres,consulta);
 }
});

test('un colectivo se conserva cuando no hay integrantes individuales y no se infieren otras especies',()=>{
 for(const consulta of ['Ancylostoma y Necator','Ancilostoma e Nécator','Uncinarias, A. duodenale vs N. americanus']){
  assert.deepEqual(desdeAscaris(consulta),['Ancylostoma duodenale','Necator americanus'],consulta);
 }
 assert.deepEqual(desdeAscaris('¿Y las uncinarias?'),['Uncinarias']);
 assert.deepEqual(temasPDF({base:'Uncinarias',actual:'Se relaciona con Necator'}),['Necator americanus']);
 assert.deepEqual(desdeAscaris('Ancilostomídeos e Ascaris'),['Uncinarias',ascaris]);
 assert.deepEqual(desdeAscaris('Agora os geo helmintos'),['Geohelmintos']);
 for(const consulta of ['A.','Ancylostoma caninum','Ancylostoma spp.','Ascaris suum','Strongyloides sp.']){
  assert.deepEqual(desdeAscaris(consulta),[],consulta);
 }
});

test('los nombres del calendario no desplazan el módulo de vacunación',()=>{
 assert.deepEqual(temasPDF({base:'Vacunación',actual:'Hepatitis B y varicela'}),[]);
 assert.deepEqual(temasPDF({base:'Hepatitis',ramo:'Vacunas',actual:'¿Y la varicela a los 5 años?'}),[]);
 assert.deepEqual(temasPDF({base:'Inmunoprofilaxis',actual:'¿Y ahora la varicela a los 5 años?'}),[]);
 assert.deepEqual(desdeAscaris('Vacuna contra hepatitis B',giardia),[]);
});
