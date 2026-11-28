import assert from 'node:assert/strict';
import test from 'node:test';
import { modeloLarvaToxocara, modeloOvoToxocara, modeloToxocara, poseAtaqueToxocara } from '../dist/arte-toxocara.js';
import { Personagem2D } from '../dist/personagem-2d.js';

test('a casca e a larva preparam e soltam o tiro sem perder o apoio da passada', () => {
  const ovo = new Personagem2D(modeloOvoToxocara);
  for (const modelo of [modeloToxocara, modeloOvoToxocara, modeloLarvaToxocara]) {
    const rig = new Personagem2D(modelo);
    const passada = (modelo === modeloToxocara ? ovo : rig).pose(.21, 'move');
    assert.ok(passada.y < 0);
    assert.deepEqual(poseAtaqueToxocara(passada, rig.pose(0, 'shoot')), passada);
    const preparo = poseAtaqueToxocara(passada, rig.pose(.105, 'shoot'));
    const soltura = poseAtaqueToxocara(passada, rig.pose(.15, 'shoot'));
    assert.equal(preparo.y, passada.y);
    assert.equal(soltura.y, passada.y);
    assert.ok(preparo.x < passada.x && passada.x < soltura.x);
  }
});

test('o disparo axial acompanha a casca nas vistas dianteira e traseira', () => {
  const rig = new Personagem2D(modeloOvoToxocara);
  const pose = rig.modelo.neutra;
  for (const lado of [-1,1]) {
    const local = { x: 100, y: 100, lado, escala: 1 };
    const frente = rig.ponto('disparo', local, pose, undefined, { olharX: 0, olharY: 1, ladoVisual: lado });
    const costas = rig.ponto('disparo', local, pose, undefined, { olharX: 0, olharY: -1, ladoVisual: lado });
    assert.ok(frente.y > local.y && costas.y < local.y);
    assert.ok(Math.abs(frente.x-local.x) < 3 && Math.abs(costas.x-local.x) < 3);
  }
});
