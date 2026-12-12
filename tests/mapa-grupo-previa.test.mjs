import test from 'node:test';
import assert from 'node:assert/strict';
import {nomeLivre} from '../dist/mapa-grupo-previa.js';
import {agruparVarias} from '../dist/mapa-reagrupar-modelo.js';

test('o nome automático evita nomes equivalentes em toda a página',()=>{
 const p={nodes:['Tema','Grúpo 1','GRUPO2','Grupo 4'].map(title=>({title}))};
 assert.equal(nomeLivre(p),'Grupo 3');
});

test('agrupamentos consecutivos criam destinos distintos sem digitar',()=>{
 const p={nodes:['Tema','A','B','C','D'].map((title,i)=>({id:title,title,parent:i?'Tema':null})),links:[]};
 const primeiro=agruparVarias(p,['A','B'],{titulo:nomeLivre(p)});
 const segundo=agruparVarias(p,['C','D'],{titulo:nomeLivre(p)});
 assert.equal(primeiro.title,'Grupo 1');
 assert.equal(segundo.title,'Grupo 2');
 assert.notEqual(primeiro.id,segundo.id);
});
