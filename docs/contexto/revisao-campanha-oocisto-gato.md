# Campanha do Oocisto e do Gato desde a primeira arena

Ensaio local em Chromium sobre `82e43a1`, ponta de `jogo/revisao-do-elenco` no PR #19 e integração do PR #20. O Site oficial v23 registra a fonte `5c8dd415`. A prévia do elenco no GitHub Pages registra `e1eb304`. O ensaio refere-se à ponta do PR #19.

O lote anterior cobriu as sete entradas do treino e quatro combinações de avatar e arma com a terceira arena preparada. Para completar a verificação que faltava, duas partidas começaram no botão **Jogar com Oocisto**, na primeira arena, com o corpo-base e só a esquiva inicial. O navegador usou teclado e mouse, acionou as cartas e respondeu aos quizzes nos controles do jogo. Um leitor só de observação conferiu posição, fase, equipamento e efeitos. O sorteio foi repetível; o estado da partida não foi preparado nem alterado diretamente.

| IDs percorridos na campanha | Escolhas confirmadas | Resultado |
| --- | --- | --- |
| `oocisto-base` → `oocisto-i` → `laser` → `gato-base` | Casca I e Asas de impulso na primeira arena. Olho laser, Casca de folha e Manto de proteínas na segunda. Marca do Gato na terceira. | 3/3 arenas, 9 respostas certas, 124 de integridade. |
| `oocisto-base` → `oocisto-i` → `crescente` → `oocisto` → `gato` | Casca I e Asas de impulso na primeira arena. Crescente dourado, Casca II e Manto de proteínas na segunda. Marca do Gato na terceira. | 3/3 arenas, 9 respostas certas, 100 de integridade. |

Em ambas as rotas, a transformação conservou arma, asas e manto. Depois da muda, A deslocou o personagem à esquerda com a mira fixa à direita. O efeito da arma equipada apareceu durante o recuo, o controle voltou a responder e o Gato atravessou a arena até a vitória. O resultado manteve a combinação obtida durante a partida.

![Primeira arena, metamorfose, disparo no recuo e resultado das duas campanhas.](capturas/campanha-completa-oocisto-gato.webp)

Para repetir, complete a primeira arena, escolha Casca I e use o encaixe opcional para as Asas de impulso. No posto da segunda arena, escolha Olho laser ou Crescente dourado. Complete a arena e escolha a Casca II se quiser chegar ao Gato final. No encaixe opcional, use o Manto de proteínas. Ao entrar na terceira arena, percorra a lateral direita até a Marca do Gato, selecione a evolução e acerte a pergunta. Durante o recuo, observe a soltura da lente ou da lâmina e conclua a arena. As cartas de desenvolvimento são sorteadas.

`npm test` passou com 54 testes e `npm run build` concluiu. As duas partidas terminaram sem exceções de JavaScript no navegador. A matriz completa de duas armas por dois avatares permanece coberta pelo ensaio do PR #20 a partir da terceira arena. O teste em um dispositivo tátil físico segue pendente.
