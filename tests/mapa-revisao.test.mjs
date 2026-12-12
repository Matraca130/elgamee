import test from 'node:test';
import assert from 'node:assert/strict';
import {buscar,prepararRevisao,paginaPrivada,PRIVATE,palavrasPendentes} from '../dist/mapa-revisao.js';

const docs = [
 {id:'a', title:'Guia A.pdf',pages:[
  '', 'Las hojas amarillas. Un huevo.', 'La vinchuca en la morfo-\nlogía de Chagas. Sangre y tejidos.',
  'Los huéspedes definitivos. El ciclo de Chagas y los huevos de colores.',
  'Respuesta inmunitaria en Chagas y anticuerpos.']},
 {id:'b', title:'Notas B.pdf',pages:[
  'Morfología de los gatos y los perros.', 'El ciclo, ciclo, ciclo, ciclo.',
  'El vector de Chagas y los mamíferos.', 'Una célula de ARN y VIH.']}
];
const page = {
 nodes:[
  {id:'x',parent:null,title:'Chagas', note:'Ponto inicial',collapsed:true},
  {id:'y',parent:'x',title:'Morfologia',note:'Minha observação'},
  {id:'z',parent:'x',title:'Hospedeiros',forgot:true},
  {id:'q',parent:'z',title:'Vetor',note:'Minha outra observação'}
 ],
 links:[{a:'y',b:'q'}],
 olvidos:[{topic:'z',text:''},{topic:'q',text:'Um detalhe'}]
};

test('a busca preserva o número de página e aproxima palavras do português e do espanhol',()=>{
 for (const [consulta,id,p] of [
  ['Morfologia do barbeiro','a',3],['tecido e sangue','a',3],['hospedeiros definitivos e ovos','a',4],
  ['Como ocorre a resposta imune e quais anticorpos?','a',5],['vetor mamífero','b',3],['HIV RNA','b',4]
 ]) {
  const results = buscar(docs,consulta);
  assert.equal(results[0].id,id,consulta);
  assert.equal(results[0].page,p,consulta);
  assert.ok(results[0].score>0);
 }
 assert.equal(buscar(docs,'ciclo Chagas',1).length,1);
 assert.equal(buscar(docs,'ciclo Chagas',0).length,0);
 assert.deepEqual(buscar(docs,'não como e que'),[]);
 assert.deepEqual(buscar(docs,'palavraInexistente'),[]);
});

test('a letra da hepatite distingue o tema e as siglas em português e espanhol',()=>{
 const doc={id:'c',title:'Guia C.pdf',pages:['Hepatitis A.','Hepatitis B.','VHB.','Hepatitis C.']};
 assert.equal(buscar([doc],'hepatite B')[0].page,2);
 assert.deepEqual(buscar([doc],'HBV').map(r=>r.page),[2,3]);
 const result=prepararRevisao({docs:[doc],page:{nodes:[{id:'r',title:'Hepatite B'}]}});
 assert.deepEqual(result.refs.map(r=>r.page),[2,3]);
});

test('um trecho reúne termos próximos mesmo com uma ocorrência anterior isolada',()=>{
 const text = 'Vinchuca. '+'lago '.repeat(150)+'Vinchuca e sangue. '+'casa '.repeat(150);
 const fixture = {id:'doc',title:'Texto longo.pdf',pages:[text,text]};
 const results = buscar([fixture],'barbeiro e sangue');
 assert.equal(results.length,1);
 assert.match(results[0].snippet,/Vinchuca e sangue/);
 assert.ok(results[0].snippet.length<=460);
 fixture.pages[0]='Outra página.';
 assert.equal(buscar([fixture],'sangue')[0].page,2);
});

test('a revisão inclui ramos fechados, notas, conexões, esqueci e citações de mais de uma página',()=>{
 const {text,refs,truncated}=prepararRevisao({docs,page,explanation:'Lembro da vinchuca.'});
 assert.equal(truncated,false);
 for (const expected of ['Lembro da vinchuca.', 'Ponto inicial','Minha observação','Hospedeiros (esqueci)',
  'Minha outra observação','[2] ↔ [4]','acertos','lacunas','erros','dúvidas','palavras-chave']) {
  assert.ok(text.includes(expected),expected);
 }
 assert.ok(refs.length>1);
 assert.ok(new Set(refs.map(r=>r.id)).size>1);
 for (const r of refs) {
  assert.ok(text.includes(r.title+' · pág. '+r.page+' do PDF'));
  assert.ok(text.includes(r.snippet));
  assert.ok(r.snippet.includes('Chagas'));
 }
});

test('sem fonte relevante, não apresenta trechos sobre outro assunto como confirmação',()=>{
 for (const corpus of [[],[{id:'b',title:'Notas.pdf',pages:['Morfología de los gatos','Ciclo del agua']}]]){
  const {refs,text,truncated}=prepararRevisao({docs:corpus,page});
  assert.deepEqual(refs,[]);
  assert.match(text,/Nenhum trecho relevante/);
  assert.match(text,/não confirmado/);
  assert.equal(truncated,false);
 }
});

test('o orçamento preserva referências e a indicação de esquecimento mesmo com notas e tentativa longas',()=>{
 const loaded=structuredClone(page);
 loaded.nodes[0].note='Anotação '.repeat(2000);
 const {refs,text,truncated}=prepararRevisao({docs,page:loaded,explanation:'Tentativa '.repeat(2000)});
 assert.equal(truncated,true);
 assert.ok(text.length<=19200);
 assert.ok(text.includes('Hospedeiros (esqueci)'));
 assert.ok(text.includes('Anotação'));
 assert.ok(text.includes('Tentativa'));
 assert.ok(refs.length>0);
 for (const r of refs) assert.ok(text.includes(r.snippet));
});

test('o leitor de fontes aceita links do acervo e rejeita outros destinos',()=>{
 const file='abc123456789.pdf',address=PRIVATE+'/'+file+'?v=abc123456789';
 assert.equal(paginaPrivada(file,'id'),PRIVATE+'/'+file);
 assert.equal(paginaPrivada(address,'id'),address);
 const reader=PRIVATE+'/ler.html?id=apuntes-2&v=123456789abc';
 assert.equal(paginaPrivada(reader,'apuntes-2'),reader);
 assert.equal(paginaPrivada(reader,'outro'),'');
 for(const bad of ['https://example.org/'+file,PRIVATE+'.example.org/'+file,'javascript:alert(1)','//example.org/'+file,'/outra-rota']){
  assert.equal(paginaPrivada(bad,'id'),'');
 }
});
test('a conferência imediata aceita sinônimos e não dá nota para uma tentativa vazia',()=>{
 const p={nodes:[{title:'Tema'},{title:'Barbeiro'},{title:'Vetor'},{title:'Ciclo biológico'}]};
 assert.deepEqual(palavrasPendentes(p,''),[]);
 assert.deepEqual(palavrasPendentes(p,'A vinchuca é o vector.'),['Ciclo biológico']);
});

test('Guardar na Memória não declara esquecimento na mensagem de revisão',()=>{
 const {text}=prepararRevisao({page:{...page,olvidos:[]}});
 assert.ok(text.includes('Hospedeiros (ponto de memória)'));
 assert.ok(!text.includes('Hospedeiros (esqueci)'));
 const withBoth=prepararRevisao({page}).text;
 assert.ok(withBoth.includes('Hospedeiros (ponto de memória)'));
 assert.ok(withBoth.includes('Olvidos\n[3] Hospedeiros (esqueci)\n[4] Um detalhe (esqueci)'));
 assert.ok(!withBoth.includes('Vetor (esqueci)'));
});
