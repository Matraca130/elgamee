const pixelsMaximos = 8_388_608;
const ladoMaximo = 4096;
// Até 16 MiB RGBA no bitmap principal para elevar a densidade acima de 2×.
const pixelsAltaDensidade = 4_194_304;

export function arenaResolution(width, height, deviceRatio = 1) {
  if (!(Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0)) return null;
  const area = width * height;
  const density = Number.isFinite(deviceRatio) && deviceRatio > 0 ? deviceRatio : 1;
  // Telefones 3× não precisam ampliar o bitmap 2× quando a área cabe no orçamento.
  // Acima de 4 MP a elevação cede lugar ao teto anterior, sem afetar desktop 4K.
  const densityLimit = Math.max(2, Math.min(3, Math.sqrt(pixelsAltaDensidade / area)));
  const ratio = Math.min(densityLimit, density, ladoMaximo / width, ladoMaximo / height,
    Math.sqrt(pixelsMaximos / area));
  return {
    ratio,
    pixelWidth: Math.max(1, Math.floor(width * ratio)),
    pixelHeight: Math.max(1, Math.floor(height * ratio))
  };
}

export function roomRasterPlan(size, scale, ratio) {
  const displayPixels = Math.max(1, Math.round(size * scale * ratio));
  // Cenário pintado fica no orçamento anterior de cache; não cresce junto
  // do bitmap principal acima de 2×. Sprites e efeitos conservam o DPR novo.
  const rasterPixels = Math.min(displayPixels, Math.max(1, Math.round(size * scale * 2)));
  return { displayPixels, rasterPixels };
}

export function fitArenaCanvas(canvas, context, bounds = canvas.getBoundingClientRect()) {
  const {width, height} = bounds;
  const resolution = arenaResolution(width, height, window.devicePixelRatio);
  if (!resolution) return null;
  const {ratio, pixelWidth, pixelHeight} = resolution;
  if (canvas.width !== pixelWidth) canvas.width = pixelWidth;
  if (canvas.height !== pixelHeight) canvas.height = pixelHeight;
  context.imageSmoothingQuality = 'high';
  return {width, height, ratio};
}

export function observeArenaSize(target, resize) {
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  observer?.observe(target);
  window.addEventListener('resize', resize);
  const visibleViewport = window.visualViewport;
  visibleViewport?.addEventListener('resize', resize);
  let media;
  function watchDensity() {
    media?.removeEventListener?.('change', densityChanged);
    media = window.matchMedia?.(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    media?.addEventListener?.('change', densityChanged);
  }
  function densityChanged() {
    watchDensity();
    resize();
  }
  watchDensity();
  return () => {
    observer?.disconnect();
    window.removeEventListener('resize', resize);
    visibleViewport?.removeEventListener('resize', resize);
    media?.removeEventListener?.('change', densityChanged);
  };
}
