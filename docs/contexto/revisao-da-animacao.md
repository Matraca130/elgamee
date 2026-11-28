# Revisão da animação do elenco existente

Esta frente cobre as 51 opções do [treino de personagens](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html) presentes na revisão de partida `e1eb304f`. O estúdio reúne o Oocisto I e a lente entre as configurações do Oocisto. São 49 entradas no catálogo de arte. Personagens acrescentados depois dessa revisão seguem na branch de quem os cria.

| Família ou função | IDs no treino desta revisão | Situação na abertura |
| --- | --- | --- |
| Oocisto e Gatos | `oocisto-base`, `oocisto-i`, `oocisto`, `laser`, `crescente`, `gato-base`, `gato` | Referência aprovada de marcha, virada e disparo. Conferir regressões. |
| Estudos de Toxoplasmose | `taquizoito`, `taquizoito-ii`, `cisto` | Revisar estocadas, pulso e mudança de direção no treino. |
| Toxocaríase | `toxocara`, `ovo-original`, `ovo-fosco`, `ovo-larvado`, `larva`, `larva-folha`, `larva-sulco`, `farejador`, `broto` | Revisar o apoio nos ovos, a ondulação da larva e a escolta. |
| Influenza e VSR | `influenza`, `jade`, `expansao`, `coral`, `vsr`, `confluencia` | Revisar cristas, aletas e origem do disparo na virada. |
| Rancho | `chagasico`, `amastigota`, `tripomastigota`, `epimastigota`, `barbeiro`, `senhora`, `armadilha` | Revisar a mudança de rumo das cinco formas, o apoio da senhora e a articulação da armadilha. |
| Defesas e chefes | `celula`, `patrulha`, `vigia`, `traqueia`, `macrofago`, `correntes`, `bronquiolar` | Conferir avanço, orientação do escudo e sinais de ataque. |
| Auxiliares da base | `dane`, `eco`, `iris`, `zizi`, `pingo`, `cora`, `delta`, `nilo`, `brisa`, `nimbo`, `prisma`, `halo` | Conferir marcha ou flutuação na escolta e nas patentes. |

## Retomar em paralelo

Abra o repositório e a revisão que contém esta página. Leia a [habilidade de animação](../../.agents/skills/animar-elenco-atlas/SKILL.md). Para um personagem novo, procure o controlador do corpo mais próximo e inclua as poses, os pontos de equipamento e o teste jogável no mesmo trabalho. Para o elenco existente, identifique o grupo e os arquivos em revisão. Concentre alterações de um mesmo controlador em uma frente para evitar dois desenhos ou dois relógios para a mesma ação.

Registre aqui quais IDs foram abertos, por qual entrada e em que situação a animação mudou. Ligue o registro à demonstração ou ao teste reproduzível. Se surgir outra forma enquanto um lote está em andamento, compare com a revisão de partida antes de incorporá-la ao lote. Para consultar o histórico offline, use `npm run contexto -- retomar "revisão do elenco"`.

## Oocisto e Gato · revisão do PR #19

Base `9db96c5`. As sete entradas foram abertas pelo seletor do treino em Chromium. Com teclado, cada uma se deslocou e disparou durante a mudança de direção.

| ID no seletor | Verificação |
| --- | --- |
| `oocisto-base` | Corpo inicial e posição da lente. Origem da transformação em Gato base. |
| `oocisto-i` | Casca I e posição da lente. |
| `oocisto` | Casca II no treino e posição da lente. Origem da transformação em Gato final. |
| `laser` | Feixe equipado com asas e manto. A lente permanece sobre o olho visível. |
| `crescente` | O impulso do tiro agora se soma à passada do Oocisto. |
| `gato-base` | Lâmina e projétil acompanham a mesma orientação. Lente oculta na vista de costas. |
| `gato` | Mesmo ensaio com a silhueta final e controles de dois toques emulados. |

Na pose de soltura, medimos a distância entre o centro desenhado da lâmina no Canvas e a origem usada pelo combate em 24 orientações. Nos Gatos, o desvio máximo passou de cerca de 27,7 para menos de 0,001 unidade de arena. Nas três cascas e nos dois Gatos, a lente visível também ficou a menos de 0,001 unidade da origem do feixe. Repetimos o ensaio do Crescente com movimento reduzido.

Para reproduzir, abra `testar-personagem.html?arma=crescente&asas=1&manto=1#gato` nesta revisão. Mova-se de perfil, vire para a frente e para as costas mantendo o ataque. Troque para `gato-base` e depois para `crescente`. Compare o local de soltura com o da peça em marcha e repita com o olho laser. No teste de dois toques, o Gato avançou enquanto disparava para o lado oposto.

Na campanha, o ensaio preparou o equipamento e a posição do jogador na terceira arena. A Marca do Gato, a escolha da carta, a resposta, a animação e o retorno ao controle passaram pelo fluxo normal do jogo. As capturas mostram, da esquerda para a direita, a casca, três posturas intermediárias, o Gato no fim da muda e o Gato após a retomada. A linha superior usa laser e Gato base. A inferior usa Crescente e Gato final. As asas passam por trás do corpo e as placas do manto pela frente.

![Seis quadros de cada transformação capturados na arena](capturas/metamorfose-oocisto-gato.webp)

Verificação local com `npm test` e `npm run build`. Ficaram fora do ensaio uma campanha completa desde a primeira arena e aparelhos de toque físicos.
