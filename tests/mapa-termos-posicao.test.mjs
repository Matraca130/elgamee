import test from 'node:test';
import assert from 'node:assert/strict';
import {posicaoTermo} from '../dist/mapa-termos-painel.js';

test('uma animação se afasta do próximo campo e da barra da sequência',()=>{
 const janela={left:8,right:408,top:8,bottom:720};
 const card={left:110,right:240,top:220,bottom:280};
 const editar={left:90,right:250,top:125,bottom:210};
 const barra={left:20,right:400,top:290,bottom:339};
 assert.deepEqual(posicaoTermo(card,100,80,janela,[]),{left:125,top:130});
 assert.deepEqual(posicaoTermo(card,100,80,janela,[editar]),{left:125,top:290});
 assert.deepEqual(posicaoTermo(card,100,80,janela,[editar,barra]),{left:250,top:210});
});
test('na borda do celular, respeita a área visível sobre o teclado',()=>{
 const janela={left:8,right:312,top:206,bottom:442};
 const card={left:275,right:313,top:210,bottom:250};
 assert.deepEqual(posicaoTermo(card,90,72,janela,[]),{left:222,top:260});
});
