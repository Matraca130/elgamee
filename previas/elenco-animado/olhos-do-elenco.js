import { olhosPintados } from './indice-olhos.js?v=2';

const atlas = new Image();
atlas.src = new URL('./olhos-do-elenco.webp?v=2', import.meta.url).href;
let tela;

export function pontoOlhoPintado(id, x, y, largura, altura) {
  const recorte = olhosPintados[id];
  if (!recorte) return null;
  const [, , , , , , w, h, cx, cy] = recorte;
  return [x + cx * largura / w, y + cy * altura / h];
}

export function pontoOlhoNoRecorte(id, largura, altura, chao) {
  const [, , , , , , w, h] = olhosPintados[id];
  const escala = Math.min(largura / w, altura / h);
  const topo = chao == null ? -h * escala / 2 : chao - h * escala;
  return pontoOlhoPintado(id, -w * escala / 2, topo, w * escala, h * escala);
}

export function desenharPinturaComOlhos(ctx, fonte, id, x, y, largura, altura, pose, aparencia) {
  const [imagem, fx, fy, fw, fh] = fonte;
  const ativo = aparencia.laser ? 'laser' : aparencia.dash ? 'dash' : null;
  const recorte = olhosPintados[id];
  if (!ativo || !recorte || !atlas.complete || !atlas.naturalWidth) {
    ctx.drawImage(imagem, fx, fy, fw, fh, x, y, largura, altura);
    return;
  }
  // A troca de pixels acontece antes da escala e do espelhamento do corpo.
  // Assim o contorno da íris antiga não aparece no filtro de redimensionamento.
  tela ??= document.createElement('canvas');
  if (tela.width !== fw) tela.width = fw;
  if (tela.height !== fh) tela.height = fh;
  const g = tela.getContext('2d');
  g.clearRect(0, 0, fw, fh);
  g.drawImage(imagem, fx, fy, fw, fh, 0, 0, fw, fh);

  const [sx, sy, w, h, dx, dy] = recorte;
  const montagem = aparencia.novoTraco === ativo ? aparencia.montagem ?? 1 : 1;
  const foco = ativo === 'laser' ? pose.luz ?? 0 : Math.max(0, pose.guarda ?? 0) * .35;
  g.save();
  g.globalCompositeOperation = 'source-atop';
  g.globalAlpha = montagem;
  if (foco > 0 && 'filter' in g) g.filter = `brightness(${1 + foco * .48})`;
  g.drawImage(atlas, sx + (ativo === 'dash' ? w : 0), sy, w, h, dx, dy, w, h);
  g.restore();
  ctx.drawImage(tela, x, y, largura, altura);
}
