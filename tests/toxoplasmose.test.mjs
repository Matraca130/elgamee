import assert from 'node:assert/strict';
import test from 'node:test';
import { toxocaraChapter } from '../dist/toxocara.js';
import { perguntasToxo, sortearDesenvolvimentosToxo, toxoplasmoseChapter } from '../dist/toxoplasmose.js';
import { formasOocisto, proximaFormaOocisto, sortearPergunta } from '../dist/morfologia-oocisto.js';
import { pesosRaridade, sortearCartas } from '../dist/sorteios.js';

const comum = id => ({ id, rarity: 'common' });
const forma = formasOocisto['oocisto-i'];
const lendaria = { id: 'pulsoDourado', rarity: 'legendary' };
const pool = [forma, ...Array.from({ length: 7 }, (_, i) => comum('comum-' + i)), lendaria];

function sorteador(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 2 ** 32;
  };
}

test('o curso da toxoplasmose tem banco próprio e mantém o posto do ataque na segunda arena', () => {
  assert.notEqual(toxoplasmoseChapter.id, toxocaraChapter.id);
  assert.equal(toxoplasmoseChapter.stages.length, 3);
  const [solo, quintal, intestino] = toxoplasmoseChapter.stages;
  assert.equal(solo.banco, 'ambiente');
  assert.equal(quintal.banco, 'felinos');
  assert.equal(quintal.postoCrescente.label, 'Crescente dourado');
  assert.equal(intestino.banco, 'tecidos');
  assert.equal(toxocaraChapter.stages[1].postoCrescente, undefined);
  for (const arena of toxoplasmoseChapter.stages) {
    assert.ok(perguntasToxo[arena.banco].length >= 3);
    assert.equal(arena.question, undefined);
  }
  assert.match(toxoplasmoseChapter.practice.map(entry => entry.q).join('\n'), /gestante|gestação/);
});

test('a casca tem um caminho sequencial e a pergunta sorteada evita repetições', () => {
  const nivelI = proximaFormaOocisto(null);
  const nivelII = proximaFormaOocisto(nivelI.id);
  assert.deepEqual([nivelI.level, nivelII.level, proximaFormaOocisto(nivelII.id)], [1, 2, null]);
  const history = [];
  for (const question of nivelI.questions) {
    assert.equal(sortearPergunta(nivelI.questions, history, () => 0), question);
    history.push({ question: question.q, correct: true });
  }
  assert.notEqual(sortearPergunta(perguntasToxo.ambiente, [], () => 0).q,
    sortearPergunta(perguntasToxo.ambiente, [], () => .99).q);
});

test('as cinco ofertas são distintas e a próxima casca pode ficar fora', () => {
  const draw = sortearDesenvolvimentosToxo(pool, () => .99);
  assert.equal(draw.length, 5);
  assert.equal(new Set(draw.map(card => card.id)).size, 5);
  assert.equal(draw.includes(forma), false);
  assert.deepEqual(sortearCartas([pool[1], pool[1], pool[2]], 5, card => pesosRaridade[card.rarity], () => 0),
    [pool[1], pool[2]]);
});

test('a tendência favorece a casca e a carta lendária sai menos que a comum', () => {
  const random = sorteador(2711);
  const counts = new Map(pool.map(card => [card.id, 0]));
  for (let round = 0; round < 3000; round++) {
    for (const card of sortearDesenvolvimentosToxo(pool, random)) {
      counts.set(card.id, counts.get(card.id) + 1);
    }
  }
  const countForma = counts.get(forma.id), countComum = counts.get('comum-0'), countLendaria = counts.get(lendaria.id);
  assert.ok(countForma > countComum && countForma < 3000);
  assert.ok(countLendaria > 0 && countLendaria * 3 < countComum);
});
