import test from 'node:test';
import assert from 'node:assert/strict';
import {cambiarTamano,controlesTamano,leerTamano,tamanoVisible,alternarEsencial} from '../dist/mapa-tamano.js';

test('el tamaño es local al título y se restablece sin alterar el contenido',()=>{
 const tema={id:'a',title:'Patogenia',note:'Detalle',pulse:true,dx:10,forgot:true};
 const hijo={id:'b',parent:'a',title:'Detalle'};
 const original=structuredClone([tema,hijo]);
 cambiarTamano([tema],'mas');
 assert.equal(tamanoVisible(tema),170);
 assert.equal(tema.textSize,undefined);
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

test('a estrela amplia em um clique, conserva tamanhos maiores e restaura os anteriores',()=>{
 const palavras=[{textSize:70},{title:'A',forgot:true,dx:140},{textSize:120},{textSize:190}];
 const antes=structuredClone(palavras);
 alternarEsencial(palavras);
 assert.deepEqual(palavras.map(tamanoVisible),[160,160,160,190]);
 assert.match(controlesTamano(palavras),/data-do="pulse" aria-pressed="true"/);
 cambiarTamano(palavras,'mas');
 assert.deepEqual(palavras.map(tamanoVisible),[170,170,170,200]);
 alternarEsencial(palavras);
 assert.deepEqual(palavras,antes);
});

test('uma seleção mista completa as estrelas e preserva o ajuste escolhido na já marcada',()=>{
 const palavras=[{pulse:true,pulseSize:180},{textSize:90}];
 assert.match(controlesTamano(palavras),/aria-pressed="mixed"/);
 alternarEsencial(palavras);
 assert.deepEqual(palavras.map(tamanoVisible),[180,160]);
 cambiarTamano(palavras,'normal');
 assert.deepEqual(palavras.map(tamanoVisible),[100,100]);
 assert.ok(palavras.every(n=>n.pulse));
 alternarEsencial(palavras);
 assert.deepEqual(palavras,[{},{textSize:90}]);
});
