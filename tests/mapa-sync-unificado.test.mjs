import test from 'node:test';
import assert from 'node:assert/strict';
import {initial} from '../dist/mapa-exemplos.js';
import {fichaNueva,marcar,progreso} from '../dist/mapa-estudio.js';
import {readBook,uid,makeNode,removeBranch} from '../dist/mapa-modelo.js';
import {createMapSync,mergeBooks} from '../dist/mapa-sync.js';
import {freshStudy,startStudy,actStudy} from '../dist/mapa-tempo-modelo.js';

// Cada navegador mantém a própria base de comparação. Só o servidor é comum.
async function dispositivos(t,pagina){
 const server={book:null,revision:0};
 let storage;
 for(const key of ['fetch','localStorage']){
  const original=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>{
   if(original)Object.defineProperty(globalThis,key,original);
   else delete globalThis[key];
  });
 }
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get:()=>storage});
 globalThis.fetch=async (_,options={})=>{
  if(options.method!=='PUT')return Response.json({userId:'aluno',...server});
  const {revision,book}=JSON.parse(options.body);
  if(revision!==server.revision)return new Response(null,{status:409});
  server.book=book;
  return Response.json({revision:++server.revision});
 };
 function dispositivo(book,hadLocal){
  const saved=new Map(),notices=[];
  const local={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,v)};
  storage=local;
  const sync=createMapSync({
   getBook:()=>book,setBook:b=>{book=b},readBook,uid,hadLocal,
   initialBook:JSON.stringify(book),notice:m=>notices.push(m),status:()=>{}
  });
  return {
   get page(){return book.pages[0]},notices,
   async send(){
    storage=local;
    await sync.syncNow();
    assert.equal(sync.status(),'account');
   },
   check(current=server.book.current){assert.deepEqual(readBook(book),{...readBook(server.book),current})}
  };
 }
 const a=dispositivo({v:1,current:pagina.id,pages:[pagina]},true);
 await a.send();
 const b=dispositivo(initial(),false);
 await b.send();
 a.check();b.check();
 return {a,b,async combinar(){
  await a.send();
  await b.send();
  await a.send();
  const revision=server.revision;
  await b.send();
  await a.send();
  // Ambos recebem o mesmo conteúdo. Se B precisou de uma cópia, A
  // continua no original e B retoma exatamente a sua própria edição.
  a.check(pagina.id);b.check(server.book.pages.at(-1).id);
  assert.equal(server.book.current,server.book.pages.at(-1).id);
  assert.equal(server.revision,revision,'Uma nova leitura não deve provocar mais gravações');
  return readBook(server.book).pages;
 }};
}

test('Agrupar e anotar a mesma palavra em paralelo preserva a nova ligação e a nota',async t=>{
 const p=fichaNueva('ascaris-lumbricoides-huevo');
 const grupo=makeNode(p,p.nodes[1],'Huevo');
 const membro=makeNode(p,p.nodes[1],'Corticado');
 const {a,b,combinar}=await dispositivos(t,p);
 const palavra=q=>q.nodes.find(n=>n.id===membro.id);
 Object.assign(palavra(a.page),{parent:grupo.id,agrupado:true});
 palavra(b.page).note='Minha nota';
 const paginas=await combinar();
 assert.equal(paginas.length,1);
 const n=palavra(paginas[0]);
 assert.equal(n.parent,grupo.id);
 assert.equal(n.agrupado,true);
 assert.equal(n.note,'Minha nota');
 assert.deepEqual([...a.notices,...b.notices],[]);
});

test('Dois navegadores com os exemplos intactos mantêm uma página de cada exemplo',()=>{
 const local=readBook(initial()),remote=readBook(initial());
 const {book,conflicts}=mergeBooks({},local,remote,uid);
 assert.equal(conflicts,0);
 assert.equal(book.pages.length,3);
 assert.deepEqual(new Set(book.pages.map(p=>p.avatar)),new Set(['cruzi','gondii','influenza']));
 assert.ok(book.pages.some(p=>p.id===book.current));
});

test('Cronômetro e texto em paralelo ficam na mesma página, com memória e histórico',async t=>{
 const p=fichaNueva('influenza-a');
 p.memory.push({id:uid(),topic:p.nodes[1].id,side:1,text:'Rever amanhã',w:85,h:0,image:''});
 p.memoryDual=true;
 p.study=freshStudy();
 startStudy(p.study,{label:'Primeira sessão'},1000);
 actStudy(p.study,'finish',5000);
 const {a,b,combinar}=await dispositivos(t,p);
 startStudy(a.page.study,{label:'Segunda sessão',mode:'pomo'},6000);
 actStudy(a.page.study,1,8000);
 actStudy(a.page.study,'pause',11000);
 const study=structuredClone(a.page.study);
 b.page.explanation='Minha explicação';
 b.page.memory[0].text='Rever hoje';
 const pages=await combinar();
 assert.equal(pages.length,1);
 const [merged]=pages;
 assert.equal(merged.explanation,'Minha explicação');
 assert.deepEqual(merged.memory,[{...p.memory[0],text:'Rever hoje'}]);
 assert.equal(merged.memoryDual,true);
 assert.deepEqual(merged.study,study);
 assert.deepEqual(merged.study.session.times,[2000,3000,0]);
 assert.deepEqual(merged.study.history[0].times,[4000,0,0]);
});

