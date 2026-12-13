# Taenia solium · tênia adulta

A forma escolhida para esta arena é a tênia adulta no intestino delgado humano. O escólex rosado conduz uma fita marfim de proglotes achatadas. A borda inferior malva mostra sua espessura nas curvas. As incisões azuis identificam as proglotes que podem disparar. Lâminas e recolhimento são adaptações de combate. A referência para distinguir o adulto intestinal do cisticerco tecidual é *Parásitos tisulares*, Study.Orimed (2025), pp. 9–11. [Direção aprovada](../../../../docs/decisoes/combate-e-direcao-visual.md) · [Prancha aprovada](prancha-aprovada.webp)

## Pintura e montagem

A sequência reúne nove quadros das três tomadas jogáveis. A primeira linha mostra o tiro de uma proglote. A segunda acompanha o crescimento e a soltura simultânea. A terceira mostra o retorno das lâminas e o laço se fechando sobre a defesa. O tempo de cada linha começa com a respectiva tomada. [Sequência de poses na arena](sequencia.webp)

O atlas transparente de 352 × 84 px guarda, da esquerda para a direita, o escólex com a expressão da prancha, duas superfícies pintadas de proglote e a lâmina. As origens em pixels são `(0, 0)`, `(99, 0)`, `(168, 0)` e `(240, 0)`. A cabeça mede 33 × 28 px no mundo. Seu pivô fica 1 px acima do ponto do jogador no chão. A sombra permanece no piso, abaixo do contorno inferior. [Atlas de peças](../../../../dist/tisulares/arte/taenia-pecas.webp) · [Modelo, poses e combate](../../../../dist/tisulares/taenia.js)

A cabeça gira sobre o plano da arena com a mira. O olho acompanha o mesmo rosto pintado em perfil, diagonal e vista longitudinal. Quando a fita se cruza, o escólex e as proglotes dianteiras cobrem a cauda. A fita nasce apoiada numa curva suave. As proglotes seguem o deslocamento acumulado a cada 3,5 px. A textura de cada placa acompanha a tangente da curva, mesmo se o jogador parar ou mirar para o lado oposto. As marcas de disparo ficam no centro das placas. O gancho tem encaixe próprio na borda dianteira do escólex.

| Gesto | Tempo e encaixe | Como reproduzir |
| --- | --- | --- |
| Repouso, arrancada e freada | O escólex respira em um ciclo de 1,5 s. A onda ganha amplitude ao andar e diminui ao soltar a direção. | Saia do repouso, ande e pare no meio de uma curva. |
| Curva e recuo | A cauda passa pelo caminho percorrido. A fase da ondulação se inverte ao recuar com a mira fixa. | Mire para a direita e ande em S. Volte para a esquerda mantendo a mira. |
| Disparo | A primeira incisão clareia junto à cabeça. A lâmina se desprende aos 0,11 s, e a pose se recompõe aos 0,38 s. | Mire e toque em Atacar. Mantenha pressionado para repetir. |
| Crescimento | A fita passa de quatro para dezessete placas em 1 s quando o traço é equipado durante o treino. Uma segunda incisão passa a emitir no mesmo instante da primeira. | Em Treino livre, marque Proglotes adicionais e atire enquanto percorre uma curva. |
| Retorno | Depois do voo de ida, a ponta descreve um arco de 0,17 s e busca a placa que a lançou. Cada lâmina pode acertar de novo no retorno. | Equipe Lâmina de retorno. Atire e mova a fita para conduzir a volta por outro alvo. Combine os dois traços. |
| Recolher a fita | A borda antecipa a contração por 0,12 s. O contato ocorre aos 0,31 s e a recuperação termina aos 0,78 s. | Use Especial com a fita aberta para varrer seu caminho. Com a fita longa, dê uma volta de cerca de 47 px de raio ao redor de um alvo e use Especial quando as pontas se aproximarem. |
| Gancho do escólex | O gancho parte aos 0,065 s, se estende até 170 px e puxa o primeiro alvo que toca. A recuperação termina aos 0,48 s. | Mire em dois alvos alinhados e use Acessório. |
| Esquiva e impacto | A esquiva alonga o perfil no impulso e amortece a chegada em 0,33 s. O escólex recua e retoma a forma em 0,26 s ao receber um golpe. | Esquive durante a preparação do tiro. Em Desafio, receba um ataque de defesa para ver a reação. |

As três tomadas da demonstração usam o mesmo motor do treino. A simulação a 60 passos por segundo confere origem, instante do tiro, dano na ida e na volta, curvas abertas e fechamento sobre o alvo cercado. A opção de movimento reduzido atenua a ondulação e encurta os rastros das lâminas. [Demonstração](../../../../dist/tisulares.html?forma=taenia&modo=demonstracao) · [Treino livre](../../../../dist/tisulares.html?forma=taenia&modo=treino) · [Testes da forma](../../../../tests/tisulares-taenia.test.mjs)
