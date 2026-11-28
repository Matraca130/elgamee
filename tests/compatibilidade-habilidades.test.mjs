import assert from 'node:assert/strict';
import test from 'node:test';
import { lerTreinoCampanha } from '../dist/treino-campanha.js';
import { newTrainingRun } from '../dist/rancho-modelo.js';

test('o mesmo link combina lente, asas e manto nas cascas e nos Gatos e conserva o repertório das outras famílias', () => {
  const opcoes = new URLSearchParams({arma:'laser', asas:'1', manto:'1'});
  for (const id of ['oocisto-base', 'oocisto-i', 'oocisto-ii', 'gato-base', 'gato']) {
    opcoes.set('treino', id);
    const forma = lerTreinoCampanha(opcoes);
    assert.equal(forma.arma, 'laser', id);
    assert.ok(forma.asas && forma.manto, id);
  }
  for (const id of ['influenza', 'vsr', 'ovo-larvado', 'larva-folha']) {
    opcoes.set('treino', id);
    assert.deepEqual(lerTreinoCampanha(opcoes), lerTreinoCampanha(new URLSearchParams({treino:id})), id);
  }
});

test('as evoluções do jogador do Rancho não viram poderes da senhora ou da armadilha no treino', () => {
  const evolucoes = ['shell', 'dash'];
  const jogador = newTrainingRun('barbeiro', evolucoes);
  assert.deepEqual([...jogador.rewards], evolucoes);
  for (const id of ['senhora', 'armadilha']) {
    const adversario = newTrainingRun(id, evolucoes);
    assert.equal(adversario.rewards.size, 0, id);
    assert.equal(adversario.hero.maxHp, newTrainingRun(id).hero.maxHp, id);
  }
});
