# Estado do Atlas Viral

Revisado em 29 de novembro de 2026.

- **Elenco em revisão.** A [revisão do elenco existente](revisao-da-animacao.md) registra as 51 opções verificadas e as mudanças em cada família. Ao abrir uma nova sessão para criar personagens, use a [habilidade versionada](../../.agents/skills/animar-elenco-atlas/SKILL.md) e os guias da família.

- **Tela cheia.** O botão **Tela cheia** está na campanha, no treino e no Rancho. Quando o navegador bloqueia a tela cheia nativa, a arena ocupa a área disponível da página. Esc volta à vista anterior.

- **Mira manual.** A campanha, o Rancho e o treino usam por padrão o Círculo de alcance: uma guia curta e o círculo na ponta, sem travar alvos. No treino, o seletor permite voltar ao retículo anterior ou testar a faixa. Ataques circulares do treino mostram o raio, e ações de apoio sem tiro dispensam a mira. Na Toxoplasmose, o retículo do disparo acompanha a origem da arma e o alcance do projétil.

- **Nitidez da arena.** A [resolução compartilhada](../../dist/resolucao-arena.js) acompanha o tamanho e a densidade da tela: pode usar 3× em telas pequenas sob orçamento de 4 MP, sem ampliar o teto anterior de 4K. Sprites, mira e efeitos ganham densidade; o cache de terreno mantém o teto de 2× para evitar duplicar memória, e o treino conserva a proporção da pintura. As viradas do Gato, dos estudos, das defesas e dos auxiliares têm mais pixels por pose a partir das artes aprovadas. Os recortes de terreno da campanha e do treino ainda partem das pinturas de 572–596 px por arena.

