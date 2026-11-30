---
name: animar-elenco-atlas
description: Criar e revisar personagens do Atlas Viral, preservar a identidade 2D e 3D e organizar seu acervo de animações por forma e ação. Aplicar a pranchas, locomoção, viradas, ataques, metamorfoses, peças equipáveis, modelos 3D, treino e revisão paralela do elenco.
---

# Animar o elenco do Atlas Viral

## Retomar uma forma

1. Localizar a cópia do projeto `Matraca130/elgamee` e ler `AGENTS.md`. Consultar `docs/contexto/estado.md` e executar `npm run contexto -- retomar elenco` a partir da raiz. Abrir a decisão original e o código vigentes. Conferir qual revisão alimenta a prévia jogável antes de criar uma branch.
2. Localizar o identificador em `dist/elenco-personagens.js` e no seletor `dist/testar-personagem.js`. Abrir a forma no treino e identificar a função na campanha, no rancho ou na escolta. Conferir em `docs/decisoes/produzir-animacoes-do-elenco.md` a prancha, a célula, o desenho e a regra de habilidades da família.
3. Para uma criação nova, produzir as poses a partir da referência do criador, comparar em escala de arena e integrar o controlador já utilizado pela família. Para uma revisão em lote, usar a lista de formas existente na revisão de partida. Consultar a fila em `docs/contexto/revisao-da-animacao.md`, reservar um grupo de IDs e arquivos e deixar os personagens novos para sua própria frente. Combinar um único responsável por arquivos compartilhados. Retomar a primeira forma pendente após conferir os resultados da rodada anterior.

## Manter a ficha visual de cada personagem

1. Abrir o índice `art/elenco/personagens/README.md` e a ficha `art/elenco/personagens/<id>/README.md`. Para uma criação ou um personagem já existente sem ficha, partir de `art/elenco/personagens/MODELO.md`, usar o ID do elenco e ligar a ficha ao índice. Abrir a imagem base e conferir o desenho usado no jogo antes de gerar poses. Para personagem inédito, partir da referência do criador e identificar a base escolhida.
2. Mostrar a base junto às alternativas de movimento. Identificar a origem e a função de cada imagem como desenho do elenco, referência de estilo ou conceito em avaliação. Conservar os traços que identificam a forma. Relacionar cada evolução à forma de origem e registrar a habilidade equipável na forma que a demonstra. Apresentar a prancha antes da aplicação. Levar a alternativa escolhida à bancada, mostrar a comparação com a versão anterior e registrar a aprovação do movimento pelo criador.
3. Acrescentar à ficha cada ação criada ou revista, por estágio e direção, incluindo repouso, caminhada, virada e as demais ações disponíveis. Ligar fonte editável, poses ou intervalos de quadros e prévia reproduzível (clipe, sequência ou treino). Para movimento calculado pelo jogo, indicar arquivo, função, fases e como reproduzir, com uma captura ou sequência do movimento real. Registrar revisão e situação de cada ação. Guardar versões anteriores acessíveis e indicar qual está em uso.
4. Para uma forma com material 3D, ligar a mesma ficha ao arquivo-fonte, ao modelo exportado, às texturas e aos materiais. Registrar escala, eixos, frente, rig e nomes e intervalos dos clipes disponíveis. Incluir vistas ou um vídeo de rotação para comparação com o 2D e indicar se o 3D serve de referência ou entra no jogo. Marcar itens ausentes pelo estado real. Ligar arquivos grandes à sua versão em armazenamento durável.
5. Antes de entregar, reabrir a ficha a partir do índice, conferir os links da base, das animações e dos materiais 3D existentes e deixar a próxima ação pendente. Usar referências estáveis do projeto, acessíveis a outra IA sem o histórico da conversa.

## Método de Auli

