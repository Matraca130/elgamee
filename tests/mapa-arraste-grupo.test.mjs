import test from 'node:test';
import assert from 'node:assert/strict';
import {arrasteGrupo} from '../dist/mapa-arraste-grupo.js';
import {layout,makeNode,page,readBook,rootOf} from '../dist/mapa-modelo.js';

function quadros(t){
 const fila=new Map();
 let id=0;
 for(const [nome,fn] of Object.entries({
  requestAnimationFrame:fn=>{fila.set(++id,fn);return id},
  cancelAnimationFrame:id=>fila.delete(id)
 })){
  const antes=Object.getOwnPropertyDescriptor(globalThis,nome);
  Object.defineProperty(globalThis,nome,{configurable:true,value:fn});
  t.after(()=>antes?Object.defineProperty(globalThis,nome,antes):delete globalThis[nome]);
 }
 return {fila,avancar(){const f=[...fila.values()];fila.clear();f.forEach(fn=>fn())}};
}

function exemplo(){
 const p=page('Ascaris'),r=rootOf(p),ovo=makeNode(p,r,'Huevo');
 const a=makeNode(p,ovo,'Corticado','',{agrupado:true,dx:-12,dy:6});
 const b=makeNode(p,ovo,'Descorticado','',{agrupado:true});
 const detalhe=makeNode(p,a,'Detalhe','',{dx:-29});
 const outro=makeNode(p,ovo,'Outro');
 const sizes=new Map(p.nodes.map(n=>[n.id,{w:100,h:46,el:{style:{}}}]));
 return {p,ovo,a,b,detalhe,outro,sizes};
}

test('Um quadro move as raízes e os detalhes uma vez sem deslocar irmãos de fora',t=>{
 const {fila,avancar}=quadros(t),{p,a,b,detalhe,outro,sizes}=exemplo();
 const antes=structuredClone(p),graph=layout(p,sizes);
 let desenhos=0;
 const gesto=arrasteGrupo(graph,[a,b,detalhe,a],false,()=>desenhos++);
 for(let i=1;i<=50;i++)gesto.mover(-1.5*i,-i);
 assert.equal(fila.size,1);
 avancar();
 assert.equal(desenhos,1);
 assert.deepEqual(p,antes);
 for(const q of graph.visible){
  const move=[a,b,detalhe].includes(q.n);
  assert.equal(q.el.style.translate,move?'-75px -50px':undefined);
 }
 gesto.mover(-110,-17);
 assert.equal(gesto.soltar(-93.5,-21),true);
 assert.equal(fila.size,0);
 assert.ok(graph.visible.every(q=>!q.el.style.translate));
 assert.deepEqual([a.dx,a.dy,b.dx,b.dy],[-105.5,-15,-93.5,-21]);
 for(const n of [outro,detalhe])assert.deepEqual(n,antes.nodes.find(q=>q.id===n.id));
 const salvo=readBook({v:1,current:p.id,pages:[p]}).pages[0];
 const final=layout(salvo,sizes);
 for(const q of graph.visible){
  const move=[a,b,detalhe].includes(q.n),fim=final.map.get(q.n.id);
  assert.deepEqual([fim.x-q.x,fim.y-q.y],move?[-93.5,-21]:[0,0]);
 }
});

test('Cancelar volta ao ponto inicial, incluindo ramos com saída explícita',t=>{
 const {avancar}=quadros(t),{p,a,b,sizes}=exemplo();
 a.route={exit:'right',style:'z'};
 const graph=layout(p,sizes),antes=structuredClone(p);
 const coords=()=>graph.visible.map(q=>[q.x,q.y]);
 const pos=coords();
 const gesto=arrasteGrupo(graph,[a,b],false,()=>{});
 gesto.mover(44,-82);avancar();
 assert.notDeepEqual(coords(),pos);
 assert.equal(gesto.soltar(0,0),false);
 assert.deepEqual(coords(),pos);
 assert.deepEqual(p,antes);
});

test('Mover uma pasta recolhida leva os filhos ocultos quando ela é reaberta',t=>{
 quadros(t);
 const {p,ovo,a,b,sizes}=exemplo(),antes=layout(p,sizes);
 ovo.collapsed=true;
 const gesto=arrasteGrupo(layout(p,sizes),[ovo],false,()=>assert.fail('quadro pendente'));
 gesto.mover(-84,13);assert.ok(gesto.soltar());
 ovo.collapsed=false;
 const depois=layout(p,sizes);
 for(const n of [ovo,a,b]){
  const pos=antes.map.get(n.id),fim=depois.map.get(n.id);
  assert.deepEqual([fim.x-pos.x,fim.y-pos.y],[-84,13]);
 }
});

test('Ao soltar entre dois obstáculos o bloco inteiro vai para o canto livre mais próximo',()=>{
 const p=page('Centro'),r=rootOf(p);
 const a=makeNode(p,r,'A'),b=makeNode(p,r,'B'),c=makeNode(p,r,'C'),d=makeNode(p,r,'D');
 const pos=[[1000,0],[0,0],[0,-240],[570,0],[415,40]];
 const visible=p.nodes.map((n,i)=>({n,x:pos[i][0],y:pos[i][1],w:80,h:40,kids:[],el:{style:{}}}));
 const graph={visible,map:new Map(visible.map(q=>[q.n.id,q]))};
 const gesto=arrasteGrupo(graph,[a,b],false,()=>{});
 assert.equal(gesto.soltar(500,0),true);
 assert.deepEqual([a.dx,a.dy,b.dx,b.dy],[470,-20,470,-20]);
 assert.ok([c,d,r].every(n=>!n.dx&&!n.dy));
});
