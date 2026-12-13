# Echinococcus granulosus

**Forma jogável · Parasitos tisulares · Arena hepática**

**ID** `echinococcus`

Um toque solta uma esfera pequena. Segurar permite formar um cisto maior enquanto o personagem anda, mira e esquiva. Com vesículas e parede espessa, dá para rebater o cisto numa defesa, esperar ele passar por outro grupo e romper a casca com o especial. A onda da ruptura e cada vesícula têm alcance, tempo e dano próprios. [Jogar no treino](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/tisulares.html?forma=echinococcus&modo=treino) · [Ver as três tomadas](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/tisulares.html?forma=echinococcus&modo=demonstracao)

## Identidade e referência

![Prancha aprovada para o lançador perolado na arena hepática](prancha-aprovada.webp)

A prancha escolhida, *Pearl Caster in the Hepatic Arena.png*, orienta a casca irregular de marfim, o interior azul e os olhos integrados à membrana. Atrás, as placas cobrem a face. O projétil tem uma membrana translúcida azul-esverdeada. As vesículas internas aparecem em dourado quando o traço está equipado. A referência do cisto hidático vem da transcrição *Parásitos tisulares*, Study.Orimed (2025), pp. 2–3. A onda e o ricochete são habilidades ficcionais do Atlas. [Decisão de combate e arte](../../../../docs/decisoes/combate-e-direcao-visual.md)

![Cinco vistas-modelo do corpo com a mesma âncora](vistas-fonte.webp)

As cinco vistas ocupam células de 192 × 192 px. Nas vistas-modelo, a fileira inferior da casca tem a mesma referência em y = 177. O jogo desenha a célula em 64 × 64 unidades da arena. O centro do volume flutua cerca de oito unidades acima da posição de colisão. A sombra curta fica no terreno, centrada 14,5 unidades abaixo dela. [Pintura do corpo em 2172 × 724](vistas-pintura.webp) · [Pintura das duas esferas em 1774 × 887](orbes-pintura.webp)

## Poses e sincronização

![Nove instantes do renderizador da arena. A última linha mostra a compressão contra uma defesa, a onda e as três trajetórias secundárias.](sequencia.webp)

Os tempos da imagem partem do início de cada tomada. As duas primeiras linhas acompanham a troca entre tiro rápido e carga com vesículas. A terceira acompanha um único lançamento com as duas evoluções equipadas. O último quadro abre o enquadramento para incluir as três trajetórias.

| Ação | Pose, apoio e momento de jogo | Como reproduzir |
| --- | --- | --- |
| Repouso, partida e freada | A sombra fica no piso. A respiração leva cerca de 2,37 s. O corpo inclina ao sair e o risco na sombra desaparece ao parar. | No treino, ficar parado, andar e soltar o movimento. |
| Marcha, recuo e virada | A fase vem da distância percorrida. A mira vira a abertura azul. O atlas percorre 48 direções de 7,5° e atravessa frente e costas pela mesma pintura axial em ambos os sentidos. | Circular com a mira fixa e depois girá-la em sentido contrário, continuando a andar. |
| Esquiva e reação | A esquiva comprime o volume, eleva a casca e recupera a altura em 0,28 s. Sofrer dano comprime o volume de lado e devolve a pose em 0,23 s. | Espaço no treino ou aproximação de uma defesa ativa no desafio. |
| Toque e disparo | Ao soltar, o orbe parte da posição visível da guarda, na direção da mira. O recuo atinge seu máximo em 0,085 s e se recompõe em 0,29 s. | Tocar J ou dar um clique. Primeira tomada. |
| Guarda e carga | A casca abaixa e duas fibras mantêm a esfera aderida à abertura. O raio cresce de 6 a 24 em 1 s. A guarda sustenta o tamanho até a soltura. | Segurar J ou o ataque da tela enquanto se move. Segunda tomada. |
| Contato e ruptura | A membrana achata na normal de colisão por 0,09 s. A onda expande por 0,34 a 0,44 s e causa de 12 a 36 de dano conforme a carga. Cada alvo recebe um acerto da onda. | Lançar sobre uma defesa. O golpe também pode ser rompido em voo com E. |
| Vesículas-filhas | A aquisição faz aparecer dois pontos dourados na abertura azul. Ficam encobertos atrás. A membrana contém duas filhas no toque e três na carga alta. Depois da ruptura, cada uma segue sua trajetória e gera uma onda de 0,24 s, com dano de 6 a 11. | Equipar **Vesículas-filhas** e comparar a carga breve com a carga cheia. Segunda tomada. |
| Parede espessa | Uma borda de marfim reforça a casca e o projétil. O primeiro contato devolve a esfera pela normal da superfície ou do alvo. A pancada de ricochete causa de 6 a 13 de dano se atingir uma defesa. | Equipar **Parede espessa** sozinha e lançar contra a parede. |
| Parede, vesículas e ruptura comandada | A esfera guarda os traços que tinha na soltura. O especial rompe a última esfera disponível. As filhas abrem seu leque na direção em que o cisto viajava naquele instante, inclusive após o ricochete. | Equipar ambas, segurar por 1 s, soltar e pressionar E depois que a esfera voltar. Terceira tomada. |

