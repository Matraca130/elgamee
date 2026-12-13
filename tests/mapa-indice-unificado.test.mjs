import test from 'node:test';
import assert from 'node:assert/strict';
import {fichaNueva,indiceFichas,listar,marcar} from '../dist/mapa-estudio.js';
import {rootOf} from '../dist/mapa-modelo.js';

const id='influenza-a';
function version(clave,hechos,total=8){
 const p=fichaNueva(id);
 p.id=clave;
 p.nodes.length=total+1;
 for(let i=1;i<=hechos;i++)marcar(p,p.nodes[i]);
 return p;
}

test('Una ficha completa prevalece aunque sea una copia y conserva las dos versiones intactas',()=>{
 const original=version('estudio-'+id,7);
 original.nodes[1].note='mi apunte';
 const copia=version('copia',4,4);
 rootOf(copia).title='Repaso final';
 copia.memory.push({id:'pista',topic:copia.nodes[2].id,text:'recordar'});
 const guardadas=structuredClone([original,copia]);
 for(const pages of [[original,copia],[copia,original]]){
  assert.equal(indiceFichas(pages).get(id),copia);
  const {completos,resultados}=listar(pages,'Virus','completo','repaso final');
  assert.equal(completos,1);
  assert.equal(resultados.length,1);
  assert.equal(resultados[0].f.id,id);
  assert.equal(resultados[0].hechos,4);
  assert.equal(resultados[0].total,4);
 }
 assert.deepEqual([original,copia],guardadas);
});

test('El avance de temas complementarios no se suma entre versiones',()=>{
 const a=version('a',4),b=version('b',0);
 for(const n of b.nodes.slice(5))marcar(b,n);
 for(const pages of [[a,b],[b,a]]){
  assert.equal(indiceFichas(pages).get(id),a);
  const {completos,resultados}=listar(pages,'Virus','curso');
  assert.equal(completos,0);
  assert.equal(resultados.length,1);
  assert.equal(resultados[0].hechos,4);
  assert.equal(resultados[0].total,8);
 }
});

test('Las ramas editadas se comparan por proporción, cantidad hecha y luego ID estable',()=>{
 const vacia=version('vacia',0,0),nueva=version('nueva',0);
 const mitad=version('mitad',4),corta=version('corta',3,4);
 const larga=version('larga',6),original=version('estudio-'+id,6);
 for(const [a,b] of [[vacia,nueva],[mitad,corta],[corta, larga],[larga,original]]){
  assert.equal(indiceFichas([a,b]).get(id),b);
  assert.equal(indiceFichas([b,a]).get(id),b);
 }
});

test('Las formas diferentes de una especie conservan fichas y avances separados',()=>{
 const a=fichaNueva('giardia-intestinalis-quiste'),b=fichaNueva('giardia-intestinalis-trofozoito');
 marcar(a,rootOf(a));
 const pages=[a,b];
 assert.equal(indiceFichas(pages).size,2);
 assert.equal(listar(pages,'Protozoos','completo','giardia').resultados[0].f.id,a.personaje);
 assert.equal(listar(pages,'Protozoos','curso','giardia').resultados[0].f.id,b.personaje);
});
