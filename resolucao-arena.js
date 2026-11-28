const pixelsMaximos = 8_388_608;
const ladoMaximo = 4096;

export function arenaResolution(width, height, deviceRatio = 1) {
  if (!(width > 0 && height > 0)) return null;
  // Suporta um quadro 4K e usa a densidade extra da tela quando cabe no mesmo orçamento.
  const ratio = Math.min(2, deviceRatio || 1, ladoMaximo / width, ladoMaximo / height,
    Math.sqrt(pixelsMaximos / (width * height)));
  return {
    ratio,
    pixelWidth: Math.max(1, Math.floor(width * ratio)),
    pixelHeight: Math.max(1, Math.floor(height * ratio))
  };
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
    media?.removeEventListener?.('change', densityChanged);
  };
}
