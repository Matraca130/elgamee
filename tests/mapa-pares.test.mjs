import test from 'node:test';
import assert from 'node:assert/strict';
import {page,makeNode,readBook,removeBranch,uid} from '../dist/mapa-modelo.js';
import {pares,vincular,soltar,limpiarPares,paresValidos} from '../dist/mapa-pares.js';
import {coordinar,puntosVisibles} from '../dist/mapa-puntos.js';
import {createMapSync} from '../dist/mapa-sync.js';

const nota=(id,side,topic=null)=>({id,side,topic,text:'Texto '+id,w:100,h:0,image:''});
const marca=n=>({id:n.id,flag:true,side:n.memorySide,title:n.title});
const livro=p=>readBook({v:1,current:p.id,pages:[p]});

test('Duas colunas usam o ID mesmo com títulos iguais, reordenação e listas reunidas',()=>{
 const p=page('Mapa'),a=nota('a',0),b=nota('b',0),x=nota('x',1),y=nota('y',1);
 b.text=a.text;
 p.memory=[a,b,x,y];
 assert.equal(pares(p.memory).size,0);
 assert.equal(vincular(p,x,b),true);
 assert.equal(vincular(p,a,y),true);
 assert.equal(x.pair,b.id);
 p.memory.reverse();
 const [q]=livro(p).pages;
 assert.equal(q.memoryDual,false);
 assert.deepEqual(q.memory,p.memory);
 const links=pares(q.memory);
 assert.equal(links.get('a'),'y');
 assert.equal(links.get('y'),'a');
 assert.equal(links.get('b'),'x');
 assert.equal(links.get('x'),'b');
});

test('O tema comum liga notas antigas apenas se houver uma candidata livre de cada lado',()=>{
 const p=page('Tema'),id=p.nodes[0].id;
 const a=nota('a',0,id),b=nota('b',0,id),x=nota('x',1,id),y=nota('y',1,id);
 p.memory=[a,b,x,y];
 assert.equal(pares([a,x]).get('x'),'a');
 assert.equal(pares([a,b,x]).size,0);
 assert.equal(pares([a,x,y]).size,0);
 assert.equal(pares(p.memory).size,0);
 assert.equal(vincular(p,b,x),true);
 const ligacoes=pares(p.memory);
 assert.equal(ligacoes.get('x'),'b');
 assert.equal(ligacoes.get('y'),'a');
 assert.ok(!Object.hasOwn(y,'pair'));
 assert.equal(vincular(p,a,b),false);
 assert.equal(vincular(p,x,y),false);
 assert.equal(x.pair,'b');
});

test('Trocar de par desfaz os dois vínculos anteriores e conserva os tópicos e textos',()=>{
 const p=page('Tema'),ramo=makeNode(p,p.nodes[0],'Ramo');
 const a=nota('a',0,p.nodes[0].id),b=nota('b',0),x=nota('x',1,ramo.id),y=nota('y',1);
 p.memory=[a,b,x,y];
 const antes=structuredClone(p.memory);
 vincular(p,a,y);
 vincular(p,b,x);
 vincular(p,x,a);
 assert.equal(pares(p.memory).size,2);
 assert.equal(x.pair,'a');
 assert.ok(!Object.hasOwn(y,'pair'));
 soltar(p,a.id);
 assert.deepEqual(p.memory,antes);
});

test('Uma bandeira de qualquer lado aceita uma nota e a exclusão do ramo mantém o texto',()=>{
 for(const side of [0,1]){
  const p=page('Tema'),ramo=makeNode(p,p.nodes[0],'Ramo','',{forgot:true,memorySide:side});
  const n=nota('nota',1-side);
  p.memory=[n];
  assert.equal(vincular(p,marca(ramo),n),true);
  assert.equal(n.pair,ramo.id);
  const q=livro(p).pages[0];
  assert.equal(pares([marca(q.nodes[1]),...q.memory]).get(n.id),ramo.id);
  removeBranch(q,ramo.id);
  assert.deepEqual(q.memory,[nota('nota',1-side)]);
 }
});

test('Desmarcar, mudar de lado ou remover o outro item não deixa vínculos órfãos',()=>{
 for(const acao of ['desmarcar','mover','apagar']){
  const p=page('Tema'),n=p.nodes[0],a=nota('a',0),x=nota('x',1);
  n.forgot=true;
  p.memory=[a,x];
  vincular(p,x,acao==='apagar'?a:marca(n));
  if(acao==='desmarcar')n.forgot=false;
  if(acao==='mover')n.memorySide=1;
  if(acao==='apagar')p.memory.shift();
  assert.equal(paresValidos(p),false);
  assert.equal(limpiarPares(p),1);
  assert.equal(paresValidos(p),true);
  assert.deepEqual(x,nota('x',1));
  assert.equal(limpiarPares(p),0);
 }
});

