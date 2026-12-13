import test from 'node:test';
import assert from 'node:assert/strict';
import {aulas,consignas,buscarAula,reconhecerTermo,pasoInicial} from '../dist/mapa-aulas.js';
import {indiceTermos} from '../dist/mapa-termos.js';
import {cursada} from '../dist/mapa-cursada.js';

test('cada especie y cada consigna obligatoria llevan a una clase que las incluye',()=>{
 for(const f of cursada)assert.ok(buscarAula(f.nombre)?.fichas.includes(f.id),f.nombre);
 for(const p of consignas)assert.ok(aulas.some(a=>a.exames.includes(p)),p.id);
 assert.ok(!consignas.some(p=>p.opcional));
 for(const a of aulas)for(const t of a.tipos)assert.equal(buscarAula('',t),a);
});
test('la miniatura conserva el término y salta a la etapa que se nombró',()=>{
 const indice=indiceTermos();
 for(const [title,id,paso] of [
  ['Taquizoíto','toxoplasma',1],['Bradizoíto','toxoplasma',2],['ooquiste','toxoplasma',0],
  ['Graham','enterobius',2],['fiebre amarilla','flavivirus',2],['Strongyloides','geohelmintos',3],
  ['gp120','genes-vih',2],['Varicela-zóster','varicela',2],['Hepatite C','hepatitis-ac',2],
  ['VIH-2','vih',1],['CMV','oculares',2],['Loafer','loffler',0],['Chagas','vinchuca',3]
 ]){
  const t=indice.rever({title}),r=reconhecerTermo({title},t);
  assert.deepEqual([r.aula,r.passo],[id,paso],title);
  if(t)assert.equal(r.id,t.id);
 }
 assert.equal(pasoInicial(buscarAula('','oncosfera'),'','oncosfera'),1);
});
test('los términos privados no se incorporan al catálogo ni se interpretan como fragmentos de abreviaturas',()=>{
 const title='envolver políticas regulares';
 assert.equal(reconhecerTermo({title}),undefined);
 const t={nome:title,tipo:'livre',id:19};
 assert.equal(reconhecerTermo({title},t),t);
 const aula=reconhecerTermo({title:'Dengue texto de prueba'});
 assert.equal(aula.aula,'dengue');
 assert.ok(!JSON.stringify(aula).includes('texto de prueba'));
});
