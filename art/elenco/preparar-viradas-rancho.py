"""Alinha as vistas da Senhora e do Barbeiro ao perfil aprovado e ao apoio dos pés."""
from pathlib import Path
import runpy

import numpy as np
from PIL import Image

PASTA = Path(__file__).resolve().parent
DIST = PASTA.parents[1] / 'dist'
malha = runpy.run_path(str(PASTA / 'preparar-viradas-gatos.py'))
W, H, CHAO = 160, 116, 110
# Retângulo do perfil na prancha 05 e tamanho de cada forma no plano dos pés.
FORMAS = [
    ((954,716,234,135),(137,79)), ((1430,716,170,234),(77,107)), ((1668,716,149,125),(111,93))
]


def limites(imagem):
    # Cada altura mantém a ordem dos apoios e membros. Evita triângulos
    # cruzados quando a mão livre passa de um lado da silhueta ao outro.
    from scipy.ndimage import gaussian_filter1d
    alfa=np.array(imagem.getchannel('A'))>92
    faixas=np.full((H,5),np.nan)
    for y,linha in enumerate(alfa):
        pontos=np.flatnonzero(linha)
        if pontos.size:
            faixas[y]=np.quantile(pontos,[0,.25,.5,.75,1])
    ativas=np.flatnonzero(np.isfinite(faixas[:,0]))
    for i in range(5):
        faixas[:,i]=np.interp(np.arange(H),ativas,faixas[ativas,i])
    return gaussian_filter1d(faixas,2.8,axis=0)


def coordenadas(alvo,fonte):
    y,x=np.mgrid[:H,:W]
    mapa=np.empty((H,W))
    for i in range(H):
        mapa[i]=np.interp(x[i],np.r_[-2,alvo[i],W+2],np.r_[-2,fonte[i],W+2])
    return np.array([y,mapa])


def encaixar(im, largura, altura):
    w = min(largura, round(altura*im.width/im.height))
    im = im.resize((w,altura),Image.Resampling.LANCZOS)
    fundo = Image.new('RGBA',(W,H))
    fundo.paste(im,(W//2-w//2,CHAO-altura))
    return fundo


def gerar():
    perfil = Image.open(DIST/'elenco-sprites.webp').convert('RGBA')
    pintadas = Image.open(PASTA/'rancho-vistas.webp').convert('RGBA')
    diagonais = Image.open(PASTA/'rancho-diagonais.webp').convert('RGBA')
    mao = []
    # Pontas dos dedos na pintura sem chinelo, por setor de 45°.
    ponta = [(130,45),(111,58),(50,57),(48,56),(29,45),(46,44),(111,42),(125,42),(130,45)]
    saida = Image.new('RGBA',(W*12,H*6))
    for linha, (recorte, (w,h)) in enumerate(FORMAS):
        x,y,rw,rh=recorte
        vistas=[encaixar(perfil.crop((x,y,x+rw,y+rh)),w,h)]
        for folha in [pintadas,diagonais]:
            for col in range(3):
                im=folha.crop((col*240,linha*240,(col+1)*240,(linha+1)*240))
                vistas.append(encaixar(im.crop(im.getchannel('A').getbbox()),w,h))
        vistas.append(vistas[0].transpose(Image.Transpose.FLIP_LEFT_RIGHT))
        chaves=[0,4,1,5,7,6,3,2,0]
        pixels=[malha['preparar_pixels'](im) for im in vistas]
        faixas=[limites(im) for im in vistas]
        for setor in range(24):
            a,b=chaves[setor//3:setor//3+2]
            t=setor%3/3
            im=vistas[a]
            if t:
                alvo=(1-t)*faixas[a]+t*faixas[b]
                ma,mb=coordenadas(alvo,faixas[a]),coordenadas(alvo,faixas[b])
                im=malha['misturar'](pixels[a],pixels[b],ma,mb,t)
            if linha==2:
                dominante = setor//3 + (1 if t>.5 else 0)
                px,py=ponta[dominante]
                if t:
                    idx=chaves[dominante]
                    px=np.interp(px, np.r_[-2,faixas[idx][py],W+2],np.r_[-2,alvo[py],W+2])
                # A âncora é relativa aos pés, já na escala de 60 unidades do quadro de soltura.
                mao.append(f"[{(px-80.5)*60/93:.2f},{(py-CHAO)*60/93:.2f}]")
            saida.paste(im,(setor%12*W,(linha*2+setor//12)*H))
    saida.save(DIST/'rancho-viradas.webp',quality=93,method=4)
    texto='// Ponta dos dedos no quadro de soltura, em cada setor de 15°. Gerado com a folha do Rancho.\n'
    texto+='export const maoNaSoltura = [\n'
    for i in range(0,24,6): texto+='  '+', '.join(mao[i:i+6])+',\n'
    (DIST/'rancho-mao.js').write_text(texto+'];\n')



if __name__=='__main__':
    gerar()
