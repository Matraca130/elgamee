import test from 'node:test';
import assert from 'node:assert/strict';
import { chegadaArena, duracaoPassagem, partidaArena } from '../dist/transicao-arena.js';

test('a mesma cobertura opaca encerra a arena anterior e abre a seguinte', () => {
 const total = duracaoPassagem(false);
 assert.equal(partidaArena(0).opacidade, 0);
 assert.equal(partidaArena(total * .89).opacidade, 1);
 assert.equal(partidaArena(total * .99).completa, false);
 assert.equal(partidaArena(total).completa, true);
 assert.equal(partidaArena(total).opacidade, chegadaArena(0));
 assert.ok(chegadaArena(.12) > chegadaArena(.20));
 assert.equal(chegadaArena(.28), 0);
});

test('a passagem de parasito não herda as rajadas da rota aérea', () => {
 const tempo = duracaoPassagem(false) / 2;
 const vento = partidaArena(tempo);
 const terra = partidaArena(tempo, false, true);
 assert.ok(vento.rastro > 0);
 assert.ok(vento.avanço > terra.avanço);
 assert.equal(terra.deriva, 0);
 assert.equal(terra.rastro, 0);
});

test('a opção de movimento reduzido não desloca o personagem nem pisca a tela', () => {
 const total = duracaoPassagem(true);
 for(const passagem of [false, true]){
  for(const tempo of [0, .16, total]){
   const quadro = partidaArena(tempo, true, passagem);
   assert.deepEqual(quadro,{completa:tempo===total,opacidade:0,deriva:0,avanço:0,rastro:0});
   assert.equal(chegadaArena(tempo, true), 0);
  }
 }
});
