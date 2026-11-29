import assert from 'node:assert/strict';
import test from 'node:test';
import { desenharCompanheiro } from '../dist/arte-toxocara.js';
import { modeloVsr } from '../dist/arte-vsr.js';

function bancada() {
  const chamadas = [];
  const sprite = {};
  const procurar = (...args) => ({ imagem: sprite, x: 0, y: 0, w: 88, h: 64 });
  const contexto = () => {
    const estado = [];
    return new Proxy({
      globalAlpha: 1, fillStyle: null,
      save() { estado.push([this.globalAlpha, this.fillStyle]); },
      restore() { [this.globalAlpha, this.fillStyle] = estado.pop(); },
      createLinearGradient() { return { addColorStop() {} }; },
      drawImage(imagem) { if (imagem === sprite) chamadas.push(['pintura', this.globalAlpha]); },
      fill() { chamadas.push(['preenchimento', this.fillStyle, this.globalAlpha]); },
    }, { get: (o, ch) => o[ch] ?? (() => {}) });
  };
  const ctx = contexto();
  return { ctx, chamadas, procurar, contexto };
}

test('Farejador usa uma única silhueta na diagonal, com as patas orientadas dos dois lados', () => {
  const { ctx, chamadas, procurar, contexto } = bancada();
  globalThis.AtlasElenco = { obter: procurar };
  globalThis.document = { createElement: () => ({ getContext: contexto }) };
  try {
    for (const lado of [-1, 1]) for (const vertical of [-.84, -.61, .61, .84]) {
      chamadas.length = 0;
      const loc = { olharY: vertical, olharX: lado * Math.sqrt(1 - vertical * vertical),
        ladoVisual: lado, intensidade: .6, fase: .31 };
      desenharCompanheiro(ctx, 'farejo', 0, 0, { locomocao: loc });
      const perfil = chamadas.filter(([tipo]) => tipo === 'pintura');
      const axial = chamadas.filter(([,cor]) => cor === '#e29b3a');
      assert.equal(Number(Boolean(perfil.length)) + Number(Boolean(axial.length)), 1);
      assert.equal(Boolean(axial.length), Math.abs(vertical) >= Math.SQRT1_2);
      assert.ok(perfil.every(([,alpha]) => alpha === 1));
      assert.ok(axial.every(([, ,alpha]) => alpha === 1));
    }
  } finally {
    delete globalThis.AtlasElenco;
    delete globalThis.document;
  }
});

test('a íris do VSR e da Confluência aparece numa única camada e se oculta nas costas', () => {
  const { ctx, chamadas, procurar, contexto } = bancada();
  globalThis.AtlasElenco = { obter: procurar };
  globalThis.document = { createElement: () => ({ getContext: contexto }) };
  globalThis.viralMorphology = { defaults: { body: 'base', face: 'base' }, faces: { base: { intensity: 1 } } };
  globalThis.arenaArt = { drawVirus: (g, x, y, r, visual, state) => state.corpoVsr(g) };
  try {
    for (const confluence of [false,true]) for (const lado of [-1,1]) for (const vertical of [-1,-.6,-.2,.2,.6,1]) {
      chamadas.length = 0;
      const loc = { olharY: vertical, olharX: lado*Math.sqrt(1 - vertical*vertical),
        ladoVisual: lado, intensidade:.7, fase:.2, rastroY:vertical, acao:'shoot' };
      modeloVsr.desenharCamadas(ctx, modeloVsr.neutra, { confluence, locomocao:loc });
      const olhos = chamadas.filter(([,cor]) => cor === '#fbefbf');
      assert.equal(olhos.length, vertical === -1 ? 0 : 2);
      assert.ok(olhos.every(([, ,alpha]) => alpha === 1));
    }
  } finally {
    for (const chave of ['AtlasElenco','document','viralMorphology','arenaArt']) delete globalThis[chave];
  }
});
