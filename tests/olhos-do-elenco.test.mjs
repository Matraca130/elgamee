import assert from 'node:assert/strict';
import test from 'node:test';
import { olhosPintados } from '../dist/indice-olhos.js';

const camadas = [];
const g = {
  filter: 'none', globalAlpha: 1, globalCompositeOperation: 'source-over',
  clearRect() { camadas.length = 0; },
  save() {},
  restore() { Object.assign(this, { filter: 'none', globalAlpha: 1, globalCompositeOperation: 'source-over' }); },
  drawImage(...args) { camadas.push({ args, alpha: this.globalAlpha, op: this.globalCompositeOperation }); }
};
const tela = { getContext: () => g };
globalThis.document = { createElement: () => tela };
globalThis.Image = class {
  complete = true;
  naturalWidth = 512;
  set src(url) { this.url = url; this.onload?.(); }
};
const { desenharPinturaComOlhos, pontoOlhoNoRecorte } = await import('../dist/olhos-do-elenco.js');
const { modeloGato, modeloOocisto, pontoOlhoGato } = await import('../dist/arte-oocisto.js');
const { desenharPassadaGato } = await import('../dist/gato-passada.js');

function gravar() {
  const quadros = [];
  const destino = {
    drawImage(...args) { quadros.push({ args, pintura: args[0] === tela ? [...camadas] : [] }); },
    globalAlpha: 1
  };
  return { quadros, ctx: new Proxy(destino, { get: (obj, chave) => obj[chave] ?? (() => {}) }) };
}

test('a ativação de laser e impulso substitui a íris antes de aplicar a escala do personagem', () => {
  const id = '02-1';
  const [sx, sy, w, h, dx, dy, fw, fh] = olhosPintados[id];
  const origem = [{}, 0, 0, fw, fh];
  for (const [traco, variacao] of [['laser', 0], ['dash', 1]]) {
    const { quadros, ctx } = gravar();
    desenharPinturaComOlhos(ctx, origem, id, 20, 40, 17, 18, { luz: 1 }, {
      [traco]: true, novoTraco: traco, montagem: .45
    });
    assert.equal(quadros.length, 1);
    const [{ args, pintura }] = quadros;
    assert.deepEqual(args, [tela, 20, 40, 17, 18]);
    assert.deepEqual(pintura[1].args.slice(1), [sx + variacao*w, sy, w, h, dx, dy, w, h]);
    assert.equal(pintura[1].alpha, .45);
    assert.equal(pintura[1].op, 'source-atop');
  }
});

test('as três cascas e os passos do Gato levam o laser ao mesmo quadro da íris', () => {
  for (const [nivel, id] of ['02-1', '01-1', '01-4'].entries()) {
    assert.deepEqual(modeloOocisto.pontos['olho'+nivel], pontoOlhoNoRecorte(id, 47, 52));
  }
  for (const final of [false, true]) {
    for (const reduzido of [false, true]) {
      for (let passo = 0; passo < 8; passo++) {
        const loc = { lado: 1, olharX: 1, olharY: 0, vista: 'perfil', setorVisual: 0,
          acao: 'shoot', faseAssinada: passo/8, reduzido };
        const { quadros, ctx } = gravar();
        desenharPassadaGato(ctx, final, loc, modeloGato.neutra, { laser: true });
        const [{ pintura, args }] = quadros;
        const fase = reduzido ? (passo < 4 ? 0 : 4) : passo;
        const [sx, sy, w, h, , , fw, fh, cx, cy] = olhosPintados[`p${final ? 0 : 3}-${fase}`];
        assert.deepEqual(pintura[1].args.slice(1,5), [sx,sy,w,h]);
        const [, x, y, largura, altura] = args;
        assert.deepEqual(pontoOlhoGato(modeloGato.neutra,loc,final), [x+cx*largura/fw,y+cy*altura/fh]);
      }
    }
  }
});

test('visão de costas do Gato conserva a pintura sem inventar uma segunda íris', () => {
  const loc = { lado: 1, olharX: 0, olharY: -1, vista: 'costas', setorVisual: 18, acao: 'shoot' };
  for (const final of [false, true]) {
    const { quadros, ctx } = gravar();
    desenharPassadaGato(ctx, final, loc, modeloGato.neutra, { laser: true });
    assert.deepEqual(quadros.map(q => q.pintura), [[]]);
    assert.match(quadros[0].args[0].url, /gato-passada\.webp$/);
  }
});
