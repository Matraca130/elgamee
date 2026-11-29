# Experimento: visuais de mira e soltura no treino

**Proposta em teste.** A mira atual é o padrão e a campanha continua igual.
No seletor de testes, **Visual da mira** fica ao lado da escolha do personagem.
Mantenha **Mira: Manual** para comparar a guia. A escolha reinicia o treino e
não é aplicada à campanha nem às opções de movimento.

- **Atual:** retículo existente, sem realce novo.
- **Faixa de trajetória:** faixa fina translúcida do ponto de saída até o
  alcance. Prioriza ler o caminho inteiro em movimento.
- **Círculo de alcance:** pequeno marcador junto à origem e círculo fino na
  ponta. Prioriza ler o rumo sem pintar toda a arena. O círculo não segue alvos.

A referência de direção e alcance vem dos ataques à distância de
[Brawl Stars](https://support.supercell.com/brawl-stars/en/articles/brawler-classes.html).
O ensaio de legibilidade entre antecipação e soltura se inspira nas
[prévias visuais e indicadores de alcance de Hades](https://www.supergiantgames.com/blog/hades-the-blood-price-update-patch-notes/).
Arte, controles, dano e regras de contato seguem sendo do Atlas Viral.

Nas duas opções de teste, o treino da campanha também desenha uma pequena marca
na origem real quando o golpe é solto. Ela não é uma confirmação de acerto.
O modo de movimento reduzido troca a expansão pelo marcador estático. A mira no
treino do Rancho e dos NPCs reaproveita as alternativas; nesses ambientes, os
efeitos de ataque continuam originais. Os avisos de pulso mantêm seu raio.

## Links de comparação no mesmo Gato final

- Atual: `testar-personagem.html?arma=laser&asas=1&manto=1#gato`
- Faixa: `testar-personagem.html?arma=laser&asas=1&manto=1&visualMira=faixa#gato`
- Círculo: `testar-personagem.html?arma=laser&asas=1&manto=1&visualMira=alvo#gato`

Nos três, mova o Gato com a esquerda e mire com a direita; no desktop,
use WASD e segure o clique principal. Aponte diagonalmente para um dos alvos
e confira a origem na lente durante a virada. Compare largura visual,
legibilidade do fundo e se a confirmação de soltura encobre o rosto.
