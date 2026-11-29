import assert from 'node:assert/strict';
import test from 'node:test';
import { arenaResolution, fitArenaCanvas, observeArenaSize, roomRasterPlan } from '../dist/resolucao-arena.js';

test('preserva a resolução nativa em tela cheia e usa a densidade extra quando cabe', () => {
  for (const [width, height] of [[1920,1080], [2560,1440], [3840,2160]]) {
    assert.deepEqual(arenaResolution(width,height),{ratio:1,pixelWidth:width,pixelHeight:height});
  }
  assert.deepEqual(arenaResolution(1920,1080,2),{ratio:2,pixelWidth:3840,pixelHeight:2160});
  assert.deepEqual(arenaResolution(390,740,2),{ratio:2,pixelWidth:780,pixelHeight:1480});
  assert.deepEqual(arenaResolution(390,740,3),{ratio:3,pixelWidth:1170,pixelHeight:2220});
  assert.deepEqual(arenaResolution(740,390,3),{ratio:3,pixelWidth:2220,pixelHeight:1170});
  assert.deepEqual(arenaResolution(430,932,3),{ratio:3,pixelWidth:1290,pixelHeight:2796});
  assert.deepEqual(arenaResolution(1024,768,3),{ratio:Math.sqrt(8),pixelWidth:2896,pixelHeight:2172});
  assert.deepEqual(arenaResolution(1280,720,3),{ratio:Math.sqrt(6_291_456/(1280*720)),pixelWidth:3344,pixelHeight:1881});
  assert.deepEqual(arenaResolution(1920,1080,3),{ratio:2,pixelWidth:3840,pixelHeight:2160});
  assert.deepEqual(arenaResolution(3840,2160,3),arenaResolution(3840,2160,2));
  assert.equal(arenaResolution(0,540,2),null);
  assert.equal(arenaResolution(Infinity,540,2),null);
  for (const [width,height] of [[5120,2880], [7680,1080], [3840,2160]]) {
    const {pixelWidth,pixelHeight}=arenaResolution(width,height,3);
    assert.ok(pixelWidth<=4096 && pixelHeight<=4096 && pixelWidth*pixelHeight<=8_388_608);
  }
});

test('densidade da tela não multiplica a memória do cache de pintura do cenário', () => {
  assert.deepEqual(roomRasterPlan(760,1.13,1),{displayPixels:859,rasterPixels:859});
  assert.deepEqual(roomRasterPlan(760,1.13,2),{displayPixels:1718,rasterPixels:1718});
  assert.deepEqual(roomRasterPlan(760,1.13,3),{displayPixels:2576,rasterPixels:1718});
  // A pintura hepática tem 1254 px e os recortes respiratórios têm 596 px.
  assert.deepEqual(roomRasterPlan(760,1.13,3,1254),{displayPixels:2576,rasterPixels:1254});
  assert.deepEqual(roomRasterPlan(760,1.13,3,596),{displayPixels:2576,rasterPixels:596});
  assert.deepEqual(roomRasterPlan(760,1.13,2,596),{displayPixels:1718,rasterPixels:1718});
});

test('mudanças de densidade reconfiguram o Canvas sem recriar o bitmap quando as dimensões coincidem', t => {
  const window = new EventTarget();
  const medias = [];
  window.devicePixelRatio=1;
  window.visualViewport=new EventTarget();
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
  window.visualViewport.dispatchEvent(new Event('resize'));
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
  window.visualViewport.dispatchEvent(new Event('resize'));
  assert.equal(writes,2);
});
