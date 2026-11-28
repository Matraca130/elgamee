import assert from 'node:assert/strict';
import test from 'node:test';
import { newTrainingRun, stepRun, beginAttack, beginDash, closestAttackTarget } from '../dist/rancho-modelo.js';
import { CLIPS } from '../dist/rancho-quadros.js';

const idle = { x: 0, y: 0 };
function frames(run, n) {
  for (let i = 0; i < n; i++) stepRun(run, idle, 1/120);
}

test('formas do rancho entram equipadas no treino e renovam o alvo sem abrir a escolha da casa', () => {
  for (const id of ['chagasico', 'amastigota', 'tripomastigota', 'epimastigota', 'barbeiro']) {
    const run = newTrainingRun(id, ['shell','shell','dash','toString']);
    assert.equal(run.hero.hp,120);
    assert.deepEqual([...run.rewards], ['shell','dash']);
    const trap = closestAttackTarget(run);
    beginAttack(run, trap);
    frames(run, 75);
    assert.equal(run.training.hits, 1);
    frames(run, 270);
    assert.equal(trap.phase, 'armed');
    Object.assign(run.hero, {x:run.houses[0].x, y:run.houses[0].y});
    frames(run, 1);
    assert.equal(run.phase, 'play');
    assert.equal(run.houses[0].visited, false);
    assert.ok(beginDash(run));
    assert.equal(run.hero.dashReady, run.time + 1.42);
  }
});

test('senhora solta um único chinelo na marca da campanha e acerta o alvo ao descer', () => {
  const run = newTrainingRun('senhora');
  const target = closestAttackTarget(run);
  beginAttack(run, target);
  frames(run, Math.round(CLIPS.ladyAttack.event / CLIPS.ladyAttack.fps * 120) - 1);
  assert.equal(run.projectiles.length, 0);
  frames(run, 2);
  assert.equal(run.projectiles[0].kind, 'sandal');
  assert.equal(run.training.hits, 0);
  frames(run, 100);
  assert.equal(run.training.hits, 1);
  assert.equal(run.hero.hp, 100);
});

test('a armadilha só conta o acerto dentro do raio no instante do estalo', () => {
  const run = newTrainingRun('armadilha');
  assert.ok(beginAttack(run, closestAttackTarget(run)));
  frames(run, Math.round(CLIPS.trapHit.event / CLIPS.trapHit.fps * 120) - 1);
  assert.equal(run.training.hits, 0);
  frames(run, 2);
  assert.equal(run.training.hits, 1);
  frames(run, 355);
  run.hero.x = 1000;
  assert.ok(beginAttack(run));
  frames(run, 80);
  assert.equal(run.training.hits, 1);
});
