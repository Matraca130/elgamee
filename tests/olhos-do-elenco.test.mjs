import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

test('a virada usa o quadro inteiro em alta definição e mantém a saída do laser na íris', () => {
  const atlas = readFileSync(new URL('../dist/gato-virada.webp', import.meta.url));
  assert.equal(atlas.toString('ascii',12,16),'VP8X');
  assert.equal(atlas.readUIntLE(24,3)+1,8*160);
  assert.equal(atlas.readUIntLE(27,3)+1,28*116);
  for (const reduzido of [false, true]) {
    for (const final of [false, true]) {
      const linha=final ? 2 : 16;
      const loc={lado:1, olharX:Math.SQRT1_2, olharY:Math.SQRT1_2, vista:'frente',
        setorVisual:3, acao:'shoot', faseAssinada:7/8, reduzido};
      const {quadros,ctx}=gravar();
      desenharPassadaGato(ctx,final,loc,modeloGato.neutra,{laser:true});
      const [{pintura,args}]=quadros;
      const passo=reduzido ? 4 : 7;
      const [sx,sy,w,h, , ,fw,fh,cx,cy]=olhosPintados[`v${linha}-${passo}`];
      assert.match(pintura[0].args[0].url,/gato-virada\.webp\?v=4$/);
      assert.deepEqual(pintura[0].args.slice(1,5),[passo*160,linha*116,160,116]);
      assert.deepEqual(pintura[1].args.slice(1,5),[sx,sy,w,h]);
      const [,x,y,largura,altura]=args;
      assert.deepEqual([largura,altura],[160*.45,116*.45]);
      assert.deepEqual(pontoOlhoGato(modeloGato.neutra,loc,final),[x+cx*largura/fw,y+cy*altura/fh]);
    }
  }
});

test('o laser do Gato mantém a saída na íris nas duas poses refinadas e em todas as fases', () => {
  for (const [setor,linha] of [[4,3],[5,4]]) {
    const angulo=setor*Math.PI/12;
    for (let fase=0;fase<8;fase++) {
      const loc={lado:1, olharX:Math.cos(angulo), olharY:Math.sin(angulo), vista:'frente',
        setorVisual:setor, acao:'shoot', faseAssinada:fase/8, reduzido:false};
      const {quadros,ctx}=gravar();
      desenharPassadaGato(ctx,true,loc,modeloGato.neutra,{laser:true});
      const [{pintura,args}]=quadros;
      const [sx,sy,w,h, , ,fw,fh,cx,cy]=olhosPintados[`v${linha}-${fase}`];
      assert.deepEqual(pintura[0].args.slice(1,5),[fase*160,linha*116,160,116]);
      assert.deepEqual(pintura[1].args.slice(1,5),[sx,sy,w,h]);
      const [,x,y,largura,altura]=args;
      assert.deepEqual(pontoOlhoGato(modeloGato.neutra,loc,true),[x+cx*largura/fw,y+cy*altura/fh]);
    }
  }
});

test('a muda do Oocisto conserva um único olho equipado antes e depois da troca da casca', () => {
  const origem = {};
  globalThis.AtlasElenco = {
    obter(id) {
      const dados = olhosPintados[id];
      return dados ? { imagem:origem, x:0, y:0, w:dados[6], h:dados[7] } : null;
    }
  };
  try {
    for (const [de, para] of [[0,1],[1,2]]) {
      for (const [t, nivel] of [[0,de],[.24,de],[.49,de],[.5,para],[.64,para],[.89,para],[1,para]]) {
        const { quadros, ctx } = gravar();
        modeloOocisto.desenharCamadas(ctx,modeloOocisto.neutra,{laser:true,nivelMorfologia:para,mudanca:{de,t}});
        assert.equal(quadros.length,1);
        const [sx,sy,w,h] = olhosPintados[['02-1','01-1','01-4'][nivel]];
        assert.deepEqual(quadros[0].pintura[1].args.slice(1,5),[sx,sy,w,h]);
        assert.equal(quadros[0].pintura[1].alpha,1);
      }
    }
  } finally {
    delete globalThis.AtlasElenco;
  }
});
