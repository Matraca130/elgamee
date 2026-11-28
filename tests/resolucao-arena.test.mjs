import assert from 'node:assert/strict';
import test from 'node:test';
import { arenaResolution, fitArenaCanvas, observeArenaSize } from '../dist/resolucao-arena.js';

test('preserva a resolução nativa em tela cheia e usa a densidade extra quando cabe', () => {
  for (const [width, height] of [[1920,1080], [2560,1440], [3840,2160]]) {
    assert.deepEqual(arenaResolution(width,height),{ratio:1,pixelWidth:width,pixelHeight:height});
  }
  assert.deepEqual(arenaResolution(1920,1080,2),{ratio:2,pixelWidth:3840,pixelHeight:2160});
  assert.deepEqual(arenaResolution(390,740,2),{ratio:2,pixelWidth:780,pixelHeight:1480});
  assert.equal(arenaResolution(0,540,2),null);
  for (const [width,height] of [[5120,2880], [7680,1080], [3840,2160]]) {
    const {pixelWidth,pixelHeight}=arenaResolution(width,height,2);
    assert.ok(pixelWidth<=4096 && pixelHeight<=4096 && pixelWidth*pixelHeight<=8_388_608);
  }
});

test('mudanças de densidade reconfiguram o Canvas sem recriar o bitmap quando as dimensões coincidem', t => {
  const window = new EventTarget();
  const medias = [];
  window.devicePixelRatio=1;
  window.matchMedia = query => {
    const media = new EventTarget();
    medias.push({query,media});
    return media;
  };
  Object.defineProperty(globalThis,'window',{configurable:true,value:window});
  t.after(() => delete globalThis.window);

  let width=1, writes=0;
  const canvas = {
    height:1,
    get width() {return width;},
    set width(value) {width=value;writes++;},
    getBoundingClientRect:() => ({width:970,height:662})
  };
  const context={};
  const fit=() => fitArenaCanvas(canvas,context);
  const stop=observeArenaSize(canvas,fit);
  assert.deepEqual(fit(),{width:970,height:662,ratio:1});
  window.dispatchEvent(new Event('resize'));
  assert.equal(writes,1);
  window.devicePixelRatio=2;
  medias[0].media.dispatchEvent(new Event('change'));
  assert.deepEqual([canvas.width,canvas.height],[1940,1324]);
  assert.equal(context.imageSmoothingQuality,'high');
  assert.equal(medias[1].query,'(resolution: 2dppx)');
  stop();
  window.devicePixelRatio=1;
  medias[1].media.dispatchEvent(new Event('change'));
  window.dispatchEvent(new Event('resize'));
  assert.equal(writes,2);
});
