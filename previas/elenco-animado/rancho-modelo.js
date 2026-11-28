import { apoioSenhora, comprimentoPassoRancho, pinturasRancho, pontoPulsoRancho } from './rancho-animacao.js';
import { maoNaSoltura } from './rancho-mao.js';
import { CLIPS } from './rancho-quadros.js';
import { criarLocomocao, atualizarLocomocao } from './locomocao.js';

export const WIDTH = 1200;
export const HEIGHT = 800;
export const EXIT = { x: 600, y: 104, radius: 38 };

export const EVOLUTIONS = {
  refuge: { name: 'Refúgio em frestas', detail: 'Sofra 20% menos dano.', weight: 5 },
  night: { name: 'Atividade noturna', detail: 'Mova-se 12% mais rápido.', weight: 5 },
  shell: { name: 'Casca firme', detail: 'Ganhe 20 pontos de vida máxima.', weight: 2 },
  dash: { name: 'Impulso curto', detail: 'Recupere o dash 25% mais rápido.', weight: 2 }
};

const HOUSE_POINTS = [
  { x: 209, y: 747, lampX: 191, lampY: 682 },
  { x: 1067, y: 215, lampX: 1016, lampY: 113 }
];
const TRAP_POINTS = [{ x: 275, y: 473, facing: 1 }, { x: 854, y: 301, facing: -1 }];
const OBSTACLES = [
  { x: 0, y: 0, width: 122, height: 166 },
  { x: 0, y: 528, width: 252, height: 191 },
  { x: 916, y: 0, width: 284, height: 177 },
  { x: 1085, y: 672, width: 115, height: 128 }
];

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const duration = clip => CLIPS[clip].count / CLIPS[clip].fps;
const PULSE_SPEED = 580;
const PULSE_LIFE = .47;
const GUARD_RANGE = 316;
export const TRAP_RADIUS = 65;
const TRAP_REARM = 2.15;
export { apoioSenhora };
const targetable = trap => trap.phase === 'armed' || (trap.phase === 'spring' && !trap.struck);

export function closestAttackTarget(run) {
  const range = run.training?.actor === 'senhora' ? GUARD_RANGE
    : run.training?.actor === 'armadilha' ? TRAP_RADIUS : PULSE_SPEED * PULSE_LIFE;
  return run.traps
    .filter(trap => targetable(trap) && distance(trap, run.hero) < range)
    .sort((a, b) => distance(a, run.hero) - distance(b, run.hero))[0] ?? null;
}

export function newRun(quizCorrect, random = Math.random) {
  return {
    time: 0, phase: 'play', quizCorrect, random, choices: [], rewards: new Set(),
    houses: HOUSE_POINTS.map(point => ({ ...point, visited: false })),
    traps: TRAP_POINTS.map(point => ({ ...point, age: 0, phase: 'armed', struck: false })),
    guard: { x: 250, y: 735, side: 1, locomocao: criarLocomocao(), age: 0, action: 'idle', next: .5, aim: null, released: false },
    hero: {
      x: 598, y: 572, forma: pinturasRancho.chagasico, hp: 100, maxHp: 100, radius: 13, side: 1, dx: 1, dy: 0,
      moving: false, locomocao: criarLocomocao(), dash: 0, dashReady: 0, attack: null, attackReady: 0,
      safeUntil: 0, hitTime: -5
    },
    projectiles: [], effects: [], notices: []
  };
}

export function newTrainingRun(actor, traits = []) {
  const run = newRun(false);
  const opponent = actor === 'senhora' || actor === 'armadilha';
  run.training = { actor, opponent, hits: 0 };
  if (Object.hasOwn(pinturasRancho,actor)) run.hero.forma = pinturasRancho[actor];
  run.hero.x = 585;
  run.hero.y = 456;
  run.traps = [
    { x: run.hero.x + (actor === 'armadilha' ? 50 : 175), y: run.hero.y, facing: -1 },
    { x: 485, y: 308, facing: 1 },
    { x: 335, y: 565, facing: 1 }
  ].map(point => ({ ...point, age: 0, phase: 'armed', struck: false }));
  if (!opponent) {
    for (const id of new Set(traits)) if (Object.hasOwn(EVOLUTIONS, id)) equipEvolution(run, id);
  }
  return run;
}

export function nightBonus(run) {
  return run.quizCorrect && run.rewards.has('refuge') && run.rewards.has('night');
}

