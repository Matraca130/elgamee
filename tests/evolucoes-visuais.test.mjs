import assert from 'node:assert/strict';
import test from 'node:test';
import { modeloOvoToxocara, modeloToxocara } from '../dist/arte-toxocara.js';
import { criarTrocaCrista, opcoesCrista } from '../dist/influenza-2d.js';
import { Personagem2D } from '../dist/personagem-2d.js';

test('a expansão de cinco hastes vem depois da troca jade e o coral é uma alternativa', () => {
  const ids = atual => opcoesCrista(atual).map(({ id }) => id);
  assert.deepEqual(ids('base'), ['jade', 'coral']);
  assert.deepEqual(ids('jade'), ['expansao', 'coral']);
  assert.deepEqual(ids('expansao'), ['jade', 'coral']);
  assert.deepEqual(ids('coral'), ['jade', 'base']);
});

test('a troca começa na pose atual e emite um único encaixe mesmo com salto de quadro', () => {
  const neutra = { y: 0, giro: 0, recolhimento: 0, luzCrista: 0 };
  const modelo = { neutra, clipes: { idle: { duracao: 1, loop: true, quadros: [neutra] } } };
  const poseAtual = { ...neutra, y: -3, giro: .18 };
  const animacao = criarTrocaCrista(modelo, poseAtual);
  assert.equal(animacao.pose().y, poseAtual.y);
  assert.equal(animacao.pose().giro, poseAtual.giro);
  const eventos = [];
  const emitir = (nome, pose) => eventos.push({ nome, pose });
  assert.equal(animacao.avancar(.23, emitir), false);
  assert.deepEqual(eventos, []);
  assert.equal(animacao.avancar(.8, emitir), true);
  assert.equal(animacao.avancar(.8, emitir), true);
  assert.equal(eventos.length, 1);
  assert.equal(eventos[0].nome, 'encaixe-crista');
  assert.ok(eventos[0].pose.recolhimento > .9);
  assert.equal(animacao.pose().recolhimento, 0);
});

test('a passada da casca tem impulso, giro e pouso sem alterar o clipe da larva', () => {
  const ovo = new Personagem2D(modeloOvoToxocara);
  assert.ok(ovo.pose(.20, 'move').y < 0);
  assert.ok(ovo.pose(.29, 'move').giro > ovo.pose(.20, 'move').giro);
  assert.ok(ovo.pose(.39, 'move').y > 0);
  assert.deepEqual(ovo.pose(0, 'move'), ovo.pose(.52, 'move'));
  assert.notEqual(modeloToxocara.clipes.move, modeloOvoToxocara.clipes.move);
  assert.equal(modeloOvoToxocara.clipes.shoot.eventos, modeloToxocara.clipes.shoot.eventos);
});
