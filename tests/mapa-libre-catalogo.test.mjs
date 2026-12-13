import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,mapaLibre as libre} from '../dist/mapa-modelo.js';
import {initial} from '../dist/mapa-exemplos.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {indiceDeMapas,gruposDelIndice,buscarEnIndice} from '../dist/mapa-seletor.js';
import {selectorRapido} from '../dist/mapa-seletor-vista.js';
import {temaDeFicha} from '../dist/mapa-repaso-datos.js';
import {botonRepaso} from '../dist/mapa-repaso.js';
import {plantillaDe} from '../dist/mapa-ciclo-plantillas.js';
import {sugerirClaves} from '../dist/mapa-claves.js';

test('Mis mapas conserva el grupo libre al renombrar y separa la ficha y los ejemplos anteriores',()=>{
 const n=libre('Chagas'),otro=libre('Ascaris · huevo'),anterior=page('Ascaris');
 const ficha=fichaNueva('ascaris-lumbricoides-adulto');
 const paginas=[...initial().pages,ficha,n,anterior,otro];
 for(const titulo of ['Chagas','VHB','Ascaris · huevo','Pendientes']){
  rootOf(n).title=titulo;
  const antes=structuredClone(paginas),indice=indiceDeMapas(paginas);
  const grupos=gruposDelIndice(indice);
  assert.equal(grupos[0].id,'libres');
  assert.equal(grupos[0].titulo,'Mapas libres');
  assert.deepEqual(grupos[0].paginas,[n,otro]);
  assert.deepEqual(grupos.find(g=>g.id==='intestinales').paginas,[ficha,anterior]);
  assert.deepEqual(grupos.flatMap(g=>g.paginas.map(p=>p.id)).sort(),paginas.map(p=>p.id).sort());
  assert.deepEqual(buscarEnIndice(indice,titulo)[0].paginas,[n]);
  assert.deepEqual(paginas,antes);
 }
});

test('El selector en foco abre los homónimos por ID sin ofrecerlos como copias ni añadir retratos',()=>{
 const a=libre('Ascaris'),b=libre('Ascaris'),c=libre('<b>Mis ideas</b>');
 const grid={dataset:{},setAttribute(){},querySelector:()=>null,querySelectorAll:()=>[]};
 const busca={parentElement:{}},ruta={querySelector:()=>({focus(){}})};
 const picker={querySelector:s=>s==='#map-grid'?grid:s==='#map-find'?busca:ruta};
 const selector=selectorRapido(picker,{paginas:()=>[a,b,c],actual:()=>b.id,retrato:()=>''});
 selector.abrir();
 assert.match(grid.innerHTML,/data-bloque="libres"/);
 selector.navegar({dataset:{bloque:'libres'}});
 assert.match(grid.innerHTML,/Mapa libre 1/);
 assert.match(grid.innerHTML,/Mapa libre 2 · Abierto/);
 for(const p of [a,b,c])assert.ok(grid.innerHTML.includes('data-page-id="'+p.id+'"'));
 assert.doesNotMatch(grid.innerHTML,/<img|data-new-ficha|data-copies|<b>Mis ideas/);
 assert.match(grid.innerHTML,/&lt;b&gt;Mis ideas&lt;\/b&gt;/);
 selector.abrir();busca.value='Ascaris';busca.oninput();
 assert.match(grid.innerHTML,/data-new-ficha="ascaris-lumbricoides-adulto"/);
 for(const p of [a,b])assert.ok(grid.innerHTML.includes('data-page-id="'+p.id+'"'));
});

test('Los títulos libres no activan repasos, ciclos ni ejemplos sugeridos. Las notas sí se aprovechan',()=>{
 for(const titulo of ['Chagas','Hidatidosis','Ascaris','Trichuris','Hepatitis B']){
  const p=libre(titulo);
  assert.equal(temaDeFicha(p),undefined);
  assert.equal(botonRepaso(p),'');
  assert.equal(plantillaDe(p),undefined);
  assert.deepEqual(sugerirClaves(p).palabras,[]);
  makeNode(p,rootOf(p),'huevo');
  assert.deepEqual(sugerirClaves(p).palabras,[]);
  assert.deepEqual(sugerirClaves(p,'Recordar PCR'),{origen:'De tu texto',palabras:['PCR']});
 }
 assert.equal(plantillaDe(page('Ascaris')),'ascaris');
 assert.equal(temaDeFicha(page('Chagas')),'chagas');
});

test('El título libre no activa una clase, pero las palabras del alumno siguen indexadas',async()=>{
 const {indiceTermos}=await import('../dist/mapa-termos.js');
 const indice=indiceTermos(),p=libre('Síndrome de Löffler');
 const presente=()=>indice.carregar([p],true,p.id).some(t=>t.aqui&&t.tipo==='pulmoes');
 assert.equal(presente(),false);
 makeNode(p,rootOf(p),'Síndrome de Löffler');
 assert.equal(presente(),true);
});

test('Los puntos libres pertenecen a su propio mapa y no aparecen en otro del mismo nombre',async()=>{
 const {readBook}=await import('../dist/mapa-modelo.js');
 const a=libre('Ascaris'),b=libre('Ascaris');
 a.puntosLibres=[{id:'nota',palabra:'Huevo',significado:'Ejemplo propio'}];
 const {pages}=readBook({v:1,current:b.id,pages:[a,b]});
 assert.deepEqual(pages[0].puntosLibres,a.puntosLibres);
 assert.equal(pages[1].puntosLibres,undefined);
 assert.deepEqual(gruposDelIndice(indiceDeMapas(pages))[0].paginas,pages);
});
