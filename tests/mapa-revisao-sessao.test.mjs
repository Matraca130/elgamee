import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,connect,removeBranch,setOlvido,readBook} from '../dist/mapa-modelo.js';
import {agregarEtapas,conectarEtapas} from '../dist/mapa-ciclo-modelo.js';
import {criarSessao,itensDaFicha,aplicarSugestao} from '../dist/mapa-revisao-sessao.js';

const livro=(...pages)=>({v:1,pages,current:pages[0].id});
function aba(){
 const dados=new Map();
 return {getItem:k=>dados.get(k)??null,setItem:(k,v)=>dados.set(k,v),removeItem:k=>dados.delete(k),
  salvo:()=>Array.from(dados.values()).join('')};
}
function exemplo(){
 const p=page('Ascaris'),raiz=rootOf(p);
 const ciclo=makeNode(p,raiz,'Ciclo'),morfologia=makeNode(p,raiz,'Morfologia');
 const ovo=makeNode(p,morfologia,'Ovo','Anotação antiga');
 p.memory.push({id:'livre',text:'Do meu caderno',topic:null});
 p.explanation='Explicação antiga';
 return {p,raiz,ciclo,morfologia,ovo,book:livro(p,page('Outra ficha'))};
}

test('considera apenas textos da sessão e remove reversões, rascunhos e tópicos excluídos',()=>{
 const {book,p,ovo}=exemplo(),s=criarSessao(book,null);
 assert.deepEqual(s.itens(book),[]);
 Object.assign(ovo,{dx:23,dy:-18,collapsed:true,completo:true,pulse:true,forgot:true,route:{style:'z'},image:'imagem privada'});
 p.memory.push({id:'rascunho',text:'  ',topic:ovo.id,image:'outra imagem'});
 setOlvido(p,ovo,true,'Nunca enviar');
 p.study={session:{at:123}};
 book.current=book.pages[1].id;
 s.registrar(book);
 assert.deepEqual(s.itens(book),[]);
 const antigo=ovo.note;
 ovo.note='Anotação nova';
 const novo=makeNode(p,ovo,'Subtema');
 s.registrar(book);
 assert.deepEqual(s.itens(book).map(i=>i.texto),['Anotação nova','Subtema']);
 ovo.note='Última versão';
 s.registrar(book);
 assert.deepEqual(s.itens(book).map(i=>i.texto),['Última versão','Subtema']);
 assert.equal(s.itens(book)[0].caminho,'Ascaris › Morfologia › Ovo');
 ovo.note=antigo;
 removeBranch(p,novo.id);
 s.registrar(book);
 assert.deepEqual(s.itens(book),[]);
});

test('reabrir a aba conserva assinaturas sem os textos e mantém a origem para desfazer',()=>{
 const {book,p,ovo}=exemplo(),storage=aba();
 const a=criarSessao(book,storage);
 ovo.note='Mensagem particular';
 p.memory[0].text='Rascunho privado';
 a.registrar(book);
 assert.ok(storage.salvo().length);
 assert.doesNotMatch(storage.salvo(),/Ascaris|Ovo|Mensagem|Rascunho|antiga|caderno|livre/);
 const copia=readBook(structuredClone(book)),b=criarSessao(copia,storage);
 assert.deepEqual(b.itens(copia),a.itens(book));
 assert.deepEqual(criarSessao(copia,aba()).itens(copia),[]);
 copia.pages[0].nodes.at(-1).note='Anotação antiga';
 b.registrar(copia);
 assert.deepEqual(b.itens(copia).map(i=>i.texto),['Rascunho privado']);
 b.reiniciar(copia);
 assert.equal(storage.salvo(),'');
 assert.deepEqual(criarSessao(copia,storage).itens(copia),[]);
 copia.pages[0].memory[0].text='Do meu caderno';
 b.registrar(copia);
 assert.equal(b.itens(copia).length,1);
});

