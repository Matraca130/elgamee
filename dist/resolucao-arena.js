const pixelsMaximos = 8_388_608;
const ladoMaximo = 4096;
// Até 24 MiB RGBA para a densidade extra, dentro do limite total de 32 MiB.
const pixelsAltaDensidade = 6_291_456;

export function arenaResolution(width, height, deviceRatio = 1) {
  if (!(Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0)) return null;
  const area = width * height;
  const density = Number.isFinite(deviceRatio) && deviceRatio > 0 ? deviceRatio : 1;
  // As telas 3× aproveitam até 6 MP. A resolução nativa de desktops 4K
  // e de telas 2× continua disponível sob o teto global.
  const densityLimit = Math.max(2, Math.min(3, Math.sqrt(pixelsAltaDensidade / area)));
  const ratio = Math.min(densityLimit, density, ladoMaximo / width, ladoMaximo / height,
    Math.sqrt(pixelsMaximos / area));
  return {
    ratio,
    pixelWidth: Math.max(1, Math.floor(width * ratio)),
    pixelHeight: Math.max(1, Math.floor(height * ratio))
  };
}

export function roomRasterPlan(size, scale, ratio, sourcePixels = Infinity) {
  const displayPixels = Math.max(1, Math.round(size * scale * ratio));
  // Cenário pintado fica no orçamento anterior de cache; não cresce junto
  // do bitmap principal acima de 2×. Sprites e efeitos conservam o DPR novo.
  const cacheLimit = Math.max(1, Math.round(size * scale * 2));
  // Se for necessário ampliar na tela, guarde a pintura até o seu tamanho
  // original. Isso evita redimensionar a mesma imagem em duas etapas.
  const rasterPixels = displayPixels <= cacheLimit ? displayPixels : Math.min(cacheLimit, sourcePixels);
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
