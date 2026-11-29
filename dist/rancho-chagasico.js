import { CELL, COLUMNS, CLIPS } from './rancho-quadros.js';
import { formasRancho, pinturasRancho, desenharAtorRancho, desenharChinelo, viradasRanchoProntas } from './rancho-animacao.js';
import { fitArenaCanvas, observeArenaSize } from './resolucao-arena.js';
import {
  WIDTH, HEIGHT, EXIT, EVOLUTIONS, TRAP_RADIUS, newRun, newTrainingRun, nightBonus,
  beginDash, beginAttack, closestAttackTarget, chooseEvolution, lampBeam, stepRun
} from './rancho-modelo.js';

const byId = id => document.getElementById(id);
const field = byId('field');
const ctx = field.getContext('2d');
const dialog = byId('screen');
const panel = byId('panel');
const ui = Object.fromEntries(
  ['pause', 'health', 'health-text', 'objective', 'houses', 'controls-help', 'dash', 'charge', 'notice']
    .map(id => [id, byId(id)])
);
const params = new URL(location.href).searchParams;
const trainingId = params.get('treino');
const trainingForm = Object.hasOwn(pinturasRancho, trainingId) ? pinturasRancho[trainingId] : null;
const trainingAction = trainingId === 'senhora' ? 'Arremessar' : trainingId === 'armadilha' ? 'Estalar' : 'Disparar';
const trainingAttack = byId('training-attack');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const preview = newRun(false);
let run = null;
let mode = 'loading';
let art = null;
let noticeUntil = 0;
let tapUntil = -1;
let controlMode = trainingForm && params.get('mira') === 'auto' ? 'auto' : 'manual';
let formaEscolhida = trainingForm ?? formasRancho[0].id;
let formaEmJogo = formaEscolhida;
let transicaoForma = null;
let amostraForma = null;
if (!trainingForm) {
  try {
    if (JSON.parse(localStorage.getItem(atlasControls.MORPH_SAVE))?.control === 'auto') controlMode = 'auto';
  } catch {}
}
const controls = atlasControls.create(field, {
  isActive: () => mode === 'play' && run?.phase === 'play',
  controlMode: () => controlMode,
  screenPosition: () => {
    const box = field.getBoundingClientRect();
    return { x: run.hero.x * box.width / WIDTH, y: run.hero.y * box.height / HEIGHT };
  },
  onDash: dashNow,
  onPause: () => {
    if (mode === 'play') pause();
    else if (mode === 'pause') resume();
    else return false;
    return true;
  },
  onAimTap: () => { tapUntil = run.time + atlasControls.TAP_SECONDS; },
  onClear: () => { tapUntil = -1; }
});

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = src;
  });
}

function make(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value) node.textContent = value;
  return node;
}

function button(label, handler, kind = 'quiet') {
  const node = make('button', kind, label);
  node.type = 'button';
  node.addEventListener('click', handler);
  return node;
}

function backLink() {
  const node = make('a', '', 'Voltar ao Atlas');
  node.href = './index.html';
  return node;
}

function openPanel(nextMode, label, title, description) {
  amostraForma = null;
  mode = nextMode;
  controls.clear();
  const heading = make(nextMode === 'intro' ? 'h1' : 'h2', '', title);
  heading.id = 'panel-title';
  panel.replaceChildren(make('p', 'eyebrow', label), heading);
  if (description) panel.append(make('p', '', description));
  if (!dialog.open) dialog.showModal();
  syncHud();
}

function seletorForma() {
  const details = make('details', 'ranch-forms');
  const summary = make('summary', '', 'Experimentar formas');
  const label = make('label', '', 'Aparência nesta partida ');
  const select = make('select');
  for (const forma of formasRancho) {
    const option = make('option', '', forma.nome);
    option.value = forma.id;
    select.append(option);
  }
  select.value = formaEscolhida;
  const canvas = make('canvas', 'form-sample');
  canvas.width = 420;
  canvas.height = 110;
  canvas.setAttribute('role', 'img');
  const sample = { canvas, anterior: formaEscolhida, inicio: -1 };
  amostraForma = sample;
  const descricao = () => canvas.setAttribute('aria-label',
    'Prévia animada de ' + select.selectedOptions[0].textContent);
  descricao();
  select.addEventListener('change', () => {
    sample.anterior = formaEscolhida;
    sample.inicio = performance.now() / 1000;
    formaEscolhida = select.value;
    descricao();
  });
  label.append(select);
  details.append(summary, label, canvas,
    make('small', '', 'Teste de aparência. As regras da partida são as mesmas para cada forma.'));
  return details;
}

