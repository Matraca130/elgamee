import test from 'node:test';
import assert from 'node:assert/strict';
import {catalogo,fichaLamina,rotulo} from '../dist/mapa-laminas-datos.js';
import {nuevaPractica,consigna,clavePregunta,pistaUsada,corregir,segunda,repasarDificiles} from '../dist/mapa-laminas-practica.js';

const acertar=(l,e)=>{
 const [nombre,rasgo]=consigna(l,e);
 return corregir(l,e,rotulo(nombre),rotulo(rasgo));
};
function completar(l,fallos=[],ayudas=[]){
 const e=nuevaPractica(l);
 do{
  const k=clavePregunta(l,e);
  if(fallos.includes(k))assert.equal(corregir(l,e,'por revisar').correcto,false);
  if(ayudas.includes(k))pistaUsada(l,e);
  const r=acertar(l,e);
  assert.ok(r.correcto,l.id+' · '+k);
  if(r.fin)return e;
 }while(true);
}
test('cada consigna admite un repaso individual y un recorrido sin errores no genera otro',()=>{
 let actividades=0;
 for(const l of catalogo){
  const final=completar(l);
  assert.equal(repasarDificiles(l,final),null,l.id);
  for(const k of Object.keys(final.intentos)){
   const previo={...final,ayudas:{[k]:true}};
   const copia=structuredClone(previo),e=repasarDificiles(l,previo);
   assert.deepEqual(e.seleccion,[k],l.id);
   assert.equal(e.paso,0);
   assert.equal(clavePregunta(l,e),k);
   assert.equal(e.inicio,k!=='-1');
   assert.equal(!!segunda(l,e),k.startsWith('extra'));
   assert.ok(acertar(l,e).fin,l.id+' · '+k);
   assert.equal(e.zona,-1);
   assert.ok(e.inicio&&e.hecho.every(Boolean));
   assert.equal(e.paso,1);
   assert.equal(e.primeras,1);
   assert.equal(segunda(l,e),undefined);
   assert.equal(consigna(l,e),undefined);
   assert.equal(repasarDificiles(l,e),null);
   const despues=structuredClone(e);
   assert.equal(corregir(l,e,'otra respuesta').correcto,false);
   assert.deepEqual(e,despues);
   assert.deepEqual(previo,copia);
   actividades++;
  }
 }
 assert.equal(actividades,317);
});
test('la cantidad inicial y las zonas elegidas se ordenan sin repetir la ayuda y el fallo',()=>{
 const l=fichaLamina('eg-adulto'),anterior=completar(l,['-1','7'],['7','2']);
 const e=repasarDificiles(l,anterior);
 assert.deepEqual(e.seleccion,['-1','2','7']);
 assert.equal(e.inicio,false);
 assert.equal(corregir(l,e,'4').correcto,false);
 assert.equal(e.paso,0);
 assert.equal(corregir(l,e,'tres').fin,false);
 assert.equal(e.inicio,true);
 assert.equal(e.zona,2);
 assert.equal(acertar(l,e).fin,false);
 assert.equal(e.zona,7);
 assert.equal(corregir(l,e,'grávida','sin huevos').correcto,false);
 assert.equal(e.paso,2);
 assert.deepEqual(e.escritos['7'],['grávida','sin huevos']);
 assert.ok(acertar(l,e).fin);
 assert.equal(e.primeras,1);
 assert.deepEqual(repasarDificiles(l,e).seleccion,['-1','7']);
});
test('dos preguntas de la misma zona mantienen sus propias claves, intentos y ayudas',()=>{
 const l=fichaLamina('vih-historia'),e=repasarDificiles(l,completar(l,['0','extra1'],['extra0']));
 assert.deepEqual(e.seleccion,['0','extra0','extra1']);
 assert.equal(e.zona,0);
 assert.equal(segunda(l,e),undefined);
 assert.equal(acertar(l,e).fin,false);
 assert.equal(segunda(l,e),l.extra[0]);
 assert.equal(e.zona,0);
 pistaUsada(l,e,true);
 assert.equal(acertar(l,e).correcto,false);
 assert.equal(e.paso,1);
 delete e.reveladas.extra0;
 assert.equal(acertar(l,e).fin,false);
 assert.equal(segunda(l,e),l.extra[1]);
 assert.equal(e.zona,0);
 assert.ok(acertar(l,e).fin);
 const otra=repasarDificiles(l,e);
 assert.deepEqual(otra.seleccion,['extra0']);
 assert.equal(otra.ronda,0);
 assert.equal(otra.primeras,0);
 assert.ok(acertar(l,otra).fin);
 assert.equal(repasarDificiles(l,otra),null);
});
test('al repasar Construir se conserva la corrección de signos de VHB y sólo se piden las filas pendientes',()=>{
 const matriz=fichaLamina('vhb-matriz'),l={...matriz,...matriz.construir};
 const e=repasarDificiles(l,completar(l,['3'],['1']));
 assert.deepEqual(e.seleccion,['1','3']);
 assert.equal(corregir(l,e,'+−+−','HBsAg').fin,false);
 assert.equal(e.zona,3);
 assert.equal(corregir(l,e,'--+-','anti-HBs').correcto,false);
 assert.equal(corregir(l,e,'-+--','anti-HBs').fin,true);
 assert.equal(e.zona,-1);
 assert.deepEqual(repasarDificiles(l,e).seleccion,['3']);
});