test('A importação rejeita referências externas, repetidas e do mesmo lado sem perder notas',()=>{
 const p=page('Tema'),outro=page('Outro');
 outro.memory=[nota('externa',0)];
 const a=nota('a',0),x=nota('x',1),y=nota('y',1),z=nota('z',1),w=nota('w',1);
 p.memory=[x,y,z,w,a];
 x.pair=y.pair=a.id;
 z.pair='externa';
 w.pair=z.id;
 const [q]=readBook({v:1,current:p.id,pages:[p,outro]}).pages;
 assert.deepEqual(q.memory,[x,nota('y',1),nota('z',1),nota('w',1),a]);
 assert.equal(paresValidos(q),true);
});

test('Vincular enquanto outro dispositivo desmarca o tópico mantém as duas versões',async t=>{
 const p=page('Tema');
 p.nodes[0].forgot=true;
 p.memory=[nota('ponto',1)];
 let local=livro(p),remoto=structuredClone(local),revision=1;
 const anterior=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 t.after(()=>anterior?Object.defineProperty(globalThis,'localStorage',anterior):delete globalThis.localStorage);
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:()=>null,setItem:()=>{}}});
 const sync=createMapSync({getBook:()=>local,setBook:b=>{local=b},uid,readBook,hadLocal:true,
  initialBook:JSON.stringify(local),status:()=>{},notice:()=>{},
  fetchImpl:async (_,options)=>{
   if(options.method!=='PUT')return Response.json({userId:'estudo',revision,book:remoto});
   remoto=JSON.parse(options.body).book;
   return Response.json({revision:++revision});
  }});
 t.after(()=>sync.stop());
 await sync.syncNow();
 assert.equal(sync.status(),'account');
 const editada=local.pages[0];
 vincular(editada,editada.memory[0],marca(editada.nodes[0]));
 remoto.pages[0].nodes[0].forgot=false;
 revision++;
 await sync.syncNow();
 assert.equal(sync.status(),'account');
 assert.equal(remoto.pages.length,2);
 assert.ok(remoto.pages.every(paresValidos));
 assert.equal(remoto.pages.find(q=>q.nodes[0].forgot).memory[0].pair,p.nodes[0].id);
 assert.ok(!Object.hasOwn(remoto.pages.find(q=>!q.nodes[0].forgot).memory[0],'pair'));
 assert.deepEqual(readBook(remoto),readBook(local));
});

test('Solo el punto aparece en el mapa. Sigue la explicación al cambiar de tema y se oculta al repasar',()=>{
 const p=page('Repaso'),centro=p.nodes[0],tema=makeNode(p,centro,'Tema');
 const a=nota('explicacion',0),b=nota('punto',1),c=nota('suelto',1);
 p.memory=[b,c,a];
 const ver=ocultos=>puntosVisibles(p.memory,centro.id,ocultos);
 assert.equal(ver().size,0);
 vincular(p,a,b);
 assert.deepEqual(coordinar(p.memory,centro.id).lineas,[[a,b],[undefined,c]]);
 assert.equal(ver().get(centro.id)[0].titulo,b.text);
 a.topic=tema.id;
 b.text='Nuevo punto';
 assert.equal(ver().has(centro.id),false);
 assert.deepEqual(ver().get(tema.id).map(r=>r.titulo),['Nuevo punto']);
 assert.equal(ver(new Set([b.id])).size,0);
 assert.equal(p.nodes.length,2);
 assert.equal(tema.forgot,undefined);
 assert.equal(p.olvidos,undefined);
 soltar(p,a.id);
 assert.equal(ver().size,0);
});

test('Varias notas de la derecha pueden compartir un mismo tema sin modificar las anteriores',()=>{
 const p=page('Repaso'),id=p.nodes[0].id;
 const a=nota('a',0,id),b=nota('b',1,id),c=nota('c',1,id);
 const rows=[a,b,c],antes=structuredClone(rows);
 assert.deepEqual(puntosVisibles(rows,id).get(id).map(r=>r.id),['b','c']);
 assert.deepEqual(rows,antes);
 b.text='   ';
 assert.deepEqual(puntosVisibles(rows,id).get(id).map(r=>r.id),['c']);
 c.topic=null;
 assert.equal(puntosVisibles(rows,id).size,0);
});
