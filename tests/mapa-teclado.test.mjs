import test from 'node:test';
import assert from 'node:assert/strict';
import {cambioTecla} from '../dist/mapa-teclado.js';

function aplicar(valor,inicio,fin,tecla,limite){
 const cambio=cambioTecla(valor,inicio,fin,tecla,limite);
 if(!cambio)return valor;
 return valor.slice(0,cambio.inicio)+cambio.texto+valor.slice(cambio.fin);
}
test('el teclado inserta en el cursor y reemplaza la selección',()=>{
 assert.equal(aplicar('ao',1,1,'ñ'),'año');
 assert.equal(aplicar('titulo',1,2,'í'),'título');
 assert.equal(aplicar('huevo corticado',5,6,'\n'),'huevo\ncorticado');
 assert.equal(aplicar('PCR',3,3,'2'),'PCR2');
 assert.equal(aplicar('huevo y larva',5,8,','),'huevo,larva');
});
test('borrar respeta la selección y los caracteres compuestos',()=>{
 assert.equal(aplicar('huevo fértil',5,12,'borrar'),'huevo');
 assert.equal(aplicar('año',2,2,'borrar'),'ao');
 assert.equal(aplicar('á',2,2,'borrar'),'');
 assert.equal(aplicar('🧬',2,2,'borrar'),'');
 assert.equal(cambioTecla('abc',0,0,'borrar'),null);
});
test('respeta el máximo del campo, incluso al sustituir palabras completas',()=>{
 assert.equal(cambioTecla('huevo',5,5,',',5),null);
 assert.equal(aplicar('huevo',0,5,'H',5),'H');
 assert.equal(aplicar('huevo',5,5,'s',-1),'huevos');
 assert.equal(aplicar('huevo',5,5,'borrar',5),'huev');
});
