import test from 'node:test';
import assert from 'node:assert/strict';
import {page,rootOf,makeNode,layout,connect} from '../dist/mapa-modelo.js';
import {routeTargets} from '../dist/mapa-trazos-panel.js';
import {routePath,axes,edgePort} from '../dist/mapa-trazos.js';

function sample(){
 const p=page('Ascaris'),topic=makeNode(p,rootOf(p),'Morfología');
 const egg=makeNode(p,topic,'huevo');
 const children=['corticado','descorticado'].map(t=>makeNode(p,egg,t));
 const sizes=new Map(p.nodes.map(n=>[n.id,{w:n===egg?57:160,h:52}]));
 return {p,egg,topic,children,place:compact=>layout(p,sizes,compact).map};
}
test('Al tocar una línea se edita esa rama. En huevo se pueden elegir las dos juntas',()=>{
 const {p,egg,children}=sample();
 const {options,index}=routeTargets(p,egg,children[1]);
 assert.equal(options[index].items[0],children[1]);
 assert.deepEqual(options[0].items,children);
 assert.ok(options.some(o=>o.title==='Morfología → huevo'));
 connect(p,children[0].id,children[1].id);
 const {options:links,index:at}=routeTargets(p,children[1],p.links[0]);
 assert.equal(links[at].items[0],p.links[0]);
});
test('Las cuatro salidas se respetan sin alterar posiciones ni el orden de las palabras',()=>{
 for(const compact of [true,false])for(const [exit,[dx,dy]] of Object.entries(axes)){
  const {p,place,egg,children,topic}=sample();
  const original=structuredClone(p);
  for(const k of children)k.route={exit,style:'straight'};
  const g=place(compact),q=g.get(egg.id),prev=g.get(topic.id);
  const [a,b]=children.map(n=>g.get(n.id));
  for(const c of [a,b]){
   assert.ok((c.x-q.x)*dx+(c.y-q.y)*dy>0);
   assert.ok(Math.abs(c.x-prev.x)>(c.w+prev.w)/2||Math.abs(c.y-prev.y)>(c.h+prev.h)/2);
  }
  assert.ok(dx?a.y<b.y:a.x<b.x);
  for(const k of children)delete k.route;
  assert.deepEqual(p,original);
 }
});
test('Mover huevo traslada las dos salidas opuestas con sus etiquetas',()=>{
 const {place,egg,children}=sample();
 children[0].route={exit:'top',style:'z'};children[1].route={exit:'bottom',style:'straight'};
 const before=place(false);egg.dx=53;egg.dy=-112;
 const after=place(false);
 for(const n of children){
  const a=before.get(n.id),b=after.get(n.id);
  assert.equal(b.x-a.x,53);assert.equal(b.y-a.y,-112);
 }
 assert.ok(after.get(children[0].id).y<after.get(egg.id).y);
 assert.ok(after.get(children[1].id).y>after.get(egg.id).y);
});
test('Los puertos se apoyan en el borde y cada geometría tiene un trazo propio',()=>{
 const q={x:0,y:0,w:80,h:60};
 for(const [exit,[dx,dy]] of Object.entries(axes)){
  const point=edgePort(q,exit);
  assert.equal(point[0],40*dx);assert.equal(point[1],30*dy);
  const end=[110*dx+15,100*dy+25];
  assert.match(routePath(point,end,exit,'straight'),/^M[^L]+ L/);
  assert.match(routePath(point,end,exit,'curve'),/^M[^C]+ C/);
  const z=routePath(point,end,exit,'z');
  assert.match(z,dx?/H.*V.*H/:/V.*H.*V/);
  assert.ok(!z.includes('NaN'));
 }
});
