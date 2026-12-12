# Toxocaríase no treino e na campanha

Revisão jogada em Chromium com teclado e mouse sobre `ca3dbbc`. Os arquivos de execução comparados coincidem com o Site oficial v23 (`5c8dd415`). No GitHub, o PR #19 tem `82e43a1`; as mudanças de corpo, apoio e encaixe da outra frente ainda pertencem à revisão que produziu a v23.

| IDs no treino | O que passou | Falha reproduzida |
| --- | --- | --- |
| `toxocara`, `ovo-original`, `ovo-fosco`, `ovo-larvado` | Partida, giro, recuo com mira fixa e disparo enquanto se desloca. A sombra marca o chão. | Ao atacar durante o impulso, a casca deixa a pose de passada e cai para a altura da pose de tiro. A fase continua a avançar. O maior desvio medido foi de 8,50 unidades do rig. |
| `larva`, `larva-folha`, `larva-sulco` | Ondulação, mudança de direção, recuo mirando e disparo em deslocamento. A cabeça conduz a mira. Folha e faixa de sulco acompanharam o corpo. | Nenhuma falha equivalente ao salto da casca foi reproduzida nestes ensaios. |
| `farejador`, `broto` | Os dois partiram, viraram e recuaram. O Farejador repôs os fragmentos e recolheu cinco. O Broto absorveu um impacto durante o recuo. | As habilidades correspondem a coleta e proteção, respectivamente. |

![Apoio, giro, recuo e ataque dos ovos e larvas no treino.](capturas/toxocara-treino.webp)

## Eclosão com as escolhas da campanha

As duas partidas começaram no menu e passaram pelos marcos e perguntas com os controles do jogo. A adaptação foi equipada na primeira arena e o companheiro na segunda. Na terceira, o corpo em eclosão passou à larva com as escolhas equipadas. Nenhuma exceção de JavaScript foi registrada.

| Ovo e equipamento | Resultado |
| --- | --- |
| B, Casca de folha e Farejador | 3/3 arenas, 11 defesas, três respostas certas, 124 de integridade. |
| C, Trilha do sulco e Broto | 3/3 arenas, 11 defesas, três respostas certas, 100 de integridade. O escudo estava armado ao chegar à terceira arena e foi consumido depois. |

![As duas rotas mostram o ovo, a eclosão e a larva equipada.](capturas/toxocara-campanha.webp)

Para reproduzir a falha, abra um dos quatro ovos pelo seletor, mantenha D até o impulso tirar a casca do chão e pressione J sem soltar D. A pose cai ao iniciar a preparação do tiro. Repita em recuo mantendo a mira na direção oposta. Um ensaio isolado sobrepôs a preparação e o recuo do tiro à pose da passada e usou a mesma pose para desenhar e calcular o ponto de soltura. Nos 129 quadros analisados com movimento e ataque, a perda vertical de passada caiu a zero. A alteração ainda precisa ser integrada pela frente que mantém `dist/jogo.js` e validada de novo na campanha. O ensaio isolado preservou a pintura e as regras de combate.

`npm test` passou com 61 testes na revisão comparada com v23, e `npm run build` concluiu. O teste em dispositivo tátil físico segue pendente.
