# Movimento e soltura dos estudos de Toxoplasmose

## Virada e ataque Auli

Esta revisão aplica às três formas experimentais os [critérios do Oocisto](../decisoes/sprites-2d-do-elenco.md#referência-do-oocisto-para-virada-e-ataque-em-movimento).
Cada quadro usa uma pintura orientada no mesmo apoio. A origem do
efeito e do contato segue a ponta visível dos Taquizoítos ou o centro da
casca do Cisto. O brilho se concentra no ponto do golpe. As três formas
continuam andando durante o preparo e a recuperação.

O [atlas do treino](../../dist/estudos-toxo-auli.webp) tem 1024 × 768 px,
com quatro vistas de 256 px por forma e apoio no y = 252 da célula. O
[preparo do atlas](../../art/elenco/preparar-estudos-toxo-auli.py) reúne os
perfis de origem e as vistas pintadas de cada personagem. A largura da
vista e a posição da ponta acompanham o ângulo. A arte foi conferida
nas 360 direções inteiras das três formas, em recortes de 256 px.

| Forma | Gesto e marca no motor | Ficha |
| --- | --- | --- |
| Taquizoíto I | Preparação baixa, estocada aos 160 ms e recuperação sobre a marcha. | [Arte e teste](../../art/elenco/personagens/taquizoito/README.md) |
| Taquizoíto II | Dois gestos distintos, com recolhimento entre os contatos de 160 ms e 340 ms. | [Arte e teste](../../art/elenco/personagens/taquizoito-ii/README.md) |
| Cisto tecidual | Compressão da casca e pulso central aos 160 ms. | [Arte e teste](../../art/elenco/personagens/cisto/README.md) |

Abra cada forma no [seletor do treino](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#taquizoito).
Use **Comparar animação** para trocar entre Auli e a versão anterior sem
mudar o tamanho da arena. Repita a passagem de perfil para frente e
costas, com ataque em movimento. No Taquizoíto II, abra o estúdio para
pausar em cada soltura. Em movimento reduzido, procure o sinal breve
na ponta ou ao redor da casca.

Os [testes de movimento e soltura](../../tests/viradas-elenco.test.mjs)
conferem o recuo, a origem do efeito no instante do contato e o pulso
com movimento reduzido. A prévia navegada com teclado mostrou as duas
marcas de estocada no estúdio e dois acertos do Taquizoíto II no treino.

## Ensaio anterior

O PR #19 estava aberto em `jogo/revisao-do-elenco` (`82e43a1`), com o lote felino do PR #20 integrado. O ensaio no navegador usou a revisão `ca3dbbc` da outra frente em uma cópia local. Os 20 arquivos de execução comparados coincidem com os do Site oficial v23 (`5c8dd415`). A prévia de elenco do GitHub Pages registra `e1eb304`. A outra frente já tem as vistas dos estudos, o relógio do ataque e a integração com o estúdio. O registro abaixo comprova o problema sem alterar esses arquivos compartilhados.

## Treino jogável em Chromium

As três formas foram abertas por `testar-personagem.html`, cada uma com movimento normal e reduzido. Com WASD, partem e mudam de direção. No modo normal, o olhar passa por setores intermediários. Com movimento reduzido, aponta direto para a direção pedida. Os recortes mostram o mesmo ensaio em escala de arena. A linha superior usa movimento normal, e a inferior usa movimento reduzido.

![Taquizoíto I, Taquizoíto II e Cisto em três colunas. Movimento normal em cima e reduzido embaixo.](capturas/estudos-toxoplasmose-arena.webp)

| ID | Apoio e ataque observados | Falha reproduzida |
| --- | --- | --- |
| `taquizoito` | A sombra fica no piso durante a rotação do corpo. A estocada tem uma soltura. | O corpo percorreu zero unidades durante a preparação, mesmo com a tecla de recuo pressionada. Ao passar do giro para o golpe, a orientação do desenho ficou 14° atrás da mira na primeira soltura do ensaio normal. |
| `taquizoito-ii` | A sombra fica no piso e o corpo conserva a lâmina da pintura. Os dois contatos aparecem em instantes distintos. | O mesmo bloqueio do recuo. A orientação do desenho ficou 18° atrás da mira na primeira soltura do ensaio normal. |
| `cisto` | A sombra fica no piso e o pulso expande a partir do centro. | O mesmo bloqueio do recuo durante a preparação, também com movimento reduzido. |

Para reproduzir, entre pelo seletor, avance com D, vire com W e A e segure o mouse à direita mantendo A pressionada. Compare a posição e a fase da locomoção antes e depois da primeira soltura. Repita no mesmo local com a preferência de movimento reduzido. Durante a preparação as três formas tiveram deslocamento zero, variação de fase zero e nenhum quadro marcado como deslocamento. O bloqueio também é reproduzível no motor do PR #19. A arte da estocada e o volume de contato usam deslocamentos diferentes a partir do centro do ator. A diferença angular desapareceu em movimento reduzido; o bloqueio de locomoção persistiu.

Esses três IDs exercitam ataques experimentais no treino. A campanha de Toxoplasmose não oferece evolução nem equipamento para essas formas. Os ajustes pendentes são manter a locomoção durante esses ataques e conferir a origem da estocada na primeira soltura. A correção deve partir do relógio dos estudos em `dist/treino-npc-modelo.js` e da renderização do treino atual, sob a mesma responsabilidade da frente que alterou esses arquivos.

`npm test` e `npm run build` passaram no PR #19 (54 testes) e na cópia da revisão local comparada com a v23 (61 testes). A verificação em aparelho tátil físico continua pendente.
