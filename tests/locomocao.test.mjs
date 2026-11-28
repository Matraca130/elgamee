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
