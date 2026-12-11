import assert from 'node:assert/strict';
import test from 'node:test';
import {layout,makeNode,page,rootOf} from '../dist/mapa-modelo.js';
import {anchorBranch,editorPosition,revealWord} from '../dist/mapa-vista.js';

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

test('em tela estreita o campo libera o ramo e não salta a cada palavra',()=>{
 const area={left:12,top:65,right:378,bottom:390};
 const branch={left:48,right:240,top:295,bottom:338};
 const input=editorPosition(area,366,84,[branch]);
 assert.ok(input.y+84<branch.top);
 const next={left:125,right:272,top:159,bottom:210};
 assert.deepEqual(editorPosition(area,366,84,[next],input),input);
 assert.ok(editorPosition(area,366,84,[{...next,top:120}],input).y>210);
});
