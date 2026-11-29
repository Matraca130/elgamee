function carregarVistas(arquivo) {
  if (typeof Image === 'undefined') return null;
  const imagem = new Image();
  imagem.src = new URL(arquivo, import.meta.url).href;
  return imagem;
}

const atlas = carregarVistas('./oocisto-auli-vistas.webp');
const atlasAsas = carregarVistas('./oocisto-auli-vistas-asas.webp');

export function vistaOocisto(loc) {
  const x = Math.abs(loc?.olharX ?? 0);
  const angulo = Math.atan2(x, loc?.olharY ?? 1);
  const graus = angulo * 180 / Math.PI;
  // A vista pintada do flanco cobre também o perfil. As três pinturas
  // compartilham altura e pivô, inclusive quando a face fica encoberta.
  const indice = graus <= 24 ? 0 : graus < 112 ? 1 : 2;
  const lateral = Math.sin(angulo);
  const largura = 62 * (1 - .08 * lateral * lateral);
  const inclinacao = .11 * Math.sin(2 * angulo);
  return { indice, angulo, largura, inclinacao };
}

export function permiteOocistoAuli(aparencia) {
  return Boolean(aparencia.oocistoAuli && !aparencia.laser && !aparencia.crescente);
}

export function oocistoAuliCarregado(asas = false) {
  const base = atlas?.complete && atlas.naturalWidth;
  return Boolean(base && (!asas || (atlasAsas?.complete && atlasAsas.naturalWidth)));
}

export function pontoTiroNormalOocisto(loc) {
  const { angulo, largura, inclinacao } = vistaOocisto(loc);
  const y = 13 * Math.cos(angulo) - 1;
  return [largura * .31 * Math.sin(angulo) + inclinacao * y, y];
}

export function desenharOocistoAuli(ctx, nivel, loc, imagem = atlas, asas = false) {
  if (!imagem?.complete || !imagem.naturalWidth) return false;
  if (asas && !oocistoAuliCarregado(asas)) return false;
  const { indice, largura, inclinacao } = vistaOocisto(loc);
  const recorte = [indice * 192, nivel * 192, 192, 192, -largura / 2, -32, largura, 62];
  ctx.save();
  ctx.transform(1, 0, inclinacao, 1, 0, 0);
  ctx.drawImage(imagem, ...recorte);
  if (asas && indice !== 2) ctx.drawImage(atlasAsas, ...recorte);
  ctx.restore();
  return true;
}

const carregar = imagem => imagem?.decode?.().then(() => true, () => false) ?? Promise.resolve(false);
export const oocistoAuliPronto = Promise.all([carregar(atlas), carregar(atlasAsas)]).then(([pronto]) => pronto);
