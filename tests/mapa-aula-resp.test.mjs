import test from 'node:test';
import assert from 'node:assert/strict';
import aulas from '../dist/mapa-aula-resp.js';
import { cursada, parciales } from '../dist/mapa-cursada.js';

test('Cada virus de las dos unidades tiene una escena y la consigna ocular incluye tres ejemplos',()=>{
  const fichas=cursada.filter(f=>['125–144','193–211'].includes(f.paginas));
  assert.deepEqual(new Set(aulas.flatMap(a=>a.fichas)),new Set(fichas.map(f=>f.id)));
  const consigna=parciales.find(p=>p.id==='oculares');
  const ocular=aulas.find(a=>a.prova.includes(consigna.id));
  const respuestas=ocular.passos.map(p=>p.opcoes[p.correta]);
  assert.equal(respuestas.length,consigna.cantidad);
  assert.deepEqual(new Set(respuestas),new Set(consigna.nombres.map(n=>n.id==='herpes-simple-1'?'HSV-1':n.nombre)));
  assert.deepEqual(new Set(ocular.fichas),new Set(consigna.nombres.map(n=>n.id)));
});

test('Varicela y zóster llevan a la comparación de los dos patrones',()=>{
  const vvz=aulas.find(a=>a.id==='varicela');
  for(const termino of ['varicela','zoster','vvz','vzv']){
    assert.deepEqual(aulas.filter(a=>a.termos.includes(termino)),[vvz]);
  }
  assert.ok(vvz.fichas.includes('varicela-zoster'));
  assert.match(vvz.desenho(1,1),/Latencia.*Ganglio/);
  assert.match(vvz.desenho(3,1),/Generalizada.*Unilateral.*Prurito difuso.*Dolor en banda/);
});

test('Los segmentos del dibujo coinciden con el tipo de influenza seleccionado',()=>{
  const gripe=aulas.find(a=>a.id==='influenza');
  for(const i of gripe.passos.keys()){
    const cuadros=gripe.desenho(i,1).split(/data-passo="\d+"/).slice(1);
    const segmentos=cuadros.map(c=>c.match(/pathLength="100"/g).length);
    assert.deepEqual(segmentos,[8,8,7]);
  }
});

test('Los perfiles de EBV mantienen el orden VCA IgM, VCA IgG y EBNA IgG',()=>{
  const ebv=aulas.find(a=>a.id==='ebv');
  for(const i of ebv.passos.keys()){
    const svg=ebv.desenho(i,1);
    assert.match(svg,/VCA IgM.*VCA IgG.*EBNA IgG/);
    const columnas=svg.split(/data-passo="\d+"/).slice(1);
    const perfiles=columnas.map(c=>[...c.matchAll(/h12(m-6 -6v12)?"/g)].map(m=>m[1]?'+':'-').join(''));
    assert.deepEqual(perfiles,['---','++-','-++','-++']);
  }
});

test('Cada dibujo permite avanzar por toque y retroceder sin perder el estado',()=>{
  for(const a of aulas)for(const i of a.passos.keys()){
    const final=a.desenho(i,1);
    assert.notEqual(a.desenho(i,0),final);
    for(const t of [0,.25,.5,.75,1]){
      const svg=a.desenho(i,t);
      assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|<foreignObject/);
      const zonas=[...svg.matchAll(/data-passo="(\d+)"/g)].map(m=>Number(m[1]));
      assert.ok(zonas.some(z=>z!==i));
      assert.ok(zonas.every(z=>a.passos[z]));
    }
    assert.equal(a.desenho(i,1),final);
  }
});
