import test from 'node:test';
import assert from 'node:assert/strict';
import {layout,mapaLibre,makeNode,readBook} from '../dist/mapa-modelo.js';
import {caja} from '../dist/mapa-recorrido.js';
import {planDeRutas} from '../dist/mapa-rutas-limpias.js';
import {guardarSecuencia,prepararSecuencias,dibujarSecuencias} from '../dist/mapa-secuencias-libres.js';
import {identificarFlecha,quitarFlecha} from '../dist/mapa-flecha.js';

function ejemplo(titulos){
 const p=mapaLibre('Tema'),rama=makeNode(p,p.nodes[0],'Ciclo');
 const ids=titulos.map(t=>makeNode(p,rama,t).id);
 return {p,ids};
}

function dibujar(p,compact=false,activa){
 const graph=layout(p,new Map(p.nodes.map(n=>[n.id,{w:122,h:44}])),compact);
 for(const q of graph.visible){
  q.el={dataset:{},style:{setProperty(){}}};
  q.box=caja(q,p.nodes[0].id,compact);
 }
 const plan=planDeRutas(graph.visible.map(q=>q.box));
 const vista=prepararSecuencias(p,graph,activa),edges=[];
 dibujarSecuencias({graph,compact,plan,vista,trazos:{lineaRama(){}},
  target(d,node,item,color,punta){
   assert.doesNotMatch(d+punta,/NaN|Infinity/);
   edges.push({node,item,d});
  }});
 return {...vista,edges,plan};
}

test('el mapa dibuja el retorno sin duplicar el inicio ni tapar la ida',()=>{
 for(const compact of [false,true])for(const nombres of [['A','B'],['G1','S','G2','M']]){
  const {p,ids}=ejemplo(nombres);
  guardarSecuencia(p,null,ids,{nombre:'Principal',cerrado:true});
  const antes=structuredClone(p);
  const {edges,numeros,sustituidas,plan}=dibujar(p,compact);
  assert.deepEqual(edges.map(e=>[e.node,e.item.a]),ids.map((id,i)=>[id,ids[(i+1)%ids.length]]));
  assert.deepEqual(ids.map(id=>numeros.get(id).texto),ids.map((_,i)=>String(i+1)));
  assert.deepEqual([...sustituidas],ids.slice(1));
  assert.equal(plan.aviso(),undefined);
  assert.deepEqual(p,antes);
 }
});

test('la vuelta es editable y se puede abrir sin perder la secuencia, las notas ni el nombre',()=>{
 const {p,ids}=ejemplo(['A','B','C']);
 p.nodes.at(-1).note='Conservar';
 const id=guardarSecuencia(p,null,ids,{nombre:'Ciclo',cerrado:true});
 const antes=structuredClone(p.nodes);
 const vuelta=dibujar(p).edges.at(-1);
 assert.equal(identificarFlecha(p,vuelta).secuencia.id,id);
 assert.equal(quitarFlecha(p,vuelta),true);
 assert.equal(quitarFlecha(p,vuelta),false);
 assert.equal(dibujar(p).edges.length,2);
 assert.deepEqual(p.nodes,antes);
 assert.deepEqual(readBook({v:1,pages:[p]}).pages[0].secuencias,[{id,ids,nombre:'Ciclo',cerrado:false}]);
});

test('dos rutas con la misma vuelta muestran una flecha y respetan la selección activa',()=>{
 const {p,ids:[a,b,c,d]}=ejemplo(['A','B','C','D']);
 const breve=guardarSecuencia(p,null,[a,b,d],{nombre:'Breve',cerrado:true});
 const larga=guardarSecuencia(p,null,[a,b,c,d],{nombre:'Larga',cerrado:true});
 const ver=activa=>dibujar(p,false,activa).edges.filter(e=>e.node===d&&e.item.a===a);
 assert.equal(ver().length,1);
 assert.equal(ver()[0].item.secuencia,breve);
 const vuelta=ver(larga)[0];
 assert.equal(vuelta.item.secuencia,larga);
 assert.equal(quitarFlecha(p,vuelta),true);
 assert.equal(ver(larga)[0].item.secuencia,breve);
 assert.deepEqual(p.secuencias.map(s=>s.cerrado),[true,false]);
});

test('al plegar una etapa nunca se inventa un retorno al último paso visible',()=>{
 const {p,ids}=ejemplo(['Primero','Segundo']);
 const ultimo=makeNode(p,p.nodes.at(-1),'Último');
 guardarSecuencia(p,null,[...ids,ultimo.id],{nombre:'Recorrido',cerrado:true});
 p.nodes.at(-2).collapsed=true;
 const {edges}=dibujar(p);
 assert.deepEqual(edges.map(e=>[e.node,e.item.a]),[ids]);
});
