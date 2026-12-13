"""Extrai os pés e projeta uma única pintura de Dane por direção do olhar."""
from pathlib import Path
from recortar import pintar_recorte

import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import binary_dilation, distance_transform_edt, map_coordinates
from scipy.spatial import Delaunay

RAIZ = Path(__file__).resolve().parents[2]
DIST = RAIZ / 'dist'
CELULA = 256
ESCALA_MARCAS = CELULA / 160  # As margens do rig foram pintadas no quadro de 160 px.
ALTURA_CORPO = 208
INICIO_PES = 144
FIM_PES = 224
ALTURA_LINHA = ALTURA_CORPO + FIM_PES - INICIO_PES
DIRECOES = 48
COLUNAS = 8

# Marcos em porcentagem do recorte opaco das quatro pinturas. As pupilas
# seguem o rosto até desaparecerem junto ao contorno na virada para o dorso.
# Cada par é um marco independente. A sequência da barriga separa os pés.
MARCOS = {
    'perfil':   ((22,18),(44,2),(70,11),(2,67),(97,40),(55,77),(62,45),(76,41),(69,53)),
    'diagonal': ((22,18),(45,2),(71,12),(2,65),(98,42),(54,75),(65,45),(79,42),(74,53)),
    'frente':   ((23,12),(50,2),(77,14),(2,53),(98,52),(50,76),(43,51),(60,51),(52,62)),
    'costas':   ((23,12),(50,2),(77,14),(2,53),(98,52),(50,74),(85,50),(90,49),(88,59)),
}
BARRIGA = {
    'perfil':   ((21,78),(32,84),(45,89),(56,92),(66,91),(74,88),(88,73)),
    'diagonal': ((21,77),(32,84),(45,89),(56,91),(66,90),(76,85),(88,73)),
    'frente':   ((18,73),(27,83),(39,90),(50,92),(63,90),(74,83),(83,74)),
    'costas':   ((16,73),(27,84),(39,90),(50,93),(62,91),(73,85),(84,74)),
}



# Cada contorno começa no calcanhar e percorre a borda superior do pé.
# O arco entre os pés e os dois flancos pertencem sempre ao tronco.
PES = {
    'perfil': (
        ((22,101),(22,92),(30.5,87),(34,86.2),(37,86.5),(41,88.3),(45,90.4),(49,92),(47,101)),
        ((59,101),(60,92.6),(64,92.1),(69,90.5),(73,88.4),(76.5,86.1),(84,92),(84,101)),
    ),
    'diagonal': (
        ((22,101),(22,90),(30,85.6),(33.5,85.4),(37,85.7),(41,87.1),(45,89.1),(49,90.9),(47,101)),
        ((56,101),(57.5,91.1),(62,90.5),(67,89),(71,87.1),(74.5,85.3),(83,90),(83,101)),
    ),
    'frente': (
        ((18,101),(18,88),(26.5,84.6),(30,86.3),(34,88.3),(38.5,90),(44.5,91.3),(43,101)),
        ((56,101),(57,91.5),(62,90.4),(66.5,89),(70.5,87.3),(74.4,85),(83,90),(83,101)),
    ),
    'costas': (
        ((17,101),(17,89),(25.7,85),(29.5,87),(34,89),(38.5,90.6),(44,91.8),(43,101)),
        ((56,101),(56.5,92),(62,90.8),(67,89.2),(71,87.4),(74.7,85.5),(84,90),(84,101)),
    ),
}

# Limites da ficha e do rosto na pintura. O dorso fornece a referência de oclusão.
FICHA = {
    'perfil': ((18,59),(37,51),(42,68),(40,84),(34,81),(27,84),(18,84),(22,74),(19,69)),
    'diagonal': ((19,56),(41,49),(45,67),(41,82),(36,77),(25,82),(19,81),(23,71)),
    'frente': ((12,55),(31,52),(34,69),(30,81),(24,76),(15,80),(12,76),(16,67)),
}
ROSTO = {
    'perfil': ((48,33),(68,36),(76,28),(81,31),(80,48),(73,56),(56,53)),
    'diagonal': ((52,32),(72,38),(79,30),(83,31),(83,48),(77,55),(58,53)),
    'frente': ((33,36),(49,45),(68,35),(70,48),(66,59),(55,65),(46,65),(36,59)),
}


