import assert from 'node:assert/strict';
import test from 'node:test';
import { duracaoPulsoSecretado, posePulsoSecretado } from '../dist/pulso-secretado.js';

test('o terceiro tiro sai da pose carregada e o líquido termina de acompanhar o corpo', () => {
  const inicio=posePulsoSecretado(0,Infinity);
  const pronto=posePulsoSecretado(1,Infinity);
  assert.ok(pronto.compressao>inicio.compressao && pronto.bolsa>inicio.bolsa);
  assert.deepEqual(posePulsoSecretado(8,Infinity),pronto);
  assert.deepEqual(posePulsoSecretado(0,0),pronto);
  const impulso=posePulsoSecretado(0,.065), atrasado=posePulsoSecretado(0,.105);
  assert.ok(impulso.torcao>0 && impulso.altura<0);
  assert.ok(impulso.bolsa>atrasado.bolsa && impulso.torcao>atrasado.torcao);
  assert.deepEqual(posePulsoSecretado(0,duracaoPulsoSecretado),inicio);
});

test('movimento reduzido conserva a leitura da carga com a silhueta parada', () => {
  for(const idade of [Infinity,0,.065,.105,.22,.4]){
    const {pressao,...corpo}=posePulsoSecretado(1,idade,true);
    assert.ok(pressao>=0 && pressao<=1);
    assert.deepEqual(corpo,{torcao:0,compressao:0,altura:0,bolsa:0,arrasto:0});
  }
});