test('sincronização não importa edições remotas nem perde alterações locais ainda presentes',()=>{
 const {book,p,ovo}=exemplo(),storage=aba(),s=criarSessao(book,storage);
 ovo.title='Título local';
 p.explanation='Explicação local';
 s.registrar(book);
 const outro=structuredClone(book);
 outro.pages[0].explanation='Versão da conta';
 outro.pages[0].nodes.at(-1).note='Outra anotação da conta';
 outro.pages.push(page('Mais um mapa já existente'));
 s.receber(outro);
 s.registrar(outro);
 assert.deepEqual(s.itens(outro).map(i=>i.texto),['Título local']);
 outro.pages[0].explanation='Escrevi aqui';
 s.registrar(outro);
 assert.deepEqual(s.itens(outro).map(i=>i.texto),['Título local','Escrevi aqui']);
 outro.pages[0].explanation='Versão da conta';
 s.registrar(outro);
 assert.deepEqual(s.itens(outro).map(i=>i.texto),['Título local']);
 outro.pages[0].nodes.at(-1).title='Edição de outra aba';
 assert.deepEqual(criarSessao(outro,storage).itens(outro),[]);
});

test('ficha completa inclui memória, notas, relações e ciclo sem repetir títulos, imagens ou Olvidos',()=>{
 const {p,morfologia,ciclo,ovo}=exemplo();
 const [a,b,c]=agregarEtapas(p,ciclo,[
  {titulo:'Primeira',lugar:'Local informado',hospedador:'Hospedeiro informado',infectante:true,texto:'Mudança'},
  {titulo:'Segunda',diagnostica:true},{titulo:'Terceira'}
 ]);
 p.memory.push({id:'outra',text:'Lembrete',topic:ovo.id,image:'Imagem privada'});
 setOlvido(p,ovo,true,'Olvido privado');
 connect(p,ciclo.id,morfologia.id);
 const antes=structuredClone(p),itens=itensDaFicha(p);
 assert.deepEqual(p,antes);
 assert.equal(new Set(itens.map(i=>i.id)).size,itens.length);
 for(const i of itens){
  assert.equal(i.pagina,p.id);
  assert.ok(p.nodes.some(n=>n.id===i.no));
  for(const k of ['id','pagina','no','rotulo','campo','caminho','texto'])assert.ok(typeof i[k]==='string'&&i[k]);
  assert.ok([0,120,16000].includes(i.limite));
 }
 assert.doesNotMatch(JSON.stringify(itens),/Imagem privada|Olvido privado|Outra ficha/);
 assert.equal(itens.filter(i=>i.texto==='Primeira').length,1);
 assert.match(itens.find(i=>i.no===a&&i.campo==='lugar').caminho,/Ciclo.*Etapa 1.*infectante.*Primeira/);
 assert.match(itens.find(i=>i.no===b&&i.campo==='titulo').caminho,/diagnóstica/);
 assert.match(itens.find(i=>i.campo==='seta').caminho,/Primeira.*→.*Segunda/);
 assert.match(itens.find(i=>i.campo==='trajeto').texto,/Segunda.*→.*Terceira/);
 assert.equal(itens.filter(i=>i.campo==='memoria').length,2);
 assert.equal(itens.find(i=>i.texto==='Lembrete').no,ovo.id);
 assert.deepEqual(itens.filter(i=>i.limite===0).map(i=>i.campo),['trajeto','conexao']);
 assert.ok(itens.some(i=>i.no===c));
});

test('mudança de pai, vínculo, ordem, marca de etapa e texto de seta alteram o contexto certo',()=>{
 const {book,p,morfologia,ciclo,ovo}=exemplo();
 const [a,b]=agregarEtapas(p,ciclo,[{titulo:'A'},{titulo:'B'}]);
 const s=criarSessao(book,null);
 ovo.parent=ciclo.id;
 connect(p,ciclo.id,morfologia.id);
 ciclo.ciclo.etapas[0].infectante=true;
 s.registrar(book);
 const itens=s.itens(book);
 assert.deepEqual(itens.map(i=>i.campo),['titulo','titulo','conexao']);
 assert.match(itens[0].caminho,/Ciclo.*Ovo/);
 assert.match(itens[1].caminho,/infectante/);
 s.reiniciar(book);
 p.links[0].route={style:'straight'};
 s.registrar(book);
 assert.deepEqual(s.itens(book),[]);
 conectarEtapas(ciclo,a,b,'Transição');
 s.registrar(book);
 assert.deepEqual(s.itens(book).map(i=>i.texto),['Transição']);
 ciclo.ciclo.etapas.reverse();
 s.registrar(book);
 assert.deepEqual(s.itens(book).map(i=>i.campo).sort(),['seta','titulo','titulo']);
});

