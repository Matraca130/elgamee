import test from 'node:test';
import assert from 'node:assert/strict';
import {fragmentoActivo,completarPista} from '../dist/mapa-digitar.js';
import {ejemplosEscritura} from '../dist/mapa-digitar-claves.js';
import {entradas,cargarTema} from '../dist/mapa-curso-indice.js';
import {escenasDelCaso} from '../dist/mapa-repaso.js';
import {sistemas} from '../dist/mapa-simular-datos.js';

test('El cursor usa su propia etapa, admite tildes y evita analizar toda una nota',()=>{
 const value='Graham →   bradizoíto -> p24, gp120';
 for(const palabra of ['Graham','bradizoíto','p24','gp120']){
  const selectionStart=value.indexOf(palabra)+2;
  assert.equal(fragmentoActivo({value,selectionStart}),palabra);
 }
 assert.equal(fragmentoActivo({value:'epimastigota\n  '}),'');
 assert.equal(fragmentoActivo({value:'a'.repeat(4000)}).length,230);
});

test('Se conserva la palabra original y el contexto decide a qué caso corresponde',()=>{
 const base={id:123,nome:'Q',tipo:'livre'};
 assert.equal(completarPista(base,'quiste',''),base);
 const g=completarPista(base,'quiste','giardia-intestinalis-quiste');
 const t=completarPista(base,'quiste','toxoplasma-gondii-taquizoito');
 assert.notEqual(g.hallazgo.tema,t.hallazgo.tema);
 assert.equal(g.id,123);
 assert.deepEqual(base,{id:123,nome:'Q',tipo:'livre'});
});

test('Cada pista tiene una identidad estable y la escena elegida no altera las demás',async()=>{
 const ids=new Set();
 let escenas=0;
 for(const [tema] of entradas){
  const d=await cargarTema(tema);
  const grupos=sistemas[tema]||d.grupos;
  const anterior=d?.escenas?.slice();
  for(const [eje,lista] of ejemplosEscritura(tema).entries()){
   for(const [caso,frase] of lista.entries()){
    const pista=completarPista(null,frase,tema);
    const c=grupos[eje].casos[caso];
    assert.ok(pista.id<0);
    ids.add(pista.id);
    if(!d)continue;
    const relato=escenasDelCaso(d,pista.hallazgo);
    assert.equal(relato[c.escena].caso.clave,c.clave,frase);
    if(caso)assert.equal(relato[c.escena].texto,c.razon);
    for(const [i,x] of anterior.entries())if(i!==c.escena)assert.equal(relato[i],x);
    escenas++;
   }
  }
  if(d)assert.deepEqual(d.escenas,anterior);
 }
 assert.equal(ids.size,414);
 assert.equal(escenas,396);
});
