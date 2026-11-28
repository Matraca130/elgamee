"""Separa o corpo de 04-1 para que o rig articule cauda, olhos, núcleo e crista."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve
from PIL import Image, ImageDraw
from recortar import ARTE, DIST, pintar_recorte


def contorno(tamanho):
    escala = 4
    pontos = []
    curvas = [
        [(31,151),(31,109),(69,76),(114,76)],
        [(114,76),(159,74),(199,98),(204,144)],
        [(204,144),(211,194),(173,232),(120,231)],
        [(120,231),(68,234),(31,204),(31,151)],
    ]
    for curva in curvas:
        a,b,c,d = np.asarray(curva)
        for t in np.linspace(0,1,41):
            p = (1-t)**3*a+3*t*(1-t)**2*b+3*t*t*(1-t)*c+t**3*d
            pontos.append(tuple(p*escala))
    im = Image.new("L",tuple(n*escala for n in tamanho))
    ImageDraw.Draw(im).polygon(pontos, fill=255)
    return im.resize(tamanho,Image.Resampling.LANCZOS)


def fundo_da_face(im):
    # Interpola a cor que fica atrás das peças móveis, preservando as facetas
    # e as massas de luz originais fora das áreas que a animação substitui.
    rgb = np.asarray(im.convert("RGB")).astype(float)
    mascara = Image.new("1", im.size)
    traco = ImageDraw.Draw(mascara)
    traco.polygon([(86,106),(132,119),(140,125),(179,108),(185,121),(181,146),
                   (172,161),(152,162),(141,143),(136,157),(125,163),
                   (108,160),(97,150),(94,130),(85,122)],fill=1)
    traco.ellipse((155,158,186,178),fill=1)
    traco.ellipse((67,167,144,217),fill=1)
    mask = np.asarray(mascara,dtype=bool)
    ys,xs = np.where(mask)
    indice = np.full(mask.shape,-1)
    indice[ys,xs] = np.arange(len(ys))
    lin = [np.arange(len(ys))]
    col = [np.arange(len(ys))]
    peso = [np.full(len(ys),4)]
    borda = np.zeros((len(ys),3))
    for dy,dx in ((-1,0),(1,0),(0,-1),(0,1)):
        vizinho = indice[ys+dy,xs+dx]
        dentro = vizinho>=0
        lin.append(np.flatnonzero(dentro))
        col.append(vizinho[dentro])
        peso.append(-np.ones(np.count_nonzero(dentro)))
        borda[~dentro] += rgb[(ys+dy)[~dentro],(xs+dx)[~dentro]]
    difusao = coo_matrix((np.concatenate(peso),(np.concatenate(lin),np.concatenate(col)))).tocsc()
    rgb[ys,xs] = spsolve(difusao,borda)
    return Image.fromarray(rgb.clip(0,255).astype("uint8"))


if __name__ == "__main__":
    im = pintar_recorte(Image.open(ARTE/"propostas/04-1.webp"),"04-1")
    if im.size != (207,234):
        raise ValueError("Rever os encaixes do Influenza na prancha 04-1")
    corpo = fundo_da_face(im)
    corpo.putalpha(contorno(im.size))
    corpo.crop((29,74,207,234)).save(DIST/"influenza-membrana.webp",quality=96,method=6)
