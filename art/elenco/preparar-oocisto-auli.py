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
destino.save(Path(sys.argv[2]), 'WEBP', quality=92, method=6)