function desenharTroca(g, opcoes, id, anterior, idade) {
  const duracao = .38;
  if (!anterior || idade >= duracao || reducedMotion) return desenharAtorRancho(g, { ...opcoes, id });
  // Comprime a forma anterior e abre a próxima no mesmo ponto dos pés.
  // O corte acontece na pose mais estreita, sem dois corpos sobrepostos.
  const t = Math.max(0, idade / duracao);
  const abre = t >= .42;
  const peso = abre ? Math.min(1, (t - .42) / .58) : 1 - t / .42;
  const ajuste = peso * peso * (3 - 2 * peso);
  g.save();
  g.translate(opcoes.x, opcoes.y);
  g.scale(.48 + .52 * ajuste, .78 + .22 * ajuste);
  const ok = desenharAtorRancho(g, { ...opcoes, x: 0, y: 0, id: abre ? id : anterior });
  g.restore();
  return ok;
}

function desenharAmostra(agora) {
  if (!amostraForma || !amostraForma.canvas.closest('details').open) return;
  const g = amostraForma.canvas.getContext('2d');
  g.clearRect(0, 0, 420, 110);
  g.fillStyle = '#53332e';
  g.beginPath();
  g.ellipse(210, 84, 48, 8, 0, 0, Math.PI * 2);
  g.fill();
  desenharTroca(g, { x:210, y:81, escala:1.85, acao:'move', tempo:agora, reduzido:reducedMotion },
    formaEscolhida, amostraForma.anterior, agora - amostraForma.inicio);
}

function startScreen() {
  openPanel(
    'intro', 'Chagasico · Protótipo jogável', 'Rancho ao entardecer',
    'Entre nas duas casas para recuperar vida e evoluir. Use o dash para escapar do chinelo da senhora.'
  );
  const footer = make('div', 'screen-footer');
  footer.append(button('Jogar', quizScreen, 'primary'), backLink());
  if (globalThis.AtlasElenco?.obter('05-1')) panel.append(seletorForma());
  panel.append(footer);
  footer.firstChild.focus();
}

function quizScreen() {
  openPanel(
    'quiz', 'Pergunta de entrada', 'Que moradia é esta?',
    'Como se chama, no contexto de Chagas, a moradia de adobe com frestas onde a vinchuca pode se abrigar?'
  );
  const options = [
    { name: 'Rancho chagásico', correct: true },
    { name: 'Criadouro de mosquitos', correct: false },
    { name: 'Ninho de aves', correct: false }
  ];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  const list = make('div', 'screen-buttons');
  const feedback = make('p', 'muted');
  feedback.setAttribute('role', 'status');
  for (const option of options) {
    const item = button(option.name, () => {
      for (const choice of list.children) choice.disabled = true;
      item.classList.add('selected');
      if (option.correct) item.classList.add('correct');
      feedback.textContent = option.correct
        ? 'Certo. As frestas do adobe podem abrigar a vinchuca.'
        : 'A resposta é rancho chagásico. As frestas oferecem abrigo à vinchuca.';
      const enter = button('Entrar no rancho', () => {
        run = newRun(option.correct);
        formaEmJogo = formaEscolhida;
        transicaoForma = null;
        resume();
      }, 'primary');
      panel.append(enter);
      enter.focus();
    });
    list.append(item);
  }
  panel.append(list, feedback);
  list.firstChild.focus();
}

function resume() {
  if (formaEmJogo !== formaEscolhida) {
    transicaoForma = { anterior: formaEmJogo, inicio: run.time };
    formaEmJogo = formaEscolhida;
  }
  run.hero.forma = formaEmJogo;
  amostraForma = null;
  mode = 'play';
  dialog.close();
  field.focus({ preventScroll: true });
  ui.notice.hidden = true;
  syncHud();
}

function evolutionScreen() {
  const visited = run.houses.filter(house => house.visited).length;
  openPanel('evolution', 'Casa de cura', 'Escolha uma evolução', `Vida recuperada · ${visited} de 2 casas`);
  const options = make('div', 'screen-buttons');
  for (const id of run.choices) {
    const trait = EVOLUTIONS[id];
    const choice = button(trait.name, () => {
      if (chooseEvolution(run, id)) resume();
    });
    choice.append(make('small', '', trait.detail));
    options.append(choice);
  }
  panel.append(options);
  options.firstChild.focus();
}

