"""Separa as íris pintadas e prepara suas variantes de laser e impulso."""
from pathlib import Path
import json
import re
import runpy

import numpy as np
from PIL import Image
from scipy.ndimage import label


ROOT = Path(__file__).resolve().parents[2]
DIST = ROOT / 'dist'
PINTADOS = {
    '02-1': [(186, 103, 33, 21)], '01-1': [(182, 83, 28, 16)],
    '01-4': [(170, 90, 25, 15)], '02-6': [(176, 82, 20, 13), (211, 83, 7, 14)],
    '09-2': [(202, 86, 23, 12)], '09-3': [(178, 83, 18, 12), (212, 86, 7, 12)],
    '09-4': [(169, 41, 13, 10), (187, 45, 7, 7)], '10-1': [(206, 66, 14, 11)],
    '10-2': [(204, 77, 17, 10)], '10-3': [(190, 40, 10, 8)],
    '10-4': [(204, 65, 12, 10)],
}
# Coordenadas no quadro de marcha. As costas não carregam íris visíveis.
PASSADA = {
    0: [(129, 63, 11, 6)], 1: [(91, 70, 8, 5), (71, 70, 8, 5)],
    3: [(122, 56, 13, 7)], 4: [(92, 62, 8, 6), (71, 62, 9, 6)],
}
# A malha aproxima a posição da íris nas viradas. Estas regiões distinguem
# a íris da crista dourada e incluem o segundo olho quando se torna visível.
VIRADA_FRENTE = {
    1: [(112, 67, 8, 7)], 2: [(106, 68, 8, 7)], 3: [(99, 69, 8, 7)],
    4: [(98, 68, 10, 8), (70, 68, 14, 8)], 5: [(100, 70, 10, 8), (62, 66, 12, 8)],
    6: [(66, 70, 8, 7)], 16: [(106, 62, 14, 10)], 17: [(102, 65, 8, 7)],
    18: [(100, 60, 10, 8), (64, 60, 14, 8)], 19: [(104, 62, 10, 8), (60, 58, 14, 8)],
}


def recortes():
    imagem = Image.open(DIST / 'elenco-sprites.webp').convert('RGBA')
    indice = (DIST / 'elenco-sprites.js').read_text()
    for nome, olhos in PINTADOS.items():
        x, y, w, h = map(int, re.search(r"'" + nome + r"': \[(\d+), (\d+), (\d+), (\d+)\]", indice).groups())
        yield nome, imagem.crop((x, y, x + w, y + h)), olhos

    def quadros(arquivo, prefixo, largura, altura, linhas):
        imagem = Image.open(DIST / arquivo).convert('RGBA')
        for linha, olhos in linhas.items():
            for coluna in range(8):
                x, y = coluna * largura, linha * altura
                yield f'{prefixo}{linha}-{coluna}', imagem.crop((x, y, x + largura, y + altura)), olhos

    yield from quadros('gato-passada.webp', 'p', 160, 116, PASSADA)
    dados = runpy.run_path(str(ROOT / 'art/elenco/preparar-viradas-gatos.py'))
    orientacoes = {}
    for forma, marcos in enumerate(dados['MARCOS']):
        for sentido in range(2):
            for j, (_, i, k, mistura, espelho) in enumerate(dados['PASSAGENS']):
                if sentido and j >= 1:
                    continue
                if sentido:
                    i, k = [0, 3, 4][i], [0, 3, 4][k]
                x, y = marcos[i][0]
                xx, yy = marcos[k][0]
                if espelho:
                    xx = dados['W'] - 1 - xx
                linha = forma * 14 + sentido * 7 + j
                olho = (x * (1 - mistura) + xx * mistura,
                        y * (1 - mistura) + yy * mistura, 12, 8)
                orientacoes[linha] = VIRADA_FRENTE.get(linha, [olho])
    # Use as mesmas marcas da pose desenhada e a mesma projeção do atlas.
    # A ordem da íris próxima continua determinando a origem do feixe.
    for linha, (vista, espelho, escala, inclinacao) in dados['ROSTO_FINAL'].items():
        olhos = PASSADA[1] if vista == 2 else VIRADA_FRENTE[2]
        if linha == 4:  # orientação quase frontal com o olho direito ocultável
            olhos = olhos[::-1]
        orientacoes[linha] = [dados['projetar_marca'](*marca, espelho, escala, inclinacao) for marca in olhos]
    yield from quadros('gato-virada.webp', 'v', dados['W'], dados['H'], orientacoes)


