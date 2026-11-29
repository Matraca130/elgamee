const atlas = typeof Image === 'undefined' ? null : new Image();
if (atlas) atlas.src = new URL('./oocisto-auli-vistas.webp', import.meta.url).href;

export function vistaOocisto(loc) {
  const x = Math.abs(loc?.olharX ?? 0), y = loc?.olharY ?? 1;
  const graus = Math.atan2(x, y) * 180 / Math.PI;
  const indice = graus <= 21 ? 0 : graus < 71 ? 1 : graus <= 111 ? -1 : 2;
  const referencia = indice === 0 ? 0 : indice === 1 ? 45 : indice === 2 ? 180 : 90;
  const delta = Math.max(-.36, Math.min(.36, (graus - referencia) * Math.PI / 180));
  return { indice, delta };
}

export function permiteOocistoAuli(aparencia) {
  return aparencia.oocistoAuli && !aparencia.laser && !aparencia.crescente && !aparencia.dash;
}

export function desenharOocistoAuli(ctx, nivel, loc, imagem = atlas) {
  const { indice, delta } = vistaOocisto(loc);
  if (indice < 0 || !imagem?.complete || !imagem.naturalWidth) return false;
  const largura = 62 * (1 - Math.abs(delta) * .1);
  ctx.save();
  // A rotação entre desenhos é pequena. Nunca sobrepõe duas silhuetas.
  ctx.transform(1, 0, Math.sin(delta) * .16, 1, 0, 0);
  ctx.drawImage(imagem, indice * 192, nivel * 192, 192, 192, -largura / 2, -32, largura, 62);
  ctx.restore();
  return true;
}

export const oocistoAuliPronto = atlas?.decode?.().then(() => true, () => false) ?? Promise.resolve(false);