function finishScreen() {
  const won = run.phase === 'won';
  openPanel(
    'finish', 'Chagasico', won ? 'Rancho concluído' : 'Fim da tentativa',
    won ? 'Você passou pelas duas casas e chegou à saída.' : 'Observe o aviso no chão e use o dash para escapar.'
  );
  if (won && nightBonus(run)) panel.append(make('p', 'reward', 'Bônus noturno preparado.'));
  const footer = make('div', 'screen-footer');
  footer.append(button('Jogar de novo', quizScreen, 'primary'), backLink());
  panel.append(footer);
  footer.firstChild.focus();
}

function pause() {
  if (mode !== 'play' || run?.phase !== 'play') return;
  openPanel('pause', 'Rancho ao entardecer', trainingForm ? 'Treino pausado' : 'Partida pausada');
  const label = make('label', '', 'Controle de ataque ');
  const select = document.createElement('select');
  for (const [value, name] of [['manual', 'Mira manual'], ['auto', 'Ataque automático']]) {
    const option = make('option', '', name);
    option.value = value;
    select.append(option);
  }
  select.value = controlMode;
  select.addEventListener('change', () => {
    controlMode = select.value;
    if (!trainingForm) {
      try {
        const saved = JSON.parse(localStorage.getItem(atlasControls.MORPH_SAVE));
        localStorage.setItem(atlasControls.MORPH_SAVE, JSON.stringify({ ...saved, control: controlMode }));
      } catch {}
    }
    controls.clear();
    syncHud();
  });
  label.append(select);
  const footer = make('div', 'screen-footer');
  footer.append(button('Continuar', resume, 'primary'));
  footer.append(trainingForm ? button('Recomeçar o teste', startTraining) : backLink());
  panel.append(label);
  if (!trainingForm && globalThis.AtlasElenco?.obter('05-1')) panel.append(seletorForma());
  panel.append(footer);
  footer.firstChild.focus();
}

function startTraining() {
  controls.clear();
  run = newTrainingRun(trainingId, (params.get('habilidades') ?? '').split(','));
  formaEscolhida = formaEmJogo = trainingForm;
  transicaoForma = null;
  accumulator = 0;
  document.body.classList.add('ranch-training');
  byId('visits-label').textContent = 'Acertos';
  trainingAttack.hidden = false;
  trainingAttack.textContent = trainingAction;
  trainingAttack.parentElement.append(ui.pause);
  resume();
}

function dashNow() {
  if (mode !== 'play') return;
  const input = controls.movement();
  const length = Math.hypot(input.x, input.y);
  if (!beginDash(run)) return;
  if (length > .05) {
    run.hero.dx = input.x / length;
    run.hero.dy = input.y / length;
    if (Math.abs(input.x) > .01) run.hero.side = Math.sign(input.x);
  }
}

function attackFromControls() {
  const aim = controls.aim();
  const pressed = controls.isAttackHeld() || tapUntil >= run.time;
  const assisted = controlMode === 'auto' || pressed;
  let target = null;
  if (aim) {
    let reach = 1;
    if (trainingId === 'senhora') {
      const mouseDistance = controls.mouseAimDistance?.();
      const closest = closestAttackTarget(run);
      reach = mouseDistance != null ? mouseDistance * WIDTH / field.getBoundingClientRect().width
        : closest ? Math.hypot(closest.x-run.hero.x, closest.y-run.hero.y) : 280;
    }
    target = { x: run.hero.x + aim.x * reach, y: run.hero.y + aim.y * reach };
  } else if (assisted) target = closestAttackTarget(run);
  if ((target || (trainingForm && pressed)) && beginAttack(run, target)) tapUntil = -1;
}

document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  if (mode === 'pause') resume();
});
ui.dash.addEventListener('click', () => {
  dashNow();
  if (mode === 'play') field.focus({ preventScroll: true });
});
ui.pause.addEventListener('click', pause);
trainingAttack.addEventListener('click', () => {
  if (mode !== 'play') return;
  beginAttack(run, closestAttackTarget(run));
  field.focus({ preventScroll: true });
});

function setText(node, value) {
  if (node.textContent !== value) node.textContent = value;
}

