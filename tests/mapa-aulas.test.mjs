import test from 'node:test';
import assert from 'node:assert/strict';
import {cursada,parciales} from '../dist/mapa-cursada.js';
import {arteTermo} from '../dist/mapa-termos-arte.js';
import cestodos from '../dist/mapa-aula-cestodos.js';
import toxo from '../dist/mapa-aula-toxo.js';
import pulmao from '../dist/mapa-aula-pulmao.js';
import hepatites from '../dist/mapa-aula-hepatites.js';
import resp from '../dist/mapa-aula-resp.js';
import vetores from '../dist/mapa-aula-vetores.js';

const aulas=[...cestodos,...toxo,...pulmao,...hepatites,...resp,...vetores];
const tipos='pulmoes ovo larva cisto oocisto bradizoito taquizoito rna anticorpo mosquito sangue dna figado intestino microscopio viral'.split(' ');
const extras=['oncosfera','huevoTaenido','hidatide'];

test('Las aulas cubren la cursada, las 14 consignas obligatorias y las 16 miniaturas más las tres formas de Echinococcus',()=>{
 assert.equal(new Set(aulas.map(a=>a.id)).size,aulas.length);
 const union=campo=>new Set(aulas.flatMap(a=>a[campo]));
 assert.deepEqual(union('fichas'),new Set(cursada.map(f=>f.id)));
 assert.deepEqual(union('tipos'),new Set([...tipos,...extras]));
 for(const tipo of union('tipos'))assert.ok(arteTermo(tipo).includes('mt-art-'+tipo+'"'),tipo);
 const obligatorias=parciales.filter(p=>!p.opcional);
 assert.equal(obligatorias.length,14);
 const consignas=union('prova');
 for(const {id} of obligatorias)assert.ok(consignas.has(id),'Falta '+id);
 for(const id of consignas)assert.ok(parciales.some(p=>p.id===id),'Consigna desconocida '+id);
});

test('Cada aula cita fuentes, plantea preguntas distintas y varía la posición de la respuesta correcta',()=>{
 const preguntas=new Set();
 for(const a of aulas){
  assert.match(a.id,/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  for(const campo of ['fichas','prova','tipos','termos','urls','passos'])assert.ok(Array.isArray(a[campo]),a.id+' '+campo);
  for(const s of [a.titulo,a.fonte,...a.termos])assert.match(s,/\S/,a.id);
  assert.ok(a.urls.length,a.id);
  for(const link of a.urls){
   const url=new URL(link);
   assert.equal(url.protocol,'https:',a.id);
   assert.ok(url.hostname&&!url.username&&!url.password,a.id);
  }
  assert.ok([3,4].includes(a.passos.length),a.id);
  assert.deepEqual(new Set(a.passos.map(p=>p.correta)),new Set([0,1,2]),a.id);
  for(const p of a.passos){
   for(const s of [p.nome,p.texto,p.porque,...p.opcoes])assert.match(s,/\S/,a.id);
   assert.ok(p.nome.length<=17&&p.texto.length<=150&&p.porque.length<=150,a.id+' '+p.nome);
   assert.match(p.pergunta,/¿.+\?$/,a.id);
   assert.ok(!preguntas.has(p.pergunta),p.pergunta);
   preguntas.add(p.pergunta);
   assert.equal(p.opcoes.length,3,p.pergunta);
   assert.equal(new Set(p.opcoes.map(s=>s.trim().toLowerCase())).size,3,p.pergunta);
   assert.ok(p.opcoes[p.correta],p.pergunta);
  }
 }
});

// Solo se admiten las primitivas y los atributos de dibujo usados en las escenas.
const etiquetas=new Set('g path circle ellipse rect text line polyline polygon'.split(' '));
const atributos=new Set(('data-passo data-plasma x y width height rx ry r cx cy d x1 y1 x2 y2 points transform fill stroke opacity '+
 'fill-opacity stroke-opacity stroke-width stroke-linecap stroke-linejoin stroke-dasharray stroke-dashoffset pathLength '+
 'text-anchor font-family font-size font-weight textLength lengthAdjust pointer-events').split(' '));
function comprobarCuadro(svg,a,caso){
 assert.doesNotMatch(svg,/NaN|undefined|Infinity|url\s*\(|https?:|javascript:|data:|&/i,caso);
 const pila=[],zonas=[];
 const resto=svg.replace(/<(\/?)([a-z]+)((?:\s+[\w-]+="[^"<>]*")*)\s*(\/?)>/g,(_,cierra,nombre,attrs,vacia)=>{
  assert.ok(etiquetas.has(nombre),caso+' '+nombre);
  if(cierra){
   assert.ok(!vacia&&!attrs,caso);
   assert.equal(pila.pop(),nombre,caso);
  }else if(!vacia)pila.push(nombre);
  const vistos=new Set();
  for(const [,clave,valor] of attrs.matchAll(/([\w-]+)="([^"]*)"/g)){
   assert.ok(atributos.has(clave)&&!vistos.has(clave),caso+' '+clave);
   vistos.add(clave);
   if(clave==='font-size')assert.ok(Number(valor)>=16,caso);
   if(clave==='data-passo'){
    assert.equal(nombre,'g',caso);
    assert.ok(/^\d+$/.test(valor)&&Number(valor)<a.passos.length,caso+' '+valor);
    zonas.push(valor);
   }
  }
  return '';
 });
 assert.doesNotMatch(resto,/[<>]/,caso);
 assert.deepEqual(pila,[],caso);
 assert.ok(zonas.length,caso);
}

test('Cada paso tiene movimiento, zonas táctiles válidas y SVG estático seguro en el inicio, el medio y el final',()=>{
 for(const a of aulas)for(const [i,p] of a.passos.entries()){
  const caso=a.id+' · '+p.nome;
  const cuadros=[0,.5,1].map(t=>{
   const svg=a.desenho(i,t);
   comprobarCuadro(svg,a,caso+' · '+t);
   return svg;
  });
  assert.ok(new Set(cuadros).size>1,caso);
 }
});
