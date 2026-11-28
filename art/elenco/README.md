# Extrair as pinturas para a arena

Use os [desenhos da galeria](../../docs/arte/elenco/README.md) para identificar a prancha e a posição escolhidas. Cada quadro da arena recebe a identificação da pintura de origem, como `01-5` para o Oocisto II alado e `10-3` para o salto do Gato final.

Com Python 3, Pillow, NumPy e SciPy disponíveis, execute na raiz do projeto:

```sh
python3 art/elenco/recortar.py
```

Se mudar a ilustração da Influenza `04-1`, execute também `python3 -B art/elenco/membrana-influenza.py` para extrair o corpo usado sob a crista e as proteínas articuladas.

O script lê os desenhos versionados, remove o fundo e a sombra de chão e atualiza [a folha WebP](../../dist/elenco-sprites.webp) e o índice no [carregador do jogo](../../dist/elenco-sprites.js). No Rancho, os limites de autoria preservam o chinelo erguido quando ele atravessa a divisão entre duas linhas. Na prancha 10, o canal alfa separa o Gato final em quatro poses, inclusive a patada que atravessa o centro da imagem.

Para acrescentar outra folha, confira separadamente as ilhas de cor. Uma placa flutuante e um projétil podem estar afastados do corpo. Inspecione as bordas num terreno claro e num escuro, a cerca de 50 px e no tamanho ampliado. A área vazia entre patas, asas e equipamento precisa deixar ver o cenário.

Na página de jogo, carregue `elenco-sprites.js` antes de usar as pinturas. `AtlasElenco.pronto` resolve quando o navegador consegue decodificar a folha. `AtlasElenco.obter(id)` dá o retângulo fonte para animar uma peça. `AtlasElenco.desenhar(ctx, id, cx, cy, largura, altura)` encaixa o quadro na caixa pelo centro e informa se desenhou. O rig do personagem continua responsável por pivôs, direção, pose e marca de soltura.

### Passada dos dois Gatos

A [pintura das seis vistas](gatos-vistas.webp) tem quatro momentos de uma passada por linha. As três primeiras linhas pertencem ao Gato final e as três últimas ao Gato comum. Em cada grupo, a ordem é perfil, frente e costas. A arte de referência das duas formas vem das células `10-1` e `02-6` do elenco.

Execute `python3 art/elenco/preparar-passada-gatos.py` da raiz para reproduzir `dist/gato-passada.webp` com as dependências de recorte já usadas neste diretório. O script mantém escala e chão fixos. Entre dois desenhos, desloca os pixels das canelas e patas em direção às coordenadas do próximo apoio. Isso produz oito quadros, incluindo a passagem do fim para o começo do ciclo. Para outra pintura, identifique as patas correspondentes em cada pose e ajuste a tabela de pontos.

Na arena, o [desenho da passada](../../dist/gato-passada.js) lê a direção e a fase que o movimento do jogador produziu. O perfil pode ser espelhado. A frente mostra olhos e medalhão, as costas mostram as orelhas e o dorso. A lente acompanha o olho que a câmera vê. Revise a 50 px nos dois sentidos, no recuo e durante o laser. Ao parar de costas, confira se o personagem continua mostrando o dorso.

### Virada dos dois Gatos

A [prancha das diagonais](gatos-obliquos.webp) contém quatro poses por linha. As linhas 1 e 2 mostram o Gato final em três quartos de frente e de costas, olhando para a direita. As linhas 3 e 4 repetem essas vistas para o Gato comum. A prancha foi criada usando a pintura das seis vistas acima como referência de cor, silhueta, olho e medalhão.

Com Python 3, Pillow, NumPy e SciPy, execute os comandos nesta ordem na raiz do projeto.

```sh
python3 art/elenco/preparar-passada-gatos.py
python3 art/elenco/preparar-viradas-gatos.py
```

O [preparo das viradas](preparar-viradas-gatos.py) lê a prancha diagonal e a folha de passada, mantém o mesmo chão nas duas e grava `dist/gato-virada.webp`. Em cada pintura diagonal, `APOIOS` indica os pés que passam de um contato ao seguinte. `MARCOS` e `DOBRAS` relacionam olho, focinho, ombro, quadril, apoios e cauda entre as cinco vistas de cada forma. Ao substituir uma pintura, revise esses pontos no quadro de referência de 160 × 116 px. O chão está em y = 105. Confira também a posição da lente em `gato-passada.js`.

O atlas guarda oito fases de passada para cada orientação intermediária. A triangulação e a interpolação do contorno acontecem durante o preparo. O jogo desenha um único recorte por Gato e acomoda as asas pela direção do ombro. Uma volta inteira fornece 24 direções a cada 15°. A frente e as costas conservam a orientação da cauda ao cruzar o eixo vertical. Na arena, gire pelos dois lados com a lente e as asas ativas, inverta a direção a meio da curva e confira o apoio das patas em 30 e 60 Hz.

### Olhos equipáveis

Depois de atualizar a folha do elenco ou as passadas e viradas do Gato, execute `python3 -B art/elenco/preparar-olhos.py`. As variantes de laser e impulso usam a área da íris de cada pintura. O jogo mistura a cor na mesma íris antes de redimensionar e espelhar o corpo. Para acrescentar uma vista com olho visível, marque a íris, confira se os realces da testa e o desenho do medalhão ficaram fora da máscara e confira a posição do feixe no quadro de soltura. Quando a cabeça oculta o olho, mantenha o quadro sem uma máscara de íris.

## Preparar as vistas do Rancho e das figuras de treino

Para mudar as viradas da Senhora ou do Barbeiro, abra `rancho-vistas.webp` e `rancho-diagonais.webp` nesta pasta. Confira os pés na linha de apoio e marque os dedos da Senhora na pose de mão aberta. Rode `python3 -B art/elenco/preparar-viradas-rancho.py` a partir da raiz. O script atualiza a folha de viradas e as coordenadas da mão usadas na soltura do chinelo. Verifique a mesma orientação no estúdio e no Rancho.

Os três estudos de Toxoplasmose, sete defesas e doze auxiliares usam `figuras-vistas.webp` para as vistas de frente e de costas. O perfil vem da folha principal do elenco. Rode `python3 -B art/elenco/preparar-viradas-figuras.py` para produzir `dist/figuras-viradas.webp`. Na curva, siga uma marca que identifique o personagem, como o escudo, o olho ou as nadadeiras. Confira também a [bancada e os exemplos jogáveis](../../docs/contexto/revisao-da-animacao.md).

## Reproduzir a troca de olhos

Depois de mudar as cascas, os Gatos ou suas folhas de movimento, rode `python3 -B art/elenco/preparar-olhos.py` a partir da raiz. O script gera a folha de cores e os pontos de soltura a partir das áreas pintadas. Abra o olho laser em perfil, diagonal e costas. O feixe deve partir da íris visível, e a transição conserva a pupila e o contorno da pintura.