function syncHud() {
  const state = run ?? preview;
  const { hero } = state;
  const visited = state.houses.filter(house => house.visited).length;
  const playing = mode === 'play' && state.phase === 'play';
  const charge = Math.max(0, hero.dashReady - state.time);
  ui.health.max = hero.maxHp;
  ui.health.value = hero.hp;
  setText(ui['health-text'], `${hero.hp} / ${hero.maxHp}`);
  setText(ui.houses, trainingForm ? String(state.training?.hits ?? 0) : `${visited} / 2`);
  const practiceGoal = trainingId === 'armadilha' ? 'Aproxime-se e acione o estalo' : 'Acerte os alvos marcados';
  setText(ui.objective, trainingForm ? practiceGoal : state.rewards.size === 2 ? 'Siga para a saída ao norte' : 'Visite as duas casas');
  setText(ui['controls-help'], atlasControls.instructions(controlMode));
  setText(ui.charge, charge ? `${charge.toFixed(1)}s` : '');
  if (trainingForm) trainingAttack.disabled = !playing || hero.dash > 0 || state.time < hero.attackReady;
  ui.pause.disabled = !playing;
  ui.dash.disabled = !playing || charge > 0;
}

function sprite(name, age, x, y, size, { side = 1, spin = 0, anchor = .5, loop = true } = {}) {
  const clip = CLIPS[name];
  const elapsed = Math.floor(age * clip.fps);
  const index = clip.first + (loop ? elapsed % clip.count : Math.min(clip.count - 1, elapsed));
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.scale(side, 1);
  ctx.drawImage(
    art.poses, (index % COLUMNS) * CELL, Math.floor(index / COLUMNS) * CELL, CELL, CELL,
    -size / 2, -size * anchor, size, size
  );
  ctx.restore();
}

function ellipse(x, y, rx, ry, color, outline = null, width = 2) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (color) {
    ctx.fillStyle = color;
    ctx.fill();
  }
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}

function groundWarning(x, y, radius, progress) {
  ellipse(x, y, radius, radius * .71, '#7a233591', '#ffd08a', 3);
  ellipse(x, y, radius * (.42 + progress * .5), radius * .71 * (.42 + progress * .5), null, '#ff945d', 3);
}

function groundLabel(label, x, y, color) {
  ctx.font = '800 19px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = '#382029';
  ctx.strokeText(label, x, y);
  ctx.fillStyle = color;
  ctx.fillText(label, x, y);
}

function drawGround(state) {
  ctx.drawImage(art.terrain, 0, 0, WIDTH, HEIGHT);
  for (const [index, house] of state.houses.entries()) {
    const beam = lampBeam(state, index);
    ctx.beginPath();
    ctx.moveTo(beam.x, beam.y);
    ctx.arc(beam.x, beam.y, beam.reach, beam.angle - beam.width, beam.angle + beam.width);
    ctx.closePath();
    const light = ctx.createRadialGradient(beam.x, beam.y, 0, beam.x, beam.y, beam.reach);
    light.addColorStop(0, '#ffe8a250');
    light.addColorStop(1, '#ffd36e13');
    ctx.fillStyle = light;
    ctx.fill();
    if (state.training) continue;
    const pulse = reducedMotion ? 0 : Math.sin(state.time * 4.2 + index) * 2;
    ellipse(house.x, house.y, 26 + pulse, 17 + pulse, house.visited ? '#34302530' : '#7de87040',
      house.visited ? '#eae0a157' : '#d0ff94', 2.5);
    if (!house.visited) groundLabel('Cura', house.x, house.y + 42, '#e8ffc7');
  }
  if (!state.training && state.rewards.size === 2) {
    ellipse(EXIT.x, EXIT.y, 37, 25, '#753d9080', '#f0cbff', 4);
    ellipse(EXIT.x, EXIT.y, 25, 17, null, '#c68bf1', 3);
    groundLabel('Saída', EXIT.x, EXIT.y - 34, '#f6dcff');
  }
  const guard = state.guard;
  const windup = CLIPS.ladyAttack.event / CLIPS.ladyAttack.fps;
  const spring = CLIPS.trapHit.event / CLIPS.trapHit.fps;
  if (guard.action === 'attack' && !guard.released && guard.aim) {
    groundWarning(guard.aim.x, guard.aim.y, 41, Math.min(1, guard.age / windup));
  }
  if (state.training?.actor === 'senhora' && state.hero.attack && !state.hero.attack.released) {
    const { to, age } = state.hero.attack;
    groundWarning(to.x, to.y, 41, Math.min(1, age / windup));
  }
  if (state.training?.actor === 'armadilha' && state.hero.attack && !state.hero.attack.released) {
    groundWarning(state.hero.x, state.hero.y, TRAP_RADIUS, Math.min(1, state.hero.attack.age / spring));
  }
  for (const trap of state.traps) {
    if (state.training && trap.phase !== 'spent') {
      ellipse(trap.x, trap.y, 32, 16, '#32252e65', '#ffe599', 3);
      groundLabel('Alvo', trap.x, trap.y+33, '#fff0bf');
    }
    if (trap.phase === 'spring' && !trap.struck) {
      groundWarning(trap.x, trap.y, TRAP_RADIUS, Math.min(1, trap.age / spring));
    }
  }
}