export function beginDash(run) {
  const p = run.hero;
  if (run.phase !== 'play' || run.time < p.dashReady) return false;
  p.dash = duration('playerDash');
  p.dashReady = run.time + (run.rewards.has('dash') ? 1.42 : 1.9);
  p.attack = null;
  run.effects.push({ type: 'dash', x: p.x, y: p.y, age: 0, ttl: .32 });
  return true;
}

export function beginAttack(run, target = null) {
  const p = run.hero;
  if (run.phase !== 'play' || p.dash > 0 || run.time < p.attackReady) return false;
  const x = target ? target.x - p.x : p.dx;
  const y = target ? target.y - p.y : p.dy;
  const length = Math.hypot(x, y);
  if (length < .001) return false;
  const dx = x / length, dy = y / length;
  p.attack = { age: 0, dx, dy, released: false };
  const actor = run.training?.actor;
  if (actor === 'senhora') {
    const reach = target ? Math.min(length, GUARD_RANGE) : GUARD_RANGE;
    p.attack.to = { x: clamp(p.x + dx * reach, 20, WIDTH - 20), y: clamp(p.y + dy * reach, 20, HEIGHT - 20) };
    p.attackReady = run.time + duration('ladyAttack') + 1.03;
  } else if (actor === 'armadilha') {
    p.attackReady = run.time + duration('trapHit') + TRAP_REARM;
  } else p.attackReady = run.time + .49;
  if (Math.abs(x) > .01) p.side = Math.sign(x);
  return true;
}

function equipEvolution(run, id) {
  run.rewards.add(id);
  if (id === 'shell') {
    run.hero.maxHp += 20;
    run.hero.hp += 20;
  }
}

export function chooseEvolution(run, id) {
  if (run.phase !== 'evolution' || !run.choices.includes(id)) return false;
  equipEvolution(run, id);
  run.choices = [];
  run.phase = 'play';
  run.hero.safeUntil = Math.max(run.hero.safeUntil, run.time + .5);
  run.notices.push(run.rewards.size === 2 ? 'Saída disponível ao norte.' : EVOLUTIONS[id].name);
  return true;
}

function offerChoices(run) {
  const options = Object.keys(EVOLUTIONS).filter(id => !run.rewards.has(id));
  const choices = [];
  while (choices.length < 2) {
    let roll = run.random() * options.reduce((sum, id) => sum + EVOLUTIONS[id].weight, 0);
    const index = options.findIndex(id => (roll -= EVOLUTIONS[id].weight) < 0);
    choices.push(options.splice(Math.max(0, index), 1)[0]);
  }
  return choices;
}

function damage(run, amount, notice) {
  const p = run.hero;
  if (p.dash > 0 || run.time < p.safeUntil) return false;
  const damagePoints = Math.round(amount * (run.rewards.has('refuge') ? .8 : 1));
  p.hp = Math.max(0, p.hp - damagePoints);
  p.hitTime = run.time;
  p.safeUntil = run.time + .68;
  run.effects.push({ type: 'damage', x: p.x, y: p.y, value: damagePoints, age: 0, ttl: .68 });
  run.notices.push(notice);
  if (!p.hp && run.training) {
    p.hp = p.maxHp;
    p.safeUntil = run.time + 2;
    run.notices.push('Vida restaurada para continuar o treino.');
  } else if (!p.hp) run.phase = 'lost';
  return true;
}

function moveHero(run, input, dt) {
  const p = run.hero;
  const origemX = p.x, origemY = p.y;
  const length = Math.hypot(input.x, input.y);
  p.moving = length > .045;
  const dashed = p.dash > 0;
  if (p.moving && !dashed) {
    p.dx = input.x / length;
    p.dy = input.y / length;
    if (Math.abs(p.dx) > .09 && !p.attack) p.side = Math.sign(p.dx);
  }
  const lamp = lampBeam(run, 1);
  const exposed = Math.abs(lampAngleTo(p, lamp)) < lamp.width && distance(p, lamp) < lamp.reach;
  const speed = (run.rewards.has('night') ? 293 : 262) * (dashed ? 2.65 : exposed ? .68 : 1);
  const strength = dashed ? 1 : Math.min(length, 1);
  if (dashed || p.moving) {
    moveAxis(p, 'x', strength * p.dx * speed * dt, WIDTH);
    moveAxis(p, 'y', strength * p.dy * speed * dt, HEIGHT);
  }
  atualizarLocomocao(p.locomocao,p.x-origemX,p.y-origemY,dt,{
    comprimento:comprimentoPassoRancho(p.forma), velocidade:262,
    mira:dashed ? {x:p.dx,y:p.dy} : p.attack ? {x:p.attack.dx,y:p.attack.dy} : input.mira,
    suspenso:dashed, reduzido:input.reduzido
  });
  p.dash = p.dash > dt + 1e-9 ? p.dash - dt : 0;
}

