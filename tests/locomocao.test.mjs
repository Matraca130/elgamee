import test from 'node:test';
import assert from 'node:assert/strict';
import { criarLocomocao, atualizarLocomocao } from '../dist/locomocao.js';
import { Personagem2D } from '../dist/personagem-2d.js';

const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ≠ ${b}`);

test('a passada depende da distância, inclusive com um quarto do analógico ou contra a parede', () => {
  const inteiro = criarLocomocao(), parcial = criarLocomocao();
  atualizarLocomocao(inteiro, 28, 0, .5);
  atualizarLocomocao(parcial, 7, 0, .5);
  perto(inteiro.fase, .5);
  perto(parcial.fase, inteiro.fase / 4);
  atualizarLocomocao(inteiro, 0, 0, .5);
  perto(inteiro.fase, .5);
  assert.equal(inteiro.andando, false);
  assert.equal(inteiro.intensidade, 0);
  atualizarLocomocao(inteiro, 40, 0, .1, {suspenso:true});
  perto(inteiro.fase, .5);
});

test('subir, descer, virar e oscilar perto da diagonal preserva apoio e evita alternância de vista', () => {
  const l = criarLocomocao();
  atualizarLocomocao(l, 0, -3, .04);
  assert.equal(l.vista, 'costas');
  atualizarLocomocao(l, 3.02, -3, .04);
  assert.equal(l.vista, 'costas');
  atualizarLocomocao(l, 4, -1, .04);
  assert.equal(l.vista, 'perfil');
  atualizarLocomocao(l, 3, 3.02, .04);
  assert.equal(l.vista, 'perfil');
  atualizarLocomocao(l, 0, 3, .04);
  assert.equal(l.vista, 'frente');
  const fase = l.fase;
  atualizarLocomocao(l, -1, 0, .04);
  assert.equal(l.lado, -1);
  perto(l.fase, fase + 1/56);
  perto(l.faseAssinada, l.fase);
  atualizarLocomocao(l, 0, 0, .1);
  assert.equal(l.lado,-1);
  assert.equal(l.vista,'perfil');
});

test('recuo parte da fase atual, passo lateral preserva a mira e o repouso não soma distância', () => {
  const l = criarLocomocao(), mira = { x: 1, y: 0 };
  atualizarLocomocao(l, 12, 0, .1, {mira});
  atualizarLocomocao(l, -3, 0, .05, {mira});
  perto(l.faseAssinada, 9/56);
  assert.equal(l.recuando,true);
  assert.equal(l.lado,1);
  atualizarLocomocao(l, 0, 3, .05, {mira});
  perto(l.lateral, 1);
  perto(l.frente, 0);
  perto(l.faseAssinada, 12/56);
  assert.equal(l.vista, 'perfil');
  atualizarLocomocao(l, 0, 0, .3, {mira:{x:0,y:-1}});
  assert.equal(l.vista, 'costas');
  perto(l.faseAssinada,12/56);
});

test('uma trajetória igual a 30 e 60 Hz tem a mesma fase e a mesma intensidade', () => {
  function percorrer(n) {
    const l=criarLocomocao();
    for(let i=0;i<n;i++)atualizarLocomocao(l, 64/n, 48/n, 1/n, {velocidade:160});
    return l;
  }
  const a=percorrer(30), b=percorrer(60);
  perto(a.fase,b.fase);
  perto(a.intensidade,b.intensidade);
  perto(a.intensidade,.5*(1-Math.exp(-21)));
});

test('a origem do disparo acompanha o mesmo giro da ilustração ao mirar na vertical', () => {
  const pose={x:1,y:-2,giro:0,sx:2,sy:1};
  const rig=new Personagem2D({
    neutra:pose,clipes:{idle:{duracao:1,quadros:[{...pose,tempo:0}]}},
    pontos:{olho:[2,-3]},inclinacao:loc=>loc?.olharY*Math.PI/2 || 0,
    desenharCamadas(){}
  });
  const posicao={x:20,y:15,lado:-1,escala:2};
  const loc={olharY:1};
  let giroPintado;
  const ctx={save(){},restore(){},translate(){},scale(){},rotate(a){giroPintado=a;}};
  rig.desenhar(ctx,posicao,pose,{locomocao:loc});
  perto(giroPintado,Math.PI/2);
  const ponto=rig.ponto('olho',posicao,pose,[3,-1],loc);
  perto(ponto.x,16);
  perto(ponto.y,23);
});

test('a mira inverte no primeiro quadro e o desenho cruza os setores intermediários', () => {
  const l = criarLocomocao(), visitados = new Set([l.setorVisual]);
  const mira = {x:-1,y:0}, dt = 1/60;
  atualizarLocomocao(l, 1, 0, dt, {mira});
  assert.equal(l.alvoOlharX, -1);
  assert.equal(l.lado, -1);
  assert.equal(l.ladoVisual, 1);
  assert(l.olharX > 0 && l.giro > 0);
  assert(l.recuando);
  visitados.add(l.setorVisual);
  const apoio = l.faseAssinada;
  for (let i = 0; i < 30; i++) {
    atualizarLocomocao(l, 0, 0, dt);
    visitados.add(l.setorVisual);
  }
  const setores = [...visitados];
  assert.equal(setores.length, 13);
  assert.equal(setores.at(-1), 12);
  assert(setores.every((valor,i) => i === 0 || valor > setores[i-1] && valor-setores[i-1] === 1));
  assert.equal(l.ladoVisual, -1);
  perto(l.olharX, -1);
  perto(l.faseAssinada, apoio);
  assert(l.giro < .0001);
});

test('giro de 180 graus tem a mesma orientação com intervalos regulares ou variáveis', () => {
  function percurso(deltas) {
    const l = criarLocomocao();
    for (const dt of deltas) atualizarLocomocao(l, 90*dt, 0, dt, {mira:{x:-1,y:0}});
    return l;
  }
  // Compara dentro do trecho de freio, quando a virada ainda está acontecendo.
  const a = percurso(Array(12).fill(1/60));
  for (const deltas of [Array(6).fill(1/30), [.011,.045,.017,.022,.054,12/60-.149]]) {
    const b = percurso(deltas);
    for (const campo of ['olharX','olharY','giro','fase','faseAssinada']) perto(a[campo],b[campo]);
    assert.equal(a.setorVisual, b.setorVisual);
  }
});

test('uma nova direção no meio da virada parte da pose corrente e o ruído de mira preserva a vista', () => {
  const l = criarLocomocao();
  atualizarLocomocao(l, 0, 0, .05, {mira:{x:-1,y:0}});
  assert.equal(l.setorVisual, 3);
  const anterior = Math.atan2(l.olharY,l.olharX);
  atualizarLocomocao(l, 0, 0, 1/60, {mira:{x:1,y:0}});
  const atual = Math.atan2(l.olharY,l.olharX);
  assert(atual < anterior && atual > 0);
  assert(anterior-atual < Math.PI/8);
  assert.equal(l.alvoOlharX, 1);
  function olhar(graus) {
    const angulo = graus*Math.PI/180;
    atualizarLocomocao(l, 0, 0, .5, {mira:{x:Math.cos(angulo),y:Math.sin(angulo)}});
  }
  olhar(0);
  for (const angulo of [7,8,7.5,8.5]) {
    olhar(angulo);
    assert.equal(l.setorVisual,0);
  }
  olhar(10);
  assert.equal(l.setorVisual,1);
  olhar(7);
  assert.equal(l.setorVisual,1);
});

test('movimento reduzido conserva a direção pedida e a fase enquanto elimina o giro secundário', () => {
  const l = criarLocomocao();
  atualizarLocomocao(l, 4, 0, 1/60, {mira:{x:-1,y:-1}, reduzido:true});
  perto(l.olharX,-Math.SQRT1_2);
  perto(l.olharY,-Math.SQRT1_2);
  assert.equal(l.ladoVisual,-1);
  assert.equal(l.setorVisual,15);
  perto(l.giro,0);
  perto(l.fase,4/56);
});
