import assert from 'node:assert/strict';
import test from 'node:test';
import { carregarInfluenza, cristasInfluenza, sobreporTiroAoVoo } from '../dist/influenza-2d.js';
import { modeloVsr } from '../dist/arte-vsr.js';
import { Personagem2D } from '../dist/personagem-2d.js';

function gravarPintura() {
  const boca = [];
  const pilha = [];
  let x = 0, y = 0;
  const comandos = {
    globalAlpha: 1,
    save() { pilha.push([x, y]); },
    restore() { [x, y] = pilha.pop(); },
    translate(dx, dy) { x += dx; y += dy; },
    createLinearGradient() { return { addColorStop() {} }; },
    ellipse(cx, cy, rx, ry) {
      if (Math.abs(rx - 8.9) < 1e-10 && Math.abs(ry - 8.4) < 1e-10) {
        boca.push([x + cx, y + cy]);
      }
    }
  };
  return { boca, ctx: new Proxy(comandos, { get: (obj, chave) => obj[chave] ?? (() => {}) }) };
}

test('as quatro cristas disparam do centro da boca mesmo quando a membrana a encobre', async () => {
  globalThis.Image = class { async decode() {} };
  globalThis.document = { createElement: () => ({ getContext: () => gravarPintura().ctx }) };
  try {
    const modelo = await carregarInfluenza();
    const rig = new Personagem2D(modelo);
    const pose = rig.pose(modelo.clipes.shoot.eventos[0].tempo, 'shoot');
    for (const crista of Object.keys(cristasInfluenza)) {
      for (let setor = 0; setor < 24; setor++) {
        const angulo = setor * Math.PI / 12;
        const olharX = Math.cos(angulo), olharY = Math.sin(angulo);
        const locomocao = { olharX, olharY, ladoVisual: Math.sign(olharX), intensidade: .85,
          acao: 'shoot', fase: .2, rastroX: -olharX, rastroY: -olharY };
        const { boca, ctx } = gravarPintura();
        modelo.desenharCamadas(ctx, pose, { crista, locomocao });
        const ponto = modelo.pontoOrientado(modelo.pontos.disparo, locomocao);
        assert.ok(ponto.every(Number.isFinite));
        const costas = [17,18,19].includes(setor);
        assert.deepEqual(boca, costas ? [] : [ponto], `${crista}, setor ${setor}`);
      }
    }
  } finally {
    delete globalThis.Image;
    delete globalThis.document;
  }
});

test('o tiro de flutuantes parte e volta à mesma pose de voo e mantém o aviso no modo reduzido', () => {
  const rigVsr = new Personagem2D(modeloVsr);
  const voo = rigVsr.pose(.18, 'move');
  const clipe = modeloVsr.clipes.shoot;
  const geometria = ({x, y, giro, sx, sy, vela}) => ({x, y, giro, sx, sy, vela});
  for (const tempo of [0, clipe.duracao]) {
    assert.deepEqual(geometria(sobreporTiroAoVoo(voo, rigVsr.pose(tempo, 'shoot'), false)), geometria(voo));
  }
  const soltura = rigVsr.pose(clipe.eventos[0].tempo, 'shoot');
  const emVoo = sobreporTiroAoVoo(voo, soltura, false);
  assert.equal(emVoo.y, voo.y + soltura.y);
  assert.equal(emVoo.vela, voo.vela + soltura.vela);
  const reduzido = sobreporTiroAoVoo(modeloVsr.neutra, soltura, true);
  assert.deepEqual(reduzido, { ...modeloVsr.neutra, pulso: 1 });
  const bocaAberta = sobreporTiroAoVoo({ ...modeloVsr.neutra, boca: 0 }, { ...soltura, boca: 1 }, true);
  assert.equal(bocaAberta.boca, 1);
});
