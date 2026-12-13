import test from 'node:test';
import assert from 'node:assert/strict';
import {page,makeNode,readBook,rootOf} from '../dist/mapa-modelo.js';
import {agregarPalabras} from '../dist/mapa-palabras.js';

test('una entrada agrega frases completas bajo el mismo tema y expande la rama',()=>{
 const p=page('Ascaris'),padre=makeNode(p,rootOf(p),'Huevo');
 padre.collapsed=true;
 const {added,duplicates}=agregarPalabras(p,padre,'  Corticado, descorticado;  Fase    2\r\nVía oral\n\n');
 assert.deepEqual(added.map(n=>n.title),['Corticado','descorticado','Fase 2','Vía oral']);
 assert.equal(duplicates,0);
 assert.equal(padre.collapsed,false);
 assert.ok(added.every(n=>n.parent===padre.id&&n.side===padre.side&&n.color===padre.color));
 assert.deepEqual(p.nodes.slice(2),added);
 const b=readBook({v:1,pages:[p]});
 assert.deepEqual(b.pages[0].nodes.slice(2).map(n=>n.title),added.map(n=>n.title));
});

test('omite duplicados solo entre hermanos y conserva el primer texto y sus marcas',()=>{
 const p=page('Repaso'),padre=makeNode(p,rootOf(p),'Tema');
 makeNode(p,rootOf(p),'Ciclo');
 const existente=makeNode(p,padre,'VÍA   oral','nota',{forgot:true,completo:true});
 const antes=structuredClone(existente);
 const {added,duplicates}=agregarPalabras(p,padre,'via oral, Ciclo, CICLO; fase 1, FASE 2, vía    ORAL');
 assert.deepEqual(added.map(n=>n.title),['Ciclo','fase 1','FASE 2']);
 assert.equal(duplicates,3);
 assert.deepEqual(existente,antes);
});

test('un lote inválido o vacío no altera ni expande el tema',()=>{
 const p=page('Mapa'),padre=makeNode(p,rootOf(p),'Tema');
 makeNode(p,padre,'Etapa');
 padre.collapsed=true;
 const antes=structuredClone(p);
 const result=agregarPalabras(p,padre,'Etapa, otro tema, '+'a'.repeat(121));
 assert.match(result.error,/120/);
 assert.deepEqual(result.added,[]);
 assert.equal(result.duplicates,0);
 assert.deepEqual(agregarPalabras(p,padre,' ,, ; \n;'),{added:[],duplicates:0});
 assert.deepEqual(agregarPalabras(p,padre,'etapa'),{added:[],duplicates:1});
 assert.ok(agregarPalabras(p,{id:'ausente'},'A').error);
 assert.deepEqual(p,antes);
 assert.equal(agregarPalabras(p,padre,'a'.repeat(120)).added.length,1);
});

test('agregar palabras no marca memoria, olvidos, avance ni etapas del ciclo',()=>{
 const p=page('Repaso'),padre=makeNode(p,rootOf(p),'Ciclo biológico','Explicación',{completo:true,collapsed:false});
 padre.ciclo={etapas:[],enlaces:[]};
 p.olvidos=[{topic:padre.id,text:''}];
 const antes=structuredClone(p);
 const {added}=agregarPalabras(p,{id:padre.id},'Primera fase');
 assert.equal(added.length,1);
 assert.ok(!added[0].forgot&&!added[0].completo);
 assert.deepEqual({...p,nodes:p.nodes.slice(0,-1)},antes);
});

test('no permite que la entrada rápida cree una página imposible de reabrir',()=>{
 const p=page('Mapa');
 let n=rootOf(p);
 for(let i=1;i<=150;i++)n=makeNode(p,n,String(i));
 assert.ok(agregarPalabras(p,n,'Extra').error);
 assert.equal(p.nodes.length,151);
 assert.doesNotThrow(()=>readBook({v:1,pages:[p]}));
});
