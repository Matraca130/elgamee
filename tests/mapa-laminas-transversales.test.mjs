import test from 'node:test';
import assert from 'node:assert/strict';
import {consignas} from '../dist/mapa-aulas.js';
import {laminas as grupos} from '../dist/mapa-laminas-grupos.js';
import {laminas as herpes} from '../dist/mapa-laminas-herpes.js';
import {laminas as comparar} from '../dist/mapa-laminas-comparar.js';
import {fichaLamina,rotulo,sugerir,validar,buscar} from '../dist/mapa-laminas-datos.js';
import {figura} from '../dist/mapa-laminas-figura.js';
import {corregir,nuevaPractica,segunda} from '../dist/mapa-laminas-practica.js';

const fichas=[...grupos,...herpes,...comparar,fichaLamina('inmunidad-tipos')].map(l=>fichaLamina(l.id));
test('las 14 agrupaciones respetan cantidad, ejemplos distintos y referencia de cada consigna',()=>{
 assert.equal(consignas.length,14);
 assert.equal(grupos.length,14);
 for(const c of consignas){
  const l=fichaLamina('grupo-'+c.id);
  assert.ok(l.fuente.startsWith(c.fuente),l.id);
  assert.equal(l.partes.length,c.cantidad,l.id);
  const integrantes=l.partes.map(([n])=>c.nombres.find(o=>validar(o.nombre,n))?.id);
  assert.ok(integrantes.every(Boolean),l.id);
  assert.equal(new Set(integrantes).size,c.cantidad,l.id);
 }
});
test('preguntas y pistas no repiten una respuesta aceptada de su propia zona',()=>{
 for(const l of fichas)for(const parte of l.partes){
  for(const q of parte.slice(2,5))for(const pool of parte.slice(0,2)){
   for(const nombre of pool.split('|')){
    const token=buscar(nombre);
    if(token.length>2)assert.ok(!(` ${buscar(q)} `).includes(` ${token} `),l.id+' '+nombre+' '+q);
   }
  }
 }
});
test('VEB · el patrón temprano y el tardío requieren interpretar el conjunto de anticuerpos',()=>{
 const l=fichaLamina('veb-serologia'),e=nuevaPractica(l);
 for(const alias of ['EBV','VEB','VCA IgM','IgG EBNA','Monotest','serología Epstein Barr']){
  assert.ok(sugerir(alias).includes(l),alias);
 }
 assert.ok(!corregir(l,e,'VCA IgG','Cápside').correcto);
 assert.ok(corregir(l,e,'IgM anti VCA','cápside viral').correcto);
 assert.ok(corregir(l,e,'anti-VCA IgG','persiste de por vida').correcto);
 assert.ok(corregir(l,e,'EBNA IgG','nuclear').correcto);
 assert.ok(!corregir(l,e,'Primoinfección','VCA IgM').correcto);
 assert.ok(!corregir(l,e,'Infección pasada','VCA IgG').correcto);
 assert.equal(corregir(l,e,'Infección pasada','VCA IgM').fin,false);
 assert.equal(segunda(l,e).zona,0);
 assert.ok(!corregir(l,e,'Infección pasada').correcto);
 assert.ok(corregir(l,e,'infección primaria').correcto);
 assert.equal(segunda(l,e).zona,1);
 for(const no of ['IgG anti-EBNA','IgM anti-VCA','IgG','IgG o IgM anti-VCA','no es IgG anti-VCA']){
  assert.ok(!corregir(l,e,no).correcto,no);
 }
 assert.ok(corregir(l,e,'IgG anti-VCA').fin);
});
test('la revisión conserva los números y oculta los nombres en el gráfico y en los controles accesibles',()=>{
 const especiales=fichas.filter(l=>l.dibujar);
 for(const l of especiales){
  const hechos=l.partes.map(()=>true);
  const oculto=figura(l,hechos,-1,false),previo=figura(l,hechos.map(()=>false),0,true);
  const visible=figura(l,hechos,-1,true);
  l.partes.forEach(([pool],i)=>{
   const n=rotulo(pool);
   assert.ok(visible.includes(n),l.id+' '+n);
   assert.ok(!oculto.includes(n)&&!previo.includes(n),l.id+' '+n);
   assert.match(oculto,new RegExp(`aria-label="Zona ${i+1}"`),l.id);
   assert.equal(oculto.split(`data-part="${i}"`).length,2,l.id);
   assert.ok(oculto.includes(`>${i+1}</text>`),l.id);
  });
 }
});
test('confusiones entre género, especie, tipo, mecanismo y origen no acreditan el campo',()=>{
 for(const [id,i,k,valor] of [
  ['grupo-geohelmintos',0,0,'Ascaris'],['grupo-geohelmintos',2,1,'Cuatro pares'],
  ['grupo-cestodos',1,0,'Taenia saginata'],['grupo-ectos',2,0,'Pediculus humanus capitis'],
  ['grupo-lenti',1,0,'HTLV-2'],['grupo-monoxenos',0,1,'Asimétrico'],
  ['cmp-respiratorios',2,1,'Paramyxoviridae'],['cmp-oculares',1,0,'herpes simple'],
  ['cmp-dengue',2,1,'Disminuye'],['cmp-toxo-serologia',2,1,'Baja'],
  ['inmunidad-tipos',0,0,'pasiva artificial'],['inmunidad-tipos',2,1,'IgM'],
  ['veb-celulas',2,1,'ADN integrado'],['vvz-fases',2,0,'Varicela'],
  ['vhh6-infancia',2,1,'VHH-7'],['herpes-subfamilias',1,0,'Alfa']
 ])assert.ok(!validar(valor,fichaLamina(id).partes[i][k]),id+' '+valor);
});

test('los tres tipos de influenza conservan 8, 8 y 7 segmentos, y los neumovirus 10 y 8 genes',()=>{
 const gripe=fichaLamina('cmp-influenza'),repaso=figura(gripe,[true,true,true],-1,false);
 const grupos=repaso.split(/<g data-part="\d+"/).slice(1);
 assert.deepEqual(grupos.map(s=>(s.match(/stroke="#ffc68d"/g)||[]).length),[8,8,7]);
 assert.doesNotMatch(repaso,/H3N2|Victoria|7 segmentos/);
 const resp=figura(fichaLamina('cmp-respiratorios'),[false,false,true,false],-1,true);
 const genes=[...resp.matchAll(/<g transform="translate\(-83 [^"]+"[^>]*>(.*?)<\/g>/gs)];
 assert.deepEqual(genes.map(m=>(m[1].match(/<rect /g)||[]).length),[10,8]);
});

test('las diez actividades de herpes tienen figura específica y solo revelan lo resuelto',()=>{
 assert.equal(herpes.length,10);
 for(const l of herpes)assert.equal(typeof l.dibujar,'function',l.id);
 const l=fichaLamina('herpes-subfamilias');
 const beta=figura(l,[false,true,false],1,true);
 assert.match(beta,/>Beta</);
 assert.match(beta,/>CMV</);
 assert.doesNotMatch(beta,/>Alfa<|>Gamma<|>VVZ<|>VEB</);
 const sinPistas=figura(l,[true,true,true],-1,false);
 assert.doesNotMatch(sinPistas,/Alfa|Beta|Gamma|VHS-|VHH-|CMV|VVZ|VEB/);
});
