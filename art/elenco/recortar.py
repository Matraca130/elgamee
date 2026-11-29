"""Recria a folha transparente de dist a partir das pinturas versionadas (Pillow, NumPy e SciPy)."""
from pathlib import Path
import re

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parents[2]
ARTE = ROOT / "docs/arte/elenco"
DIST = ROOT / "dist"
LADO = 234
PASSO = LADO + 4
COLUNAS = 8

# No Rancho, o chinelo erguido passa da fronteira entre as duas linhas.
# Estes retângulos em pixels da prancha integral preservam a mão e a sola.
RANCHO = [
    (48, 40, 440, 230), (615, 65, 910, 244), (1010, 48, 1510, 245),
    (28, 306, 507, 506), (535, 294, 1002, 554), (1040, 308, 1430, 537),
    (78, 570, 394, 962), (445, 642, 1030, 959), (1060, 620, 1460, 959),
]

# Altura a partir da qual a sombra ferrugem da prancha pode tocar o personagem.
# As coordenadas são da imagem de referência antes de reduzir para a arena.
CHAO = {
    "02-1": 345, "02-2": 352, "02-3": 352, "02-4": 297, "02-5": 304, "02-6": 294,
    "05-1": 165, "05-2": 148, "05-3": 145, "05-4": 175, "05-5": 229, "05-6": 206,
    "05-7": 361, "05-8": 286, "05-9": 306,
    "08-1": 368, "08-2": 370, "08-3": 360, "08-4": 310, "08-5": 300, "08-6": 293,
    "09-1": 250, "09-2": 252, "09-3": 249, "09-4": 218,
}

# Nessas três peças a tinta escura do material tem a mesma cor da sombra do chão.
# A máscara de autoria cobre o corpo e os pés, mantendo transparente o vão entre eles.
MASCARAS = {
    "05-5": [
        [(10, 12), (442, 0), (446, 222), (20, 222)],
        [(112, 218), (127, 214), (121, 242), (91, 249), (99, 239)],
        [(188, 211), (215, 202), (209, 234), (190, 240)],
        [(262, 202), (280, 201), (287, 250), (294, 255), (274, 250)],
        [(330, 201), (355, 202), (375, 243), (392, 248), (360, 245)],
    ],
    "05-9": [
        [(34, 281), (78, 273), (79, 249), (260, 238), (267, 264),
         (338, 273), (337, 313), (195, 337), (36, 318)],
    ],
    "08-6": [
        [(87, 223), (402, 223), (400, 256), (380, 269), (351, 290),
         (306, 305), (262, 312), (209, 311), (167, 307), (118, 285), (89, 266)],
        [(150, 296), (207, 301), (197, 335), (144, 337)],
        [(295, 305), (341, 294), (356, 336), (302, 336)],
    ],
}

def preparar_quadro(saida):
    saida = saida.crop(saida.getbbox())
    saida.thumbnail((LADO - 4, LADO - 4), Image.Resampling.LANCZOS)
    quadro = Image.new("RGBA", (saida.width + 4, saida.height + 4))
    quadro.paste(saida, (2, 2))
    return quadro

def pintar_recorte(im, nome, *, tamanho_original=False):
    rgb = np.asarray(im.convert("RGB"), dtype=np.int16)
    r, g, b = rgb.transpose(2, 0, 1)

    # Sombras projetadas serão desenhadas no terreno pela arena. O fundo ameixa
    # pode também aparecer dentro de um aro, entre antenas, garras ou asas.
    chao = (r > g * 1.65 + 12) & (r > b * 1.75) & (g < 90) & (r < 196)
    pigmento = (g > 44) | (r > 143) | (b > 82) | ((g > 24) & (g >= r))
    # Tons quentes escuros pertencem também às pernas do Barbeiro e às pelagens.
    pigmento |= (r > 1.47 * b + 4) & (g > .78 * b + 1)
    if nome in CHAO:
        inicio = CHAO[nome]
        # O halo do solo inclui ferrugem escura e a sua borda quase violeta.
        sombra = chao | ((b < 84) & (g < 80) & (r > 1.5 * g) & (r > 1.17 * b))
        pigmento[inicio:] &= ~sombra[inicio:]
    # Mantém fragmentos, brilhos e antenas destacados, descartando ruído do WebP.
    rotulos, count = nd.label(pigmento, structure=np.ones((3, 3)))
    areas = np.bincount(rotulos.ravel(), minlength=count + 1)
    presentes = areas >= 16
    presentes[0] = False
    pigmento = presentes[rotulos]
    unido = nd.binary_closing(pigmento, structure=np.ones((7, 7)))
    # Inclui as linhas escuras internas, porém deixa abertos os grandes vãos.
    vazios, count = nd.label(~unido)
    areas = np.bincount(vazios.ravel(), minlength=count + 1)
    pequenos = areas < 1250
    pequenos[0] = False
    unido |= pequenos[vazios]
    # O interior de cada figura pode conter sombras profundas de tinta, enquanto
    # o vão de um aro e os intervalos entre as patas têm a mesma cor do fundo.
    bordas = np.concatenate((rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]))
    fundo = np.median(bordas, axis=0)
    longe_do_fundo = np.max(np.abs(rgb - fundo), axis=2) > 17
    interno = nd.binary_fill_holes(unido) & longe_do_fundo
    unido |= interno
    if nome in MASCARAS:
        pintada = Image.new("L", im.size)
        pincel = ImageDraw.Draw(pintada)
        for poligono in MASCARAS[nome]:
            pincel.polygon(poligono, fill=255)
        pigmento_escuro = np.max(np.abs(rgb - fundo), axis=2) > 8
        restaurado = (np.asarray(pintada) > 0) & pigmento_escuro
        unido |= nd.binary_closing(restaurado, structure=np.ones((3, 3)))
    # O traço que desenha o contorno de tinta varia de 1 a 4 px nas pranchas.
    margem = nd.distance_transform_edt(~unido)
    alpha = np.clip(3.9 - margem, 0, 1)
    pixels = np.dstack([rgb.astype("uint8"), (255 * alpha).astype("uint8")])
    # Na borda nova use tinta, em vez de espalhar a cor ameixa do papel.
    tinta = (margem > 0) & (r < 85) & (g < 37) & (b > g)
    pixels[tinta, :3] = [40, 25, 32]
    saida = Image.fromarray(pixels)
    limites = saida.getbbox()
    if not limites:
        raise ValueError(f"Sem silhueta em {nome}")
    return saida.crop(limites) if tamanho_original else preparar_quadro(saida)

