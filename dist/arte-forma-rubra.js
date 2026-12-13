const celula = 192;
const quadrosPigmento = 28;
const origensDoPigmento = [[96, 146], [137, 137], [96, 147]];
const atlasPigmentados = new WeakMap();
const vinho = [71, 23, 43];
const carmim = [175, 30, 66];
const coral = [249, 89, 102];
let atlasDoNavegador;

const limitar = valor => Math.max(0, Math.min(1, valor));

function telaDoAtlas(ctx) {
  const largura = 3 * celula;
  if (typeof OffscreenCanvas !== 'undefined') return new OffscreenCanvas(largura, celula);
  const tela = ctx.canvas.ownerDocument?.createElement('canvas');
  if (!tela) return new ctx.canvas.constructor(largura, celula);
  tela.width = largura;
  tela.height = celula;
  return tela;
}

function imagemBase(imagem) {
  if (imagem) return imagem;
  if (!atlasDoNavegador && typeof Image !== 'undefined') {
    atlasDoNavegador = new Image();
    atlasDoNavegador.src = new URL('./oocisto-auli-vistas.webp', import.meta.url).href;
  }
  return atlasDoNavegador;
}

function prepararVista(ctx, indice) {
  const [origemX, origemY] = origensDoPigmento[indice];
  const base = ctx.getImageData(indice * celula, 0, celula, celula);
  const tinta = ctx.createImageData(celula, celula);
  tinta.data.set(base.data);
  const pixels = [];
  const cores = [];
  const distancias = [];
  let distanciaMaxima = 1;

  for (let i = 0; i < base.data.length; i += 4) {
    const r = base.data[i], g = base.data[i + 1], b = base.data[i + 2];
    // Pigmenta só a tinta verde da carapaça. A íris, os dourados e o contorno
    // mantêm os mesmos pixels da pintura original, inclusive durante a virada.
    if (base.data[i + 3] < 12 || g - r < 12 || b - r < 9) continue;
    const pixel = i / 4;
    const distancia = Math.hypot(pixel % celula - origemX, Math.floor(pixel / celula) - origemY);
    const tom = limitar(((g + b) * .5 - 52) / 92);
    const de = tom < .55 ? vinho : carmim;
    const ate = tom < .55 ? carmim : coral;
    const trecho = tom < .55 ? tom / .55 : (tom - .55) / .45;
    pixels.push(i);
    distancias.push(distancia);
    distanciaMaxima = Math.max(distancia, distanciaMaxima);
    for (let canal = 0; canal < 3; canal++) cores.push(de[canal] + (ate[canal] - de[canal]) * trecho);
  }

  return {
    base, tinta, pixels: Uint32Array.from(pixels), cores: Uint8Array.from(cores),
    distancias: Float32Array.from(distancias, distancia => distancia / distanciaMaxima),
    quadro: -1, reduzido: false
  };
}

function prepararAtlas(ctx, imagem) {
  const tela = telaDoAtlas(ctx);
  // A folha de saída tem o primeiro estágio completo no mesmo formato do
  // atlas original. `desenharOocistoAuli` escolhe e posiciona a vista ativa.
  tela.complete = true;
  tela.naturalWidth = tela.width;
  const desenho = tela.getContext('2d', { willReadFrequently: true });
  desenho.drawImage(imagem, 0, 0, tela.width, celula, 0, 0, tela.width, celula);
  const vistas = Array(origensDoPigmento.length).fill(null);
  const preparado = { tela, desenho, vistas };
  atlasPigmentados.set(imagem, preparado);
  return preparado;
}

function pintarOnda(vista, quadro, reduzido) {
  const larguraDaFrente = .23;
  const frente = quadro / quadrosPigmento * (1 + larguraDaFrente);
  const base = vista.base.data;
  const nova = vista.tinta.data;
  for (let j = 0; j < vista.pixels.length; j++) {
    const i = vista.pixels[j];
    const avanço = limitar((frente - vista.distancias[j]) / larguraDaFrente);
    const mistura = avanço * avanço * (3 - 2 * avanço);
    const brilho = reduzido ? 0 : 4 * mistura * (1 - mistura);
    nova[i] = base[i] + (vista.cores[j * 3] - base[i]) * mistura + 28 * brilho;
    nova[i + 1] = base[i + 1] + (vista.cores[j * 3 + 1] - base[i + 1]) * mistura + 9 * brilho;
    nova[i + 2] = base[i + 2] + (vista.cores[j * 3 + 2] - base[i + 2]) * mistura + 12 * brilho;
  }
  vista.quadro = quadro;
  vista.reduzido = reduzido;
}

export function atlasFormaRubra(ctx, atlas, indice, forma, reduzido) {
  if (!forma) return atlas;
  const intensidade = Math.max(limitar(forma.intensidade ?? 0), .17 * limitar(forma.carga ?? 0));
  const quadro = Math.round(intensidade * quadrosPigmento);
  if (!quadro) return atlas;
  const imagem = imagemBase(atlas);
  if (!imagem?.complete || !imagem.naturalWidth) return atlas;
  const pintura = atlasPigmentados.get(imagem) ?? prepararAtlas(ctx, imagem);
  const vista = pintura.vistas[indice] ?? (pintura.vistas[indice] = prepararVista(pintura.desenho, indice));
  if (vista.quadro !== quadro || vista.reduzido !== reduzido) {
    pintarOnda(vista, quadro, reduzido);
    pintura.desenho.putImageData(vista.tinta, indice * celula, 0);
  }
  return pintura.tela;
}