- **Locomoção.** O treino de personagens e a campanha usam o deslocamento efetivo para controlar a passada. Os dois Gatos têm ciclos em perfil, de frente e de costas. A arena principal pode redesenhar a até 60 quadros por segundo. No modo de movimento reduzido, usa até 30 e conserva a orientação do personagem. O [guia de animação](../decisoes/produzir-animacoes-do-elenco.md#como-fazer-o-personagem-andar) explica como conferir apoio, recuo, mira e paradas ao adaptar outra família.

- **Virada e habilidades.** A mira responde ao comando enquanto o corpo acompanha a mudança de direção. O disparo ocular combina a preparação e o recuo com a marcha. A íris pintada assume a cor do novo olho e fornece o ponto de saída do feixe na pose ativa. No [Gato final com olho laser, asas e manto](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?arma=laser&asas=1&manto=1#gato), cada peça pode ser trocada na sala de treino. As prévias das cartas de peças e fusões mostram a combinação em uso ao lado da proposta. O [guia de encaixe por família](../decisoes/produzir-animacoes-do-elenco.md#acrescentar-uma-habilidade-ao-elenco) registra como definir a compatibilidade, a origem do golpe e a leitura de cada peça.

- **Treino livre de personagens.** O menu e o estúdio dão acesso a uma [página para experimentar o elenco](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html). Cada escolha abre uma arena controlável e permite experimentar os golpes antes de investir numa evolução. A [decisão de treino livre](../decisoes/teste-livre-de-personagens.md) explica como acrescentar outra forma.

- **Elenco e animações.** O criador aprovou os desenhos da galeria. O Gato especial conserva sua primeira forma e ganha um perfil pontiagudo na evolução final. O [guia para reproduzir as animações](../decisoes/produzir-animacoes-do-elenco.md) liga as pranchas, os encaixes e o estúdio ao código de campanha. O desbloqueio e a duração usados na prévia são parâmetros de teste.

- **Influenza** tem quatro arenas, evolução do núcleo, HA, NA e posto de profilaxia.
- **Animação 2D** equipa a influenza na campanha com o [modelo do estúdio](../prototipo-influenza.md), poses articuladas e disparo sincronizado.
- **Prévia do ovo e das antenas** compara três expressões do ovo de Toxocara e implementa o encaixe animado de três configurações além da base de Influenza. Veja as [pranchas originais e o roteiro de teste](../decisoes/previa-ovo-e-antenas.md).
- **VSR** tem duas arenas, casos de lactente e equipe de saúde e Confluência como recompensa do desafio do sincício.
- **Fígado** recebe o [capítulo do Estige](../decisoes/arena-hepatica-estige.md), com duas arenas, um aliado ferido identificado pela sorologia e evoluções inspiradas em proteínas do HBV. A **Bancada hepática** permite experimentar cada uma das quatro evoluções individualmente. O percurso respiratório, sangue e fígado está previsto para o mapa interligado da campanha.
- **Chagasico** tem um protótipo jogável do rancho ao entardecer com pergunta de entrada, duas casas de cura, armadilhas animadas e uma senhora que lança o chinelo. A [decisão da arena](../decisoes/arena-rancho-chagasico.md) mostra o jogo atual, as referências visuais e os pontos de reuso.
- **Controles de arena** usam o [mesmo módulo](../../dist/controles-arena.js) nos cursos e em Chagasico. O toque esquerdo move e o direito mira e dispara. No computador, o jogador usa teclado e mouse ou J para atacar.
- **Parasitos zoonóticos** começam com a [rota de Toxocara canis](../decisoes/rotas-de-parasitos.md), no mesmo menu e motor das rotas virais. O ovo atravessa duas arenas ambientais e a larva entra no hospedeiro acidental com as escolhas de adaptação e companheiro.
- **Toxoplasmose** tem um [curso próprio](../decisoes/caminhos-da-morfologia.md), com duas cascas do Oocisto, o Crescente dourado e cinco desenvolvimentos sorteados depois de cada arena de solo. Na terceira arena, a Marca do Gato oferece a transformação opcional. Asas, manto e arma equipada acompanham o novo corpo. O Taquizoíto e o cisto tecidual têm estudos de postura no estúdio.
- **Meus cursos** mostra os melhores resultados por capítulo. O servidor usa a identidade do Site para guardar o progresso da conta. A prévia guarda os resultados no navegador.
- **Perguntas** alternam recordação e interpretação. Cada capítulo respiratório tem um treino de quatro questões digitadas. As arenas respiratórias e as novas missões de Brisa e Nimbo também aceitam respostas curtas com correção local.
- **Arte da arena** usa as pranchas aprovadas em sete adversários e doze auxiliares. Os chefes antecipam seus golpes, e os auxiliares conservam a própria silhueta na escolta e nas quatro patentes. O [estúdio de movimento](https://matraca130.github.io/elgamee/previas/elenco-animado/estudio-elenco.html) mostra 49 personagens ou formas em sete grupos.
- **Memória** tem busca por texto, busca por significado com MemPalace e um resumo por tema com decisões, arquivos e histórico. O comando `npm run contexto -- preparar` configura a busca por significado em outra cópia do código.
- **Coedição** usa o [Matraca130/elgamee](https://github.com/Matraca130/elgamee), repositório público com o jogo e a memória. O GitHub recebe propostas por pull request, e a versão jogável é publicada no Site.
- **Prévia jogável** tem um [endereço fixo no GitHub Pages](https://matraca130.github.io/elgamee/) e publica a revisão registrada em `gh-pages/versao.json`.

## Verificação recente

Nesta revisão foram conferidas as duas transformações do Gato até a vitória em Toxoplasmose, a recusa da transformação, o funcionamento do laser e do Crescente, a Confluência nas duas arenas de VSR e as cinco aparências selecionáveis do Rancho. O estúdio foi exercitado em Canvas com 182 combinações de forma e movimento. A reprodução em um quarto da velocidade e o avanço por quadro permitem comparar o gesto e o instante em que a ação atinge o alvo.

A compilação do Worker e os cinco testes de perguntas passaram. O treino dos dois capítulos foi verificado em navegador com teclado e tela de toque emulada. Cenários de teste cobriram os marcos e as recompensas das seis arenas. Na base, uma missão antiga e uma digitada preservaram o bônus e o resgate único. O teste anterior de salvamento por conta usou sessões locais isoladas.

A rota de Toxocara foi concluída com as duas adaptações e os dois companheiros em partidas de teste. O movimento por toque e a esquiva foram conferidos no celular simulado.

A integração do Oocisto com o Rancho e o treino digitado passou pelos 15 testes automatizados e pela compilação do Worker. No navegador, o Caminho A chegou à tela final com as duas evoluções de casca e o Crescente equipado. O treino digitado de Influenza e a entrada no Rancho também foram verificados.

A versão com curso próprio de Toxoplasmose foi jogada até o fim. Foram conferidos a prancha de formas, os quizzes, dois sorteios distintos de cinco cartas, as duas cascas e o Crescente dourado. O treino de diagnóstico abriu e aceitou resposta. Os 19 testes automatizados incluem a raridade ponderada, o controle de dois toques e a colisão dos projéteis.

Uma consulta semântica offline em espanhol encontrou a decisão em português sobre preservar o melhor resultado de cada curso.

## Retomar

As regras atuais estão no [AGENTS.md](../../AGENTS.md). Abra o [registro de decisões](../decisoes/README.md) para verificar por que elas existem. Use o histórico do Git para conferir a alteração que entrou no código.
