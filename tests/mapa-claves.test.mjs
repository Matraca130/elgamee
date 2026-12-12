import test from 'node:test';
import assert from 'node:assert/strict';
import {makeNode,rootOf} from '../dist/mapa-modelo.js';
import {fichaNueva} from '../dist/mapa-estudio.js';
import {organizarClaves,extraerClaves} from '../dist/mapa-claves.js';

const ficha=()=>fichaNueva('ascaris-lumbricoides-adulto');
function unico(p,titulo){
 const nodos=p.nodes.filter(n=>n.title.toLowerCase()===titulo.toLowerCase());
 assert.equal(nodos.length,1,`Debe haber un único nodo «${titulo}»`);
 return nodos[0];
}

test('las formas quedan bajo huevo en Morfología aunque se escriban primero',()=>{
 const p=ficha();
 const resultado=organizarClaves(p,'corticado, descorticado\nhuevo');
 assert.ok(!resultado.error);
 assert.equal(resultado.duplicates,0);
 const huevo=unico(p,'huevo');
 assert.equal(huevo.parent,unico(p,'Morfología').id);
 assert.equal(unico(p,'corticado').parent,huevo.id);
 assert.equal(unico(p,'descorticado').parent,huevo.id);
});

test('organiza el lote por tema y deja los términos desconocidos en el centro',()=>{
 const p=ficha();
 organizarClaves(p,'PCR\nfiebre, fanal violeta');
 assert.equal(unico(p,'PCR').parent,unico(p,'Diagnóstico').id);
 assert.equal(unico(p,'fiebre').parent,unico(p,'Clínica').id);
 assert.equal(unico(p,'fanal violeta').parent,rootOf(p).id);
});

test('detecta repetidos en cualquier rama y dentro del mismo lote',()=>{
 const p=ficha();
 const otra=makeNode(p,rootOf(p),'Mi rama');
 const original=makeNode(p,otra,'PCR');
 const {duplicates}=organizarClaves(p,'pcr, fiebre\nFIEBRE');
 assert.equal(duplicates,2);
 assert.equal(unico(p,'PCR').id,original.id);
 assert.equal(unico(p,'fiebre').parent,unico(p,'Clínica').id);
});

test('usa la explicación para encontrar una rama personalizada',()=>{
 const p=ficha();
 const rama=makeNode(p,rootOf(p),'Mi rama');
 organizarClaves(p,'nombre raro','Mi rama incluye nombre raro.');
 assert.equal(unico(p,'nombre raro').parent,rama.id);
});

test('extrae huevo y sus dos formas de una explicación breve',()=>{
 const claves=extraerClaves('El huevo puede ser corticado o descorticado.').map(s=>s.toLowerCase());
 for(const termino of ['huevo','corticado','descorticado']) assert.ok(claves.includes(termino),termino);
});

test('no crea una cadena entre síntomas de una frase ni altera las marcas de estudio',()=>{
 const p=ficha(),clinica=unico(p,'Clínica');
 clinica.forgot=true;clinica.collapsed=true;
 p.olvidos=[{topic:clinica.id,text:'detalle'}];
 const prev=structuredClone(p.olvidos);
 const texto='Fiebre, tos y dolor abdominal. Fiebre.';
 const palabras=extraerClaves(texto);
 assert.deepEqual(palabras,['Fiebre','tos','dolor abdominal']);
 const r=organizarClaves(p,palabras.join(','),texto);
 assert.ok(r.added.every(n=>n.parent===clinica.id&&!n.forgot));
 assert.equal(clinica.collapsed,false);
 assert.equal(clinica.forgot,true);
 assert.deepEqual(p.olvidos,prev);
});

test('respeta signos y no recorta un lote inválido ni la explicación',()=>{
 const p=ficha(),before=structuredClone(p);
 const result=organizarClaves(p,'huevo, '+ 'a'.repeat(121));
 assert.ok(result.error);
 assert.deepEqual(p,before);
 const texto='ARN+, ARN−, ARN-';
 assert.deepEqual(extraerClaves(texto),['ARN+','ARN−']);
 assert.deepEqual(organizarClaves(p,texto).added.map(n=>n.title),['ARN+','ARN−']);
});

test('un lote con un tema nuevo no usa la primera palabra como padre de las demás',()=>{
 const p=ficha();
 p.nodes=[rootOf(p)];
 const texto='Fiebre, tos y dolor abdominal.';
 const r=organizarClaves(p,extraerClaves(texto).join(','),texto);
 assert.equal(r.added.length,3);
 assert.ok(r.added.every(n=>n.parent===rootOf(p).id));
});
