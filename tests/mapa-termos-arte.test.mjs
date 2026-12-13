import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {arteTermo} from '../dist/mapa-termos-arte.js';

const tipos='oncosfera huevoTaenido hidatide pulmoes ovo larva cisto oocisto bradizoito taquizoito anticorpo mosquito sangue dna rna figado intestino microscopio viral livre'.split(' ');
const css=readFileSync(new URL('../dist/mapa-termos-arte.css',import.meta.url),'utf8');

test('cada miniatura tem desenho próprio, autocontido e repetível no mesmo documento',()=>{
 const desenhos=new Set();
 for(const tipo of tipos){
  const svg=arteTermo(tipo,12345);
  assert.equal(arteTermo(tipo,12345),svg);
  assert.match(svg,/^<svg class="mt-art mt-art-\w+" viewBox="0 0 120 96".*aria-hidden="true".*>.*<\/svg>$/);
  assert.doesNotMatch(svg,/\b(?:on\w+|id|href|src)=|url\s*\(|NaN|undefined|Infinity/i);
  const pilha=[];
  for(const [tag,fechar,nome] of svg.matchAll(/<(\/?)(\w+)[^>]*>/g)){
   assert.ok(['svg','g','path','circle'].includes(nome));
   if(fechar)assert.equal(pilha.pop(),nome);
   else if(!tag.endsWith('/>'))pilha.push(nome);
  }
  assert.deepEqual(pilha,[]);
  desenhos.add(svg.slice(svg.indexOf('>')));
 }
 assert.equal(desenhos.size,tipos.length);
});

test('as duas formas crescentes têm ritmos diferentes e o RNA ondula em um único fio',()=>{
 assert.match(arteTermo('bradizoito'),/class="mt-art-respirar"/);
 assert.match(arteTermo('taquizoito'),/class="mt-art-corrente"/);
 const fios=[...arteTermo('rna').matchAll(/<path d="([^"]+)"[^>]*class="mt-art-onda"/g)];
 assert.ok(fios.length>1);
 assert.equal(new Set(fios.map(m=>m[1])).size,1);
});

test('a larva avança uma vez da cabeça à cauda e para na pose estática',()=>{
 const svg=arteTermo('larva');
 assert.doesNotMatch(svg,/mt-art-onda|mt-art-pulso|mt-art-respirar/);
 const partes=[...svg.matchAll(/<path d="([^"]+)"[^>]*stroke-dashoffset="(-?\d+)" class="mt-art-tracao" style="--mt-inicio:(-?\d+);animation-delay:(\d+)ms"/g)];
 assert.ok(partes.length>=6);
 assert.equal(new Set(partes.map(p=>p[1])).size,1);
 const atrasos=new Map();
 for(const [, ,fim,inicio,atraso] of partes){
  assert.ok(+fim<+inicio&&+fim>=-100);
  if(atrasos.has(+inicio))assert.equal(atrasos.get(+inicio),+atraso);
  atrasos.set(+inicio,+atraso);
 }
 const tempos=[...atrasos].sort(([a],[b])=>a-b).map(([,tempo])=>tempo);
 assert.equal(tempos[0],0);
 assert.ok(tempos.length>=6&&tempos.slice(1).every((tempo,i)=>tempo>tempos[i]));
 assert.match(css,/@keyframes mt-art-tracao\{\s*from\{stroke-dashoffset:var\(--mt-inicio\)\}\s*\}/);
});

test('tipo e semente externos não podem criar marcação ou estilos',()=>{
 const ataque='" onload="bad()"><script>bad()</script>';
 for(const tipo of [ataque,'__proto__','constructor','toString',null,{},Symbol()]){
  assert.equal(arteTermo(tipo,ataque),arteTermo('livre',0));
 }
 for(const s of [NaN,Infinity,{},ataque,Symbol()])assert.equal(arteTermo('pulmoes',s),arteTermo('pulmoes'));
 assert.equal(arteTermo('livre',-1),arteTermo('livre',4294967295));
});

test('a semente dos termos livres varia a silhueta, a paleta e o movimento',()=>{
 const livres=Array.from({length:36},(_,i)=>arteTermo('livre',i));
 assert.equal(new Set(livres).size,livres.length);
 assert.ok(new Set(livres.map(s=>s.match(/<g class="(mt-art-\w+)"/)[1])).size>=3);
 assert.ok(new Set(livres.map(s=>s.match(/#[0-9a-f]{6}/i)[0])).size>=4);
 assert.ok(new Set(livres.map(s=>s.match(/<path d="([^"]+)"/)[1])).size>=4);
});

test('os pulmões respiram com pulsos defasados e a redução de movimento mantém uma figura estática',()=>{
 const svg=arteTermo('pulmoes');
 assert.match(svg,/mt-art-respirar/);
 assert.ok(new Set([...svg.matchAll(/class="mt-art-fluxo" style="animation-delay:(\d+)ms"/g)].map(m=>m[1])).size>=4);
 assert.match(css,/\.mt-estatico \.mt-art \*\{animation:none/);
 assert.match(css,/prefers-reduced-motion:\s*reduce/);
 assert.doesNotMatch(css,/infinite/);
 for(const tipo of tipos){
  const animadas=[...arteTermo(tipo).matchAll(/class="(mt-art-[a-z]+)"/g)];
  assert.ok(animadas.length);
  for(const [,classe] of animadas)assert.ok(css.includes('@keyframes '+classe+'{'),classe);
 }
});