def separar_marcas(quadro, nome, pontos, dorso):
    pixels = np.asarray(quadro).copy()
    geom = []
    for vertices in (ROSTO[nome], FICHA[nome]):
        mascara = Image.new('1', quadro.size)
        ImageDraw.Draw(mascara).polygon(list(map(tuple,pontos(vertices))),fill=1)
        geom.append(np.asarray(mascara))
    r,g,b = pixels[:,:,:3].astype(float).transpose(2,0,1)
    # Olhos, boca e sobrancelhas são tinta escura ou creme sobre pele verde.
    olhos = binary_dilation(geom[0] & (r >= g*.94) & (pixels[:,:,3] > 80),iterations=round(ESCALA_MARCAS))
    papel = geom[1] & (r>145) & (g>115) & (b>r*.44) & (g>r*.69)
    ficha = binary_dilation(papel,iterations=round(3*ESCALA_MARCAS)) & binary_dilation(geom[1],iterations=round(ESCALA_MARCAS)) & (pixels[:,:,3] > 35)
    rasgos = []
    for recorte in (olhos, ficha):
        marca = np.where(recorte[:,:,None],pixels,0)
        im = Image.fromarray(marca)
        caixa = im.getbbox()
        rasgos.append((im.crop(caixa), np.asarray(caixa,dtype=float)))
    x0,y0 = pontos(((0,0),))[0]
    largura,altura = pontos(((100,100),))[0] - (x0,y0)
    # Registrar o aro da pintura de costas na inclinação de cada vista. Esse
    # trecho limpo do próprio personagem repõe a superfície atrás da ficha.
    # As alturas indicam o centro da banda dourada a cada décimo da largura.
    arcos={
        'perfil':   (68,75,77,78,77,74,70,65,59,50,36),
        'diagonal': (65,72,75,76,75,73,70,65,60,52,41),
        'frente':   (51,63,68,72,74,74,74,72,69,63,51),
        'costas':   (50,61,66,70,71,71,71,69,66,61,50),
    }
    grade=np.arange(0,101,10)
    for area in (geom[0],geom[1]):
        distancia=distance_transform_edt(~area)
        yy,xx=np.nonzero(distancia<4*ESCALA_MARCAS)
        u=(xx-x0)*100/largura
        v=(yy-y0)/altura
        deslocamento=np.interp(u,grade,arcos['costas'])-np.interp(u,grade,arcos[nome])
        mx=np.clip(u/100*(dorso.width-1),0,dorso.width-1)
        my=np.clip((v+deslocamento/100)*(dorso.height-1),0,dorso.height-1)
        material=np.asarray(dorso)
        doador=np.stack([map_coordinates(material[:,:,c],[my,mx],order=1) for c in range(4)],axis=1)
        mistura=np.clip((4*ESCALA_MARCAS-distancia[yy,xx,None])/(2*ESCALA_MARCAS),0,1)
        pixels[yy,xx]=doador*mistura+pixels[yy,xx]*(1-mistura)
    return pixels,rasgos


