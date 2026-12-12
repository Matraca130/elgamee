import test from 'node:test';
import assert from 'node:assert/strict';
import aulas from '../dist/mapa-aula-vetores.js';
import {cursada,parciales} from '../dist/mapa-cursada.js';

test('Los esquemas cubren las fichas de vectores, hantavirus, Chagas y ectoparásitos',()=>{
 const fichas=cursada.filter(f=>['212–225','289–299'].includes(f.paginas)).map(f=>f.id);
 fichas.push('trypanosoma-cruzi-tripomastigota','triatoma-infestans');
 assert.deepEqual(new Set(aulas.flatMap(a=>a.fichas)),new Set(fichas));
 const ejercicios=new Set(aulas.flatMap(a=>a.prova));
 assert.deepEqual(ejercicios,new Set(['flavivirus','hanta','ectos','triatominos']));
 assert.deepEqual(parciales.filter(p=>ejercicios.has(p.id)&&p.opcional).map(p=>p.id),['triatominos']);
});

test('La fase crítica ilustra la salida de plasma y la recuperación muestra su retorno',()=>{
 const dengue=aulas.find(a=>a.id==='dengue');
 const gotas=(paso,t)=>{
  const grupo=dengue.desenho(paso,t).match(/<g data-plasma="movil">(.*?)<\/g>/)[1];
  return [...grupo.matchAll(/cy="([\d.]+)"/g)].map(m=>Number(m[1]));
 };
 const dentro=gotas(2,0),fuera=gotas(2,1);
 assert.ok(dentro.length>0&&fuera.length===dentro.length);
 assert.ok(fuera.every((y,k)=>y<dentro[k]));
 assert.deepEqual(gotas(3,0),fuera);
 assert.deepEqual(gotas(3,1),dentro);
});

test('Cada paso tiene un blanco táctil, una pose final y una pregunta de recuperación',()=>{
 for(const a of aulas){
  const indices=a.passos.map((_,k)=>k);
  for(const [i,p] of a.passos.entries()){
   assert.ok(p.nome.length<=17&&p.texto.length<=150&&p.porque.length<=150,a.id);
   assert.equal(new Set(p.opcoes).size,3);
   assert.ok(p.opcoes[p.correta]&&p.pergunta.endsWith('?'));
   assert.notEqual(a.desenho(i,0),a.desenho(i,1));
   for(const t of [0,.25,.5,.75,1]){
    const svg=a.desenho(i,t);
    assert.doesNotMatch(svg,/NaN|undefined|Infinity|<script|<animate|<foreignObject/);
    assert.deepEqual([...svg.matchAll(/data-passo="(\d+)"/g)].map(m=>Number(m[1])),indices);
   }
  }
 }
});
