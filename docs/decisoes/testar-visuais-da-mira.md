# Experimento: visuais de mira e soltura no treino

**Padrão aprovado: Círculo de alcance.** A campanha e os treinos entram com
o círculo discreto no modo de mira manual; o modo automático mantém a mesma lógica.
No treino, **Visual da mira** permite comparar com o retículo anterior e a faixa.
Mudar a opção reinicia a sala e não muda o padrão da campanha.

- **Retículo anterior:** quatro marcas e guias curtas, sem realce de soltura.
- **Faixa de trajetória:** faixa fina translúcida do ponto de saída até o
  alcance. Prioriza ler o caminho inteiro em movimento.
- **Círculo de alcance:** pequeno marcador junto à origem e círculo fino na
  ponta. Prioriza ler o rumo sem pintar toda a arena. O círculo não segue alvos.

A referência de direção e alcance vem dos ataques à distância de
[Brawl Stars](https://support.supercell.com/brawl-stars/en/articles/brawler-classes.html).
O ensaio de legibilidade entre antecipação e soltura se inspira nas
[prévias visuais e indicadores de alcance de Hades](https://www.supergiantgames.com/blog/hades-the-blood-price-update-patch-notes/).
Arte, controles, dano e regras de contato seguem sendo do Atlas Viral.

No círculo e na faixa, o treino da campanha também desenha uma pequena marca
na origem real quando o golpe é solto. Ela não é uma confirmação de acerto.
O modo de movimento reduzido troca a expansão pelo marcador estático. A mira no
treino do Rancho e dos NPCs reaproveita as alternativas; nesses ambientes, os
efeitos de ataque continuam originais. Os avisos de pulso mantêm seu raio.

## Links de comparação no mesmo Gato final

- Círculo (padrão): `testar-personagem.html?arma=laser&asas=1&manto=1#gato`
- Retículo anterior: `testar-personagem.html?arma=laser&asas=1&manto=1&visualMira=atual#gato`
- Faixa: `testar-personagem.html?arma=laser&asas=1&manto=1&visualMira=faixa#gato`

Nos três, mova o Gato com a esquerda e mire com a direita; no desktop,
use WASD e segure o clique principal. Aponte diagonalmente para um dos alvos
e confira a origem na lente durante a virada. Compare largura visual,
legibilidade do fundo e se a confirmação de soltura encobre o rosto.