def gatos_finais():
    # Há apenas quatro silhuetas contínuas no alfa. A separação por componente
    # preserva a pata do salto, que atravessa a divisória geométrica.
    original = Image.open(ARTE / "pranchas/10.webp").convert("RGBA")
    alfa = np.asarray(original.getchannel("A"))
    labels, _ = nd.label(alfa > 8, structure=np.ones((3, 3)))
    componentes = [(i, caixa) for i, caixa in enumerate(nd.find_objects(labels), 1)
                   if caixa and np.count_nonzero(labels[caixa] == i) > 30000]
    componentes.sort(key=lambda item: (item[1][0].start > original.height // 2, item[1][1].start))
    if len(componentes) != 4:
        raise ValueError("Conferir as quatro poses da prancha do Gato final")
    quadros = {}
    for num, (i, (ys, xs)) in enumerate(componentes, 1):
        recorte = original.crop((xs.start, ys.start, xs.stop, ys.stop))
        # Regiões quase transparentes na borda têm resíduos de cor da geração.
        local = np.where(labels[ys, xs] == i, alfa[ys, xs], 0)
        recorte.putalpha(Image.fromarray(np.clip((local.astype(float) - 10) * 255 / 230, 0, 255).astype("uint8")))
        quadros[f"10-{num}"] = preparar_quadro(recorte)
    return quadros

def main():
    fontes = sorted((ARTE / "propostas").glob("0[1-9]-[1-9].webp"))
    finais = gatos_finais()
    entradas = [p.stem for p in fontes] + list(finais)
    folha = Image.new("RGBA", (PASSO * COLUNAS, PASSO * ((len(entradas) + COLUNAS - 1) // COLUNAS)))
    rancho = Image.open(ARTE / "pranchas/05.webp")
    linhas = []
    for i, nome in enumerate(entradas):
        if nome in finais:
            quadro = finais[nome]
        else:
            im = Image.open(ARTE / "propostas" / (nome + ".webp"))
            if nome.startswith("05-"):
                im = rancho.crop(RANCHO[int(nome.split("-")[1]) - 1])
            quadro = pintar_recorte(im, nome)
        x = (i % COLUNAS) * PASSO + 2
        y = (i // COLUNAS) * PASSO + 2
        folha.paste(quadro, (x, y))
        linhas.append(f"    '{nome}': [{x}, {y}, {quadro.width}, {quadro.height}],")
    destino = DIST / "elenco-sprites.webp"
    temporario = destino.with_suffix(".tmp.webp")
    folha.save(temporario, quality=92, method=6, alpha_quality=100)
    temporario.replace(destino)
    js = DIST / "elenco-sprites.js"
    table = "  // INICIO DOS QUADROS\n  const quadros = {\n" + "\n".join(linhas) + "\n  };\n  // FIM DOS QUADROS"
    js.write_text(re.sub(r"  // INICIO DOS QUADROS.*?  // FIM DOS QUADROS", lambda _: table, js.read_text(), flags=re.S))
    print(f"{len(entradas)} quadros em {destino.name}, {destino.stat().st_size // 1024} KiB")

if __name__ == "__main__":
    main()
