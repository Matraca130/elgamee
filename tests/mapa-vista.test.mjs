import assert from 'node:assert/strict';
import test from 'node:test';
import {layout,makeNode,page,rootOf} from '../dist/mapa-modelo.js';
import {anchorBranch,areaDoRascunho,revealWord} from '../dist/mapa-vista.js';

test('ao inserir em uma árvore ampliada e deslocada, o pai fica no mesmo ponto da tela',()=>{
 const p=page('Página'),branch=makeNode(p,rootOf(p),'Primeiro');
 const parent=makeNode(p,branch,'Palavra');
 const position=()=>layout(p,new Map(p.nodes.map(n=>[n.id,{w:180,h:54}])),true).map.get(parent.id);
 const screen=(view,q)=>[view.x+view.z*q.x,view.y+view.z*q.y];
 const start={x:871,y:396,z:1.55},before=position();
 let view=start,prior=before;
 for(const title of ['Um','Dois','Três']){
  makeNode(p,parent,title);
  const next=position();
  view=anchorBranch(view,prior,next);
  const [x,y]=screen(view,next),[sx,sy]=screen(start,before);
  assert.ok(Math.hypot(x-sx,y-sy)<0.01);
  assert.equal(view.z,start.z);
  prior=next;
 }
 assert.notEqual(prior.y,before.y);
});

test('a vista só acompanha uma palavra se faltar espaço na borda',()=>{
 const area={left:20,top:80,right:680,bottom:500},view={x:355,y:250,z:1.8};
 const card={left:20,top:190,right:210,bottom:260};
 assert.deepEqual(revealWord(view,card,area),view);
 assert.deepEqual(revealWord(view,{...card,left:-31},area),{...view,x:406});
 assert.deepEqual(revealWord(view,{left:600,right:781,top:452,bottom:525},area),{...view,x:254,y:225});
});

test('o cursor fica no novo ramo e só se desloca o necessário para liberar a borda',()=>{
 const area={left:12,top:65,right:378,bottom:390},view={x:20,y:25,z:.5};
 const label={left:150,right:210,top:152,bottom:166,width:60,height:14};
 const rect=areaDoRascunho(label,area);
 assert.equal((rect.left+rect.right)/2,180);
 assert.equal((rect.top+rect.bottom)/2,159);
 assert.deepEqual(revealWord(view,rect,area),view);
 const edge=areaDoRascunho({...label,left:297,right:357},area);
 const next=revealWord(view,edge,area);
 assert.equal(next.z,view.z);
 assert.equal(edge.right+next.x-view.x,area.right);
 assert.equal(next.y,view.y);
});

test('huevo mantém espaço entre o botão da bifurcação e os pontos de corticado e descorticado',()=>{
 for(const compact of [false,true])for(const side of [-1,1]){
  const p=page('Ascaris');
  const topic=makeNode(p,rootOf(p),'Morfología','',{side});
  const egg=makeNode(p,topic,'huevo');
  const kids=['corticado','descorticado'].map(title=>makeNode(p,egg,title));
  const sizes=new Map(p.nodes.map(n=>[n.id,{w:n===egg?50:180,h:48}]));
  const g=layout(p,sizes,compact),q=g.map.get(egg.id);
  const fork=q.x+side*(q.w/2+29);
  const [a,b]=kids.map(n=>g.map.get(n.id));
  assert.ok(a.y<q.y&&b.y>q.y);
  for(const child of [a,b]){
   const dot=child.x-side*(child.w/2+(compact?10:12));
   assert.ok((dot-fork)*side>=28);
  }
  egg.collapsed=true;
  const folded=layout(p,sizes,compact);
  assert.equal(folded.map.get(egg.id).x,q.x);
  assert.equal(folded.visible.length,3);
 }
});
