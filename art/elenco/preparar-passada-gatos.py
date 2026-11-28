"""Monta quatro apoios pintados e quatro passagens intermediárias em cada vista."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates

ROOT = Path(__file__).resolve().parents[2]
FONTE = ROOT / 'art/elenco/gatos-vistas.webp'
DESTINO = ROOT / 'dist/gato-passada.webp'
CELULA = (160, 116)
CHAO = 105
# Escala fixa para as três câmeras de cada Gato. A maior dimensão da pata
# levantada nunca altera a escala nem o ponto de referência do corpo.
ESCALAS = (.50,) * 3 + (.57,) * 3
# Centro de cada pata na pintura original (px a partir do contorno opaco).
# Perfil: traseira próxima, traseira distante, dianteira próxima, distante.
PATAS = [
    [[(28,147),(112,147),(162,148),(225,146)],[(52,136),(90,148),(151,148),(205,130)],
     [(94,139),(38,146),(139,148),(216,147)],[(79,147),(58,144),(181,130),(146,147)]],
    [[(42,162),(87,154)],[(38,150),(77,164)],[(44,161),(84,158)],[(46,161),(83,148)]],
    [[(32,150),(70,143)],[(33,129),(71,149)],[(32,143),(70,146)],[(34,149),(71,138)]],
    [[(35,152),(86,150),(124,156),(210,150)],[(41,140),(77,158),(132,157),(183,133)],
     [(80,137),(30,156),(122,155),(206,154)],[(82,156),(45,150),(172,134),(127,156)]],
    [[(38,161),(83,155)],[(33,145),(74,161)],[(44,160),(84,155)],[(39,160),(81,144)]],
    [[(38,154),(78,145)],[(33,133),(70,154)],[(34,153),(78,148)],[(35,153),(77,137)]],
]


def passagem(imagem, inicio, fim):
    """Move pixels de cada canela e pata; o quadril e a cabeça ficam fixos."""
    pixels = np.asarray(imagem)
    yy, xx = np.indices(pixels.shape[:2], dtype=float)
    ox, oy, total = np.zeros_like(xx), np.zeros_like(yy), np.full_like(xx, .14)
    for (x, y), (dest_x, dest_y) in zip(inicio, fim):
        delta = np.clip((np.array((dest_x, dest_y)) - (x, y)) * .5, -16, 16)
        peso = np.exp(-((xx - x - delta[0]) / 15) ** 2 - ((yy - y - delta[1]) / 33) ** 2)
        ox += peso * delta[0]
        oy += peso * delta[1]
        total += peso
    coords = (yy - oy / total, xx - ox / total)
    # RGBa mantém a borda limpa ao amostrar transparência com interpolação.
    premul = np.asarray(imagem.convert('RGBa'))
    amostra = np.stack([map_coordinates(c, coords, order=1) for c in premul.transpose(2,0,1)], axis=-1)
    return Image.fromarray(amostra, 'RGBa').convert('RGBA')


def montar():
    folha = Image.open(FONTE).convert('RGBA')
    dc, dl = folha.width // 4, folha.height // 6
    atlas = Image.new('RGBA', (CELULA[0] * 8, CELULA[1] * 6))
    for linha in range(6):
        escala = ESCALAS[linha]
        for coluna in range(4):
            x, y = coluna * dc, linha * dl
            celula = folha.crop((x,y,x+dc,y+dl))
            bbox = celula.getchannel('A').point(lambda a: 255 if a > 104 else 0).getbbox()
            margem = 6
            box = (bbox[0]-margem,bbox[1]-margem,bbox[2]+margem,bbox[3]+margem)
            arte = celula.crop(box)
            base = np.array(PATAS[linha][coluna]) + margem - 2
            proxima = np.array(PATAS[linha][(coluna+1)%4]) + margem - 2
            quadros = [arte, passagem(arte, base, proxima)]
            for sub, desenho in enumerate(quadros):
                tamanho = tuple(round(v*escala) for v in desenho.size)
                desenho = desenho.resize(tamanho, Image.Resampling.LANCZOS)
                esquerda = (coluna*2 + sub)*CELULA[0] + (CELULA[0] - desenho.width)//2
                topo = linha*CELULA[1] + CHAO - desenho.height + round(margem*escala)
                atlas.paste(desenho, (esquerda,topo))
    atlas.save(DESTINO, quality=94, method=6)


if __name__ == '__main__':
    montar()