test('Concluir um tema e anotar outro tema em paralelo preserva as duas mudanças',async t=>{
 const {a,b,combinar}=await dispositivos(t,fichaNueva('influenza-a'));
 marcar(a.page,a.page.nodes[1]);
 b.page.nodes[2].note='Palavra-chave';
 const pages=await combinar();
 assert.equal(pages.length,1);
 assert.equal(pages[0].nodes[1].completo,true);
 assert.equal(pages[0].nodes[2].note,'Palavra-chave');
 assert.equal(progreso(pages[0]).hechos,1);
});

test('Marcas de progresso em ramos diferentes contam uma vez cada na mesma ficha',async t=>{
 const {a,b,combinar}=await dispositivos(t,fichaNueva('influenza-a'));
 marcar(a.page,a.page.nodes[1]);
 marcar(b.page,b.page.nodes[2]);
 const pages=await combinar();
 assert.equal(pages.length,1);
 assert.equal(pages[0].nodes[1].completo,true);
 assert.equal(pages[0].nodes[2].completo,true);
 assert.equal(progreso(pages[0]).hechos,2);
});

test('Duas edições incompatíveis da mesma nota preservam só as duas versões',async t=>{
 const {a,b,combinar}=await dispositivos(t,fichaNueva('influenza-a'));
 a.page.nodes[1].note='Primeira resposta';
 b.page.nodes[1].note='Segunda resposta';
 const pages=await combinar();
 assert.equal(pages.length,2);
 assert.notEqual(pages[0].id,pages[1].id);
 assert.deepEqual(pages.map(p=>p.nodes[1].note).sort(),['Primeira resposta','Segunda resposta']);
 assert.equal(a.notices.length+b.notices.length,1);
});

test('Adições simultâneas por + preservam ramos diferentes e alinham a mesma palavra no mesmo pai',async t=>{
 const {a,b,combinar}=await dispositivos(t,fichaNueva('influenza-a'));
 for(const d of [a,b]){
  const sub=makeNode(d.page,d.page.nodes[1],'Chave');
  makeNode(d.page,sub,d===a?'Um':'Dois');
 }
 makeNode(b.page,b.page.nodes[2],'Chave');
 const pages=await combinar();
 assert.equal(pages.length,1);
 const {nodes}=pages[0],ramos=nodes.filter(n=>n.title==='Chave');
 assert.equal(ramos.length,2);
 const pai=ramos.find(n=>n.parent===nodes[1].id);
 assert.deepEqual(nodes.filter(n=>n.parent===pai.id).map(n=>n.title).sort(),['Dois','Um']);
});

test('Excluir um tema e anotar o mesmo tema em paralelo retém ambas as versões',async t=>{
 const p=fichaNueva('influenza-a');
 p.nodes[0].title='Título'.repeat(20);
 const {a,b,combinar}=await dispositivos(t,p);
 removeBranch(a.page,a.page.nodes[1].id);
 b.page.nodes[1].note='Não perder';
 const pages=await combinar();
 assert.equal(pages.length,2);
 assert.ok(pages.every(q=>q.nodes[0].title===p.nodes[0].title));
 assert.ok(pages.some(q=>q.nodes[1].note==='Não perder'));
 assert.ok(pages.some(q=>q.nodes.length===8));
});

test('Mover Morfología em dois dispositivos conserva a última posição e a sessão na mesma ficha',async t=>{
 const p=fichaNueva('ascaris-lumbricoides-huevo');
 p.study=freshStudy();
 startStudy(p.study,{label:'Revisão'},1000);
 p.nodes[1].note='Minha anotação';
 marcar(p,p.nodes[1]);
 const {a,b,combinar}=await dispositivos(t,p);
 Object.assign(a.page.nodes[1],{dx:16,dy:-27});
 Object.assign(b.page.nodes[1],{dx:-31.5,dy:14.25});
 const esperado=structuredClone(b.page);
 const pages=await combinar();
 assert.deepEqual(pages,[esperado]);
 assert.deepEqual([...a.notices,...b.notices],[]);
});

test('Mover e anotar o mesmo ramo em paralelo conserva o texto, as marcas e os dois deslocamentos',async t=>{
 const p=fichaNueva('ascaris-lumbricoides-huevo');
 p.study=freshStudy();
 startStudy(p.study,{label:'Revisão'},1000);
 const {a,b,combinar}=await dispositivos(t,p);
 const esperado=structuredClone(b.page);
 // Hospedadores se move no primeiro dispositivo e Patogenia no segundo.
 Object.assign(a.page.nodes[3],{dx:45,dy:-35});
 b.page.nodes[3].note='Anotação sobre hospedeiros';
 marcar(b.page,b.page.nodes[3]);
 a.page.nodes[5].note='Rever na próxima aula';
 marcar(a.page,a.page.nodes[5]);
 Object.assign(b.page.nodes[5],{dx:-17,dy:22});
 Object.assign(esperado.nodes[3],{dx:45,dy:-35,note:'Anotação sobre hospedeiros',completo:true});
 Object.assign(esperado.nodes[5],{dx:-17,dy:22,note:'Rever na próxima aula',completo:true});
 const pages=await combinar();
 assert.deepEqual(pages,[esperado]);
 assert.deepEqual([...a.notices,...b.notices],[]);
});
