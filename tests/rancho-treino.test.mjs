import assert from 'node:assert/strict';
import test from 'node:test';
import { newTrainingRun, stepRun, beginAttack, beginDash, closestAttackTarget, apoioSenhora } from '../dist/rancho-modelo.js';
import { maoNaSoltura } from '../dist/rancho-mao.js';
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

test('as sete formas conservam a passada no ataque e prendem o rumo da soltura enquanto recuam', () => {
  const dt = 1/60;
  for (const id of ['chagasico','amastigota','tripomastigota','epimastigota','barbeiro','senhora','armadilha']) {
    const run = newTrainingRun(id), p = run.hero;
    stepRun(run,{x:.4,y:0},dt);
    const x = p.x, fase = p.locomocao.fase;
    beginAttack(run,{x:p.x-88,y:p.y});
    stepRun(run,{x:.4,y:0,mira:{x:-1,y:0}},dt);
    assert.ok(p.x>x && p.locomocao.fase>fase,id);
    assert.equal(p.locomocao.recuando,true,id);
    assert.equal(p.locomocao.alvoOlharX,-1,id);
    assert.equal(p.locomocao.setorVisual,1,id);
    assert.equal(p.attack.released,false,id);
    beginDash(run);
    stepRun(run,{x:.4,y:0},dt);
    assert.equal(p.attack,null,id);
    assert.equal(run.projectiles.length,0,id);
  }
});

test('a mão da Senhora lança para o ponto marcado nas 24 direções, também sob movimento reduzido', () => {
  const dt = 1/120, marca = CLIPS.ladyAttack.event / CLIPS.ladyAttack.fps;
  for (const reduzido of [false,true]) for(let setor=0;setor<24;setor++){
    const run=newTrainingRun('senhora'), p=run.hero;
    const a=setor*Math.PI/12, dx=Math.cos(a), dy=Math.sin(a);
    const alvo={x:p.x+dx*140,y:p.y+dy*140};
    beginAttack(run,alvo);
    const entrada={x:.22,y:.1,reduzido};
    for(let i=0;i<Math.round(marca/dt)-1;i++) stepRun(run,entrada,dt);
    assert.equal(run.projectiles.length,0);
    stepRun(run,entrada,dt+1e-9);
    assert.equal(run.projectiles.length,1);
    assert.equal(p.locomocao.setorVisual,setor);
    const {from,to}=run.projectiles[0], [x,y]=maoNaSoltura[setor];
    const apoio=apoioSenhora(p.locomocao,reduzido);
    assert.ok(Math.abs(from.x-(p.x+x+apoio.inclinacao*y))<.00001);
    assert.ok(Math.abs(from.y-(p.y+y+apoio.y+33))<.00001);
    assert.ok(Math.hypot(to.x-alvo.x,to.y-alvo.y)<.00001);
  }
});
