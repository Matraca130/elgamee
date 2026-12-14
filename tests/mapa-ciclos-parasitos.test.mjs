import test from 'node:test';
import assert from 'node:assert/strict';
import {cursada} from '../dist/mapa-cursada.js';
import {personajes} from '../dist/mapa-estudio.js';
import {gruposCiclos,parasitosCiclos,cicloDeFicha} from '../dist/mapa-ciclos-datos.js';
import {iniciarCiclos,responderCiclo,seguirCiclos,recuperarCiclos} from '../dist/mapa-ciclos-panel.js';
import {tarjetaDeClase} from '../dist/mapa-personajes.js';

test('clasifica cada protozoo y helminto de cursada sin incluir vectores como parásitos',()=>{
 const estudiados=cursada.filter(x=>['Protozoos','Helmintos'].includes(x.grupo));
 assert.ok(estudiados.length>=12);
 for(const x of estudiados)assert.ok(cicloDeFicha(x.id),x.nombre);
 assert.deepEqual(gruposCiclos.map(x=>x.id),['monoxeno','heteroxeno','autoheteroxeno','libre']);
 assert.equal(new Set(parasitosCiclos.map(x=>x.id)).size,parasitosCiclos.length);
 for(const item of parasitosCiclos){
  assert.ok(personajes.has(item.id),item.id);
  assert.ok(item.descripcion&&item.fuente&&item.url.startsWith('https://'),item.id);
 }
 assert.equal(cicloDeFicha('triatoma-infestans'),undefined);
});

test('distingue ciclos habituales y admite vías facultativas cuando corresponden',()=>{
 for(const id of ['giardia-intestinalis-trofozoito','strongyloides-stercoralis','ascaris-lumbricoides-adulto'])
  assert.equal(cicloDeFicha(id).tipo,'monoxeno',id);
 for(const id of ['taenia-solium-adulto','echinococcus-granulosus-adulto','toxoplasma-gondii-taquizoito','trypanosoma-cruzi-tripomastigota'])
  assert.equal(cicloDeFicha(id).tipo,'heteroxeno',id);
 assert.equal(cicloDeFicha('trichinella-spiralis').tipo,'autoheteroxeno');
 assert.ok(cicloDeFicha('taenia-solium-adulto').acepta.includes('autoheteroxeno'));
 assert.ok(cicloDeFicha('hymenolepis-nana').acepta.includes('heteroxeno'));
 assert.equal(cicloDeFicha('acanthamoeba').tipo,'libre');
 const trich=cursada.find(x=>x.id==='trichinella-spiralis');
 assert.match(tarjetaDeClase({...trich,ficha:trich.id,nivel:0,sabe:false}),/Ciclo autoheteroxeno/);
});

test('guarda un fallo, lo intercala después de otras preguntas y lo retira al acertar',()=>{
 let s=iniciarCiclos();
 assert.deepEqual([s.actual,...s.cola.slice(0,2)].map(id=>cicloDeFicha(id).tipo),['monoxeno','heteroxeno','autoheteroxeno']);
 const id=s.actual,correcto=cicloDeFicha(id).tipo;
 const equivocado=correcto==='monoxeno'?'heteroxeno':'monoxeno';
 s=responderCiclo(s,equivocado);
 assert.equal(s.resultado.correcto,false);
 assert.ok(s.errores[id]);
 assert.equal(responderCiclo(s,correcto),s,'no se corrige dos veces la misma pregunta');
 s=recuperarCiclos(JSON.stringify(s));
 assert.ok(s.cola.includes(id),'el fallo pendiente sobrevive a la recarga');
 for(let i=0;i<2;i++){
  s=seguirCiclos(s);assert.notEqual(s.actual,id);
  s=responderCiclo(s,cicloDeFicha(s.actual).tipo);
 }
 s=seguirCiclos(s);assert.equal(s.actual,id);
 s=responderCiclo(s,correcto);
 assert.equal(s.resultado.correcto,true);
 assert.equal(s.errores[id],undefined);
 assert.ok(s.respondidas>=4);
});

test('no penaliza una clasificación facultativa respaldada y restaura estados inválidos',()=>{
 for(const [id,alternativa] of [['taenia-solium-adulto','autoheteroxeno'],['hymenolepis-nana','heteroxeno']]){
  const s={...iniciarCiclos(),actual:id,cola:[],resultado:null};
  assert.equal(responderCiclo(s,alternativa).resultado.correcto,true,id);
 }
 assert.ok(cicloDeFicha(recuperarCiclos('no es json').actual));
});
