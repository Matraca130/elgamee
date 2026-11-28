# Influenza e VSR no treino e na campanha

Revisão jogada em Chromium com teclado e mouse sobre `ca3dbbc`. Os arquivos de execução comparados coincidem com o Site oficial v23 (`5c8dd415`). O PR #19 continua em `82e43a1` no GitHub. A frente da v23 entregou as novas vistas, o encaixe da crista e a projeção do disparo do VSR.

| IDs no treino | Apoios e ensaios | Resultado do disparo |
| --- | --- | --- |
| `influenza`, `jade`, `expansao`, `coral` | O corpo flutua. As cristas acompanham a silhueta, presas à membrana. As quatro entradas partiram, viraram, recuaram com mira fixa e dispararam em movimento. | O efeito parte entre 7,6 e 8,7 unidades de arena do centro da boca desenhada na amostra. Ao iniciar um tiro em marcha, o tronco pode saltar até 1,7 unidade de arena quando passa da pose de flutuação para a de tiro. |
| `vsr`, `confluencia` | O corpo flutua. As aletas e a vela acompanham o giro, e as duas entradas dispararam em movimento e no recuo com mira fixa. | O efeito e o brilho de soltura usam a mesma coordenada. A Confluência preservou o pulso ligado aos ecos. |

Foram observadas 48 solturas no treino, 24 com movimento normal e 24 com movimento reduzido, sem exceções de JavaScript. A diferença de origem da Influenza também foi reproduzida com movimento reduzido. Para repetir, abra as quatro cristas pelo seletor, mantenha o mouse pressionado na direção oposta ao deslocamento e compare, no quadro de soltura, o centro da boca com o início do rastro. A pintura e o ponto de soltura projetam coordenadas diferentes em `dist/influenza-2d.js`. Ambos precisam compartilhar o mesmo ponto da membrana. A passagem da flutuação para o tiro entra no controlador compartilhado `dist/jogo.js`.

![Jade e Confluência no treino e na campanha.](capturas/revisao-influenza-vsr.webp)

| Campanha | Evolução no fluxo do jogo | Resultado |
| --- | --- | --- |
| Influenza | Base → Jade com HA e Membrana firme. Jade → Expansão com HA, NA, Membrana firme e Ressonância. Expansão → Coral com essas peças e Reserva. | 4/4 arenas, 100 de integridade e duas respostas certas. |
| VSR | Após o primeiro chefe, o quiz abriu Confluência. A fusão continuou equipada em Bronquíolos. O aliado de estudo permitiu observar o pulso no terceiro disparo assistido. | 2/2 arenas, 100 de integridade e duas respostas certas. Sete disparos assistidos ao concluir. |

`npm test` passou com 61 testes na revisão comparada com v23, e `npm run build` concluiu. Alinhar a boca e o disparo da Influenza e revisar a pose de início do ataque ficam a cargo da frente dos arquivos citados. O teste em dispositivo tátil físico segue pendente.
