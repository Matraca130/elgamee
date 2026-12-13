import test from 'node:test';
import assert from 'node:assert/strict';
import {entradas} from '../dist/mapa-curso-indice.js';
import {identificar,vincular} from '../dist/mapa-fontes-curso.js';
import {prepararRevisao} from '../dist/mapa-revisao.js';
import {pistas} from '../dist/mapa-guia-pdf.js';

test('cada tema da cursada tem capítulo próprio no guia',()=>{
 for(const {titulo,guia} of entradas.values()){
  const [ini,fim]=guia.split('–').map(Number);
  const tema=identificar(titulo);
  assert.equal(tema.titulo,titulo);
  for(const bloco of tema.faixas.get('gp-cursada').split(',')){
   const [a,b=a]=bloco.split('-').map(Number);
   assert.ok(a>=ini&&b<=fim&&b>=a,titulo);
  }
 }
});
test('reconhece abreviações, ditado e erros sem inventar um subtipo',()=>{
 for(const nome of ['T. cruzi','Trypanosoma cruzi','Tripanossoma cruzi','Tripa, não Souma Cruz','Chagas','Trypanossoma cruzi','Doença de Chagas','T. cruzi · cópia']){
  assert.equal(identificar(nome)?.titulo,'Trypanosoma cruzi',nome);
 }
 for(const apelido of ['Tripa','Trypa','Tripanossomíase','Tripanosomiasis'])assert.equal(identificar(apelido).id,'chagas');
 assert.equal(identificar('Tripanossomíase africana'),undefined);
 assert.equal(vincular([{id:'outra',title:'Outro livro',pages:['A tripa.']}],'Tripa').fontes.length,0);
 assert.equal(identificar('Influenza D'),undefined);
 assert.equal(identificar('Hepatite B').titulo,'Hepatitis B');
 assert.equal(identificar('HIV').titulo,'VIH');
});
test('trocar o centro separa capítulos do mesmo PDF e mantém a numeração física',()=>{
 const pages=Array(299).fill('');
 pages[266]='Trypanosoma cruzi';pages[269]='Diagnóstico';pages[276]='Toxoplasma gondii. Diagnóstico';
 const docs=[{id:'gp-cursada',title:'Guia',pages}];
 const a=vincular(docs,'Tripa não Souma Cruz'),b=vincular(docs,'T. gondii');
 assert.deepEqual(pistas(a.fontes,'diagnóstico',a.titulo).map(x=>x.page),[270]);
 assert.deepEqual(pistas(b.fontes,'diagnóstico',b.titulo).map(x=>x.page),[277]);
 const page={nodes:[{id:'centro',title:'Tripa não Souma Cruz'}]};
 const r=prepararRevisao({docs:a.fontes,page,tema:a.titulo});
 assert.equal(r.refs[0].page,267);
 assert.ok(r.text.includes(page.nodes[0].title));
 assert.ok(pages[276]);
});
test('PDF novo entra pelo título ou pelo conteúdo, sem misturar temas desconhecidos',()=>{
 const docs=[{id:'a',title:'Chagas',pages:['Texto de introdução']},{id:'b',title:'Aulas',pages:['Outro tema','T. cruzi']},
 {id:'c',title:'Aula de astronomia',pages:['Estrelas']}];
 assert.deepEqual(vincular(docs,'Trypanosoma cruzi').fontes.map(d=>d.id),['a','b']);
 assert.equal(vincular(docs,'T. cruzi').fontes[1].pages[0],undefined);
 assert.deepEqual(vincular(docs,'Astronomia').fontes.map(d=>d.id),['c']);
 assert.deepEqual(vincular(docs,'Assunto novo').fontes,[]);
});
test('o guia reconhece palavras correspondentes do PDF em espanhol',()=>{
 const docs=[{id:'a',title:'Apunte',pages:['Transmisión vertical.', 'Transmisión vectorial.']}];
 assert.equal(pistas(docs,'transmissão','Chagas').length,2);
 assert.deepEqual(pistas(docs,'transmissão ausente','Chagas'),[]);
});
test('os títulos de unidades mantêm o grupo e o livro corretos',()=>{
 for(const [nome,livro] of [['Vírus','study-virus'],['Parasitos zoonóticos','study-zoonoticos'],['Virus zoonóticos','apunte-zoonoticos'],['Parasitologia','modulo-8-parasitologia'],['Imunoprofilaxia','modulo-8-inmunoprofilaxis']]){
  assert.ok(identificar(nome).faixas.has(livro),nome);
 }
 assert.equal(identificar('Zoonóticos'),undefined);
});
