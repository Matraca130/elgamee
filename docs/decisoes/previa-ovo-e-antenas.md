# Comparar o ovo e testar antenas intercambiáveis na arena

**Proposta em prévia · 28 de novembro de 2026**

A [direção visual aprovada e a instrução de implementação](https://github.com/Matraca130/elgamee/pull/13) orientam esta revisão. A versão de base é `99bf977f3bd517908cba0023e6651ebcc15714a3`, com duas arenas de ovo e uma de larva em Toxocara e as quatro arenas respiratórias de Influenza.

| Prancha original | Onde o desenho entra |
| --- | --- |
| [Atlas egg expressions and movement study.png](https://github.com/Matraca130/elgamee/blob/bb03a13d4aa096705457241754a167046d8332a1/docs/arte/referencias/ovo-toxocara-expressoes-e-movimento.png) | [Camadas e poses do ovo](../../dist/arte-toxocara.js). A preserva o olhar de referência, B usa olhos menores e pálpebras neutras, C usa a casca fosca sem olhos. A sombra acompanha a altura do salto em B e C. |
| [Atlas Mascot Crest Variations.png](https://github.com/Matraca130/elgamee/blob/bb03a13d4aa096705457241754a167046d8332a1/docs/arte/referencias/influenza-antenas-intercambiaveis.png) | [Peças e clipe de encaixe](../../dist/influenza-2d.js). Três pontas arredondadas na base, três facetas jade na Troca, cinco hastes na Expansão e duas lâminas coral na alternativa. |

## O que experimentar

- Em **Toxocaríase**, selecione A, B ou C no menu. B é o ponto de partida da prévia. No solo, compare apoio, impulso, giro e pouso. A seleção acompanha as duas fases do ovo. A rota segue para a larva com a adaptação e o companheiro escolhidos.
- Em **Influenza**, conclua a escolha de habilidade ao fim de uma arena intermediária. Compare as duas imagens na oferta de antenas e confirme **Equipar a proposta**. A crista é uma vaga de aparência. A Troca jade abre a Expansão na oferta seguinte, e as lâminas coral ocupam a mesma vaga como alternativa. Os sinais de HA, NA e da espiral de patogenia continuam ligados às habilidades da partida.
- No **estúdio da Influenza**, use as quatro opções de antenas e o botão **No jogo** para comparar as silhuetas e repetir o encaixe fora da campanha.

O [fluxo da partida](../../dist/jogo.js) reaproveita a oferta de cartas, com seleção e confirmação separadas. O [controlador de poses](../../dist/personagem-2d.js) emite um único encaixe durante o clipe de 0,62 s. O acabamento do ovo e o tempo do clipe seguem em avaliação na escala da arena.

## Verificação

Os 22 testes e a compilação do Worker passaram. Os cenários controlados completaram as duas rotas, incluindo a passagem à larva, as recompensas HA e NA, a progressão jade até cinco hastes, a alternativa coral e o cancelamento de uma oferta. No navegador, foram conferidos o seletor do ovo e o encaixe das peças no estúdio em escala ampliada e de jogo.
