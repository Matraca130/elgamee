import test from 'node:test';
import assert from 'node:assert/strict';
import echinococcus from '../dist/tisulares/echinococcus.js';
import { criarAlvo, criarMundo, passoMundo } from '../dist/tisulares/mundo.js';

function arena({ tracos = [], alvos = [], x = 280, y = 240, reduzido = false } = {}) {
  return criarMundo(echinococcus, { tracos, alvos, x, y, reduzido, modo: 'demonstracao' });
}
function avancar(m, quadros, comando = {}) {
  for (let i = 0; i < quadros; i++) passoMundo(m, comando);
}
function marcas(m, tipo) { return m.marcas.filter(marca => marca.tipo === tipo); }

test('toque entre quadros solta um cisto e a guarda cheia se mantém até a soltura', () => {
  const m = arena();
  passoMundo(m, { iniciouAtaque: true, soltouAtaque: true, mira: { x: 0, y: 1 } });
  assert.equal(m.estado.orbes.length, 1);
  assert.equal(m.estado.orbes[0].raio, 6);
  assert.equal(marcas(m, 'soltura')[0].y, 273);
  assert.equal(m.estado.orbes[0].vx, 0);
  assert.ok(m.estado.orbes[0].vy > 320);
  avancar(m, 138, { atacando: true });
  assert.equal(m.estado.carga, 1);
  assert.equal(marcas(m, 'soltura').length, 1);
  passoMundo(m, { mira: { x: -1, y: 0 } });
  assert.equal(m.estado.orbes.length, 1);
  assert.equal(m.estado.orbes[0].raio, 24);
  assert.equal(m.estado.orbes[0].vx, -390);
  assert.equal(marcas(m, 'soltura')[1].x, 225);
  assert.equal(m.estado.ator.acao, 'tiro');
  avancar(m, 19);
  assert.equal(m.estado.ator.acao, 'idle');
});

test('o cisto se achata antes do dano e a mesma onda acerta o alvo uma vez', () => {
  const alvo = criarAlvo(446, 240, 0, 100), m = arena({ alvos: [alvo] });
  avancar(m, 65, { atacando: true });
  passoMundo(m);
  while (!m.estado.orbes[0].contato) passoMundo(m);
  const sinal = marcas(m, 'contato-cisto')[0];
  assert.ok(Math.abs(sinal.x - (446 - 24 - alvo.raio)) < .001);
  assert.equal(alvo.vida, 100);
  avancar(m, 4);
  assert.equal(m.estado.ondas.length, 0);
  assert.equal(alvo.vida, 100);
  avancar(m, 2);
  assert.equal(m.estado.orbes.length, 0);
  assert.equal(m.estado.ondas.length, 1);
  assert.equal(alvo.vida, 64);
  avancar(m, 42);
  assert.equal(m.acertos, 1);
  assert.equal(marcas(m, 'ruptura').length, 1);
});

test('parede espessa conserva o orbe no primeiro choque e o especial pode romper seu retorno', () => {
  const alvo = criarAlvo(498, 240, 0, 130);
  const m = arena({ tracos: ['parede', 'vesiculas'], alvos: [alvo] });
  avancar(m, 63, { atacando: true });
  passoMundo(m);
  while (!marcas(m, 'ricochete').length) passoMundo(m);
  assert.equal(alvo.vida, 117);
  assert.equal(m.estado.orbes[0].quicou, true);
  assert.ok(m.estado.orbes[0].vx < 0);
  assert.equal(m.estado.filhas.length, 0);
  avancar(m, 7);
  passoMundo(m, { especial: true });
  avancar(m, 6);
  assert.equal(marcas(m, 'ricochete').length, 1);
  assert.equal(marcas(m, 'ruptura').length, 1);
  assert.equal(m.estado.filhas.length, 3);
  assert.ok(m.estado.filhas.every(f => f.vx < 0));
  const verticais = m.estado.filhas.map(f => f.vy).sort((a,b) => a-b);
  assert.ok(verticais[0] < -100 && Math.abs(verticais[1]) < .001 && verticais[2] > 100);
});

test('as filhas podem ferir um alvo além do raio da onda e permanecem independentes da carga seguinte', () => {
  const m = arena({ tracos: ['vesiculas'] });
  avancar(m, 60, { atacando: true });
  passoMundo(m);
  passoMundo(m, { especial: true });
  while (!m.estado.ondas.length) passoMundo(m);
  assert.equal(m.estado.orbes.length, 0);
  const onda = m.estado.ondas[0];
  const alvo = criarAlvo(onda.x + 131, onda.y, 7, 100);
  m.alvos.push(alvo);
  assert.ok(alvo.x - alvo.raio - onda.x > onda.alcance);
  m.tracos.clear();
  avancar(m, 54, { atacando: true });
  assert.equal(alvo.vida, 89);
  assert.equal(m.acertos, 1);
  assert.equal(marcas(m, 'impacto-vesicula').length, 3);
  assert.equal(m.estado.carregando, true);
  assert.equal(m.estado.filhas.length, 0);
});

test('a borda ricocheteia uma vez e o movimento reduzido preserva o contato e a contagem de vesículas', () => {
  for (const reduzido of [false, true]) {
    const m = arena({ tracos: ['vesiculas', 'parede'], x: 923, reduzido });
    passoMundo(m, { iniciouAtaque: true, soltouAtaque: true });
    avancar(m, 120);
    assert.equal(marcas(m, 'ricochete').length, 1);
    assert.equal(marcas(m, 'ruptura').length, 1);
    assert.equal(marcas(m, 'vesicula').length, 2);
    assert.equal(marcas(m, 'impacto-vesicula').length, 2);
    assert.ok(marcas(m, 'ricochete')[0].x >= 950);
  }
});

test('cancelar a guarda preserva projéteis que já saíram', () => {
  const m = arena();
  passoMundo(m, { iniciouAtaque: true, soltouAtaque: true });
  avancar(m, 7, { atacando: true });
  assert.ok(m.estado.carga > 0);
  echinococcus.cancelar(m, m.estado);
  assert.equal(m.estado.carga, 0);
  assert.equal(m.estado.carregando, false);
  assert.equal(m.estado.orbes.length, 1);
  assert.equal(marcas(m, 'soltura').length, 1);
});
