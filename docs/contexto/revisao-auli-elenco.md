# Revisão do elenco pelo Método de Auli

29 de novembro de 2026. Revisão de partida `c3dae35`; primeiro lote
integrado em `c6f4f3f` e publicado no Site v29. Âmbito: 51 IDs já existentes no
seletor, que incluem algumas formas de treino e variantes de equipamento.
Não foram criados personagens. A mira continua com a opção atual como padrão.

## Resultado por família

| Família | IDs examinados | Resultado visual e decisão |
| --- | --- | --- |
| Gatos e cascas | `gato`, `gato-base`, `oocisto-base`, `oocisto-i`, `oocisto`, `laser`, `crescente` | Gato aprovado preservado. Segundo lote: a muda das cascas mostra uma única pintura e íris de cada vez, trocando no auge do brilho existente. As vistas traseiras das cascas ainda reaproveitam a pintura lateral; uma pintura-base de costas é uma melhoria artística separada. |
| Estudos de Toxoplasmose | `taquizoito`, `taquizoito-ii`, `cisto` | Estocadas/pulso acionados; frente, perfil e costas conservam a leitura da lâmina ou da casca. Sem retoque neste lote. |
| Toxocaríase e companhia | `toxocara`, `ovo-original`, `ovo-fosco`, `ovo-larvado`, `larva`, `larva-folha`, `larva-sulco`, `farejador`, `broto` | Retirado o corpo duplicado do Farejador nas diagonais. Preservados ovos, onda da larva e gesto do Broto. O perfil e a frente do Farejador ainda usam pinturas diferentes; a curva ganharia uma pose intermediária pintada se a troca de silhueta incomodar na arena. |
| Influenza e VSR | `influenza`, `jade`, `expansao`, `coral`, `vsr`, `confluencia` | A mira e a boca das quatro cristas da Influenza conservam as marcas. VSR e Confluência: olhos em camada única na diagonal e ocultos nas costas, sem deslocar o disparo. |
| Rancho | `chagasico`, `amastigota`, `tripomastigota`, `epimastigota`, `barbeiro`, `senhora`, `armadilha` | Viradas preservam as formas e os apoios de referência; armadilha fixa por intenção, não como NPC travado. Sem retoque neste lote. |
| Defesas de treino e chefes | `celula`, `patrulha`, `vigia`, `traqueia`, `macrofago`, `correntes`, `bronquiolar` | Cobertura da bancada inclui o grupo. A onda do Macrófago e seus sinais de anticorpo são tratados no lote próprio; a célula e outras barreiras fixas respeitam o propósito da campanha. |
| Auxiliares da base | `dane`, `eco`, `iris`, `zizi`, `pingo`, `cora`, `delta`, `nilo`, `brisa`, `nimbo`, `prisma`, `halo` | Diferenciação preservada nas direções e apoio demonstrado na coleta. O ensaio visual consultou a patente inicial; os testes de código também cobrem a identidade nas quatro patentes. Sem retoque neste lote. |

## Reproduzir o ensaio

1. Na raiz, sirva o repositório por HTTP e abra
   [`scripts/revisar-animacao.html`](../../scripts/revisar-animacao.html).
   Comece em uma aba recém-carregada, marque **Testar a habilidade na arena**
   e pressione **Verificar**. Deixe a aba visível até o fim.
2. Resultado local em Chromium, na revisão de partida com os retoques de
   VSR/Confluência e Farejador: **51 opções, 0 falhas, movimento normal**.
   A bancada acionou um ataque, coleta ou defesa em cada arena e verificou
   resposta no placar, as quatro poses por sequência, miniatura de estúdio
   e as âncoras nos modelos que as expõem, a 390 e 880 px.
3. Inspeção separada: miniaturas de aproximadamente 50 px nas oito direções
   no estúdio. Comparação antes/depois do VSR, da Confluência e do Farejador
   com o mesmo enquadramento, usando o atlas real em Canvas. O ensaio de
   movimento e o placar não substituem essa verificação de sobreposição.
