import test from 'node:test';
import assert from 'node:assert/strict';
import {createMapSync} from '../dist/mapa-sync.js';
import {vincularCorreccion} from '../dist/mapa-errores.js';
import {page,makeNode,readBook,removeBranch,setOlvido,tieneOlvido,uid} from '../dist/mapa-modelo.js';

// Dois editores partem da mesma revisão. O segundo já gravou no servidor
// quando o primeiro tenta enviar. Uma leitura a mais verifica a convergência.
async function editores(t,iniciar=()=>{}){
 const p=page('Mapa');
 makeNode(p,p.nodes[0],'Ramo');
 iniciar(p);
 let livro=readBook({v:1,current:p.id,pages:[p]}),remoto=structuredClone(livro);
 let revision=1,meta;
 const notices=[];
 for(const key of ['fetch','localStorage']){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  t.after(()=>old?Object.defineProperty(globalThis,key,old):delete globalThis[key]);
 }
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  getItem:()=>meta,setItem:(_,text)=>{meta=text}
 }});
 globalThis.fetch=async (_,options)=>{
  if(options.method!=='PUT')return Response.json({book:remoto,revision,userId:'estudo'});
  const data=JSON.parse(options.body);
  if(data.revision!==revision)return new Response(null,{status:409});
  remoto=data.book;
  return Response.json({revision:++revision});
 };
 const sync=createMapSync({getBook:()=>livro,setBook:v=>{livro=v},readBook,uid,
  hadLocal:true,initialBook:JSON.stringify(livro),notice:m=>notices.push(m),status:()=>{}});
 await sync.syncNow();
 assert.equal(sync.status(),'account');
 return {a:livro.pages[0],b:remoto.pages[0],notices,get meta(){return meta},
  async combinar(){
   revision++;
   await sync.syncNow();
   assert.equal(sync.status(),'account');
   const version=revision;
   await sync.syncNow();
   assert.equal(sync.status(),'account');
   assert.equal(revision,version);
   assert.deepEqual(readBook(livro),readBook(remoto));
   return livro.pages;
  }};
}

test('A correção acompanha a palavra que foi unificada ao sincronizar',async t=>{
 const {a,b,combinar,notices}=await editores(t);
 const x=makeNode(a,a.nodes[0],'Resposta'),y=makeNode(b,b.nodes[0],'Resposta');
 vincularCorreccion(a.nodes[1],x);
 b.nodes[1].dx=65;
 const pages=await combinar();
 assert.equal(pages.length,1);
 const {nodes}=pages[0];
 assert.equal(nodes.length,3);
 assert.equal(nodes[1].correccionId,y.id);
 assert.equal(nodes[1].title,'Resposta');
 assert.equal(nodes[1].errorInicial.title,'Ramo');
 assert.equal(nodes[1].dx,65);
 assert.deepEqual(notices,[]);
});

test('Ligar a correção a um destino excluído no outro aparelho preserva ambas as versões',async t=>{
 const {a,b,combinar}=await editores(t,p=>makeNode(p,p.nodes[0],'Resposta'));
 vincularCorreccion(a.nodes[1],a.nodes[2]);
 removeBranch(b,b.nodes[2].id);
 const pages=await combinar();
 assert.equal(pages.length,2);
 assert.equal(pages[0].nodes[1].title,'Ramo');
 assert.equal(pages[1].nodes[1].correccionId,pages[1].nodes[2].id);
});

test('Marcas de olvido combinam com a memória, o texto e a conclusão do mesmo ramo',async t=>{
 const edit=await editores(t),{a,b}=edit;
 setOlvido(a,a.nodes[1],true);
 setOlvido(a,a.nodes[1],true,'Meu detalhe privado');
 b.nodes[1].forgot=true;
 b.nodes[1].completo=true;
 b.nodes[1].title='Renomeado';
 b.memory.push({id:uid(),text:'Minha anotação',topic:b.nodes[1].id});
 b.explanation='Minha explicação';
 const pages=await edit.combinar();
 assert.equal(pages.length,1);
 const [q]=pages;
 assert.deepEqual(q.olvidos,a.olvidos);
 assert.ok(q.nodes[1].forgot&&q.nodes[1].completo);
 assert.equal(q.nodes[1].title,'Renomeado');
 assert.equal(q.memory[0].text,'Minha anotação');
 assert.equal(q.explanation,b.explanation);
 assert.doesNotMatch(edit.meta,/meu detalhe privado|minha anotação|minha explicação/i);
 assert.deepEqual(edit.notices,[]);
});

test('Cada dispositivo pode resolver um ponto e criar detalhes sem reativar os resolvidos',async t=>{
 const {a,b,combinar}=await editores(t,p=>{
  setOlvido(p,p.nodes[1],true);
  setOlvido(p,p.nodes[1],true,'Antigo');
 });
 setOlvido(a,a.nodes[1],false);
 setOlvido(b,b.nodes[1],false,'Antigo');
 setOlvido(a,a.nodes[1],true,'Lembrar  isto');
 setOlvido(b,b.nodes[1],true,'LEMBRAR isto');
 setOlvido(a,a.nodes[0],true,'Lembrar isto');
 setOlvido(b,b.nodes[1],true,'Mais um');
 const pages=await combinar();
 assert.equal(pages.length,1);
 const [q]=pages;
 assert.equal(q.olvidos.length,3);
 assert.ok(tieneOlvido(q,q.nodes[1],'Mais um'));
 for(const n of q.nodes)assert.ok(tieneOlvido(q,n,'Lembrar isto'));
});

test('Resolver o último olvido e editar uma anotação preserva só a anotação',async t=>{
 const {a,b,combinar}=await editores(t,p=>setOlvido(p,p.nodes[1],true));
 a.nodes[1].note='Texto';
 setOlvido(b,b.nodes[1],false);
 const pages=await combinar();
 assert.equal(pages.length,1);
 assert.equal(pages[0].nodes[1].note,'Texto');
 assert.ok(!Object.hasOwn(pages[0],'olvidos'));
});

test('Novos subtópicos iguais reúnem as marcas pelo ID que ficou no mapa',async t=>{
 const {a,b,combinar}=await editores(t);
 const x=makeNode(a,a.nodes[1],'Detalhe'),y=makeNode(b,b.nodes[1],'Detalhe');
 setOlvido(a,x,true);
 setOlvido(b,y,true,'Pista');
 const pages=await combinar();
 assert.equal(pages.length,1);
 const [q]=pages;
 assert.equal(q.nodes.length,3);
 assert.equal(q.nodes[2].id,y.id);
 assert.ok(tieneOlvido(q,y)&&tieneOlvido(q,y,'Pista'));
});

test('Uma exclusão simultânea ou dois alvos idênticos preservam ambas as versões',async t=>{
 for(const caso of ['exclusão','homônimos','pais homônimos'])await t.test(caso,async t=>{
  const {a,b,combinar,notices}=await editores(t);
  if(caso==='exclusão'){
   setOlvido(a,a.nodes[1],true);
   removeBranch(b,b.nodes[1].id);
  }else{
   const ponto=makeNode(a,a.nodes[1],'Detalhe');
   setOlvido(a,caso==='homônimos'?ponto:makeNode(a,ponto,'Filho'),true);
   makeNode(b,b.nodes[1],'Detalhe');
   makeNode(b,b.nodes[1],'Detalhe');
  }
  const pages=await combinar();
  assert.equal(pages.length,2);
  assert.equal(notices.length,1);
  assert.deepEqual(pages[1].olvidos,a.olvidos);
  assert.equal(pages[0].olvidos,undefined);
 });
});
