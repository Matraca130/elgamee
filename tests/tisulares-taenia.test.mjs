import test from 'node:test';
import assert from 'node:assert/strict';
import taenia from '../dist/tisulares/taenia.js';
import { criarLocomocao, atualizarLocomocao } from '../dist/locomocao.js';

const dt = 1 / 60;

function arena(tracos = []) {
  const marcas = [], danos = [];
  const m = {
    largura: 960, altura: 540, tempo: 0, reduzido: false, tracos: new Set(tracos), alvos: [],
    jogador: { x: 360, y: 270, dx: 0, dy: 0, raio: 18, mira: { x: 1, y: 0 }, loc: criarLocomocao(), dash: 0, ferido: 0 },
    ferir(alvo, dano, ix, iy) { alvo.vida -= dano; danos.push({ id: alvo.id, dano, ix, iy }); },
    marcar(tipo, x, y) { marcas.push({ tipo, x, y }); }
  };
  const e = taenia.criar(m);
  function passo(entrada = {}, posicao) {
    const h = m.jogador;
    const x = posicao?.x ?? h.x, y = posicao?.y ?? h.y;
    h.dx = x - h.x; h.dy = y - h.y; h.x = x; h.y = y;
    atualizarLocomocao(h.loc, h.dx, h.dy, dt, { mira: h.mira });
    m.tempo += dt;
    taenia.atualizar(m, e, entrada, dt);
  }
  function alvo(id, x, y) {
    const a = { id, x, y, raio: 9, vida: 140, maxVida: 140 }; m.alvos.push(a); return a;
  }
  return { m, e, passo, alvo, marcas, danos };
}

test('a preparação solta as lâminas nas placas pintadas uma vez, em ambas as origens', () => {
  const { m, e, passo, marcas } = arena(['proglotes', 'retorno']);
  for (let i = 0; i < 6; i++) passo({ atacando: true });
  assert.equal(e.projeteis.length, 0);
  passo({ atacando: true });
  assert.equal(e.projeteis.length, 2);
  const tiros = marcas.filter(marca => marca.tipo === 'taenia-lamina');
  assert.equal(tiros.length, 2);
  assert.ok(Math.abs(tiros[0].x - tiros[1].x) > 100);
  for (const v of e.projeteis) assert.deepEqual({ x: v.x, y: v.y }, e.placas[v.indice]);
  m.jogador.mira = { x: -1, y: 0 };
  for (let i = 0; i < 13; i++) passo({ atacando: true });
  assert.equal(marcas.filter(marca => marca.tipo === 'taenia-lamina').length, 2);
});

test('a esquiva cancela a preparação e a lâmina simples acerta apenas na ida', () => {
  const { e, passo, alvo, marcas, danos } = arena();
  alvo('um', 422, 269);
  passo({ iniciouAtaque: true });
  for (let i = 0; i < 3; i++) passo();
  passo({ iniciouDash: true });
  for (let i = 0; i < 25; i++) passo();
  assert.equal(marcas.length, 0);
  passo({ iniciouAtaque: true });
  for (let i = 0; i < 100; i++) passo();
  assert.equal(e.projeteis.length, 0);
  assert.deepEqual(danos.map(d => d.id), ['um']);
  assert.equal(marcas.filter(marca => marca.tipo === 'taenia-lamina').length, 1);
});

test('a lâmina de retorno atravessa a linha de tiro na volta e alcança a placa', () => {
  const { e, passo, alvo, marcas, danos } = arena(['retorno']);
  const guarda = alvo('guarda', 412, 269);
  passo({ iniciouAtaque: true });
  for (let i = 0; i < 160; i++) {
    const v = e.projeteis[0];
    // A defesa se desloca para interceptar a lâmina no corredor de retorno.
    if (v?.fase === 'volta' && v.x > 465) {
      guarda.y = e.placas[0].y + (v.y - e.placas[0].y) * (guarda.x - e.placas[0].x) / (v.x - e.placas[0].x);
    }
    passo();
  }
  assert.equal(e.projeteis.length, 0);
  assert.equal(marcas.filter(marca => marca.tipo === 'taenia-retorno').length, 1);
  assert.deepEqual(danos.map(d => d.dano), [13, 10]);
});

test('a mira manual atualiza até a soltura enquanto a fita recua', () => {
  const { m, e, passo } = arena(['proglotes']);
  const h = m.jogador;
  for (let i = 0; i < 6; i++) passo({ atacando: true }, { x: h.x - 2, y: h.y });
  assert.equal(h.loc.recuando, true);
  h.mira = { x: 0, y: -1 };
  passo({ atacando: true }, { x: h.x - 2, y: h.y });
  assert.equal(e.projeteis.length, 2);
  for (const v of e.projeteis) assert.equal(v.angulo, -Math.PI / 2);
});

test('a fita percorre o trajeto real e fecha sobre um alvo dentro do círculo', () => {
  const { m, e, passo, alvo, marcas, danos } = arena(['proglotes']);
  const r = 47, cx = m.jogador.x - r, cy = m.jogador.y;
  alvo('dentro', cx, cy);
  alvo('fora', cx + 100, cy + 75);
  for (let i = 1; i <= 120; i++) {
    const angulo = i / 120 * Math.PI * 2;
    passo({}, { x: cx + Math.cos(angulo) * r, y: cy + Math.sin(angulo) * r });
  }
  passo({ especial: true });
  assert.ok(e.recolhimento.fechada);
  assert.ok(e.recolhimento.area > 4900);
  assert.equal(danos.length, 0);
  for (let i = 0; i < 52; i++) passo();
  assert.deepEqual(danos.map(d => d.id), ['dentro']);
  assert.equal(marcas.filter(marca => marca.tipo === 'taenia-laco').length, 1);
});

test('a fita aberta varre o traçado e o gancho puxa o primeiro alvo da mira', () => {
  const { m, e, passo, alvo, danos, marcas } = arena();
  const placa = e.placas[1];
  alvo('sobre', placa.x, placa.y); alvo('longe', placa.x, placa.y - 65);
  passo({ especial: true });
  for (let i = 0; i < 55; i++) passo();
  assert.deepEqual(danos.map(d => d.id), ['sobre']);
  assert.equal(marcas.filter(marca => marca.tipo === 'taenia-varredura').length, 1);
  alvo('frente', 444, 268); alvo('fundo', 475, 268);
  m.jogador.mira = { x: 1, y: 0 };
  passo({ acessorio: true });
  for (let i = 0; i < 35; i++) passo();
  assert.deepEqual(danos.map(d => d.id), ['sobre', 'frente']);
  assert.ok(danos.at(-1).ix < -100);
});

test('a fita ganha proglotes ao longo do tempo e aceita remover o traço durante o retorno', () => {
  const { m, e, passo } = arena(['retorno']);
  const inicial = e.placas.length;
  m.tracos.add('proglotes');
  passo();
  assert.ok(e.placas.length <= inicial + 1);
  for (let i = 0; i < 61; i++) passo();
  assert.equal(e.placas.length, 17);
  passo({ iniciouAtaque: true });
  for (let i = 0; i < 10; i++) passo();
  assert.equal(e.projeteis.length, 2);
  m.tracos.delete('proglotes');
  for (let i = 0; i < 190; i++) passo();
  assert.equal(e.placas.length, inicial); assert.equal(e.projeteis.length, 0);
});
