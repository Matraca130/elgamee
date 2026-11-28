# Combinar forma, estágio e traços em todo o elenco

**28 de novembro de 2026 · Regra de progressão aceita pelo criador. Pranchas e efeitos em proposta.**

Duas pessoas podem chegar ao Oocisto II e jogar com criaturas diferentes. Uma pode carregar o Crescente dourado junto à casca. A outra pode ganhar um olho que mira e dispara um laser, abrir asas ao esquivar e exibir um manto de proteínas ao receber um golpe. Ambas precisam continuar reconhecíveis como Oocisto II. A direção vale também para outras famílias, respeitando o que cada uma faz na arena.

A referência jogável desta revisão é o [PR #14, commit 6aa5092](https://github.com/Matraca130/elgamee/tree/6aa5092505b594dc004a66749b69c412e874bd19). O novo material serve para escolher desenhos e testar combinações. As [pranchas anteriores](https://github.com/Matraca130/elgamee/pull/13) documentam o ovo de **Toxocara** e a crista da **Influenza**. O oocisto pertence ao curso de **Toxoplasmose** e tem sua própria casca, olho e sequência de formas.

**Atualização após a revisão das imagens.** O criador aprovou as oito pranchas e o estudo de transformação. Na última evolução do Gato pediu formas mais pontiagudas. A [nova prancha](../arte/elenco/pranchas/10.webp) e o [guia de implementação](produzir-animacoes-do-elenco.md) registram essa revisão.

## O que uma escolha pode mudar

| Escolha | Exemplo na arte | Efeito na partida |
| --- | --- | --- |
| Forma ativa | Oocisto com corpo oval. Taquizoíto com perfil em crescente | Uma forma ativa por vez. Uma troca para outra família de corpo exige verificar os encaixes disponíveis. |
| Estágio da forma | A casca oliva de Oocisto I ganha o aro dourado de Oocisto II | A melhoria usa a mesma vaga de morfologia. As peças compatíveis acompanham a evolução e se ajustam ao novo contorno. |
| Acabamento | Pálpebra, tamanho da pupila ou facetas na ponta de uma antena | A aparência pode mudar por si. Registre a escolha visual e mostre seu ponto de encaixe. |
| Habilidade equipada | Uma lente abre ao mirar, duas asas se desdobram no impulso, as placas do manto fecham ao impacto | A carta identifica o efeito e a vaga. O olho com laser ocupa **ataque**, as asas que melhoram o Impulso usam **movimento** e o manto protetor usa **defesa**. |
| Transformação especial | O jogador assume o Gato, passa a ler o salto pelas patas traseiras e a patada pelo ombro e pela pata dianteira | O criador confirmou a possibilidade de assumir o avatar. Gatilho, duração, retorno, ataque e tratamento dos traços durante a transformação são propostas de teste. |

**Encaixe e vaga têm funções distintas.** O olho tem um ponto de fixação no rosto. Se sua cor mudar, a escolha pode ser apenas visual. Se o mesmo olho passar a disparar, é preciso atribuir o ataque, o ponto de saída e a pose de soltura. Da mesma forma, a quantidade de pontas desenhadas numa crista informa sua silhueta. O número de vagas funcionais vem das regras da partida. O manto de proteínas, as asas e o laser são poderes de fantasia do jogo.

**Compatibilidade.** A proposta mantém a regra de uma habilidade por vaga. Crescente dourado e laser concorrem pelo ataque. A versão atual da campanha bloqueia outra habilidade na vaga já preenchida. Se uma versão futura oferecer substituição, a carta deverá mostrar qual ataque sai antes da confirmação. As asas podem ilustrar uma melhoria do Impulso já equipado. O manto pode representar a defesa escolhida. Os dois coexistem com o laser ou com o Crescente. Se uma forma futura perder um encaixe, descreva na sua ficha o que pode ser adaptado, suspenso ou recuperado ao voltar, antes de introduzir essa troca.

### Duas partidas no mesmo estágio

| Vaga | Oocisto II com Crescente | Oocisto II com olho laser |
| --- | --- | --- |
| Morfologia | Casca de aro dourado e núcleo verde | Mesma casca e núcleo visível |
| Rosto e ataque | Olho amarelo sob a pálpebra. A lâmina externa arma e se solta | A pupila estreita ao mirar e abre a lente ao disparar |
| Movimento | Impulso curto com inclinação da casca | Impulso com asas. As pontas dobram de volta ao fim da esquiva |
| Defesa | Manto opcional de placas que se aproximam no impacto | O mesmo manto cabe por baixo das raízes das asas |

A segunda coluna usa o ataque existente no marco do Quintal do felino. A terceira ilustra o laser proposto. Armas miram por peças diferentes, por isso desenhe a origem de cada ataque no respectivo lado da pose espelhada. Ao passar de I para II, a comparação deve permitir reconhecer inclusive o equipamento que já estava presente.

## Uma carta completa, da imagem à consequência

1. **Oferta.** Na transição de uma arena de solo, a partida pode sortear a carta **Oocisto II** quando I está ativo. O curso já sorteia até cinco opções com pesos de raridade. A próxima casca recebe peso extra e pode ficar fora da oferta.
2. **Antes da escolha.** Desenhe a configuração atual na pose de repouso ao lado da configuração resultante, no mesmo ângulo e tamanho. Para uma partida com Crescente, mostre a lâmina em ambos os lados. Só o aro da casca muda. Mostre ainda as duas silhuetas a cerca de 50 px.
3. **Pergunta.** Um enunciado do banco dessa carta é “Quantos esporocistos há em um oocisto esporulado de Toxoplasma gondii?”. As respostas do banco são “Dois”, “Um” e “Quatro”. Em evolução de ataque, busque a pergunta de estudo correspondente à carta. O efeito fantástico aparece na explicação de jogo. [Banco de perguntas das formas](../../dist/morfologia-oocisto.js)
4. **Acerto ou erro.** Com “Dois”, aplique o encaixe de II, recalcule a defesa da casca e mostre o resultado equipado. Com erro, mostre a explicação da carta e mantenha o estado anterior, inclusive seu ataque. Se o jogador fechar uma comparação antes de escolher, mantenha a configuração de entrada.
5. **Na próxima arena.** A casca de II amortece o dano e parece mais pesada na recuperação. O Crescente sai no mesmo evento de disparo. Observe se o jogador reconhece ambos sem abrir o inventário. Em um teste futuro do laser, a pupila deve permitir antecipar a soltura e identificar a origem do feixe.

## Onde entra o Gato

A proposta anterior do [PR #10](https://github.com/Matraca130/elgamee/pull/10) associa o Gato a três pistas de estudo, um cisto tecidual, uma presa e o felino como hospedeiro definitivo. Sugere salto seguido de patada. O [PR #7](https://github.com/Matraca130/elgamee/pull/7) também propõe um poder de cópia. Para a revisão de arte, desenhe a transformação e o avatar controlável. Para levá-los à campanha, compare as opções de duração e retorno e defina com o criador como a cópia e o avatar se relacionam. Na ficha científica, o felino mantém o papel de hospedeiro. No combate, o jogador pode assumir o Gato.

O [estudo de movimento em quatro poses](../arte/elenco/pranchas/09.webp) começa com a casca comprimida. Orelhas, cauda e patas rompem a silhueta oval na segunda pose. Na terceira, o Gato baixa o quadril antes de saltar. Na quarta, a pata dianteira desenha o arco do golpe. O olhar dourado e a marca clara na testa atravessam a mudança. O desenho antecipa como encenar uma transformação já desbloqueada.

## Ordem de trabalho e imagens

Comece pela família que prova o conceito com menos mudanças de uma vez. A cada etapa, abra a [galeria do elenco](../arte/elenco/index.html), confronte cada proposta com o desenho atual e registre as peças escolhidas antes de levá-las ao jogo.

| Etapa | Pranchas para a revisão | O que observar antes de implementar |
| --- | --- | --- |
| 1. Toxoplasmose | [01 · Oocisto I e II](../arte/elenco/pranchas/01.webp) e [02 · Outras formas e Gato](../arte/elenco/pranchas/02.webp) | Comparar duas configurações no mesmo estágio e a mesma configuração em dois estágios. Testar o encaixe das peças grandes e a mudança de silhueta ao assumir o Gato. Taquizoíto e cisto tecidual já aparecem como estudos no curso. |
| 2. Toxocara e companheiros | [03 · Ovo, larva, Farejador e Broto do jardim](../arte/elenco/pranchas/03.webp) | Usar o ovo fosco da prévia como ponto de partida. A distância entre a sombra e a casca revela a altura do giro e o momento do pouso. Conferir o companheiro ao lado do ovo e ao lado da larva, com uma vaga de companhia. |
| 3. Protagonistas respiratórios | [04 · Influenza e VSR](../arte/elenco/pranchas/04.webp) | Preservar a leitura dos pinos HA, dos ramos NA e da crista intercambiável na Influenza. Dar ao VSR uma silhueta reconhecível ao lado dela. |
| 4. Rancho | [05 · Chagasico, Barbeiro e ameaças do rancho](../arte/elenco/pranchas/05.webp) | Identificar o protagonista sob a luz do cenário, o preparo do chinelo da senhora e o instante em que a armadilha vai bater. O avatar Barbeiro foi proposto no PR #10. |
| 5. Defesas e chefes | [06 · Defesas, chefes e sinais de combate](../arte/elenco/pranchas/06.webp) | Diferenciar patrulha, vigias e chefes pela silhueta e pelo preparo do golpe. Desenhar a borda do pulso de dano e o campo de lentidão com sinais distintos, legíveis também em tons de cinza. |
| 6. Base dos auxiliares | [07 · Dane, Eco, Íris, Zizi, Pingo e Cora](../arte/elenco/pranchas/07.webp) e [08 · Delta, Nilo, Brisa, Nimbo, Prisma e Halo](../arte/elenco/pranchas/08.webp) | Ler os doze nomes e silhuetas na coleção, no retrato e no acompanhamento em arena. A experiência dos auxiliares já tem graduações próprias, Recruta, Explorador (nível 2), Especialista (4) e Veterano (6). Os marcos de XP seguem independentes das escolhas de uma partida. |

## Da prancha ao personagem em movimento

- **Desenho.** Para cada família, registre a silhueta de base, o traço que permanece entre os estágios e a peça que denuncia uma habilidade. No manto, deixe o centro do corpo à vista. Nas asas, deixe um espaço claro entre asa e casca. Para inimigos, associe cada ameaça à pose em que o jogador ainda pode reagir.
- **Montagem.** Reuse o [controlador Personagem2D](../../dist/personagem-2d.js). Separe corpo, rosto, cobertura, acessórios traseiros/dianteiros e efeito do ataque. Marque centro, raízes das asas, olho e origem do disparo em relação ao corpo. O retrato, a carta e o boneco da arena devem receber a mesma configuração de peças. No rancho, aproveite o [rig e a folha de poses existentes](arena-rancho-chagasico.md).
- **Transição.** Parta da pose atual, recolha a peça antiga, encaixe a nova num evento único e deixe o peso assentar. Um disparo tem preparação, soltura e recuo. O evento de soltura deve criar o golpe uma única vez. No movimento reduzido, aplique a forma diretamente e conserve o resultado da escolha. Nenhuma decisão de balanceamento decorre da duração desenhada de um clipe.
- **Revisão em arena.** Mostre repouso, movimento, dash, ataque e dano a cerca de 50 px sobre o terreno real. Confira as duas direções da mira, a origem do projétil, a interrupção por impacto e a leitura do inimigo enquanto o campo estiver cheio. Teste teclado/mouse e movimento e mira simultâneos por toque. Registre quais combinações percorreram a transição de arena, o que o criador aprovou e a revisão jogável usada.

Antes da próxima alteração, consulte `npm run contexto -- semantica "Como combinar oocisto, olho, asas e manto?"` e abra a decisão original retornada. Atualize este registro quando uma proposta tiver desenho escolhido, regra de equipagem e revisão jogável. [Limites de evolução por vaga](https://github.com/Matraca130/elgamee/pull/6) · [Decisão do caminho A](caminhos-da-morfologia.md) · [Padrão para personagens](criacao-de-personagens.md) · [Prévia do ovo e das antenas](previa-ovo-e-antenas.md)
