"""Reenquadra as pinturas aprovadas dos estudos de Toxoplasmose em alta resolução."""
from pathlib import Path
import re

from PIL import Image

from recortar import pintar_recorte

PASTA = Path(__file__).resolve().parent
RAIZ = PASTA.parents[1]
DIST = RAIZ / 'dist'
CELULA = 256
APOIO = 252
AREA = 248
IDS = ('02-3', '02-4', '02-5')


def registrar(vistas):
    altura = min(AREA, round(AREA / max(i.width / i.height for i in vistas)))
    saida = []
    for vista in vistas:
        largura = round(altura * vista.width / vista.height)
        arte = vista.resize((largura, altura), Image.Resampling.LANCZOS)
        tela = Image.new('RGBA', (CELULA, CELULA))
        tela.paste(arte, ((CELULA - largura) // 2, APOIO - altura))
        saida.append(tela)
    return saida, APOIO - altura + 3


def medir(pintura, y_ponta):
    alfa = pintura.getchannel('A').point(lambda valor: 255 if valor > 64 else 0)
    esquerda, _, direita, _ = alfa.getbbox()
    # A ponta da lâmina está no primeiro trecho pintado acima dos olhos.
    esquerda_ponta, _, direita_ponta, _ = alfa.crop((0, y_ponta, CELULA, y_ponta + 1)).getbbox()
    return [(esquerda_ponta + direita_ponta) / 2, direita - esquerda]


def gerar():
    referencias = Image.open(PASTA / 'figuras-vistas.webp').convert('RGBA')
    folha = Image.new('RGBA', (4 * CELULA, len(IDS) * CELULA))
    marcas = []
    for linha, id in enumerate(IDS):
        fonte = RAIZ / f'docs/arte/elenco/propostas/{id}.webp'
        perfil = pintar_recorte(Image.open(fonte), id, tamanho_original=True)
        diagonal, frente, costas = [referencias.crop((col * 180, linha * 180,
            (col + 1) * 180, (linha + 1) * 180)) for col in range(3)]
        vistas, y_ponta = registrar([vista.crop(vista.getbbox()) for vista in
                                    (costas, perfil, diagonal, frente)])
        medidas = [medir(vista, y_ponta) for vista in vistas]
        for coluna, vista in enumerate(vistas):
            folha.paste(vista, (coluna * CELULA, linha * CELULA))
        marcas.append(f"  '{id}': [{y_ponta + .5}, {', '.join(map(str, medidas))}],")
    folha.save(DIST / 'estudos-toxo-auli.webp', quality=93, method=6, alpha_quality=100)
    modulo = DIST / 'estudos-toxo-vistas.js'
    inicio = '// INICIO DAS PONTAS'
    fim = '// FIM DAS PONTAS'
    tabela = '\n'.join((inicio, 'const pontas = {', *marcas, '};', fim))
    modulo.write_text(re.sub(f'{inicio}.*?{fim}', lambda _: tabela, modulo.read_text(), flags=re.S))


if __name__ == '__main__':
    gerar()