def fontes():
    # A proposta preserva a mesma pintura de perfil antes da redução da folha do elenco.
    with Image.open(RAIZ / 'docs/arte/elenco/propostas/07-1.webp') as proposta:
        perfil = pintar_recorte(proposta, '07-1', tamanho_original=True)
    w, h = perfil.size
    vistas = Image.open(RAIZ / 'art/elenco/figuras-vistas.webp').convert('RGBA')
    pinturas = {'perfil': perfil}
    for i, nome in enumerate(('diagonal', 'frente', 'costas')):
        pinturas[nome] = vistas.crop((180*i, 1800, 180*(i+1), 1980))
    escala = min(CELULA*63/(72*w), CELULA*58/(72*h))
    altura, largura = round(h*escala), round(w*escala)
    apoio = round(CELULA*35/72 + altura/2)
    dorso=pinturas['costas']
    dorso=dorso.crop(dorso.getchannel('A').point(lambda a: 255 if a>90 else 0).getbbox())
    prontas = {}
    for nome, quadro in pinturas.items():
        limite = quadro.getchannel('A').point(lambda a: 255 if a > 90 else 0).getbbox()
        quadro = quadro.crop(limite)
        tamanho = min(altura/quadro.height, largura*1.15/quadro.width)
        w, h = round(quadro.width*tamanho), round(quadro.height*tamanho)
        x, y = (CELULA-w)//2, apoio-h
        quadro = quadro.resize((w,h), Image.Resampling.LANCZOS)
        tela = Image.new('RGBA', (CELULA,CELULA))
        tela.paste(quadro, (x,y))
        def pontos(percentuais):
            return np.asarray([(x+a*(w-1)/100, y+b*(h-1)/100) for a,b in percentuais])
        mascara = Image.new('L', tela.size)
        for contorno in PES[nome]:
            ImageDraw.Draw(mascara).polygon(list(map(tuple, pontos(contorno))), fill=255)
        # Estender a raiz da perna sob o tronco permite levantá-lo na passagem.
        if nome == 'costas':
            pixels = np.asarray(tela)
            # A ficha e o rosto somem atrás do contorno do corpo e do aro.
            rasgos=[(None,pontos(((72,46),(72,51))).flatten()),
                    (None,pontos(((8,55),(8,58))).flatten())]
        else:
            pixels,rasgos = separar_marcas(tela,nome,pontos,dorso)
        perna = np.where(np.asarray(mascara)[:,:,None] > 0, pixels, 0)
        corpo = np.where(np.asarray(mascara)[:,:,None] == 0, pixels, 0)
        for metade in range(2):
            x_inicial = metade*CELULA//2
            pe_opaco = perna[:,x_inicial:x_inicial+CELULA//2,3] > 128
            contatos = []
            for local in np.flatnonzero(pe_opaco.any(axis=0)):
                col = x_inicial + local
                ys = np.flatnonzero(pe_opaco[:,local])
                topo = ys[0]
                if not np.any(corpo[max(0,topo-3):topo,col,3] > 128):
                    continue
                if len(ys) < 5 and ys[-1] < y+h*.925:
                    # Restos finos da linha inferior pertencem ao próprio tronco.
                    ocupados = perna[:,col,3] > 0
                    corpo[ocupados,col] = perna[ocupados,col]
                    perna[:,col] = 0
                else:
                    contatos.append((col, ys))
            for col, ys in contatos:
                topo = ys[0]
                u = (col-contatos[0][0])/(contatos[-1][0]-contatos[0][0])
                # Pintar uma raiz arredondada da cor do próprio pé. Permanece
                # atrás da barriga e cobre a distância do passo mais longo.
                raiz = round(13*ESCALA_MARCAS*np.sin(np.pi*u)**.72)
                amostras = ys[(ys <= topo + round(5*ESCALA_MARCAS)) &
                              (perna[ys,col,1] > 46)]
                if not len(amostras):
                    continue
                doador = amostras[0]
                inicio = topo-raiz
                fim = max(inicio+1, doador)
                valores = np.linspace(.78,1,fim-inicio)[:,None]
                perna[inicio:fim,col,:3] = valores*perna[doador,col,:3]
                perna[inicio:fim,col,3] = perna[doador,col,3]
                perna[inicio,col,:3] = (perna[doador,col,:3]*.5).astype(np.uint8)
        marcos = pontos((*MARCOS[nome],*BARRIGA[nome],(33,98),(71,98)))
        for sinal in (1,-1):
            partes = [Image.fromarray(c).convert('RGBa') for c in (corpo,perna)]
            m = marcos.copy()
            if sinal < 0:
                partes = [im.transpose(Image.Transpose.FLIP_LEFT_RIGHT) for im in partes]
                m[:,0] = CELULA-1-m[:,0]
                for a,b in ((0,2),(3,4),(6,7),(16,17)):
                    m[[a,b]] = m[[b,a]]
                m[9:16] = m[9:16][::-1]
            marcas=[]
            for marca,caixa in rasgos:
                caixa=caixa.copy()
                if sinal < 0:
                    caixa[[0,2]]=CELULA-caixa[[2,0]]
                    if marca: marca=marca.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
                marcas.append((marca,caixa))
            prontas[nome,sinal] = ([np.asarray(im) for im in partes], m, marcas)
    return prontas


def preparar():
    pinturas = fontes()
    chaves = [(0,'perfil',1),(6,'diagonal',1),(12,'frente',1),(18,'diagonal',-1),
              (24,'perfil',-1),(36,'costas',1),(48,'perfil',1)]
    cantos = np.array([[-2,-2],[CELULA+1,-2],[CELULA+1,CELULA+1],[-2,CELULA+1]])
    gy,gx = np.mgrid[:CELULA,:CELULA]
    grade = np.column_stack([gx.ravel(),gy.ravel()])
    atlas = Image.new('RGBA',(CELULA*COLUNAS, ALTURA_LINHA*(DIRECOES//COLUNAS)))
    for (inicio,nome,lado),(fim,seguinte,outro) in zip(chaves,chaves[1:]):
        camadas_a, a, marcas_a = pinturas[nome,lado]
        camadas_b, b, marcas_b = pinturas[seguinte,outro]
        # Na passagem pelo lado esquerdo os olhos somem pela margem esquerda do dorso.
        if nome == 'perfil' and lado < 0 and seguinte == 'costas':
            marcas_b = pinturas['costas',-1][2]
        # A malha do tronco acompanha as placas, aro e quadril; o rosto tem projeção própria.
        a, b = [np.vstack([m[:6],m[9:],cantos]) for m in (a,b)]
        for setor in range(inicio,fim):
            fase = (setor-inicio)/(fim-inicio)
            origem, camadas = (a,camadas_a) if fase < .5 else (b,camadas_b)
            alvo = a*(1-fase) + b*fase
            malha = Delaunay(alvo)
            tri = malha.find_simplex(grade)
            inv = malha.transform[tri]
            uv = np.einsum('nij,nj->ni',inv[:,:2,:],grade-inv[:,2,:])
            pesos = np.c_[uv,1-uv.sum(axis=1)]
            pos = np.einsum('nij,ni->nj',origem[malha.simplices[tri]],pesos)
            mapa = np.array([pos[:,1].reshape(gy.shape),pos[:,0].reshape(gx.shape)])
            for n,camada in enumerate(camadas):
                canais = [map_coordinates(camada[:,:,i],mapa,order=1) for i in range(4)]
                # O mapa já contém RGB premultiplicado para proteger a linha da borda.
                quadro = Image.frombytes('RGBa',(CELULA,CELULA),np.dstack(canais).tobytes()).convert('RGBA')
                if n==0:
                    for (imagem_a,caixa_a),(imagem_b,caixa_b) in zip(marcas_a,marcas_b):
                        marca=imagem_a if imagem_a and (fase<.5 or not imagem_b) else imagem_b
                        if not marca and fase>0: marca=imagem_b
                        if not marca: continue
                        v=fase
                        if imagem_a is None:
                            v=max(0,1-(1-fase)/.67)
                        if imagem_b is None:
                            v=min(1,fase/.67)
                        pos_real=caixa_a*(1-v)+caixa_b*v
                        if nome=='frente' and lado==1 and outro<0 and imagem_a is marcas_a[1][0]:
                            pos_real[[1,3]]+=5*ESCALA_MARCAS*np.sin(fase*np.pi)
                        pos=np.rint(pos_real).astype(int)
                        w,h=pos[2:]-pos[:2]
                        if w>0 and h>0:
                            quadro.alpha_composite(marca.resize((w,h),Image.Resampling.LANCZOS),tuple(pos[:2]))
                inicio_y, fim_y = (0, ALTURA_CORPO) if n == 0 else (INICIO_PES, FIM_PES)
                limite = quadro.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
                if limite and (limite[1] < inicio_y or limite[3] > fim_y):
                    raise ValueError(f'Faixa cortaria a silhueta: direção {setor}, camada {n}, {limite}')
                faixa = quadro.crop((0, inicio_y, CELULA, fim_y))
                destino_y = setor//COLUNAS*ALTURA_LINHA + n*ALTURA_CORPO
                atlas.paste(faixa, (setor%COLUNAS*CELULA, destino_y))
    atlas.save(DIST / 'dane-viradas.webp',quality=93, method=6, alpha_quality=100)


if __name__ == '__main__':
    preparar()
