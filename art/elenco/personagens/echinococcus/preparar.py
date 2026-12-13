"""Exporta o giro e as duas esferas da forma Echinococcus na escala de jogo."""
from argparse import ArgumentParser
from pathlib import Path
import runpy

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates


PASTA = Path(__file__).resolve().parent
PROJETO = PASTA.parents[3]
CELULA = 192
PASSOS = 6

# Quatro marcos por olho: extremidade da pálpebra, canto interno, borda
# inferior e pupila. Os demais mantêm a abertura azul e as junções das placas.
MARCOS = [
    [(55,82),(96,99),(81,114),(85,105),(151,82),(116,100),(129,112),(132,104),
     (93,38),(104,147),(29,96),(26,107),(44,126),(162,77),(58,56)],
    [(98,76),(143,95),(123,112),(126,102),(175,77),(158,95),(165,106),(167,98),
     (124,35),(130,145),(63,98),(45,103),(60,125),(174,74),(81,54)],
    [(137,75),(174,91),(153,108),(156,100),(179,81),(177,92),(179,98),(179,94),
     (132,36),(140,139),(96,99),(70,103),(75,128),(178,69),(104,58)],
    [(157,74),(175,87),(171,101),(171,94),(177,77),(177,84),(178,91),(178,87),
     (142,35),(153,134),(128,100),(104,101),(110,131),(176,71),(134,57)],
    [(173,78),(178,80),(176,85),(177,83),(179,77),(180,80),(182,84),(181,82),
     (151,72),(156,107),(77,92),(32,85),(76,111),(173,75),(102,87)],
]


def pontos_do_contorno(imagem):
    opaco = np.asarray(imagem.getchannel("A")) > 100
    pontos = []
    for angulo in np.linspace(0, 2 * np.pi, 24, endpoint=False):
        distancia = np.arange(95)
        x = np.rint(96 + distancia * np.cos(angulo)).astype(int)
        y = np.rint(92 + distancia * np.sin(angulo)).astype(int).clip(0, CELULA - 1)
        ultimo = np.where(opaco[y, x])[0][-1]
        pontos.append((x[ultimo], y[ultimo]))
    return pontos


def preparar(destino):
    destino.mkdir(parents=True, exist_ok=True)
    pintadas = Image.open(PASTA / "vistas-fonte.webp").convert("RGBA")
    direitas = [pintadas.crop((i * CELULA, 0, (i + 1) * CELULA, CELULA)) for i in range(5)]
    ordem = [0, 1, 2, 3, 4, 3, 2, 1]
    vistas = [direitas[i].transpose(Image.Transpose.FLIP_LEFT_RIGHT) if k > 4 else direitas[i]
              for k, i in enumerate(ordem)]
    # Reutiliza a malha do Gato em um módulo isolado, com a célula deste personagem.
    base = runpy.run_path(str(PROJETO / "art/elenco/preparar-viradas-gatos.py"))
    mapas = base["mapas"]
    mapas.__globals__.update(W=CELULA, H=CELULA)
    pixels = [base["preparar_pixels"](vista) for vista in vistas]
    contornos = [pontos_do_contorno(vista) for vista in vistas]
    atlas = Image.new("RGBA", (CELULA * 7, CELULA * 7))

    def pontos(chave, esquerda):
        anatomia = MARCOS[ordem[chave]]
        if esquerda:
            anatomia = [(CELULA - 1 - x, y) for x, y in anatomia]
            if chave == 0:
                # A vista frontal permanece idêntica ao atravessar o eixo.
                # O olho próximo passa a ser o do outro lado do mesmo desenho.
                frente = MARCOS[0]
                anatomia[:8] = [*frente[4:8], *frente[:4]]
                anatomia[8:10] = frente[8:10]
        return np.array(contornos[chave] + anatomia)

    for indice in range(8 * PASSOS):
        chave, passo = divmod(indice, PASSOS)
        pose = vistas[chave]
        if passo:
            seguinte = (chave + 1) % len(vistas)
            t = passo / PASSOS
            ma, mb = mapas(pontos(chave, chave >= 4), pontos(seguinte, chave >= 4), t)
            aa = map_coordinates(pixels[chave][1], ma, order=1, mode="nearest")
            ab = map_coordinates(pixels[seguinte][1], mb, order=1, mode="nearest")
            alpha = 255 * np.clip(.5 + .72 * ((1 - t) * aa + t * ab), 0, 1)
            # A pele e os olhos sempre provêm de uma só vista; apenas a silhueta
            # interpola seus dois contornos registrados.
            fonte, mapa = (chave, ma) if t <= .5 else (seguinte, mb)
            rgb = [map_coordinates(pixels[fonte][0][:, :, c], mapa, order=1, mode="nearest")
                   for c in range(3)]
            pose = Image.fromarray(np.dstack([*rgb, alpha]).astype("uint8"))
        atlas.alpha_composite(pose, ((indice % 7) * CELULA, (indice // 7) * CELULA))

    atlas.save(destino / "echinococcus-giro.webp", quality=82, method=6)
    with Image.open(PASTA / "orbes-fonte.webp") as esferas:
        esferas.save(destino / "echinococcus-orbes.webp", quality=90, method=6)


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--destino", type=Path, default=PROJETO / "dist/tisulares/arte")
    preparar(parser.parse_args().destino)
