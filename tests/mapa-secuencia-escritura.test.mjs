import test from 'node:test';
import assert from 'node:assert/strict';
import {page,makeNode,rootOf,find,readBook,layout} from '../dist/mapa-modelo.js';
import {origenSecuencia} from '../dist/mapa-secuencia.js';
import {ordenarSecuencia} from '../dist/mapa-secuencia-modelo.js';
import {iniciarRascunho,projetarRascunho,confirmarRascunho} from '../dist/mapa-rascunho.js';
import {flechasCiclo,entradaCiclo} from '../dist/mapa-ciclo-flechas.js';
import {caja} from '../dist/mapa-recorrido.js';
import {ramaCiclo} from '../dist/mapa-ciclo-plantillas.js';

const escribir=(p,n,titulo,desde)=>confirmarRascunho(p,iniciarRascunho(p,n,null,desde),titulo);
const pasos=tema=>tema.ciclo.etapas.map(e=>e.id);
const pares=tema=>tema.ciclo.enlaces.map(e=>[e.de,e.a]);

test('Enter dentro de Ciclo crea pasos, Tab conserva los detalles como subramas y Esc descarta la proyección',()=>{
 const p=page('Estudio'),c=makeNode(p,rootOf(p),'Ciclo biológico');
 const uno=escribir(p,c,'Uno'),dos=escribir(p,c,'Dos',uno.id);
 const detalle=escribir(p,uno,'Detalle');
 assert.equal(uno.ciclo,undefined);
 assert.equal(detalle.parent,uno.id);
 const antes=structuredClone(p),d=iniciarRascunho(p,c,null,uno.id);
 const ancla=find(projetarRascunho(p,d),c.id);
 assert.deepEqual(pasos(ancla),[uno.id,d.node.id,dos.id]);
 assert.deepEqual(pares(ancla),[[uno.id,d.node.id],[d.node.id,dos.id]]);
 assert.deepEqual(p,antes);
 assert.equal(confirmarRascunho(p,d,''),null);
 assert.deepEqual(p,antes);
 const nuevo=confirmarRascunho(p,d,'Intermedio');
 assert.deepEqual(pasos(c),[uno.id,nuevo.id,dos.id]);
 const copia=readBook({v:1,pages:[p]}).pages[0];
 assert.deepEqual(pares(find(copia,c.id)),pares(c));
});

test('Una lista antigua se puede ordenar desde la última palabra sin copiar ni perder las ramas',()=>{
 const p=page('A'),c=makeNode(p,rootOf(p),'Ciclo');
 const filas=Array.from({length:9},(_,i)=>makeNode(p,c,'Etapa '+(i+1)));
 const detalle=makeNode(p,filas[0],'Detalle');
 assert.equal(ramaCiclo(p,filas.at(-1)),c);
 assert.equal(origenSecuencia(p,filas.at(-1)),c);
 assert.equal(origenSecuencia(p,c),c);
 assert.equal(iniciarRascunho(p,c).desde,undefined);
 assert.equal(c.ciclo,undefined);
 ordenarSecuencia(p,c,filas.map(t=>t.id));
 assert.equal(p.nodes.length,12);
 assert.equal(detalle.parent,filas[0].id);
 for(const compact of [true,false]){
  const sizes=new Map(p.nodes.map(t=>[t.id,{w:compact?202:250,h:52}]));
  const g=layout(p,sizes,compact);
  g.cajas=g.visible.map(q=>q.box=caja(q,rootOf(p).id,compact));
  const flechas=flechasCiclo(g,compact);
  assert.equal(flechas.length,8);
  assert.equal(flechas.filter(f=>f.retorno).length,0);
  assert.deepEqual(flechas.map(({de,a})=>[de,a]),filas.slice(1).map((q,i)=>[filas[i].id,q.id]));
  const entrada=entradaCiclo(g.map.get(c.id),g.map.get(filas[0].id),g.cajas);
  assert.ok(entrada.startsWith('M')&&!entrada.includes('NaN'));
 }
});

test('Las ramas comunes siguen como árbol y se puede comenzar una secuencia vacía explícitamente',()=>{
 const p=page('Curso'),a=makeNode(p,rootOf(p),'Tema');
 const uno=escribir(p,a,'Uno'),dos=escribir(p,a,'Dos');
 assert.equal(a.ciclo,undefined);
 assert.equal(origenSecuencia(p,uno),a);
 assert.equal(origenSecuencia(p,dos),a);
 const inicio=escribir(p,dos,'Comienzo','');
 const otro=escribir(p,dos,'Segundo',inicio.id);
 assert.deepEqual(pares(dos),[[inicio.id,otro.id]]);
 assert.equal(a.ciclo,undefined);
});
