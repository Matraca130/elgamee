const celula = 256;
const apoio = 252 / celula;
const linhas = { '02-3': 0, '02-4': 1, '02-5': 2 };
const atlas = typeof Image === 'function' ? new Image() : null;

// INICIO DAS PONTAS
const pontas = {
  '02-3': [11.5, [128.5, 229], [135.5, 248], [142.0, 235], [129.5, 234]],
  '02-4': [7.5, [129.0, 206], [204.0, 224], [206.5, 211], [129.0, 231]],
  '02-5': [26.5, [127.5, 131], [224.0, 239], [234.0, 245], [127.5, 167]],
};
// FIM DAS PONTAS

export function estudoAuliCarregado() {
  return Boolean(atlas?.complete && atlas.naturalWidth);
}

export const estudosAuliProntos = atlas ? new Promise(resolve => {
  atlas.onload = () => resolve(true);
  atlas.onerror = () => resolve(false);
  atlas.src = new URL('./estudos-toxo-auli.webp', import.meta.url).href;
}) : Promise.resolve(false);

const direcoes = [-6, 0, 3, 6];
const interpolar = (a, b, t) => a + (b - a) * t;

export function vistaEstudoAuli(id, locomocao) {
  const linha = linhas[id];
  if (!Object.hasOwn(linhas, id)) return null;
  const setor = locomocao?.setorVisual ?? 0;
  const espelho = setor > 6 && setor < 18;
  const direita = espelho ? 12 - setor : setor >= 18 ? setor - 24 : setor;
  const coluna = direita < -3 ? 0 : direita <= 1 ? 1 : direita <= 4 ? 2 : 3;
  const { olharX, olharY } = locomocao ?? {};
  const dir = Math.hypot(olharX, olharY) > 0 ? Math.atan2(olharY, Math.abs(olharX)) * 12 / Math.PI : direita;
  const antes = dir < 0 ? 0 : dir < 3 ? 1 : 2;
  const progresso = (dir - direcoes[antes]) / (direcoes[antes + 1] - direcoes[antes]);
  const [y, ...vistas] = pontas[id];
  const largura = interpolar(vistas[antes][1], vistas[antes + 1][1], progresso) / vistas[coluna][1];
  if (linha === 0) return { linha, setor, coluna, espelho, largura, ponta: [.5, .5], apoio, inclinacao: 0 };

  // Projete a largura entre as vistas e passe a ponta pelo arco do olhar.
  // O deslocamento inclina a pintura ao redor do apoio e move a ponta com ela.
  const alvo = (Number.isFinite(olharX) ? olharX < 0 : espelho) ? -1 : 1;
  const u = .5 + alvo * (interpolar(antes === 0 ? celula / 2 : vistas[antes][0],
    antes === 2 ? celula / 2 : vistas[antes + 1][0], progresso) / celula - .5);
  const v = y / celula;
  const origem = .5 + (espelho ? -1 : 1) * (vistas[coluna][0] / celula - .5) * largura;
  return { linha, setor, coluna, espelho, largura, ponta: [u, v], apoio, inclinacao: (u - origem) / (apoio - v) };
}

export function pintarEstudoAuli(ctx, id, tamanho, pose) {
  const vista = pose.vistaAuli;
  if (!vista || vista.linha !== linhas[id] || !estudoAuliCarregado()) return false;
  const metade = tamanho / 2;
  ctx.save();
  ctx.scale(pose.lado, 1);
  ctx.transform(vista.largura, 0, -vista.inclinacao, 1, vista.inclinacao * (vista.apoio - .5) * tamanho, 0);
  if (vista.espelho) ctx.scale(-1, 1);
  ctx.drawImage(atlas, vista.coluna * celula, vista.linha * celula, celula, celula,
    -metade, -metade, tamanho, tamanho);
  ctx.restore();
  return true;
}
