import assert from 'node:assert/strict';
import test from 'node:test';
import { comprimentoPassoRancho, desenharAtorRancho, desenharChinelo, dobradicaArmadilha,
  duracaoAcaoRancho, pinturasRancho, pontoPulsoRancho } from '../dist/rancho-animacao.js';
import { CLIPS } from '../dist/rancho-quadros.js';
import { beginAttack, newRun, newTrainingRun, stepRun } from '../dist/rancho-modelo.js';

function pincel() {
  const pinturas = [];
  const vazio = () => {};
  const ctx = { save:vazio, restore:vazio, translate:vazio, rotate:vazio, scale:vazio, transform:vazio,
    beginPath:vazio, rect:vazio, moveTo:vazio, lineTo:vazio, closePath:vazio, clip:vazio,
    drawImage(...args) { pinturas.push(args); } };
  return { ctx, pinturas };
}

test('cada forma do jogador conserva seu ciclo enquanto prepara e solta o pulso pintado', () => {
  const ids = ['chagasico','amastigota','tripomastigota','epimastigota','barbeiro'];
  const marca = CLIPS.playerAttack.event / CLIPS.playerAttack.fps;
  const dt = 1/120;
  const cores = new Set();
  for (const reduzido of [false,true]) {
    for (const id of ids) {
      const run = newTrainingRun(id);
      const { hero } = run;
      assert.ok(beginAttack(run, {x:hero.x+160,y:hero.y-80}));
      for (let i=1;i<Math.round(marca/dt);i++) stepRun(run,{x:-1,y:0,reduzido},dt);
      assert.equal(run.projectiles.length,0);
      assert.equal(hero.locomocao.recuando,true);
      assert.ok(Math.abs(hero.locomocao.fase - 262*(marca-dt)/comprimentoPassoRancho(pinturasRancho[id])) < 1e-9);
      stepRun(run,{x:-1,y:0,reduzido},dt+1e-9);
      const painted = pontoPulsoRancho(hero,reduzido);
      const shot = run.projectiles[0];
      assert.equal(shot.kind,'pulse');
      assert.ok(Math.abs(shot.x - shot.dx*580*shot.age + shot.saidaX - painted.x) < 1e-9);
      assert.ok(Math.abs(shot.y - shot.dy*580*shot.age - 13 + shot.saidaY - painted.y) < 1e-9);
      cores.add(shot.cor);
    }
  }
  assert.equal(cores.size,ids.length);
});

test('a dobradiça volta à posição aberta durante o rearme de cada alvo', () => {
  const run = newTrainingRun('armadilha');
  const trap = run.traps[0];
  trap.phase = 'spent';
  trap.age = 2.14;
  stepRun(run,{x:0,y:0},.02);
  assert.equal(trap.phase,'armed');
  assert.equal(trap.rearming,true);
  for (const reduzido of [false,true]) {
    const fechado = dobradicaArmadilha('spent',0,reduzido);
    assert.equal(dobradicaArmadilha('rearm',trap.age,reduzido),fechado);
    assert.ok(dobradicaArmadilha('rearm',.10,reduzido) < fechado);
    assert.equal(dobradicaArmadilha('rearm',.20,reduzido),0);
  }
});

test('senhora troca para o quadro sem chinelo na marca usada pelo projétil', t => {
  t.after(() => { delete globalThis.AtlasElenco; });
  globalThis.AtlasElenco = { obter(id) {
    return { imagem:id, x:0, y:0, w:id === '05-8' ? 234 : 170, h:id === '05-8' ? 125 : 234 };
  } };
  const run = newRun(true);
  Object.assign(run.guard, { action:'attack', aim:{x:421,y:715} });
  const tSoltura = CLIPS.ladyAttack.event / CLIPS.ladyAttack.fps;
  const {ctx, pinturas} = pincel();
  const desenhar = tempo => desenharAtorRancho(ctx, {id:'05-7',x:0,y:0,acao:'shoot',tempo});
  stepRun(run, {x:0,y:0}, tSoltura - .001);
  assert.equal(run.projectiles.length, 0);
  desenhar(run.guard.age);
  assert.ok(pinturas.length > 0 && pinturas.every(([img]) => img === '05-7'));
  stepRun(run, {x:0,y:0}, .002);
  assert.equal(run.projectiles.filter(p => p.kind === 'sandal').length, 1);
  pinturas.length = 0;
  desenhar(run.guard.age);
  assert.equal(pinturas[0][0], '05-8');
  const larguraSenhora = pinturas[0][3];
  assert.ok(larguraSenhora < 234 * .7, 'o chinelo em voo fica fora do corpo');
  desenharChinelo(ctx, 0, 0, 0);
  assert.ok(pinturas.at(-1)[1] > larguraSenhora, 'a trajetória usa só a peça de chinelo');
  for (let i = 0; i < 6; i++) stepRun(run, {x:0,y:0}, 1/60);
  assert.equal(run.projectiles.filter(p => p.kind === 'sandal').length, 1);
});

test('disparo e golpe da armadilha respeitam as marcas durante o novo desenho', () => {
  const run = newRun(true);
  const trap = run.traps[0];
  run.hero.x = trap.x;
  run.hero.y = trap.y;
  assert.ok(beginAttack(run, {x:run.hero.x, y:run.hero.y-80}));
  const dt = 1/120;
  const tSoltura = CLIPS.playerAttack.event / CLIPS.playerAttack.fps;
  const tImpacto = CLIPS.trapHit.event / CLIPS.trapHit.fps;
  for (let i = 0; i < Math.round(tSoltura / dt) - 1; i++) stepRun(run, {x:0,y:0}, dt);
  assert.equal(run.projectiles.length, 0);
  stepRun(run, {x:0,y:0}, dt + 1e-9);
  assert.equal(run.projectiles.filter(p => p.kind === 'pulse').length, 0);
  assert.equal(trap.phase, 'spent', 'um disparo ainda interrompe a armadilha antes do impacto');
  const outra = run.traps[1];
  run.hero.x = outra.x;
  run.hero.y = outra.y;
  stepRun(run, {x:0,y:0}, dt);
  stepRun(run, {x:0,y:0}, tImpacto - .002);
  assert.equal(run.hero.hp, 100);
  stepRun(run, {x:0,y:0}, .003);
  assert.equal(run.hero.hp, 81);
  assert.equal(outra.struck, true);
  assert.equal(duracaoAcaoRancho('05-9','shoot'), CLIPS.trapHit.count / CLIPS.trapHit.fps);
});

test('a base deixa a articulação no mesmo apoio quando a mira atravessa a armadilha', t => {
  t.after(() => { delete globalThis.AtlasElenco; });
  globalThis.AtlasElenco = {obter:() => ({imagem:'tabua',x:0,y:0,w:231,h:234})};
  const {ctx,pinturas}=pincel(),escalas=[], dobradica=[];
  ctx.scale=(x,y)=>escalas.push([x,y]);
  ctx.transform=(...m)=>dobradica.push(m);
  function pintar(lado,tempo,acao) {
    escalas.length=pinturas.length=dobradica.length=0;
    desenharAtorRancho(ctx,{id:'05-9',x:85,y:40,lado,acao,tempo,
      locomocao:{setorVisual:lado===1?0:12,ladoVisual:lado,intensidade:0,fase:.23}});
    return JSON.stringify([escalas,pinturas,dobradica]);
  }
  assert.equal(pintar(-1,.4,'idle'),pintar(1,.8,'idle'));
  assert.notEqual(pintar(1,0,'shoot'),pintar(1,.25,'shoot'));
});
