# Revisão da animação do elenco existente

O [plano de animação](plano-de-animacao.md) tem a ordem dos próximos lotes, os padrões por tipo de corpo e ação e o roteiro para registrar e validar as melhorias.

A [primeira entrega do Oocisto](../../art/elenco/personagens/oocisto/README.md)
liga as vistas à passada, à mira e ao tiro normal das três cascas. A ficha
registra a composição das poses e um roteiro para conferir a comparação
no treino e reaproveitar o procedimento.

Esta frente cobre as 51 opções do [treino de personagens](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html) presentes na revisão de partida `e1eb304f`. O estúdio reúne o Oocisto I e a lente entre as configurações do Oocisto. São 49 entradas no catálogo de arte. Personagens acrescentados depois dessa revisão seguem na branch de quem os cria.

| Família ou função | IDs no treino desta revisão | O que conferir na próxima revisão |
| --- | --- | --- |
| Oocisto e Gatos | `oocisto-base`, `oocisto-i`, `oocisto`, `laser`, `crescente`, `gato-base`, `gato` | Referência aprovada de marcha, virada e disparo. Conferir regressões. |
| Estudos de Toxoplasmose | `taquizoito`, `taquizoito-ii`, `cisto` | [Versão Auli no treino e no estúdio](revisao-estudos-toxoplasmose.md#virada-e-ataque-auli). Comparar as duas estocadas do Taquizoíto II, o pulso do Cisto e as viradas durante o ataque. |
| Toxocaríase | `toxocara`, `ovo-original`, `ovo-fosco`, `ovo-larvado`, `larva`, `larva-folha`, `larva-sulco`, `farejador`, `broto` | Revisar o apoio nos ovos, a ondulação da larva e a escolta. |
| Influenza e VSR | `influenza`, `jade`, `expansao`, `coral`, `vsr`, `confluencia` | Revisar cristas, aletas e origem do disparo na virada. |
| Rancho | `chagasico`, `amastigota`, `tripomastigota`, `epimastigota`, `barbeiro`, `senhora`, `armadilha` | Revisar a mudança de rumo das cinco formas, o apoio da senhora e a articulação da armadilha. |
| Defesas e chefes | `celula`, `patrulha`, `vigia`, `traqueia`, `macrofago`, `correntes`, `bronquiolar` | Conferir avanço, orientação do escudo e sinais de ataque. |
| Auxiliares da base | `dane`, `eco`, `iris`, `zizi`, `pingo`, `cora`, `delta`, `nilo`, `brisa`, `nimbo`, `prisma`, `halo` | Conferir marcha ou flutuação na escolta e nas patentes. |

## Resultado da revisão

### Integração de tela cheia e movimento em combate

A atualização parte do mesmo código que alimentava o Site v23. As 51 opções continuam acessíveis pelo seletor do treino, incluindo as ações experimentais e as variantes com equipamento. A campanha, o treino e o Rancho têm um controle de tela cheia com expansão dentro da página quando necessário.

| Família | Mudanças na versão integrada | Roteiro de verificação |
| --- | --- | --- |
| Oocisto e Gatos | O laser e a esquiva usam a íris visível na pose ativa. As três cascas e os dois Gatos conservam a pintura e o equipamento ao virar ou mudar de forma. | No treino, alterne entre costas, diagonal e perfil com a lente equipada. Use as duas [rotas completas de campanha](revisao-campanha-oocisto-gato.md) para chegar à Forma Felina equipada. |
| Estudos de Toxoplasmose | Os Taquizoítos conservam a passada durante a preparação e soltam a estocada na ponta pintada. O Cisto mantém o recuo e dá leitura própria ao pulso da casca. | Abra cada forma, recue soltando o golpe para o lado oposto e repita junto à borda. No Taquizoíto II, confira os dois contatos. |
| Toxocaríase | O ataque acompanha o salto do ovo e a onda da larva. Farejador e Broto têm deslocamento próprio e sinalizam coleta e proteção. | Siga as duas combinações de adaptação e companheiro. Compare o salto, a eclosão e o [comportamento na escolta](capturas/toxocara-movimento-integrado.webp). |
| Influenza e VSR | O ataque acompanha a curva e a sustentação do corpo. As quatro cristas de Influenza soltam o golpe pela boca pintada. VSR e Confluência conservam a soltura na vela. | Mire em um alvo enquanto faz curva e observe a soltura. Em movimento reduzido, confira a indicação visual no mesmo ponto. |
| Rancho | Cada forma jogável tem passada e pulso próprios. A Senhora prepara e solta o chinelo nos dois lados. A armadilha indica o contato e abre a dobradiça no rearme. | Confira as [sete formas em escala de arena](capturas/revisao-rancho.webp) e use o treino para passar da curva para o ataque. |
| Defesas e chefes | Escudo, avanço, mergulho e apoios acompanham as vistas pintadas. Ondas violetas e campos dourados têm avisos e posturas distintos. | Ataque e esquive em cada figura do treino. No Macrófago e na Defesa bronquiolar, alterne onda e campo com movimento reduzido. |
| Auxiliares | Marcha, salto e flutuação conservam o próprio ritmo em escolta. A coleta tem sinal no primeiro fragmento atraído pelo bônus. As quatro patentes acompanham as viradas. | Teste as 12 espécies em quatro patentes. Na campanha, ande enquanto mira de volta e acompanhe a rota do auxiliar. |

Os ensaios anteriores da [Toxoplasmose no treino](revisao-estudos-toxoplasmose.md), [Influenza e VSR](revisao-influenza-vsr.md) e da [campanha de Toxocaríase](revisao-toxocara-campanha.md) registram as revisões que expuseram os problemas corrigidos nesta integração.

### Revisão publicada na v23

As 51 opções foram exercitadas pela entrada jogável de cada família, com o movimento normal e com o movimento reduzido. O ensaio cobriu a curva da direita para a frente e a parada. A [tabela por personagem](evidencias-movimento.tsv) registra o resultado de cada entrada. O teste da armadilha também a manteve fixa, acionou o estalo e conferiu sua marca de contato. As 51 opções incluem duas configurações de arma do Oocisto. A lista do estúdio reúne 49 entradas.

Nos ovos de Toxocara, os olhos acompanham a virada e a sombra marca o apoio. Na larva, o corpo gira no plano e a boca conduz o disparo durante a eclosão. Na Influenza, as marcas do núcleo foram contadas na frente, nas costas e nos dois perfis. No VSR, o rosto, o núcleo e os ecos conservam seus lugares na curva.

As sete formas do Rancho usam o mesmo controlador no treino e na campanha. A Senhora solta o chinelo pelos dedos e o Barbeiro continua alternando as patas durante o ataque. Os estudos, as defesas e os auxiliares ganharam vistas de frente e de costas. As estocadas do Taquizoíto e o pulso do Cisto conservam um sinal de contato quando o movimento está reduzido.

| Amostra que outra sessão pode repetir | O que observar |
| --- | --- |
| [Gato final com lente, asas e manto](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?arma=laser&asas=1&manto=1#gato) | Entre na arena, mova-se na diagonal e dispare. Compare com o Gato comum e as três cascas. O [trabalho independente da metamorfose](https://github.com/Matraca130/elgamee/pull/20) conferiu as sete entradas e as quatro combinações de arma e forma felina na Marca do Gato, começando na terceira arena com asas e manto equipados. Compare a soltura do Crescente em perfil, diagonal e de costas. |
| [Eclosão da larva](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/estudio-elenco.html?acao=eclodir#larva) | A casca se apoia enquanto a larva sai. A opção de maturação do ovo larvado e a eclosão da larva usam o mesmo tempo da mudança de fase na campanha. |
| [Barbeiro](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#barbeiro) e [armadilha](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#armadilha) | Faça o barbeiro mudar da lateral para a frente. Na armadilha, mantenha a base imóvel e acompanhe a articulação até o contato com o alvo. |
| [Taquizoíto II](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/estudio-elenco.html?acao=shoot#taquizoito-ii) e [Vigia](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#vigia) | Pause o ataque do Taquizoíto e acompanhe suas duas marcas. No Vigia, siga o escudo durante o preparo e a recuperação. |

Para verificar o catálogo que estiver na sua branch, execute `python3 -m http.server 8000 --bind 127.0.0.1` na raiz e abra [a bancada de revisão](http://127.0.0.1:8000/scripts/revisar-animacao.html). Ela lê o seletor atual do jogo e pode ser usada com um único ID, inclusive de um personagem recém-criado. Examine também a forma na arena para conferir a silhueta, a origem do disparo e o momento em que o golpe alcança o alvo.

## Retomar em paralelo

Abra o repositório e a revisão que contém esta página. Leia a [habilidade de animação](../../.agents/skills/animar-elenco-atlas/SKILL.md). Para um personagem novo, procure o controlador do corpo mais próximo e inclua as poses, os pontos de equipamento e o teste jogável no mesmo trabalho. Para o elenco existente, identifique o grupo e os arquivos em revisão. Concentre alterações de um mesmo controlador em uma frente para evitar dois desenhos ou dois relógios para a mesma ação.

Registre aqui quais IDs foram abertos, por qual entrada e em que situação a animação mudou. Ligue o registro à demonstração ou ao teste reproduzível. Se surgir outra forma enquanto um lote está em andamento, compare com a revisão de partida antes de incorporá-la ao lote. Para consultar o histórico offline, use `npm run contexto -- retomar "revisão do elenco"`.

## Oocisto e Gato · trabalho independente do PR #20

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

Para repetir os quatro casos na campanha de Toxoplasmose, equipe asas e manto. No posto de ataque da segunda arena, faça uma partida com o olho laser e outra com o Crescente dourado. Em cada uma dessas configurações, experimente a Marca do Gato na terceira arena com a casca inicial ou I para obter o Gato comum, e com a casca II para obter o Gato final. Escolha a carta do Gato, acerte a pergunta e continue. Acompanhe as peças nas três poses intermediárias, depois mova o Gato e dispare a arma que ele carregava antes da mudança. Na revisão integrada, os quatro casos passaram em Chromium com o ponto de partida preparado na terceira arena.

Verificação local com `npm test` e `npm run build`. Ficaram fora do ensaio uma campanha completa desde a primeira arena e aparelhos de toque físicos.

## Método de Auli · rodada de polimento do elenco existente

A referência aprovada é o Gato final (Site v28). Esta rodada melhora o
elenco por lotes; manter o personagem não equivale a retocar seu desenho.

- Macrófago: os seis sinais de anticorpos movem-se no aviso e a soltura
  marca o limite onde o golpe realmente alcança. Os sinais são parte da
  onda, não seis inimigos independentes. O modo reduzido mantém o aviso
  estático. Célula: fica fixa na campanha por função. Patrulha: desloca-se
  e ataca por contato, sem projétil.
- Vigia da mucosa, Defesa da traqueia, Vigia das correntes e Defesa
  bronquiolar: o primeiro clarão marca o alcance real do pulso. O campo
  dourado permanece distinto, sem alteração de dano ou tempo.
- VSR e Confluência: uma só face por pose, com visibilidade dos olhos
  acompanhando a orientação. Farejador: uma só silhueta durante a virada.
- Os [visuais de mira em teste](../decisoes/testar-visuais-da-mira.md) ficam
  disponíveis no treino. A campanha conserva o visual atual até a escolha.

O [relatório Auli por família](revisao-auli-elenco.md) registra a revisão das 51 opções e o segundo lote, incluindo a correção da muda das cascas do Oocisto. O ensaio geral de abertura e funcionamento não significa que todas as poses foram retocadas.
