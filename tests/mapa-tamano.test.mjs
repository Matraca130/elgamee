import test from 'node:test';
import assert from 'node:assert/strict';
import {cambiarTamano,controlesTamano,leerTamano} from '../dist/mapa-tamano.js';

test('el tamaño es local al título y se restablece sin alterar el contenido',()=>{
 const tema={id:'a',title:'Patogenia',note:'Detalle',pulse:true,dx:10,forgot:true};
 const hijo={id:'b',parent:'a',title:'Detalle'};
 const original=structuredClone([tema,hijo]);
 cambiarTamano([tema],'mas');
 assert.equal(tema.textSize,110);
 assert.equal(leerTamano(hijo.textSize),100);
 cambiarTamano([tema],'menos');
 assert.deepEqual([tema,hijo],original);
});

test('una selección mixta conserva diferencias y respeta los límites individuales',()=>{
 const a={textSize:70},b={textSize:200},c={};
 const elegidas=[a,b,c];
 assert.match(controlesTamano(elegidas),/Mixto/);
 cambiarTamano(elegidas,'mas');
 assert.deepEqual(elegidas.map(n=>n.textSize),[80,200,110]);
 for(let i=0;i<20;i++)cambiarTamano(elegidas,'menos');
 assert.deepEqual(elegidas.map(n=>n.textSize),[70,70,70]);
 assert.match(controlesTamano(elegidas),/data-do="texto-menos"[^>]* disabled/);
 assert.doesNotMatch(controlesTamano(elegidas),/data-do="texto-mas"[^>]* disabled/);
 cambiarTamano(elegidas,'normal');
 assert.deepEqual(elegidas,[{},{},{}]);
 assert.match(controlesTamano(elegidas),/>100%<\/button>/);
 assert.equal(controlesTamano([]).match(/ disabled/g)?.length,3);
});
