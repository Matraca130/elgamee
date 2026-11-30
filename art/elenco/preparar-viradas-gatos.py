"""Prepara vistas oblíquas e as passagens entre pinturas em uma grade comum."""
import argparse
from pathlib import Path
import re
import runpy

import numpy as np
from PIL import Image, ImageFilter
from scipy.ndimage import distance_transform_edt, label, map_coordinates
from scipy.spatial import Delaunay

PASTA = Path(__file__).resolve().parent
RAIZ = PASTA.parents[1]
passagem = runpy.run_path(str(PASTA/'preparar-passada-gatos.py'))['passagem']
W, H, CHAO = 160, 116, 105
CORRECOES = PASTA / 'gatos-poses-guiadas'
# Centros dos dois apoios dianteiros/visíveis, na pintura-fonte em pixels.
APOIOS = [
    [[(119,210),(177,204)],[(104,208),(171,189)],[(143,208),(180,204)],[(112,202),(160,188)]],
    [[(31,204),(98,178)],[(39,202),(95,176)],[(41,203),(102,178)],[(50,204),(98,180)]],
    [[(119,209),(175,201)],[(109,207),(174,186)],[(141,208),(176,202)],[(110,201),(168,185)]],
    [[(25,211),(93,182)],[(25,209),(84,185)],[(23,210),(69,186)],[(21,210),(67,190)]],
]


