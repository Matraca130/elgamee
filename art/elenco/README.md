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
