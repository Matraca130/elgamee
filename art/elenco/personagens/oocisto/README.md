# Oocisto — base, I e II

O Oocisto usa a silhueta oval, as cascas em verde e ouro e duas estruturas
internas nas duas evoluções. As vistas do Método de Auli são o padrão da
campanha e do treino com tiro normal.

- Bases do elenco: [casca-base](../../../../docs/arte/elenco/propostas/02-1.webp),
  [I](../../../../docs/arte/elenco/propostas/01-1.webp) e
  [II](../../../../docs/arte/elenco/propostas/01-4.webp).
- Prancha de referência: [vistas Auli, fonte em alta resolução](vistas-auli-fonte.webp), três formas por
  três ângulos, enviada junto à revisão. O [atlas 2D](../../../../dist/oocisto-auli-vistas.webp)
  usa todas as nove células. O [script](../../preparar-oocisto-auli.py)
  registra altura e ponto de apoio. Modelo 3D: não utilizado.

| Forma | Atlas | Comparação jogável |
| --- | --- | --- |
| Base | Linha 1, frente / flanco / costas | [Oocisto base](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#oocisto-base) |
| I | Linha 2, frente / flanco / costas | [Oocisto I](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#oocisto-i) |
| II | Linha 3, frente / flanco / costas | [Oocisto II](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#oocisto) |

## Repouso, marcha, virada e tiro normal

1. Na [arte da família](../../../../dist/arte-oocisto.js), `idle` usa o
   balanço leve e `move` usa a fase da locomoção. A movimentação continua
   embaixo do recuo. A sombra apoia o gesto no piso.
2. Na [virada](../../../../dist/oocisto-auli-vistas.js), as três pinturas
   compartilham altura e pivô. A vista de flanco atravessa o perfil. A
   inclinação e a largura variam com o ângulo. A pintura de costas encobre o
   rosto, e a asa fica atrás do corpo. [Na pintura com asas](../../../../dist/oocisto-auli-vistas-asas.webp)
   a íris verde-água ocupa a área da íris original. O manto usa a camada da frente.
3. No [gesto de tiro](../../../../dist/oocisto-gesto-tiro.js), a preparação
   comprime a casca. Aos 180 ms, o motor lança o projétil a partir da
   mesma pose e da mesma âncora do lampejo. O recuo cede lugar à passada.
   Em movimento reduzido, o aviso e a soltura aparecem com menor efeito.
4. No treino, aponte para frente, passe pelo perfil, mire para as costas e
   inverta a curva enquanto atira. Repita com asas, manto e pulso. Use
   **Comparar o Oocisto** para alternar entre a animação Auli e a versão
   anterior com os mesmos comandos.

## Aprovação e medidas da v49

O criador aprovou a virada e o tiro normal do Oocisto Base, I e II em
29/11/2026. A entrega corresponde ao [PR #59](https://github.com/Matraca130/elgamee/pull/59)
e ao [commit integrado `7bc51a5`](https://github.com/Matraca130/elgamee/commit/7bc51a58e64698fc1c35cd5778b08d831f88c485).
Na prévia anterior do Auli, a virada trocava para a pintura antiga ao
passar pelo perfil, e o lampejo podia aparecer antes da soltura. Na v49,
o flanco cobre o perfil e o lampejo começa na marca do disparo.

O antes e depois foi renderizado com os sprites e clipes do jogo usando os
mesmos comandos, câmera e escala. O vídeo
`Oocisto-Auli-virada-e-tiro-HD.mp4` tem 1920 × 1080, 60 fps e 14,8 s.
Mostra as três cascas lado a lado e repete a ação do Oocisto II ampliada.

| O que mudou | O que ficou medido |
| --- | --- |
| Virada em três vistas por casca | O atlas de 576 × 576 px tem células de 192 × 192 px. Cada recorte tem 150 px de altura e apoio no y = 171 da célula. De 0° na frente a 180° nas costas, a frente vai até 24°, o flanco cobre o intervalo entre 24° e 112°, e as costas começam em 112°. O teste pinta uma casca por quadro nas duas direções em cada ângulo inteiro. |
| Pivô e saída do tiro contínuos | O teste amostra ±0,001° em torno de 24°, 90° e 112°. A diferença na largura da pintura e no ponto local de saída do tiro fica abaixo de 0,001 unidade do modelo. |
| Preparo, soltura e recuperação sobre a passada | O clipe dura 370 ms, com a soltura em 180 ms. O jogo usa a mesma pose e âncora para a mira, o lampejo e o projétil no evento de disparo. O teste confere a marca exata, a amostra 1 ms antes e a recuperação em movimento normal e reduzido. |
| Peças sobre a silhueta | As asas ficam atrás da casca, e a máscara troca a íris na frente e no flanco. O dorso fica sem íris. O manto aparece na frente do corpo. |

Na entrega, passaram os 115 testes e a compilação do jogo. No treino
oficial, a verificação por teclado registrou três acertos com Oocisto II
equipado com asas e manto enquanto ele se movia e mudava de direção.
[Teste de vistas](../../../../tests/oocisto-auli-vistas.test.mjs) ·
[Teste de soltura](../../../../tests/oocisto-gesto-tiro.test.mjs) ·
[Treino equipado na v49](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?asas=1&manto=1&oocistoVisual=auli#oocisto) ·
[Versão anterior no treino](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?asas=1&manto=1&oocistoVisual=atual#oocisto)

## Reaproveitar em outro disparo

Marque o apoio e a saída do golpe na arte de cada direção. Componha a
passada com a ação antes de transformar a âncora para a arena. Use a
mesma pose e a mesma âncora para pintar o disparo, calcular a mira e
criar o projétil. Faça o clarão começar no evento de soltura e diminuir
durante a recuperação. Confira uma curva e uma inversão em movimento
normal e reduzido, com o personagem na escala jogável.
[Critérios reutilizáveis](../../../../docs/decisoes/sprites-2d-do-elenco.md#referência-do-oocisto-para-virada-e-ataque-em-movimento)

Laser e Crescente têm arte e montagem próprias. A próxima revisão dessas
armas pode usar o mesmo procedimento para mapear a lente e a lâmina nas
novas vistas. O [Gato equipado](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?arma=laser&asas=1&manto=1#gato)
mostra a composição entre arma, asa e manto.
