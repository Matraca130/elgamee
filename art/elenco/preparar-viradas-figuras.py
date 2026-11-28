"""Registra as vistas pintadas das figuras de laboratório no apoio da pintura aprovada."""
from pathlib import Path
import re
import runpy

import numpy as np
from PIL import Image

PASTA = Path(__file__).resolve().parent
DIST = PASTA.parents[1] / 'dist'
MALHA = runpy.run_path(str(PASTA / 'preparar-viradas-gatos.py'))
W, H, CEL = 160, 116, 80
IDS = (['02-3','02-4','02-5'] + [f'06-{n}' for n in range(1,8)]
       + [f'{familia}-{n}' for familia in ['07','08'] for n in range(1,7)])


def encaixar(pintura, forma, tamanho, apoio):
    largura, altura = tamanho
    altura_de_vista = altura
    # As duas patrulhas mostram o torso de cima quando se afastam pelo plano.
    if forma in ('06-2','06-6'):
        altura_de_vista = round(altura*1.16)
    proporcao = min(altura_de_vista/pintura.height, largura*1.15/pintura.width)
    nova = pintura.resize((max(1,round(pintura.width*proporcao)),max(1,round(pintura.height*proporcao))),Image.Resampling.LANCZOS)
    tela=Image.new('RGBA',(W,H))
    tela.paste(nova,((W-nova.width)//2,apoio-nova.height))
    return tela


def marcos(im):
    mascara=np.asarray(im.getchannel('A'))>100
    ys,xs=np.nonzero(mascara)
    # As fileiras seguem crista, cabeça, olhos, quadril e pés. Nas antenas
    # separadas, os extremos permanecem nos filamentos que pertencem à figura.
    pts=[]
    for nivel in (.06,.19,.36,.52,.69,.85,.96):
        y=round(ys.min()+nivel*(ys.max()-ys.min()))
        faixa=np.where(mascara[max(0,y-1):y+2].any(axis=0))[0]
        if not faixa.size:
            vizinho=ys[np.abs(ys-y).argmin()]
            faixa=np.where(mascara[vizinho])[0]
        a,b=faixa.min(),faixa.max()
        for f in (.03,.5,.97):
            pts.append([a+(b-a)*f,y])
    return np.asarray(pts)


def gerar():
    referencias=Image.open(PASTA/'figuras-vistas.webp').convert('RGBA')
    atlas=Image.open(DIST/'elenco-sprites.webp').convert('RGBA')
    texto=(DIST/'elenco-sprites.js').read_text()
    recortes={k:[int(n) for n in v.split(',')] for k,v in re.findall(r"'([\d-]+)': \[([\d, ]+)\]",texto)}
    saida=Image.new('RGBA',(12*CEL,len(IDS)*2*CEL))
    for linha,id in enumerate(IDS):
        x,y,w,h=recortes[id]
        perfil=atlas.crop((x,y,x+w,y+h))
        if id=='06-6':
            perfil=perfil.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        if id.startswith('06'):
            escala=min(.8125*H/w,.797*H/h)
            apoio=round(169*H/192)
        elif id.startswith('02'):
            escala=min(H/w,H/h)
            apoio=round((H+h*escala)/2)
        else:
            escala=min(63*H/(72*w),58*H/(72*h))
            apoio=round(35*H/72+h*escala/2)
        tamanho=(round(w*escala),round(h*escala))
        base=Image.new('RGBA',(W,H))
        base.paste(perfil.resize(tamanho,Image.Resampling.LANCZOS),((W-tamanho[0])//2,apoio-tamanho[1]))
        vistas=[base]
        for col in range(3):
            quad=referencias.crop((col*180,linha*180,(col+1)*180,(linha+1)*180))
            arte=quad.crop(quad.getchannel('A').getbbox())
            if col==0 and id=='06-6':
                arte=arte.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
            vistas.append(encaixar(arte,id,tamanho,apoio))
        vistas += [vistas[k].transpose(Image.Transpose.FLIP_LEFT_RIGHT) for k in (0,1)]
        # Setores do motor: direita, frente, esquerda, costas e volta à direita.
        chaves=[(0,0),(3,1),(6,2),(9,5),(12,4),(18,3),(24,0)]
        pontos=[marcos(v) for v in vistas]
        cores=[MALHA['preparar_pixels'](v) for v in vistas]
        for (a,i),(b,j) in zip(chaves,chaves[1:]):
            for setor in range(a,b):
                t=(setor-a)/(b-a)
                arte=vistas[i]
                if t:
                    m1,m2=MALHA['mapas'](pontos[i],pontos[j],t)
                    arte=MALHA['misturar'](cores[i],cores[j],m1,m2,t)
                arte=arte.crop(((W-H)//2,0,(W+H)//2,H)).resize((CEL,CEL),Image.Resampling.LANCZOS)
                saida.paste(arte,(setor%12*CEL,(linha*2+setor//12)*CEL))
    saida.save(DIST/'figuras-viradas.webp',quality=86,method=5)


if __name__=='__main__':
    gerar()