function drawActors(state) {
  const { hero, guard } = state;
  const hurtAge = state.time - hero.hitTime;
  const dashClip = CLIPS.playerDash;
  const [acao, clipe, tempo, loop] = hero.dash > 0
    ? ['dash', 'playerDash', dashClip.count / dashClip.fps - hero.dash, false]
    : hero.attack ? ['shoot', 'playerAttack', hero.attack.age, false]
    : hurtAge < CLIPS.playerHit.count / CLIPS.playerHit.fps ? ['hurt', 'playerHit', hurtAge, false]
    : hero.locomocao.intensidade > .02 ? ['move', 'playerMove', hero.locomocao.fase * .46, true] : ['idle', 'playerIdle', state.time, true];
  const actors = [
    {
      y: hero.y, draw() {
        ellipse(hero.x, hero.y, 22, 9, '#43263974');
        if (hero.dash > 0) ellipse(hero.x, hero.y - 3, 27, 15, null, '#f4ffd089', 3);
        const desenhado = desenharTroca(ctx, {
          x:hero.x, y:hero.y, lado:trainingId==='armadilha'?1:hero.locomocao.ladoVisual, acao, tempo,
          reduzido:reducedMotion, locomocao:hero.locomocao
        }, formaEmJogo, transicaoForma?.anterior, state.time - (transicaoForma?.inicio ?? 0));
        if (!desenhado) sprite(clipe, tempo, hero.x, hero.y - 6, 128,
          { side: hero.side, anchor: .53, loop });
      }
    }
  ];
  if (!state.training?.opponent) {
    actors.push({
      y: guard.y, draw() {
        ellipse(guard.x, guard.y, 24, 8, '#38213388');
        const attacking = guard.action === 'attack';
        const desenhada = desenharAtorRancho(ctx, {
          id:'05-7', acao:attacking ? 'shoot' : 'idle', tempo:guard.age,
          x:guard.x, y:guard.y, lado:guard.locomocao.ladoVisual, reduzido:reducedMotion, locomocao:guard.locomocao
        });
        if (!desenhada) sprite(attacking ? 'ladyAttack' : 'ladyIdle', guard.age, guard.x, guard.y, 153,
          { side: guard.side, anchor: .75, loop: !attacking });
      }
    });
  }
  for (const trap of state.traps) {
    actors.push({
      y: trap.y, draw() {
        ellipse(trap.x, trap.y, 22, 7, '#40233182');
        ctx.save();
        if (trap.phase === 'spent') ctx.globalAlpha = .57;
        const striking = trap.phase === 'spring';
        const rearming = trap.phase === 'armed' && trap.rearming;
        const desenhada = desenharAtorRancho(ctx, {
          id:'05-9', acao:striking ? 'shoot' : rearming ? 'rearm' : trap.phase, tempo:trap.age,
          x:trap.x, y:trap.y, lado:trap.facing, reduzido:reducedMotion
        });
        if (!desenhada) sprite(striking ? 'trapHit' : 'trapIdle', trap.age, trap.x, trap.y, 147,
          { side: trap.facing, anchor: .72, loop: !striking });
        ctx.restore();
      }
    });
  }
  actors.sort((a, b) => a.y - b.y);
  for (const actor of actors) actor.draw();
}