- Para criar personagens ou polir o elenco existente, abra a [decisão aprovada no piloto do Gato](../../../docs/decisoes/sprites-2d-do-elenco.md#fórmula-aprovada-no-gato-final-29-de-novembro-de-2026) antes de preparar arte. Use poses-chave 2D nítidas e uma pintura coerente por pose. Projete uma única vista ou desenhe uma pose própria para uma virada difícil; não sobreponha dois rostos nem aumente quadros para disfarçar o desenho.
- Mantenha o efeito equipado separado da arte-base. Marque oclusão e cobertura dos traços em cada vista. Compare os pixels renderizados nas mesmas fases com o equipamento ativo e inativo. Teste a cor e o ponto de soltura separadamente. Aprove a leitura quadro a quadro em escala de celular, nos dois sentidos, sem e com as peças combinadas.

## Construir o movimento

- Identificar o que sustenta o peso do corpo. Alternar apoios nos caminhantes, manter a sombra no chão durante o impulso do ovo e transmitir a onda da cabeça à cauda na larva. Em figuras suspensas, deixar o corpo entrar na curva e as extremidades acompanharem. Em obstáculos fixos, animar sua articulação e o aviso de impacto.
- Reutilizar a fase de `dist/locomocao.js`, conduzida pela distância percorrida depois das colisões. Preservar o apoio ao mudar de direção e ao recuar. Fazer a mira responder ao comando enquanto a orientação visual passa pelas poses intermediárias. Usar a preparação de vistas em `art/elenco/README.md` quando o perfil e a frente mudarem bastante a silhueta.
- Separar estágio, forma do corpo e peças equipadas. Ler as ofertas e vagas da família. Marcar na pintura onde cada peça se prende e em quais vistas fica encoberta. Animar preparação, soltura e recuperação. Ligar o efeito e o contato à marca real do golpe. Para tiro em marcha, conservar o ciclo dos apoios sob o recuo do tronco. Na evolução, manter as peças compatíveis e mostrar o antes e o depois da escolha.

### Ritmo e continuidade no Método de Auli

- Escolher a pose que comunica o contato, a coleta ou a soltura. Distribuir as poses vizinhas pelo tempo da ação no motor. Deixar o corpo iniciar o gesto e as partes flexíveis chegarem depois, respeitando seu encaixe. Desenhar uma única silhueta coerente por quadro.
- Começar a virada ou a recuperação a partir da pose visível naquele instante. Experimentar inverter o comando a meio da curva e retomar a marcha a partir do pé que sustenta o peso.
- Gravar antes e depois com os mesmos comandos, câmera e tamanho na arena. Ver a sequência em velocidade normal e conferir o quadro exato do apoio ou da soltura. Em movimento reduzido, diminuir balanço e efeitos secundários e conservar o aviso e o instante de contato.

### Replay da arena

- Guardar uma tomada executável por forma com posição inicial, alvos, evoluções, câmera e comandos por passo de simulação. Usar o controlador, o combate e o renderizador do treino. Incluir ações em movimento e comparar a base, um traço e a combinação quando existirem.
- Repetir a tomada aprovada ao mexer na animação ou no combate. Conferir visualmente apoio, virada e encaixe na escala da arena. Verificar no teste o passo e o ponto de contato ou soltura e os acertos esperados. Ligar na ficha o roteiro, a revisão, a prévia e o teste. Usar os [tisulares como exemplo](../../../docs/decisoes/sprites-2d-do-elenco.md#replay-da-arena).

## Conferir e deixar o trabalho retomável

- Observar no estúdio e **jogar na arena** no tamanho em que o personagem aparece. Testar virada perfil → frente, inversão, parada na parede e, quando a forma permitir, recuo com mira fixa, disparo durante a curva e esquiva. Experimentar teclado, dois toques e movimento reduzido. Para cada peça, testar sozinha, em conjunto e atravessando a evolução. Usar o Gato final com laser, asas e manto como referência de composição.
- Executar `npm test` e `npm run build`. Registrar por ID a revisão, os resultados observados e os pontos pendentes no acompanhamento do elenco. Guardar uma captura ou trecho jogável que comprove a alteração. Atualizar a memória versionada quando houver uma decisão nova e entregar o link da revisão verificada. Se houver um conflito entre a proposta e uma decisão aprovada, levar ao criador a diferença concreta e seu efeito na partida.

- Siga a [sequência de entrega do projeto](../../../docs/decisoes/entrega-jogavel.md). O subagente entrega o SHA, o PR e os testes ao integrador. O integrador publica a revisão no Site oficial, joga a ação alterada e registra no PR a versão e o link direto.

### Registre a identidade antes de animar (Método de Auli)

- Reabra a forma-base aprovada e suas variantes. Mostre uma prancha com
  opções de poses e silhuetas antes de refazer o personagem. Guarde o desenho
  escolhido, frente, perfil, costas e diagonais, paleta e traços que não mudam.
- Registre na ficha `art/elenco/personagens/<id>/README.md` a fonte aprovada, atlas e ordem dos quadros, âncora de chão/soltura,
  lista de gestos (repouso, arrancada, curva, freada, ataque, esquiva,
  impacto e evolução), duração, encaixes e o que fica encoberto. Se houver
  rig ou modelo 3D, registre caminho, escala, eixos, materiais e exportação.
  Referência 3D é opcional; não invente um arquivo que não existe.
- Em flutuantes, ancore a sombra no piso, não no sprite. Compare no tamanho
  da arena; teste mesma escala contra uma alternativa só visual, sem mudar
  colisão. Sinais no piso devem responder à aceleração/freada e desaparecer
  em repouso; respeite movimento reduzido. Registre o teste jogável e o
  resultado antes de usar o tratamento como padrão para o elenco.
