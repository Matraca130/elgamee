import test from 'node:test';
import assert from 'node:assert/strict';
import {cursada} from '../dist/mapa-cursada.js';
import {entradas,temaPersonaje,cargarTema} from '../dist/mapa-curso-indice.js';
import {sistemas} from '../dist/mapa-simular-datos.js';
import {detectarEscritura,ejemplosEscritura,pistasEscritura} from '../dist/mapa-digitar-claves.js';

function coincide(texto,tema,eje,caso,contexto=''){
 const r=detectarEscritura(texto,contexto);
 const nota=texto+' en '+contexto;
 assert.ok(r?.clave,nota);
 assert.equal(r.tema,tema,nota);
 if(eje!==undefined)assert.equal(r.eje,eje,nota);
 if(caso!==undefined)assert.equal(r.caso,caso,nota);
}

test('Los 46 temas y las 61 formas de la guía se pueden escribir con su nombre real',()=>{
 assert.deepEqual(Object.keys(pistasEscritura).sort(),[...entradas.keys()].sort());
 let n=0;
 for(const c of cursada){
  const tema=temaPersonaje(c.id);
  coincide(c.nombre,tema);
  for(const f of c.formas){
   coincide(f.id,tema);
   coincide(c.nombre+' · '+f.forma,tema);
   n++;
  }
 }
 assert.equal(n,61);
 coincide('Toxoplasma gondii · quiste con bradizoítos','toxoplasma-gondii-taquizoito',0,1);
 coincide('Trypanosoma cruzi\nAMASTIGOTA','chagas',1,0);
 coincide('HPIV-3','parainfluenza-1',1,1);
 coincide('DENV-4','dengue-1',2,0);
});

test('Cada sugerencia abre su eje y hay un término para cada uno de los 414 casos',async()=>{
 let casos=0;
 for(const [tema] of entradas){
  const grupos=sistemas[tema]||(await cargarTema(tema)).grupos;
  const ejemplos=ejemplosEscritura(tema);
  assert.equal(ejemplos.length,3);
  assert.equal(new Set(pistasEscritura[tema]).size,3);
  for(const [eje,lista] of ejemplos.entries()){
   assert.equal(lista.length,3);
   coincide(pistasEscritura[tema][eje],tema,eje,undefined,tema);
   for(const [caso,frase] of lista.entries()){
    coincide(frase,tema,eje,caso,tema);
    assert.ok(grupos[eje].casos[caso].clave);
    casos++;
   }
  }
 }
 assert.equal(casos,414);
});

test('Se reconocen términos de parcial, siglas y variantes de español y portugués al escribir',()=>{
 coincide('Técnica de Graham','enterobius-vermicularis',0,0);
 coincide('fita adesiva','enterobius-vermicularis',0,0);
 coincide('BRADIZOÍTO','toxoplasma-gondii-taquizoito',0,1);
 coincide('taquizoi\u0301to','toxoplasma-gondii-taquizoito',0,2);
 coincide('Síndrome de Löffler','ascaris-lumbricoides-adulto',2,0);
 coincide('Loafer','ascaris-lumbricoides-adulto',2,0);
 coincide('tampões polares','trichuris-trichiura-adulto',0,0);
 coincide('vírus sincicial respiratório','virus-sincicial-respiratorio');
 coincide('Hepatite B, janela sorológica','hepatitis-b',1,1);
 coincide('IgM anti-HBc','hepatitis-b',1,0);
 coincide('anti-HBs','hepatitis-b',0,0);
 coincide('Dengue → NS1','dengue-1',0,0);
 coincide('p24','vih-1',1,0);
 coincide('gp120','vih-1',1,1);
 coincide('HIV-2 · Vpx','vih-2',2,1);
 coincide('VCA IgG','epstein-barr',0,1);
 coincide('gp350–CD21','epstein-barr',1,1);
 coincide('SARS‑CoV‑2 → ACE2','sars-cov-2',0,0);
});

test('La especie del mapa resuelve términos ambiguos y prevalece la nueva palabra completa',()=>{
 for(const s of [null,'','   ','1','larvas','IgM','quiste','huevo','ADN','pulmón','VIH','influenza','garrapata','gp120abc','microGraham','NS10','__proto__','constructor']){
  assert.equal(detectarEscritura(s),null,s);
 }
 coincide('epimastigota','chagas',1,2);
 coincide('epimastigota','triatoma-infestans',1,0,'triatoma-infestans');
 coincide('Löffler','necator-americanus',1,2,'necator-americanus');
 coincide('quiste','giardia-intestinalis-trofozoito',0,2,'giardia-intestinalis-quiste');
 coincide('quiste','toxoplasma-gondii-taquizoito',0,1,'toxoplasma-gondii-taquizoito');
 coincide('Ciclo de Giardia, quiste resis','giardia-intestinalis-trofozoito',0,2,'chagas');
 coincide('Graham y después Giardia, disco ventral','giardia-intestinalis-trofozoito',0,1);
 coincide('x'.repeat(6000)+' GRAHAM','enterobius-vermicularis',0,0);
 assert.deepEqual(ejemplosEscritura('constructor'),[]);
});

test('La forma antes del nombre y los plurales conservan la etapa en ambos idiomas',()=>{
 coincide('larvas de Ascaris','ascaris-lumbricoides-adulto',1,0);
 coincide('Quiste de Giardia','giardia-intestinalis-trofozoito',0,2);
 coincide('cistos de Echinococcus','hidatidosis',0,2);
 coincide('Cisto de Toxoplasma','toxoplasma-gondii-taquizoito',0,1);
 coincide('Aedes · larvas','aedes-aegypti',1,1);
 coincide('pupas de Aedes','aedes-aegypti',1,2);
 coincide('Graham','enterobius-vermicularis',0,0,'giardia-intestinalis-trofozoito');
 coincide('sangue de T. cruzi','chagas',1,1);
 coincide('epimastigotas','triatoma-infestans',1,0,'triatoma-infestans');
 coincide('Löffler en Necator','necator-americanus',1,2);
 coincide('Loeffler','ancylostoma-duodenale',1,0,'ancylostoma-duodenale');
 coincide('Löffler em Strongyloides','strongyloides-stercoralis',1,2);
 coincide('pulga de rata','pulex-irritans',1,2);
 for(const s of ['quistes','huevos','larvas','pupas','ninfas','lêndeas'])assert.equal(detectarEscritura(s),null,s);
});

test('Los tipos y los marcadores no se confunden con palabras comunes',()=>{
 coincide('HIV tipo 2','vih-2');
 coincide('VIH tipo 1 · gp41','vih-1',1,1);
 coincide('Parainfluenza tipo 4','parainfluenza-1',1,2);
 coincide('Hepatite B · HBsAg','hepatitis-b',2,1);
 coincide('AgHBs','hepatitis-b',2,1);
 coincide('IgM anti-HBc','hepatitis-b',1,0);
 coincide('HA viral','influenza-a',1,0,'influenza-a');
 for(const s of ['se ha visto','há febre'])assert.equal(detectarEscritura(s,'influenza-a'),null);
});