def separar(imagem, olhos):
    pixels = np.asarray(imagem).astype(float)
    r, g, b, alfa = pixels.transpose(2, 0, 1)
    yy, xx = np.indices(r.shape)
    dourado = (alfa > 96) & (r - b > 18) & (g - b > 8) & (r > g * .96) & (r > 89)
    mascara = np.zeros_like(dourado)
    centros = []
    for x, y, rx, ry in olhos:
        raio = ((xx - x) / rx) ** 2 + ((yy - y) / ry) ** 2
        grupos, total = label((raio <= 1) & dourado)
        if not total:
            continue
        componentes = [grupos == i for i in range(1, total + 1)]
        iris = min(componentes, key=lambda m: np.min(raio[m]) - min(.24, m.sum() / 80))
        if np.min(raio[iris]) > .63:
            continue
        mascara |= iris
        centros.append((float(xx[iris].mean() + .5), float(yy[iris].mean() + .5)))
    if not centros:
        return None
    margem = Image.fromarray(mascara).getbbox()
    laser = np.stack([r * .64 + 82, g * .32 + 15, b * .55 + 24, 255 * mascara], axis=-1)
    impulso = np.stack([r * .34 + 19, g * .62 + 80, b * .57 + 77, 255 * mascara], axis=-1)
    variantes = [Image.fromarray(np.clip(olho, 0, 255).astype('uint8')).crop(margem) for olho in [laser, impulso]]
    return margem, variantes, centros


def montar():
    largura = 512
    folha = Image.new('RGBA', (largura, 512))
    x = y = altura_faixa = 0
    indice = {}
    for nome, imagem, olhos in recortes():
        resultado = separar(imagem, olhos)
        # Nestes ângulos da frente, sabemos quantos olhos a pose pintada
        # mostra. Uma máscara parcial não pode voltar a dourar uma das íris.
        esperadas = {'p1': 2, 'v3': 1, 'v4': 2, 'v5': 2, 'v6': 1}.get(nome.split('-')[0])
        if esperadas and (not resultado or len(resultado[2]) != esperadas):
            raise ValueError(f'{nome}: esperadas {esperadas} íris visíveis no Gato final')
        if not resultado:
            continue
        (esquerda, topo, direita, fundo), variantes, centros = resultado
        centro = centros[0]
        w, h = direita - esquerda, fundo - topo
        if x + w * 2 > largura:
            x, y, altura_faixa = 0, y + altura_faixa + 1, 0
        for pos, variante in enumerate(variantes):
            folha.paste(variante, (x + pos * w, y))
        indice[nome] = [x, y, w, h, esquerda, topo, *imagem.size, *[round(p, 2) for p in centro]]
        x += w * 2 + 1
        altura_faixa = max(altura_faixa, h)
    folha.crop((0, 0, largura, y + altura_faixa)).save(DIST / 'olhos-do-elenco.webp', lossless=True, method=6)
    linhas = ['  ' + json.dumps(nome) + ': ' + json.dumps(recorte) for nome, recorte in indice.items()]
    (DIST / 'indice-olhos.js').write_text('/* Gerado por art/elenco/preparar-olhos.py. */\n'
                                          'export const olhosPintados = {\n' + ',\n'.join(linhas) + '\n};\n')


if __name__ == '__main__':
    montar()
