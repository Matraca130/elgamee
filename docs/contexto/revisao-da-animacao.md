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