function moveAxis(player, axis, delta, limit) {
  const start = player[axis];
  player[axis] = clamp(start + delta, player.radius, limit - player.radius);
  if (OBSTACLES.some(block => {
    const x = clamp(player.x, block.x, block.x + block.width);
    const y = clamp(player.y, block.y, block.y + block.height);
    return Math.hypot(player.x - x, player.y - y) < player.radius;
  })) player[axis] = start;
}

function lampAngleTo(point, beam) {
  const delta = Math.atan2(point.y - beam.y, point.x - beam.x) - beam.angle;
  return Math.atan2(Math.sin(delta), Math.cos(delta));
}

export function lampBeam(run, index) {
  const house = run.houses[index];
  return index === 0
    ? { x: house.lampX, y: house.lampY, angle: .75, reach: 143, width: .28 }
    : { x: house.lampX, y: house.lampY, angle: 1.51 + Math.sin(run.time * 1.56) * .58, reach: 170, width: .20 };
}

function updateGuard(run, dt, reduzido) {
  const guard = run.guard;
  guard.age += dt;
  if (guard.aim) atualizarLocomocao(guard.locomocao,0,0,dt,{
    mira:{x:guard.aim.x-guard.x,y:guard.aim.y-guard.y},reduzido
  });
  if (guard.action === 'idle') {
    if (run.time < guard.next || distance(guard, run.hero) > GUARD_RANGE) return;
    const hero = run.hero;
    guard.side = hero.x < guard.x ? -1 : 1;
    guard.aim = {
      x: clamp(hero.x + (hero.moving ? hero.dx * 22 : 0), 20, WIDTH - 20),
      y: clamp(hero.y + (hero.moving ? hero.dy * 22 : 0), 20, HEIGHT - 20)
    };
    guard.age = 0;
    guard.action = 'attack';
    guard.released = false;
    return;
  }
  if (!guard.released && guard.age >= CLIPS.ladyAttack.event / CLIPS.ladyAttack.fps) {
    guard.released = true;
    throwSandal(run, guard, guard.aim, false, reduzido);
  }
  if (guard.age >= duration('ladyAttack')) {
    guard.action = 'idle';
    guard.age = 0;
    guard.next = run.time + 1.03;
  }
}

function throwSandal(run, actor, to, fromPlayer, reduzido) {
  const l=actor.locomocao;
  const [x,y]=maoNaSoltura[l.setorVisual];
  const apoio=apoioSenhora(l,reduzido);
  // O projétil desenha-se a z=33 na saída. Sua posição no chão aponta para a mão pintada.
  const from = { x:actor.x+x+apoio.inclinacao*y, y:actor.y+y+apoio.y+33 };
  run.projectiles.push({ kind: 'sandal', ...from, from, to, fromPlayer, z: 33, age: 0,
    ttl: clamp(distance(from, to) / 405, .27, .72) });
}

function disarm(run, trap) {
  trap.phase = 'spent';
  trap.age = 0;
  run.effects.push({ type: 'pulse', x: trap.x, y: trap.y, age: 0, ttl: .4 });
  if (run.training) run.training.hits++;
  run.notices.push(run.training ? 'Alvo atingido.' : 'Armadilha desarmada.');
}