test('cada correção substitui só o campo revisado, inclusive após corrigir o título de um ancestral',()=>{
 const {book,p,ovo,ciclo}=exemplo();
 agregarEtapas(p,ciclo,[{titulo:'A',lugar:'Solo',hospedador:'Animal',texto:'Eclosão'},{titulo:'B'}]);
 p.memory[0].topic=ovo.id;
 const itens=itensDaFicha(p),esperado=structuredClone(book);
 for(const [campo,no,aplicar] of [
  ['titulo',rootOf(p).id,q=>q.nodes[0].title='Novo'],
  ['titulo',ovo.id,q=>q.nodes[3].title='Novo'],
  ['nota',ovo.id,q=>q.nodes[3].note='Novo'],
  ['memoria',ovo.id,q=>q.memory[0].text='Novo'],
  ['explicacao',rootOf(p).id,q=>q.explanation='Novo'],
  ['lugar',null,q=>q.nodes[1].ciclo.etapas[0].lugar='Novo'],
  ['hospedeiro',null,q=>q.nodes[1].ciclo.etapas[0].hospedador='Novo'],
  ['seta',null,q=>q.nodes[1].ciclo.enlaces[0].texto='Novo']
 ]){
  const item=itens.find(i=>i.campo===campo&&(!no||i.no===no));
  assert.equal(aplicarSugestao(book,structuredClone(item),'Novo'),true);
  if(campo==='titulo'||campo==='nota'){
   const n=esperado.pages[0].nodes.find(n=>n.id===no);
   (n.errorInicial??={})[campo==='titulo'?'title':'note']=item.texto;
  }
  aplicar(esperado.pages[0]);
  assert.deepEqual(book,esperado,campo);
  assert.throws(()=>aplicarSugestao(book,item,'Outra alteração'));
 }
 assert.doesNotThrow(()=>readBook(book));
});

test('bloqueia sugestões obsoletas ou inválidas sem modificar o livro',()=>{
 const {book,p,ciclo,ovo,morfologia}=exemplo();
 connect(p,ciclo.id,morfologia.id);
 const itens=itensDaFicha(p),nota=itens.find(i=>i.campo==='nota'),titulo=itens.find(i=>i.campo==='titulo');
 const antes=structuredClone(book);
 for(const item of [null,{...nota,id:'outro'},{...nota,campo:'image'},{...nota,no:'../id'},
  {...nota,pagina:book.pages[1].id},{...nota,texto:'outra nota'},{...nota,limite:20000},itens.find(i=>i.limite===0)]){
  assert.throws(()=>aplicarSugestao(book,item,'Troca'));
 }
 for(const texto of [null,{},'','   ','x'.repeat(121)])assert.throws(()=>aplicarSugestao(book,titulo,texto));
 assert.throws(()=>aplicarSugestao(book,nota,'x'.repeat(16001)));
 assert.equal(aplicarSugestao(book,nota,nota.texto),false);
 assert.deepEqual(book,antes);
 ciclo.title=morfologia.title;
 ovo.parent=ciclo.id;
 assert.throws(()=>aplicarSugestao(book,nota,'Troca'));
 assert.equal(ovo.note,'Anotação antiga');
});

test('o rastreamento funciona sem armazenamento disponível',()=>{
 const {book,ovo}=exemplo();
 const falha=()=>{throw Error('sem espaço')};
 const s=criarSessao(book,{getItem:falha,setItem:falha,removeItem:falha});
 ovo.note='Texto só na memória';
 s.registrar(book);
 assert.equal(s.itens(book)[0].texto,ovo.note);
 s.reiniciar(book);
 assert.deepEqual(s.itens(book),[]);
});