4. Na muda do Oocisto, abra
   [a sequência de evolução](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/estudio-elenco.html?acao=evoluir#oocisto),
   pause antes e depois da metade: deve haver uma única pintura nos quadros
   anteriores e posteriores. O teste automatizado cobre 14 quadros distribuídos
   nas duas mudanças, com laser ativo. O roteiro da arena não mediu essa
   evolução numa campanha completa nem verificou toque em aparelho físico.

## VSR e Confluência: ataque e esquiva distinguíveis

O piloto usa o mesmo rosto e a mesma pintura aprovados, sem trocar o
controle nem o comportamento do projétil. No ataque, a crista se ergue,
há uma breve pose de preparo e o corpo recupera do recuo; a soltura
continua em 0,16 s no clipe. No dash, a crista dobra e o corpo entra
imediatamente num deslize baixo. A passagem entre ações deve ser legível
só pela silhueta, mesmo sem projétil, brilho ou rastro.

## Volume da Confluência nas viradas

A pintura de perfil já tem luz e sombra, mas a projeção dela de frente ou de
costas criava uma faixa estreita no centro do corpo. O VSR e a Confluência
agora pintam a superfície próxima à medida que viram, com preenchimento
opaco e contorno curvo. O núcleo se encobre por trás dessa superfície. Os
elos e ecos da Confluência ficam atrás do corpo, sem trocar de camada durante
a curva. Campo visual, disparo, recarga, mira e regras do combate não mudam.

Compare o [treino da Confluência](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#confluencia)
de perfil, na diagonal, de frente e de costas, parado e enquanto prepara o
disparo. O ensaio visual compara a arte real em Canvas, na escala de arena,
sobre um fundo claro e sobre um fundo escuro.

### Revisão após teste do criador em tela de toque

A sobreposição da v34 destoou da pintura e achatava partes do corpo em
diagonais. A correção troca o relevo sobreposto por quatro pinturas completas
(¾ frontal, frente, ¾ traseiro e costas) preparadas a partir da arte original.
Cada quadro usa uma fonte só; a compressão da crista respeita a junção da
testa. As poses usam a mesma escala e âncora de face na passagem entre ângulos.
O perfil original, o núcleo encoberto, os ecos e o tempo de soltura continuam.
Sem a nova folha carregada, a renderização usa a pintura de perfil anterior.

### Janela lateral do genoma

A pedido do criador, a marca visual do material genético do VSR e da
Confluência fica no flanco traseiro. Ela se estreita nas diagonais, sem
deslizar para o rosto, e fica encoberta nas vistas de frente e de costas.
O ajuste é visual: a morfologia equipada e as regras da partida não mudam.

### Rosto da Influenza na Arena Real

Na Orofaringe, a diagonal traseira podia deixar os dois olhos translúcidos
sobre a membrana. O modelo da Influenza é compartilhado entre o jogo da
campanha e o treino. Agora cada olho visível mantém o contraste: o mais
distante estreita e é encoberto primeiro; nas costas o rosto fica encoberto.
A boca segue a mesma âncora do projétil mesmo quando a membrana a cobre.
A pintura, as quatro cristas, o combate e a progressão não mudaram.

### Perspectiva facial da Influenza

Depois de comparar dois novos quadros, a inclinação e a posição das pálpebras
passaram a seguir a curvatura do corpo. De perfil há um olho inteiro legível;
na diagonal traseira ele acompanha a borda e se encobre. A boca desaparece
antes, sem alterar a âncora, o ritmo ou o dano do disparo. Comparação em Canvas
de oito ângulos na escala da arena e testes das quatro cristas.

### Pose frontal da Influenza

A pose de frente tem os dois olhos na mesma linha e a boca centralizada,
com encaixes que caminham até a vista lateral até 48°. A janela do núcleo
fica encoberta de frente para não duplicar a leitura da boca. Conservadas as
vistas de perfil e de costas e a âncora do disparo. Comparação de oito ângulos
em Canvas com a v38 e verificação automatizada da simetria frontal.

### Silhueta e volume de frente

A vista frontal recupera a sombra na parte de baixo e a luz onde a membrana
se curva por cima. As duas aletas angulosas ficam atrás do corpo e recolhem
dentro do contorno na virada; elas acompanham o movimento sem duplicar a
silhueta. Mantidos rosto, cristas, equipamentos, perfil, costas e combate.

### Influenza Estilete (opção A)

Broto, Lâmina, Talho e Serrilha substituem as quatro aparências existentes,
com o visor serrilhado da opção A no estágio final. Antes de mudar de sala
na campanha respiratória, pode equipar a etapa seguinte ou manter a atual.
Na bancada, os quatro IDs anteriores continuam válidos como links diretos.

O atlas combina as vistas frontal e de perfil da prancha escolhida com
pinturas complementares para três quartos e costas. Cada quadro usa uma
pintura inteira, sem misturar rostos, com repouso, voo, recuo, esquiva e
transformação conduzidos pelos clipes existentes. Olhos amarelos e traços
da silhueta persistem em todos os ângulos em que aparecem. A regra de arte
se estende ao elenco: volume frontal/lateral e silhueta expressiva, sem
transformar todos os personagens no mesmo desenho. Alcance, dano,
equipamentos e curso de hepatites não mudam.

### Laboratório Broto B: volume e apoio no chão

Artista: opção B de placas sobrepostas, escolhida pelo criador para ensaio.
Arte 2D: `dist/influenza-broto-b.webp`, células de 192 × 176. Ordem de
0 a 5: frente, 23°, três quartos frontal, perfil, três quartos traseiro,
costas. Olho amarelo e três hastes são invariantes. Atlas em uma camada por
quadro; não há modelo 3D neste piloto.

Treino da Estilete I tem Atual, B em escala de referência e B com 15% a mais
no sprite. A sombra não sobe com a pintura e ganha densidade quando o
corpo baixa; flutuação tem inclinação na virada, flexão da silhueta com
atraso, reação à aceleração e dois traços breves no chão em arrancada/freada.
O estado físico é só leitura; projéteis, colisão, velocidade e campanha são
os mesmos. Movimento reduzido conserva o apoio e remove os traços transitórios.
Ainda é ensaio, não padrão aprovado para as outras formas.

Reproduza: no treino, alterne as três variantes, mova em L e pare, inverta
de direção, ataque e esquive. Compare leitura em tela pequena com o chão
parado e registre a escolha antes de estender para o elenco.

### Broto B · Virada e gestos

Novo modo de teste optativo, sem substituir o piloto B anterior. As oito vistas
pintadas ocupam células de 192 × 176, em ordem 0°, 15°, 30°, 45°, 60°, 90°,
135° e 180°. O olho distante se encobre à medida que gira, e cada quadro
usa uma só pintura, com ajuste geométrico entre setores. A prancha de ações
é referência do gesto, não uma tira copiada: os clipes existentes controlam
preparo, soltura, esquiva e dano; a diferença entre arrancar e frear vem do
deslocamento depois das colisões. Compara-se com o B de 15% na mesma escala,
sem alterar o balanço. Sombra e rastro vêm do piloto anterior.

Teste: na arena do Broto, use "Auli · Virada e gestos"; desloque para baixo,
gire na diagonal e então de perfil; solte para observar a volta à pose de
repouso. Attack/Dash/Testar defesa exercitam os demais gestos. A campanha
e as outras formas não usam esta variante.

**Aprovado como padrão em 29/11/2026.** O Estilete I · Broto usa a arte Auli
15% maior, as oito vistas, os gestos e a sombra ancorada na campanha e no
treino, sem configurar o endereço. O seletor no treino conserva as versões
anteriores só para comparação. A troca para as formas II, III e IV restaura
seus desenhos e efeitos próprios. Projétil, ponto de soltura, colisão, dano,
progressão e as demais famílias não mudam.