function updateAttack(run, dt, reduzido) {
  const p = run.hero;
  const attack = p.attack;
  if (!attack) return;
  attack.age += dt;
  const actor = run.training?.actor;
  const clip = actor === 'senhora' ? 'ladyAttack' : actor === 'armadilha' ? 'trapHit' : 'playerAttack';
  if (!attack.released && attack.age >= CLIPS[clip].event / CLIPS[clip].fps) {
    attack.released = true;
    if (clip === 'ladyAttack') throwSandal(run, p, attack.to, true, reduzido);
    else if (clip === 'trapHit') {
      run.effects.push({ type: 'impact', x: p.x, y: p.y, age: 0, ttl: .38 });
      for (const trap of run.traps) {
        if (targetable(trap) && distance(p, trap) <= TRAP_RADIUS) disarm(run, trap);
      }
    } else {
      const x = p.x + attack.dx * 15;
      const y = p.y + attack.dy * 15;
      const ponto = pontoPulsoRancho(p,reduzido);
      run.projectiles.push({
        kind: 'pulse', x, y, age: 0, cor: ponto.cor, saidaX: ponto.x - x, saidaY: ponto.y - (y - 13),
        dx: attack.dx, dy: attack.dy, ttl: PULSE_LIFE
      });
    }
  }
  if (attack.age >= duration(clip)) p.attack = null;
}

function updateTraps(run, dt) {
  for (const trap of run.traps) {
    trap.age += dt;
    if (trap.phase === 'armed' && !run.training?.opponent && distance(run.hero, trap) <= 56) {
      trap.phase = 'spring';
      trap.age = 0;
      trap.struck = false;
    }
    if (trap.phase === 'spring') {
      if (!trap.struck && trap.age >= CLIPS.trapHit.event / CLIPS.trapHit.fps) {
        trap.struck = true;
        run.effects.push({ type: 'impact', x: trap.x, y: trap.y, age: 0, ttl: .38 });
        if (distance(run.hero, trap) <= TRAP_RADIUS) damage(run, 19, 'A armadilha de chinelo acertou.');
      }
      if (trap.age >= duration('trapHit')) {
        trap.phase = 'spent';
        trap.age = 0;
      }
    }
    if (trap.phase === 'spent' && trap.age > TRAP_REARM && (run.training || distance(run.hero, trap) > 67)) {
      trap.phase = 'armed';
      trap.age = 0;
      trap.rearming = true;
    }
  }
}

function updateProjectiles(run, dt) {
  for (const projectile of run.projectiles) {
    projectile.age += dt;
    if (projectile.kind === 'pulse') {
      projectile.x += projectile.dx * PULSE_SPEED * dt;
      projectile.y += projectile.dy * PULSE_SPEED * dt;
      for (const trap of run.traps) {
        if (targetable(trap)) {
          if (distance(projectile, trap) <= 30) {
            disarm(run, trap);
            projectile.age = projectile.ttl;
            break;
          }
        }
      }
      continue;
    }
    const progress = Math.min(1, projectile.age / projectile.ttl);
    projectile.x = projectile.from.x + (projectile.to.x - projectile.from.x) * progress;
    projectile.y = projectile.from.y + (projectile.to.y - projectile.from.y) * progress;
    projectile.z = 33 * (1 - progress) + Math.sin(progress * Math.PI) * 48;
    const atFeet = actor => distance(projectile, actor) < 33 && projectile.z < 39;
    if (projectile.fromPlayer) {
      const target = run.traps.find(trap => targetable(trap) && atFeet(trap));
      if (target) {
        disarm(run, target);
        projectile.age = projectile.ttl;
      }
    } else if (atFeet(run.hero) && damage(run, 26, 'O chinelo da senhora acertou.')) projectile.age = projectile.ttl;
    if (projectile.age >= projectile.ttl) {
      run.effects.push({ type: 'impact', x: projectile.x, y: projectile.y, age: 0, ttl: .36 });
    }
  }
  run.projectiles = run.projectiles.filter(projectile => projectile.age < projectile.ttl);
}

export function stepRun(run, input, dt) {
  if (run.phase !== 'play') return;
  run.time += dt;
  moveHero(run, input, dt);
  updateAttack(run, dt, input.reduzido);
  if (!run.training?.opponent) updateGuard(run, dt, input.reduzido);
  updateTraps(run, dt);
  updateProjectiles(run, dt);
  run.effects = run.effects.filter(effect => (effect.age += dt) < effect.ttl);
  if (run.training || run.phase !== 'play') return;
  for (const house of run.houses) {
    if (!house.visited && distance(run.hero, house) < 40) {
      house.visited = true;
      run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 45);
      run.effects.push({ type: 'heal', x: house.x, y: house.y, age: 0, ttl: .62 });
      run.choices = offerChoices(run);
      run.phase = 'evolution';
      return;
    }
  }
  if (run.rewards.size === 2 && distance(run.hero, EXIT) < EXIT.radius) run.phase = 'won';
}