No movimento reduzido, a flutuação ambiente, o rastro da arrancada e o clarão central cedem espaço ao contorno da onda. A carga, a compressão da membrana, o ricochete e os contatos mantêm a mesma duração e as mesmas colisões.

## Fontes e conferência

- O [controlador e os clipes 2D](../../../../dist/tisulares/echinococcus.js) contêm a guarda, as poses de recuo, a física de colisão e o desenho das rupturas. A [locomoção do jogo](../../../../dist/locomocao.js) fornece fase e ângulo de orientação.
- O [atlas do giro](../../../../dist/tisulares/arte/echinococcus-giro.webp) tem sete colunas e sete linhas. Os quadros 0, 6, 12, 18 e 24 são frente, diagonal, perfil, diagonal de costas e costas. Os quadros 30, 36 e 42 completam a volta pela esquerda. O quadro 47 leva de volta ao 0. A última célula da folha fica vazia.
- A [folha-mestra das vistas](vistas-fonte.webp) e a [folha-mestra das esferas](orbes-fonte.webp) são fontes sem perda. O [preparador da malha](preparar.py) contém os marcos dos olhos, dos limites do líquido e das junções da casca. Uma única pintura fornece as feições de cada quadro. A [folha de esferas do jogo](../../../../dist/tisulares/arte/echinococcus-orbes.webp) tem duas células, cisto à esquerda e vesícula à direita.
- Para reexportar, executar `python art/elenco/personagens/echinococcus/preparar.py` na raiz. Requer Pillow, NumPy e SciPy. O parâmetro `--destino` permite gerar uma comparação em outra pasta.
- Os [roteiros das tomadas](../../../../dist/tisulares/demonstracao.js) usam passos reais de 1/60 s. Na terceira tomada, o quadro 101 marca o primeiro contato, o 107 o ricochete, o 113 o comando e o 118 a ruptura. Contagem a partir do zero.
- Os [seis testes de combate](../../../../tests/tisulares-echinococcus.test.mjs) cobrem toque entre quadros, carga, dano, alcance das filhas, rebote na parede e no inimigo, movimento reduzido e cancelamento da guarda. Executar `node --test tests/tisulares-echinococcus.test.mjs`.

**Revisão de 29 de novembro de 2026.** Prancha aprovada e protótipo 2D em avaliação de jogabilidade. O personagem usa pinturas 2D e malha de interpolação. O acervo desta forma ainda não inclui um modelo 3D. A próxima revisão de ritmo deve comparar o intervalo entre o ricochete e o comando manual com grupos de defesas em movimento.
