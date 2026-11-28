/* Pinturas da campanha e do estúdio. O índice é produzido por art/elenco/recortar.py. */
(() => {
  if (globalThis.AtlasElenco) return;

  // INICIO DOS QUADROS
  const quadros = {
    '01-1': [2, 2, 230, 234],
    '01-2': [240, 2, 234, 170],
    '01-3': [478, 2, 234, 233],
    '01-4': [716, 2, 229, 234],
    '01-5': [954, 2, 234, 180],
    '01-6': [1192, 2, 223, 234],
    '02-1': [1430, 2, 234, 234],
    '02-2': [1668, 2, 234, 159],
    '02-3': [2, 240, 234, 230],
    '02-4': [240, 240, 212, 234],
    '02-5': [478, 240, 234, 225],
    '02-6': [716, 240, 234, 170],
    '03-1': [954, 240, 186, 234],
    '03-2': [1192, 240, 192, 234],
    '03-3': [1430, 240, 234, 232],
    '03-4': [1668, 240, 234, 212],
    '03-5': [2, 478, 234, 171],
    '03-6': [240, 478, 214, 234],
    '04-1': [478, 478, 207, 234],
    '04-2': [716, 478, 225, 234],
    '04-3': [954, 478, 234, 190],
    '04-4': [1192, 478, 234, 157],
    '04-5': [1430, 478, 234, 115],
    '04-6': [1668, 478, 234, 174],
    '05-1': [2, 716, 234, 121],
    '05-2': [240, 716, 228, 159],
    '05-3': [478, 716, 234, 92],
    '05-4': [716, 716, 234, 99],
    '05-5': [954, 716, 234, 135],
    '05-6': [1192, 716, 234, 147],
    '05-7': [1430, 716, 170, 234],
    '05-8': [1668, 716, 234, 125],
    '05-9': [2, 954, 231, 234],
    '06-1': [240, 954, 234, 215],
    '06-2': [478, 954, 234, 126],
    '06-3': [716, 954, 234, 189],
    '06-4': [954, 954, 234, 232],
    '06-5': [1192, 954, 234, 134],
    '06-6': [1430, 954, 234, 112],
    '06-7': [1668, 954, 234, 172],
    '06-8': [2, 1192, 234, 166],
    '06-9': [240, 1192, 234, 118],
    '07-1': [478, 1192, 234, 199],
    '07-2': [716, 1192, 234, 212],
    '07-3': [954, 1192, 234, 220],
    '07-4': [1192, 1192, 234, 134],
    '07-5': [1430, 1192, 172, 234],
    '07-6': [1668, 1192, 234, 187],
    '08-1': [2, 1430, 234, 220],
    '08-2': [240, 1430, 164, 234],
    '08-3': [478, 1430, 234, 190],
    '08-4': [716, 1430, 234, 163],
    '08-5': [954, 1430, 234, 199],
    '08-6': [1192, 1430, 234, 168],
    '09-1': [1430, 1430, 234, 143],
    '09-2': [1668, 1430, 234, 178],
    '09-3': [2, 1668, 234, 166],
    '09-4': [240, 1668, 234, 100],
    '10-1': [478, 1668, 234, 144],
    '10-2': [716, 1668, 234, 129],
    '10-3': [954, 1668, 234, 90],
    '10-4': [1192, 1668, 234, 125],
  };
  // FIM DOS QUADROS

  const imagem = typeof Image === 'function' ? new Image() : null;
  let carregada = false;
  const pronto = new Promise(resolve => {
    if (!imagem) {
      resolve(false);
      return;
    }
    imagem.onload = () => {
      carregada = true;
      resolve(true);
    };
    imagem.onerror = () => resolve(false);
    const script = globalThis.document?.currentScript?.src;
    imagem.src = script ? new URL('elenco-sprites.webp', script).href : 'elenco-sprites.webp';
  });

  function obter(id) {
    if (!carregada || !Object.hasOwn(quadros, id)) return null;
    const [x, y, w, h] = quadros[id];
    return { imagem, x, y, w, h };
  }

  function desenhar(ctx, id, cx, cy, largura, altura = largura) {
    const quadro = obter(id);
    if (!quadro || !(largura > 0 && altura > 0)) return false;
    const escala = Math.min(largura / quadro.w, altura / quadro.h);
    const w = quadro.w * escala;
    const h = quadro.h * escala;
    ctx.drawImage(imagem, quadro.x, quadro.y, quadro.w, quadro.h, cx - w / 2, cy - h / 2, w, h);
    return true;
  }

  globalThis.AtlasElenco = { obter, desenhar, pronto };
})();
