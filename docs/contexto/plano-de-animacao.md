# Plano de animação do Atlas Viral

O [Método de Auli](../decisoes/sprites-2d-do-elenco.md#fórmula-aprovada-no-gato-final-29-de-novembro-de-2026) é a base. Este plano organiza os próximos lotes e traduz o método em padrões por tipo de corpo e de ação. A referência inicial é a [revisão de integração `21fa3ed`](https://github.com/Matraca130/elgamee/commit/21fa3ed6667fc0cadb5ac9eec300099d0b6df2ac) e o [Site oficial, v48](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/), consultado em 29/11/2026.

O recorte inicial reúne 51 opções do [treino](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html), incluindo configurações de ataque do Oocisto, mais as ações da Bancada hepática e as animações compartilhadas de arena. Os [ensaios anteriores](revisao-auli-elenco.md) e as [evidências por ID](evidencias-movimento.tsv) são o ponto de partida. Cada opção entra na comparação. As que passam nos critérios entram como **validadas na versão atual**; cada falha observada ganha um ajuste e um teste que a reproduza.

## Ordem proposta

Antes de desenhar, abra o lote na bancada e na entrada em que o jogador realmente o encontra. Registre a ação, a direção, as peças e o comando exato que mostram o problema. Trate primeiro avisos de golpe enganosos, solturas deslocadas e perda de identidade, como duas faces no mesmo quadro. Encaixe, fluidez e nitidez vêm a seguir. Registre como estudo as opções cuja escolha visual ainda está em avaliação.

| Lote | Opções do treino | Primeiro trabalho e cena para conferir |
| --- | --- | --- |
| 1 · Oocisto, Gatos e estudos de Toxoplasmose | `oocisto-base`, `oocisto-i`, `oocisto`, `laser`, `crescente`, `gato-base`, `gato`, `taquizoito`, `taquizoito-ii`, `cisto` | Comparar a [virada e o tiro normal do Oocisto Auli](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?oocistoVisual=auli#oocisto) nas três cascas. O Auli é optativo no treino e, neste estudo, entra com tiro normal e asas desativadas. Conferir a arte em uso com laser, Crescente, asas, manto e pulso. Usar o [Gato final equipado](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?arma=laser&asas=1&manto=1#gato) como referência de encaixe. Repetir a Marca do Gato com as peças compatíveis. Nos três estudos, observar a estocada simples, a dupla e o pulso da casca durante uma virada. |
| 2 · Respiratórios | `influenza`, `jade`, `expansao`, `coral`, `vsr`, `confluencia` | Usar [Estilete I · Broto](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#influenza), já aprovado na campanha e no treino, como referência de flutuação, apoio visual e virada. Conferir as quatro formas na troca de arena, mira manual e disparo em voo com HA, NA, Ressonância e Super conforme as ofertas. No VSR e na Confluência, comparar rosto, oclusão do genoma, tiro, esquiva e o pulso com eco em Bronquíolos. |
| 3 · Hepatites | Bancada própria e duas arenas. Dane também aparece no lote 7. | Abrir separadamente Manto de superfície, Carapaça do núcleo, [Pulso Secretado](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/?curso=hepatites&evolucao=hbe) e Marca X. Usar o [Pulso aprovado](../../art/elenco/personagens/pulso-secretado/README.md) para conferir carga no segundo tiro, onda no terceiro e recuperação. Na campanha, conferir lancetas e poças, sinais de ataque da Sentinela e de Kupffer, e a marcha do viajante antes e depois da revelação de [Dane](../../art/elenco/personagens/dane/README.md). |
| 4 · Toxocaríase | `toxocara`, `ovo-original`, `ovo-fosco`, `ovo-larvado`, `larva`, `larva-folha`, `larva-sulco`, `farejador`, `broto` | Conferir o apoio e a altura do ovo quando atira durante o salto. Na eclosão, conferir passagem da soltura à cabeça da larva, onda até a cauda e visibilidade das adaptações. Testar Casca de folha e Trilha do sulco com Farejador e Broto do jardim, incluindo coleta, proteção e curvas em escolta. |
| 5 · Rancho | `chagasico`, `amastigota`, `tripomastigota`, `epimastigota`, `barbeiro`, `senhora`, `armadilha` | Comparar as cinco formas com pulso e esquiva, a troca de apoio da Senhora e a saída do chinelo pela mão. Na armadilha, seguir aviso, fechamento, contato e rearme a partir da base fixa. Repetir as ações no Rancho pelo menu. |
| 6 · Defesas e chefes | `celula`, `patrulha`, `vigia`, `traqueia`, `macrofago`, `correntes`, `bronquiolar` | Conferir a orientação do escudo, a aproximação da patrulha, os sinais da onda e do campo dourado e os limites que correspondem ao alcance real. Validar aviso e contato com movimento reduzido e sob efeitos simultâneos. |
| 7 · Auxiliares | `dane`, `eco`, `iris`, `zizi`, `pingo`, `cora`, `delta`, `nilo`, `brisa`, `nimbo`, `prisma`, `halo` | Usar a [passada de Dane aprovada](../../art/elenco/personagens/dane/README.md) para conferir apoio, virada, escolta, coleta e esquiva quando disponível. Para cada espécie, comparar silhueta e encaixe do distintivo nas quatro patentes. |
| Fechamento · Transições e efeitos compartilhados | Passagens, retornos ao controle e leitura do combate | Repetir saída e chegada de arena, troca de forma, sobreposição de pulso, avisos do chão e efeitos de dano nas rotas revisadas. Conferir movimento reduzido, continuidade da câmera, retorno da mira e nitidez em tela cheia. |

Ao retomar um lote, confira os [PRs abertos](https://github.com/Matraca130/elgamee/pulls) e os ensaios mais recentes da [fila](revisao-da-animacao.md). Reserve os IDs e arquivos do lote. Combine um responsável por cada controlador compartilhado, sobretudo `dist/jogo.js`, `dist/arte-jogo.js` e os atlas. Para uma forma acrescentada após o recorte, aplique o mesmo padrão na frente de criação e faça a comparação na próxima leitura do catálogo.

## Padrões de movimento

Recupere a pintura aprovada e as poses vizinhas. Estabeleça pivô, apoio, proporções e direção da luz. Pinte frente, perfil, costas e os três quartos que o corpo exigir. Use uma pintura coerente por quadro e conserve as marcas de identidade, inclusive as que ficam ocluídas em determinados ângulos. Inspecione as duas direções nos corpos assimétricos. Use uma vista nova quando o volume ou a silhueta pedir.

| Corpo | Padrão reutilizável | Demonstração |
| --- | --- | --- |
| Caminhante | Alterne o pé de apoio e transfira o peso. Avance a passada pela distância depois das colisões e retome a partir do apoio atual ao virar, recuar ou parar. | Gato, Dane, Senhora, Barbeiro |
| Flutuante | Sombra presa ao piso. O tronco inicia a curva e as aletas, bolsas ou apêndices acomodam o movimento a partir de seus encaixes. Diferencie freada, recuo do tiro e esquiva pela pose. | Estilete I · Broto, VSR e Confluência |
| Ovo que salta | Comprimir, impulsionar, suspender e pousar. Use a mesma altura de pose para a pintura e a origem do tiro e mantenha a sombra sobre o piso. | Ovos de Toxocara |
| Larva ou corpo ondulante | A cabeça conduz a curva e a onda viaja até a cauda. Mantenha leitura do ponto de soltura e da adaptação escolhida na curva e na eclosão. | Larvas de Toxocara e formas alongadas do Rancho, conforme o apoio de cada forma |
| Defesa fixa | Base estável. Indique preparação, abertura ou articulação, contato e rearme. Use o gesto e a marca no chão para indicar a área efetiva. | Armadilha, célula de campanha e lancetas |

| Ação | Marca a guardar na ficha | O que comparar na arena |
| --- | --- | --- |
| Repouso, arrancada, locomoção e freada | Pivô, apoio ou centro de flutuação, início e fim do ciclo | Leitura em repouso, primeira resposta ao comando e parada junto à parede. |
| Virada e mira | Direções pintadas, vista ativa e posição dos encaixes | Perfil → três quartos → frente ou costas. Inverta durante a curva, recue com mira fixa e alterne a direção do disparo durante a passada. |
| Ataque, defesa e coleta | Preparo → soltura ou contato → recuperação. Ligue o efeito ao evento já usado pelo motor. | Veja se projétil, patada, onda ou coleta nascem no ponto e na fase certos. Compare a leitura do gesto com a resposta do combate, inclusive sob interrupção. |
| Esquiva e reação ao impacto | Entrada, impulso ou contato e saída | Diferencie as duas ações pela silhueta. Confira a retomada da passada e os sinais essenciais com movimento reduzido. |
| Olhos, equipamento e evolução | Âncoras, oclusão, ordem de camadas e formas de origem e destino | Na troca de olho, a íris equipada ocupa a área da íris da pose ativa; o brilho varia durante o tiro. Verifique cor e origem da arma separadamente. Repita com peças isoladas, combinadas e na passagem de estágio. |

Reutilize [a fase de locomoção](../../dist/locomocao.js) e os controladores da família apontados no [guia de produção](../decisoes/produzir-animacoes-do-elenco.md#onde-ajustar-cada-família). No [Gato final](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?arma=laser&asas=1&manto=1#gato), confira a cor das íris visíveis, o encaixe das asas atrás do corpo e o manto à frente. No Pulso Secretado, observe o tronco recuperar antes de as bolsas terminarem o gesto. As imagens de referência do projeto orientam a leitura de silhuetas pequenas e de avisos no chão em cenários claros e escuros. A ficha parte da pintura própria do Atlas.

## Ficha reutilizável para cada forma

Parta do [modelo de ficha existente](../../art/elenco/personagens/MODELO.md) e ligue a ficha ao [acervo do elenco](../../art/elenco/personagens/README.md). Uma linha representa uma ação de uma forma e suas direções ou variantes relevantes. A mesma ficha pode indexar estágios da família quando isso ajudar a encontrar as transições.

| Na ficha | Dados para retomar em outra sessão |
| --- | --- |
| Arte-base | ID e estágio, imagem aprovada, miniatura, paleta, vistas, origem e revisão. Relacione a forma anterior e as peças equipáveis. |
| Ação | Nome, direção, fonte editável ou função, atlas e células, pivô, duração, evento, encaixes e ordem de camadas. Marque em quais direções as peças ficam ocluídas. |
| Comparação | Prévia anterior e atual com o mesmo tamanho de arena, câmera, equipamento e sequência de comandos. Ligue os testes, a revisão e a próxima ação. |
| 3D disponível | Fonte, exportação, materiais, escala, eixos, rig e clipes com vista ou rotação. Registre a finalidade junto da forma 2D. |

Exemplo de linha a usar para o próximo quadro de rosto do Oocisto.

`oocisto-i / virada perfil → frente / tiro normal / comparar vista atual e Auli / validar íris, pivô e origem do tiro / treino com oocistoVisual=auli / em comparação`

A prévia HD de [Dane e do Pulso Secretado](../../docs/arte/elenco/dane-pulso-hd.mp4) serve de exemplo de captura direta em 1920 × 1080 a 60 fps. Guarde a fonte na maior resolução disponível e as dimensões reais da captura e do Canvas. Defina a quantidade de poses por legibilidade e resposta na arena. Quando adicionar quadros ou aumentar o atlas, compare tempo de quadro e fluidez em arena carregada num aparelho representativo.

## Encerrar e publicar um lote

1. Use a [bancada de revisão](../../scripts/revisar-animacao.html) e o estúdio para localizar o quadro. Compare as duas versões primeiro em velocidade da partida e depois quadro a quadro. Na arena, repita a ação sob teclado e mouse, dois toques, movimento reduzido e tela cheia. Registre aparelho e se o toque foi físico ou emulado.
2. Faça pelo menos um percurso pela entrada normal da família afetada. Ao mexer em evolução, confira o caminho de campanha correspondente e a retomada do controle. Ao mexer em aviso, compare sua área com o primeiro momento de contato do combate.
3. Atualize a ficha e a [fila de revisão](revisao-da-animacao.md) por ID e ação. Registre o que foi observado, a versão atual ou candidata aprovada, o link da evidência e a próxima pendência. Um estudo pode ficar em comparação no treino até a escolha visual.
4. Rode `npm test` e `npm run build`. Siga [a sequência GitHub → Site](../decisoes/entrega-jogavel.md) para cada lote jogável. Registre o PR, o commit, a versão publicada e a prova entrando pelo menu do [Site oficial](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/).

**Primeira sessão proposta.** Abrir `oocisto-base`, `oocisto-i` e `oocisto` no comparativo Auli. Repetir a sequência de frente → perfil → costas, inverter a curva e atirar em movimento. Colocar as três comparações lado a lado em escala de arena e preparar os encaixes de laser, Crescente e asas para a próxima avaliação. Usar o Gato final como controle da composição.
