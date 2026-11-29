"""Align the candidate reference sheet cutouts to a common 192px pivot."""
from pathlib import Path
from PIL import Image
import sys

original = Image.open(sys.argv[1]).convert('RGBA')
w, h = original.size
destino = Image.new('RGBA', (576, 576))
# Crop between the drawing rows, not through their tips.
colunas = [0, .342, .658, 1]
linhas = [0, .334, .653, 1]
for nivel in range(3):
    for vista in range(3):
        recorte = original.crop((round(w * colunas[vista]), round(h * linhas[nivel]),
                                 round(w * colunas[vista + 1]), round(h * linhas[nivel + 1])))
        caixa = recorte.getchannel('A').point(lambda a: 255 if a >= 48 else 0).getbbox()
        assert caixa is not None and caixa[2] - caixa[0] > 180
        recorte = recorte.crop(caixa)
        tamanho = (round(recorte.width * 150 / recorte.height), 150)
        assert tamanho[0] < 169
        recorte = recorte.resize(tamanho, Image.Resampling.LANCZOS)
        destino.alpha_composite(recorte, (vista * 192 + (192 - recorte.width) // 2,
                                nivel * 192 + 171 - recorte.height))
saida = Path(sys.argv[2])
destino.save(saida, 'WEBP', quality=92, method=6)

# A asa substitui só a cor da íris dentro da pintura ativa. Mantemos a
# borda, a pupila escura e as costas da mesma casca.
olhos = [
    (((71, 95), (122, 95)), ((137, 88),)),
    (((72, 85), (121, 85)), ((137, 77),)),
    (((73, 88), (120, 88)), ((137, 79),)),
]
equipado = Image.new('RGBA', destino.size)
pintura = destino.load()
pixels = equipado.load()
for linha, vistas in enumerate(olhos):
    for coluna, pontos in enumerate(vistas):
        for cx, cy in pontos:
            for dy in range(-8, 9):
                for dx in range(-12, 13):
                    x, y = 192 * coluna + cx + dx, 192 * linha + cy + dy
                    r, g, b, a = pintura[x, y]
                    if r >= 165 and g >= 140 and r - b >= 38 and g - b >= 29:
                        faceta = 12 if abs(dx) + 2 * abs(dy) <= 5 else 0
                        pixels[x, y] = (round(r * .55) + faceta,
                                        min(255, g + 17 + faceta),
                                        min(255, b + 62 + faceta), 255)
equipado.save(saida.with_stem(saida.stem + '-asas'), 'WEBP', lossless=True, method=6)