function drawEffects(state) {
  for (const projectile of state.projectiles) {
    if (projectile.kind === 'sandal') {
      ellipse(projectile.x, projectile.y, 16, 6, '#43263964');
      const spin = reducedMotion ? 0 : projectile.age * 18;
      if (!desenharChinelo(ctx, projectile.x, projectile.y - projectile.z, spin)) {
        sprite('sandal', 0, projectile.x, projectile.y - projectile.z, 113, { spin });
      }
    } else {
      // O brilho sai do ponto pintado e logo se alinha à trajetória no chão.
      const saida = 1 - Math.min(1,projectile.age/.065);
      const x = projectile.x + projectile.saidaX*saida;
      const y = projectile.y - 13 + projectile.saidaY*saida;
      ellipse(x, y, 11, 8, projectile.cor, '#3f5855', 3);
      ellipse(x, y, 5, 4, '#fffee0');
    }
  }
  for (const effect of state.effects) {
    const t = effect.age / effect.ttl;
    ctx.save();
    ctx.globalAlpha = 1 - t;
    if (effect.type === 'damage') {
      groundLabel(`−${effect.value}`, effect.x, effect.y - 26 - t * 30, '#ffd29d');
    } else if (effect.type === 'heal') {
      ellipse(effect.x, effect.y, 22 + 38 * t, 13 + 23 * t, null, '#d9ffac', 4);
    } else if (effect.type === 'dash') {
      if (!reducedMotion) ellipse(effect.x, effect.y, 11 + 30 * t, 7 + 15 * t, null, '#fff2b4', 3);
    } else {
      const color = effect.type === 'pulse' ? '#bcffd7' : '#ffda98';
      ellipse(effect.x, effect.y, 10 + 51 * t, 7 + 35 * t, null, color, 3);
      if (!reducedMotion) {
        for (let i = 0; i < 5; i++) {
          const angle = i * Math.PI * .4 + .21;
          ellipse(effect.x + Math.cos(angle) * 69 * t,
            effect.y + Math.sin(angle) * 39 * t, 3, 2, color);
        }
      }
    }
    ctx.restore();
  }
}

function draw(state) {
  ctx.setTransform(field.width / WIDTH, 0, 0, field.height / HEIGHT, 0, 0);
  drawGround(state);
  drawActors(state);
  if (mode === 'play') atlasControls.drawAim(ctx, state.hero, controls.aim(), {
    radius: trainingId === 'armadilha' ? TRAP_RADIUS : 0,
    style: trainingForm ? params.get('visualMira') : null
  });
  drawEffects(state);
  if (controls.hasTouch()) {
    const bounds = field.getBoundingClientRect();
    ctx.setTransform(field.width / bounds.width, 0, 0, field.height / bounds.height, 0, 0);
    atlasControls.drawSticks(ctx, controls, bounds.width, bounds.height);
  }
}

function fit() {
  fitArenaCanvas(field, ctx);
}

let clock = 0;
let accumulator = 0;
function frame(now) {
  const elapsed = Math.min(.06, clock ? (now - clock) / 1000 : 0);
  clock = now;
  if (!run) {
    preview.time += elapsed;
    preview.guard.age += elapsed;
  }
  if (mode === 'play') {
    accumulator += elapsed;
    while (accumulator >= 1 / 60) {
      if (run.phase === 'play') attackFromControls();
      stepRun(run, {...controls.movement(), mira:controls.aim(), reduzido:reducedMotion}, 1 / 60);
      accumulator -= 1 / 60;
    }
    if (run.notices.length) {
      ui.notice.textContent = run.notices.at(-1);
      run.notices.length = 0;
      ui.notice.hidden = false;
      noticeUntil = now + 1400;
    } else if (now > noticeUntil) ui.notice.hidden = true;
    if (run.phase === 'evolution') evolutionScreen();
    if (run.phase === 'won' || run.phase === 'lost') finishScreen();
    syncHud();
  } else accumulator = 0;
  draw(run ?? preview);
  desenharAmostra(now / 1000);
  requestAnimationFrame(frame);
}

dialog.showModal();
Promise.all([loadImage('./rancho-arena.webp'), loadImage('./rancho-poses.webp'), globalThis.AtlasElenco?.pronto, viradasRanchoProntas])
  .then(([terrain, poses]) => {
    art = { terrain, poses };
    observeArenaSize(field, fit);
    fit();
    if (trainingForm) startTraining(); else startScreen();
    requestAnimationFrame(frame);
  })
  .catch(() => {
    openPanel('error', 'Chagasico', 'O rancho não carregou', 'Recarregue a página para tentar outra vez.');
    panel.append(button('Recarregar', () => location.reload(), 'primary'), backLink());
  });
