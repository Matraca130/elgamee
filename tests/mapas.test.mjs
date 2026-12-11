import test from 'node:test';
import assert from 'node:assert/strict';
import {initial} from '../dist/mapa-exemplos.js';
import {rootOf,readBook,copyPage,copyBranch,removeBranch,layout,connect,outline,makeNode,descendants} from '../dist/mapa-modelo.js';
test('Páginas em branco, estruturas, cópias e ramos não alteram o original',()=>{
 const p=initial().pages[0],orig=structuredClone(p);
 const empty=copyPage(p,'Minha página','empty');
 assert.equal(empty.nodes.length,1);
 const model=copyPage(p,'Outro ciclo','template');
 assert.equal(model.nodes.length,5);
 assert.ok(model.nodes.every(n=>!n.note));
 const entire=copyPage(p,'Minha revisão','all');
 assert.equal(entire.nodes.length,p.nodes.length);
 assert.notEqual(rootOf(entire).id,rootOf(p).id);
 const copied=copyBranch(p,p.nodes[1].id,empty,rootOf(empty));
 assert.equal(descendants(empty,copied.id).size,4);
 copied.title='Só aqui';
 assert.deepEqual(p,orig);
});
test('Ligações sobrevivem à exportação, sem ligar tópicos de páginas diferentes',()=>{
 const book=initial(),[p,b]=book.pages,[r,a,t,u]=p.nodes;
 assert.equal(connect(p,a.id,r.id),false);
 assert.equal(connect(p,t.id,rootOf(b).id),false);
 assert.equal(connect(p,t.id,u.id),'created');
 assert.match(outline(p,a.id),/↔/);
 const copy=readBook(JSON.parse(JSON.stringify(book)));
 assert.deepEqual(copy.pages[0].links,p.links);
 const twin=copyPage(p,'Duplicado','all');
 assert.notDeepEqual(twin.links,p.links);
 assert.match(outline(twin,rootOf(twin).id),/↔/);
 assert.equal(connect(p,u.id,t.id),'removed');
 removeBranch(copy.pages[0],a.id);
 assert.equal(copy.pages[0].links.length,0);
 assert.throws(()=>removeBranch(p,r.id));
});
test('Rejeita importação com ciclo, ids repetidos ou notas malformadas',()=>{
 for(const patch of [p=>p.nodes[1].parent=p.nodes[2].id,p=>p.nodes[2].id=p.nodes[1].id,p=>p.nodes[1].note={}]) {
  const book=initial();patch(book.pages[0]);assert.throws(()=>readBook(book));
 }
});
test('Enquadramento inclui os ramos, sem sobreposição nas três páginas',()=>{
 for(const compact of [false,true])for(const p of initial().pages){
  const sizes=new Map(p.nodes.map(n=>[n.id,!n.parent?{w:compact?350:242,h:compact?80:255}:{w:compact?186:214,h:58}]));
  const {visible,bounds}=layout(p,sizes,compact);
  assert.equal(visible.length,p.nodes.length);
  for(const [idx,a] of visible.entries()){
   assert.ok(a.y-a.h/2>=bounds.top&&a.y+a.h/2<=bounds.bottom);
   for(const b of visible.slice(idx+1)){
    assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.y-b.y)>=(a.h+b.h)/2);
   }
  }
  p.nodes[1].collapsed=true;assert.equal(layout(p,sizes,compact).visible.length,p.nodes.length-3);
 }
});
test('Ramo recolhido se abre ao criar um subtópico',()=>{
 const p=initial().pages[0],n=p.nodes[1];n.collapsed=true;
 const q=makeNode(p,n,'Anotação','Meu resuminho');
 assert.equal(n.collapsed,false);assert.equal(q.color,n.color);
 assert.match(outline(p,n.id),/Meu resuminho/);
});
