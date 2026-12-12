import test from 'node:test';
import assert from 'node:assert/strict';
import {arrasteRamo} from '../dist/mapa-arraste.js';
import {layout,page,makeNode,rootOf} from '../dist/mapa-modelo.js';

function quadros(t){
 const fila=new Map();
 let i=0;
 for(const [k,fn] of Object.entries({
  requestAnimationFrame:f=>{fila.set(++i,f);return i},
  cancelAnimationFrame:id=>fila.delete(id)
 })){
  const old=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value:fn,configurable:true});
  t.after(()=>old?Object.defineProperty(globalThis,k,old):delete globalThis[k]);
 }
 return {fila,avancar(){const callbacks=[...fila.values()];fila.clear();for(const fn of callbacks)fn()}};
}
function mapa(){
 const p=page('Ascaris'),raiz=rootOf(p);
 const temas=['Morfología','Ciclo biológico','Hospedadores','Transmisión','Patogenia'].map(t=>makeNode(p,raiz,t));
 const ovo=makeNode(p,temas[0],'huevo','',{dx:-31,dy:18});
 makeNode(p,ovo,'corticado');
 makeNode(p,ovo,'descorticado');
 makeNode(p,temas[2],'Detalle');
 const sizes=new Map(p.nodes.map((n,i)=>[n.id,{w:80+5*i,h:46+3*i,el:{style:{}}}]));
 return {p,ovo,temas,sizes};
}
const posicoes=g=>g.visible.map(q=>[q.n.id,q.x,q.y]);

test('O arraste move o ramo uma vez por quadro e preserva o livro até soltar',t=>{
 const {fila,avancar}=quadros(t);
 const {p,ovo,sizes,temas}=mapa(),antes=structuredClone(p),graph=layout(p,sizes);
 let linhas=0;
 const gesto=arrasteRamo(graph,ovo,false,()=>linhas++);
 for(let i=1;i<=50;i++)gesto.mover(i*1.5,-i);
 assert.equal(fila.size,1);
 avancar();
 assert.equal(linhas,1);
 assert.deepEqual(p,antes);
 for(const q of graph.visible){
  if(q.n===ovo||q.n.parent===ovo.id)assert.equal(q.el.style.translate,'75px -50px');
  else assert.equal(q.el.style.translate,undefined);
 }
 gesto.mover(85,20);
 assert.equal(gesto.soltar(88.5,22.5),true);
 avancar();
 assert.equal(linhas,1);
 assert.deepEqual([ovo.dx,ovo.dy],[57.5,40.5]);
 assert.ok(graph.visible.every(q=>!q.el.style.translate));
 assert.deepEqual(temas[0],antes.nodes[1]);
});

test('Ao interromper por pinça ou cancelar, a última posição fica salva sem um quadro atrasado',t=>{
 const {fila}=quadros(t),{p,ovo,sizes}=mapa();
 const graph=layout(p,sizes);
 const gesto=arrasteRamo(graph,ovo,false,()=>assert.fail('quadro após soltar'));
 gesto.mover(17,-6);
 assert.equal(gesto.soltar(),true);
 assert.equal(fila.size,0);
 assert.deepEqual([ovo.dx,ovo.dy],[-14,12]);
 const nulo=arrasteRamo(graph,ovo,false,()=>{});
 nulo.mover(11,22);
 assert.equal(nulo.soltar(0,0),false);
 assert.deepEqual([ovo.dx,ovo.dy],[-14,12]);
});

test('As posições durante o arraste coincidem com o layout final no celular e na tela grande',t=>{
 const {avancar}=quadros(t);
 for(const compact of [true,false]){
  const {p,sizes,temas,ovo}=mapa();
  temas[2].dy=-46;
  for(const n of [rootOf(p),...temas,ovo]){
   const g=layout(p,sizes,compact);
   const gesto=arrasteRamo(g,n,compact,()=>{});
   for(const dy of [177,-240,13.5]){
    gesto.mover(-35,dy);avancar();
    const copia=structuredClone(p),item=copia.nodes.find(q=>q.id===n.id);
    item.dx=(item.dx||0)-35;item.dy=(item.dy||0)+dy;
    assert.deepEqual(posicoes(g),posicoes(layout(copia,sizes,compact)));
   }
   const previa=posicoes(g);
   gesto.soltar();
   assert.deepEqual(previa,posicoes(layout(p,sizes,compact)));
  }
 }
});
