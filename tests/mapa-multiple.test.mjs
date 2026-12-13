import test from 'node:test';
import assert from 'node:assert/strict';
import {dentroDelMarco,seleccionMultiple} from '../dist/mapa-multiple.js';

const cajas=['a','b','c'].map((id,i)=>({id,left:20,right:90,top:10+i*30,bottom:30+i*30}));
test('el rectángulo funciona en ambos sentidos y añade a una selección sin duplicar',()=>{
 const a={x:18,y:9},b={x:80,y:55},previos=new Set(['b','d']);
 for(const [inicio,fin] of [[a,b],[b,a]]){
  const ids=dentroDelMarco(cajas,inicio,fin,previos);
  assert.deepEqual(ids,new Set(['a','b','d']));
  assert.deepEqual(previos,new Set(['b','d']));
 }
});
test('un borde que solo roza el título siguiente no lo agrega',()=>{
 assert.deepEqual(dentroDelMarco(cajas,{x:70,y:20},{x:110,y:40}),new Set(['a']));
});
test('selección por clic, desmarcado, arrastre cancelado y salida preservan el mapa',()=>{
 const el=()=>({classList:{toggle(){}},setAttribute(){},removeAttribute(){},style:{}});
 const board={...el(),getBoundingClientRect:()=>({left:110,top:55})};
 const total=el(),boton=el(),marco=el();
 const barra={querySelector:s=>s==='output'?total:boton};
 const root={id:'root'},p={nodes:[root,...cajas.map(c=>({id:c.id,parent:root.id}))]};
 const visible=p.nodes.map((n,i)=>({n,el:{...el(),querySelector:()=>({
  getBoundingClientRect:()=>({left:130,right:200,top:cajas[i-1].top+55,bottom:cajas[i-1].bottom+55})
 })}}));
 const original=structuredClone(p);
 const m=seleccionMultiple({board,barra,marco,grafo:()=>({visible}),cancelar(){}});
 m.modo(true);m.alternar(root);assert.ok(boton.disabled);
 m.alternar(p.nodes[3]);assert.equal(total.textContent,'1 selecionada');
 const a={x:18,y:9},b={x:80,y:55};
 m.mover(a,b);assert.equal(m.seleccion(p).length,3);
 m.soltar(a,null);assert.deepEqual(m.seleccion(p),[p.nodes[3]]);
 m.mover(a,b);m.soltar(a,b);m.alternar(p.nodes[2]);
 assert.deepEqual(m.seleccion(p),[p.nodes[1],p.nodes[3]]);
 assert.equal(total.textContent,'2 selecionadas');
 m.modo(false);assert.ok(barra.hidden&&marco.hidden&&boton.disabled);
 assert.deepEqual(m.seleccion(p),[]);assert.deepEqual(p,original);
});
