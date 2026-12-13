import {test} from 'node:test';
import assert from 'node:assert/strict';
import {pistas,fragmentosChat} from '../dist/mapa-guia-pdf.js';
const docs=[{id:'a',title:'Livro',pages:['Transmissão por contato.','Hepatite B e transmissão vertical.']},
 {id:'b',title:'Outra fonte',pages:['Transmissão de dados.']}];
test('o guia prioriza o tema, preserva a página e respeita a fonte escolhida',()=>{
 const [r]=pistas(docs,'transmissao','Hepatite B');
 assert.equal(r.id,'a');assert.equal(r.page,2);
 assert.equal(r.snippet,docs[0].pages[1]);
 assert.deepEqual(pistas(docs.slice(1),'transmissão','Hepatite B').map(x=>x.id),['b']);
});
test('sem fonte ou sem a expressão completa não inventa uma pista',()=>{
 assert.deepEqual(pistas([],'transmissão'),[]);
 assert.deepEqual(pistas(docs,'transmissão inexistente'),[]);
});
test('o chat usa o tema e a abreviação, traz página e texto sem enviar o link do documento',()=>{
 const d={title:'Apunte',pdf:'privado',pages:['Otra materia','Morfología de Trypanosoma cruzi']};
 assert.equal(fragmentosChat([d],'Trypanosoma cruzi','la morfo de trypa'),'Apunte · pág. 2\nMorfología de Trypanosoma cruzi');
 assert.equal(fragmentosChat([],'Tema','Consulta'),'');
});
