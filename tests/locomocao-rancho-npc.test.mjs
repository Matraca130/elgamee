import test from 'node:test';
import assert from 'node:assert/strict';
import { newTrainingRun, stepRun } from '../dist/rancho-modelo.js';
import { criarTreinoNpc } from '../dist/treino-npc-modelo.js';

test('no Rancho, o contato com a borda encerra o passo e a inversão continua a fase', () => {
  const run = newTrainingRun('senhora');
  const p = run.hero, dt = 1/60;
  p.x = 14;
  for (let i=0; i<12; i++) stepRun(run,{ x:-1, y:0 },dt);
  const faseApoiada = p.locomocao.fase;
  assert.equal(p.x,p.radius);
  assert.ok(faseApoiada>0);
  stepRun(run,{ x:-1, y:0 },dt);
  assert.equal(p.locomocao.andando,false);
  assert.equal(p.locomocao.fase,faseApoiada);
  stepRun(run,{ x:1, y:0 },dt);
  assert.ok(p.locomocao.fase>faseApoiada);
});

test('a passada de um auxiliar segue deslocamento, orientação da mira e fronteira do treino', () => {
  const npc = criarTreinoNpc('prisma');
  npc.dimensionar(500,310);
  const p=npc.s.jogador, dt=1/60;
  npc.avancar(dt,{ movimento:{x:-.4,y:0}, mira:{x:1,y:0} });
  assert.equal(p.locomocao.lado,1);
  assert.equal(p.locomocao.recuando,true);
  const pequena=p.locomocao.fase;
  npc.avancar(dt,{ movimento:{x:-.8,y:0}, mira:{x:1,y:0} });
  assert.ok(Math.abs(p.locomocao.fase-3*pequena)<.00001);
  p.x=-230;
  npc.avancar(dt,{movimento:{x:-1,y:0}});
  assert.equal(p.locomocao.andando,false);
  assert.ok(Math.abs(p.locomocao.fase-3*pequena)<.00001);
});