def diagonais():
    folha=Image.open(PASTA/'gatos-obliquos.webp').convert('RGBA')
    linhas=[]
    for r,escala in enumerate([.405,.405,.452,.452]):
        linha=[]
        for c in range(4):
            celula=folha.crop((c*362,r*271,(c+1)*362,(r+1)*271))
            x1,y1,x2,y2=celula.getchannel('A').point(lambda a:255 if a>104 else 0).getbbox()
            arte=celula.crop((x1-6,y1-6,x2+6,y2+6))
            for sprite in [arte,passagem(arte,APOIOS[r][c],APOIOS[r][(c+1)%4])]:
                sprite=sprite.resize(tuple(round(n*escala) for n in sprite.size),Image.Resampling.LANCZOS)
                cell=Image.new('RGBA',(W,H))
                cell.paste(sprite,((W-sprite.width)//2,CHAO-sprite.height+round(6*escala)))
                linha.append(cell)
        linhas.append(linha)
    return linhas


def vistas():
    plano=Image.open(RAIZ/'dist/gato-passada.webp').convert('RGBA')
    linhas=[[plano.crop((c*W,r*H,(c+1)*W,(r+1)*H)) for c in range(8)] for r in range(6)]
    ob=diagonais()
    return [[linhas[a],ob[b],linhas[a+1],ob[b+1],linhas[a+2]] for a,b in [(0,0),(3,2)]]

# Correspondências anatômicas no quadro 0. Os demais apoios mantêm suas
# diferenças de fase em torno destes marcos, incluindo o chão comum y=105.
# Ordem: olho próximo / focinho / orelha / escápula / quadril / raiz da
# cauda / ponta da cauda / apoio traseiro / apoio dianteiro / peito.
MARCOS = [
    [
        [(129,63),(140,65),(113,35),(93,65),(54,67),(41,72),(57,28),(27,99),(96,99),(104,79)],
        [(107,63),(120,66),(102,31),(78,54),(60,56),(55,54),(70,15),(52,86),(84,98),(96,79)],
        [(91,70),(81,81),(97,40),(78,58),(73,62),(74,51),(85,23),(63,95),(71,99),(80,87)],
        [(111,36),(118,37),(95,15),(90,49),(71,68),(67,61),(72,24),(50,97),(106,75),(98,61)],
        [(89,49),(79,44),(90,35),(82,55),(77,71),(77,60),(77,26),(68,99),(88,93),(83,71)],
    ],
    [
        [(122,56),(140,61),(125,23),(92,53),(53,57),(40,59),(60,18),(31,98),(83,100),(102,77)],
        [(111,64),(129,64),(119,28),(79,50),(58,54),(49,52),(67,15),(49,87),(85,98),(98,80)],
        [(92,62),(80,76),(99,30),(77,53),(72,62),(70,49),(86,15),(62,97),(68,99),(80,84)],
        [(113,34),(120,36),(108,11),(90,48),(70,64),(64,58),(54,18),(46,98),(106,74),(98,61)],
        [(91,51),(79,45),(96,32),(80,54),(78,71),(80,59),(68,16),(69,98),(92,93),(83,73)],
    ],
]
# Cotovelo da cauda e borda adjacente. Sem estes dois pontos, a dobra
# desapareceria sob o crânio durante a passagem de frente para a esquerda.
DOBRAS = [
    [[(17,51),(22,53)],[(36,32),(42,36)],[(54,34),(58,37)],[(40,38),(44,41)],[(104,35),(100,39)]],
    [[(16,41),(22,44)],[(30,32),(34,35)],[(54,27),(59,29)],[(77,40),(71,43)],[(104,38),(99,42)]],
]

# (graus, vista A, vista B, mistura, espelhar imagem B). As vistas axiais
# preservam sua assimetria quando o gato ultrapassa o centro da tela.
PASSAGENS = [(15,0,1,1/3,False),(30,0,1,2/3,False),(45,1,1,0,False),
             (60,1,2,1/3,False),(75,1,2,2/3,False),
             (105,2,1,1/3,True),(120,2,1,2/3,True)]


def preparar_pixels(imagem):
    rgba=np.asarray(imagem)
    mascara=rgba[:,:,3]>110
    vizinho=distance_transform_edt(~mascara,return_distances=False,return_indices=True)
    # Estender a cor ao contorno evita uma franja escura nos ombros e patas.
    cor=rgba[:,:,:3][tuple(vizinho)].astype(np.float32)
    contorno=distance_transform_edt(mascara)-distance_transform_edt(~mascara)
    return cor,contorno


def mapas(a,b,t):
    cantos=np.array([[-2,-2],[W+1,-2],[W+1,H+1],[-2,H+1]])
    a=np.vstack([a,cantos]); b=np.vstack([b,cantos])
    malha=Delaunay(a*(1-t)+b*t)
    y,x=np.mgrid[0:H,0:W]
    alvo=np.column_stack([x.ravel(),y.ravel()])
    triangulos=malha.find_simplex(alvo)
    inv=malha.transform[triangulos]
    uv=np.einsum('nij,nj->ni',inv[:,:2,:],alvo-inv[:,2,:])
    pesos=np.column_stack([uv,1-uv.sum(axis=1)])
    indices=malha.simplices[triangulos]
    def coordenadas(marcos):
        pontos=np.einsum('nij,ni->nj',marcos[indices],pesos)
        return np.array([pontos[:,1].reshape(H,W),pontos[:,0].reshape(H,W)])
    return coordenadas(a),coordenadas(b)


def misturar(a,b,ma,mb,t):
    mapa=lambda img,m:map_coordinates(img,m,order=1,mode='nearest')
    cor_a,dist_a=a; cor_b,dist_b=b
    da,db=mapa(dist_a,ma),mapa(dist_b,mb)
    alfa=np.clip(.5+(.65*((1-t)*da+t*db)),0,1)
    # Pinturas já registradas: preservar o desenho interno dominante.
    # Uma mancha desconectada da cauda pode desaparecer atrás da orelha.
    grupos,_=label(alfa>.38)
    principal=np.argmax(np.bincount(grupos.ravel())[1:])+1
    alfa[(grupos!=0)&(grupos!=principal)]=0
    peso=.1 if t<.5 else .9
    cor=[(1-peso)*mapa(cor_a[:,:,i],ma)+peso*mapa(cor_b[:,:,i],mb) for i in range(3)]
    return Image.fromarray(np.dstack([*cor,alfa*255]).astype('uint8'))


# Na passagem dianteira do Gato final, a pintura de 3/4 e a de frente
# discordam no contorno dos olhos e do focinho. Não misture os dois rostos.
# (vista original, espelhar, largura relativa, inclinação ancorada no chão)
ROSTO_FINAL = {
    3: (1, False, .87, -.075),  # 60°: aproximação a partir de 45°
    4: (2, False, .96, .16),    # 75°: frontal com leve projeção lateral
    5: (2, False, .96, -.16),   # 105°: mantém a identidade da frontal
    6: (1, True,  .87, .075),   # 120°: aproximação a partir de 135°
}


def projetar_rosto(imagem, espelho, escala, inclinacao):
    """Projeção de uma única pintura; não fabrica um segundo focinho."""
    if espelho:
        imagem = imagem.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return imagem.transform(
        (W, H), Image.Transform.AFFINE,
        (1/escala, inclinacao/escala,
         (W/2)*(1-1/escala)-CHAO*inclinacao/escala, 0, 1, 0),
        resample=Image.Resampling.BICUBIC,
    )


def projetar_marca(x, y, rx, ry, espelho, escala, inclinacao):
    if espelho:
        x = W-1-x
    return ((x-W/2)*escala+W/2+inclinacao*(CHAO-y), y, rx*escala+1, ry)


def carregar_correcoes(pasta):
    """Lê somente poses intermediárias, sempre no quadro de coordenadas do jogo."""
    correcoes = {}
    for path in sorted(pasta.glob('*.png')):
        nome = re.fullmatch(r'v(0|[1-9][0-9]?)-([0-7])', path.stem)
        if not nome:
            raise ValueError(f'{path.name}: use v<linha>-<fase>.png (fase de 0 a 7)')
        linha, fase = map(int, nome.groups())
        if not 0 <= linha < 28 or not PASSAGENS[linha % 7][3]:
            raise ValueError(f'{path.name}: use uma linha intermediária de 0 a 27; 45° vem da prancha')
        with Image.open(path) as arquivo:
            im = arquivo.convert('RGBA')
        if im.size != (W, H):
            raise ValueError(f'{path.name}: esperado {W} × {H} px')
        alfa = im.getchannel('A').point(lambda v: 255 if v > 104 else 0)
        bbox = alfa.getbbox()
        if not bbox or bbox[3] - 1 > CHAO + 2:
            raise ValueError(f'{path.name}: pose vazia ou pintura abaixo do chão (y={CHAO})')
        correcoes[linha, fase] = im
    return correcoes


def exportar_celula(arquivo, celula, destino):
    if not re.fullmatch(r'v(0|[1-9][0-9]?)-[0-7]', celula):
        raise ValueError('use um identificador como v3-4')
    linha, fase = map(int, celula[1:].split('-'))
    if linha >= 28 or not PASSAGENS[linha % 7][3]:
        raise ValueError('escolha uma linha interpolada, não uma pintura de 45°')
    with Image.open(arquivo) as folha:
        x, y = fase * W, linha * H
        folha.crop((x, y, x + W, y + H)).save(destino)


def gerar(correcoes=None, destino=RAIZ/'dist/gato-virada.webp'):
    if correcoes is None:
        correcoes = carregar_correcoes(CORRECOES)
    folha=Image.new('RGBA',(8*W,28*H))
    for forma,linhas in enumerate(vistas()):
        for sentido in range(2):
            for j,(_,i,k,t,espelho) in enumerate(PASSAGENS):
                idx=lambda n:([0,3,4] if sentido else [0,1,2])[n]
                a,b=idx(i),idx(k)
                pa,pb=[np.array(MARCOS[forma][v]+DOBRAS[forma][v]) for v in (a,b)]
                if espelho: pb[:,0]=W-1-pb[:,0]
                if t: ma,mb=mapas(pa,pb,t)
                for f in range(8):
                    linha = forma*14+sentido*7+j
                    aprovado = correcoes.get((linha, f))
                    im=aprovado if aprovado is not None else linhas[a][f]
                    if aprovado is None and linha in ROSTO_FINAL:
                        vista, esp, escala, inclinacao = ROSTO_FINAL[linha]
                        im = projetar_rosto(linhas[vista][f], esp, escala, inclinacao)
                    elif t and aprovado is None:
                        outro=linhas[b][f]
                        if espelho: outro=outro.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                        im=misturar(preparar_pixels(im),preparar_pixels(outro),ma,mb,t)
                    nitida=im.convert('RGB').filter(ImageFilter.UnsharpMask(radius=1,percent=65,threshold=2))
                    nitida.putalpha(im.getchannel('A'))
                    folha.paste(nitida,(f*W,linha*H))
    folha.save(destino,quality=90,method=6)


if __name__=='__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--exportar', nargs=2, metavar=('CÉLULA', 'PNG'),
                        help='exporta uma pose interpolada como rascunho para retocar')
    parser.add_argument('--correcoes', type=Path, default=CORRECOES)
    parser.add_argument('--saida', type=Path, default=RAIZ/'dist/gato-virada.webp')
    args = parser.parse_args()
    if args.exportar:
        exportar_celula(RAIZ/'dist/gato-virada.webp', *args.exportar)
    else:
        gerar(carregar_correcoes(args.correcoes), args.saida)
