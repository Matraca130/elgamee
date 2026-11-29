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

## Reaproveitar em outro disparo

Marque o apoio e a saída do golpe na arte de cada direção. Componha a
passada com a ação antes de transformar a âncora para a arena. Use a
mesma pose e a mesma âncora para pintar o disparo, calcular a mira e
criar o projétil. Faça o clarão começar no evento de soltura e diminuir
durante a recuperação. Confira uma curva e uma inversão em movimento
normal e reduzido, com o personagem na escala jogável.

Laser e Crescente têm arte e montagem próprias. A próxima revisão dessas
armas pode usar o mesmo procedimento para mapear a lente e a lâmina nas
novas vistas. O [Gato equipado](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?arma=laser&asas=1&manto=1#gato)
mostra a composição entre arma, asa e manto.
