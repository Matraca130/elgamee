# Dane

Auxiliar da base que representa o HBV. O elenco identifica o personagem por `dane`, o motor por `hbv` e o atlas pela célula `07-1`. O corpo verde arredondado tem placas na cabeça, dois pés curtos e um aro dourado inclinado com uma ficha clara. O aro continua visível de costas. Ao criar uma ação, use estas vistas para decidir de que lado aparecem a ficha e o rosto.

![Forma base usada no jogo, com o aro inclinado e a ficha do arquivo.](../../../../docs/arte/elenco/propostas/07-1.webp)

| Referência | Onde abrir |
| --- | --- |
| Desenho usado pelo motor | [Dane, célula 07-1](../../../../docs/arte/elenco/propostas/07-1.webp) · [origem na prancha 07](../../../../docs/arte/elenco/pranchas/07.webp) |
| Versão anterior para comparação | [Retrato da galeria](../../../../docs/arte/elenco/atuais/dane.webp) |
| Vistas de direção | [Fonte pintada](../../figuras-vistas.webp), 11ª linha, em diagonal, de frente e de costas · [folha de viradas do jogo](../../../../dist/figuras-viradas.webp) |
| Seleção e movimento | [Registro no elenco](../../../../dist/elenco-personagens.js) · [arte, pose e pés](../../../../dist/arte-jogo.js) · [passada e orientação](../../../../dist/locomocao.js) |

## Registro anterior dos movimentos

![Dane no motor do jogo. A cada linha seguem quatro quadros de repouso, marcha, coleta, esquiva e vistas em quatro direções.](poses.webp)

| Movimento | Como se reconhece | Onde reproduzir |
| --- | --- | --- |
| Repouso · `idle` | Os pés ficam apoiados e o corpo respira com uma pequena inclinação. | [Repouso no estúdio](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/estudio-elenco.html?acao=idle#dane) |
| Acompanhar · `patrulhar` | Os pés alternam apoio com meia passada de diferença. O ciclo avança a cada 32 unidades percorridas. | [Marcha no estúdio](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/estudio-elenco.html?acao=move#dane). Alterne o rumo para ver perfil, diagonais, frente e costas. |
| Apoiar na coleta · `coletar` | O corpo sobe e expande, um anel claro aparece no chão e se dissipa. No treino, J repõe os fragmentos que podem ser atraídos. | [Coleta no estúdio](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/estudio-elenco.html?acao=coletar#dane) · [treino de Dane](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/treino-elenco.html?treino=dane) |
| Esquiva do treino | A forma se alonga no impulso e recupera o volume. A locomoção suspende a passada durante a esquiva. | [Treino de Dane](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/treino-elenco.html?treino=dane). Use espaço enquanto se desloca. |

A prancha foi renderizada em 29/11/2026 com `arenaArt.creature`, `poseAuxiliar` e `drawActor`, na patente Recruta, movimento normal. A amostra de marcha cobre 0%, 25%, 50% e 75% do ciclo. A linha de direções compara a fase inicial. A esquiva usa o parâmetro do treino. Para identificar os arquivos dessa captura, os objetos Git da folha principal e do controlador visual começam por `b94e149b` e `bd7d4110`, respectivamente. Ambos constam da [revisão da ficha](https://github.com/Matraca130/elgamee/commit/fe709fde3805f40df87559fdc79d07a551c43742). O [registro de ensaio por ID](../../../../docs/contexto/evidencias-movimento.tsv) guarda os resultados de coleta e de movimento reduzido.

## Revisão de fluidez aprovada

[Comparativo em 1080p a 60 fps · Dane a partir de 0:00](../../../../docs/arte/elenco/dane-pulso-hd.mp4) · [Prévia da revisão anterior em WebP](movimento-antes-depois.webp) · [Controlar Dane no treino](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/treino-elenco.html?treino=dane)

O criador aprovou esta revisão em 29/11/2026. A comparação mostra a versão anterior e a aprovada na mesma direção e na mesma fase. A passada usa a distância percorrida. Os pés têm apoios separados, e o corpo transfere o peso sem arrastar a sombra. A virada parte da pintura da célula `07-1` e das vistas já usadas pelo elenco. O [preparo do atlas](../../preparar-dane.py) preserva uma única pintura por vista, com o aro e os olhos na mesma silhueta. O [renderizador](../../../../dist/arte-jogo.js) combina a passada com as poses de repouso, coleta e esquiva.

Na arena hepática, o viajante manca sob o manto enquanto sua identidade está em segredo. Após a revelação, a campanha usa o mesmo Dane do treino. Para conferir o gesto após a troca, mova o jogador e pare para deixar o aliado alcançar sua posição.

## Evoluções, estudos e 3D

- **Patentes disponíveis.** Recruta, Explorador, Especialista e Veterano usam a mesma base. Nas três últimas, o distintivo acompanha o flanco durante a virada. Compare as quatro no seletor de patente do estúdio.
- **Estudo de Pulso Secretado.** A figura de faixa ferrugem pertence à exploração visual de uma habilidade equipável do jogador. A identificação da forma-base de Dane vem da célula `07-1`. A torção foi adaptada às bolsas do personagem que equipa o pulso. [Ver o golpe na bancada](../pulso-secretado/README.md).
- **3D de Dane.** Nenhum modelo, rig ou clipe 3D de Dane foi localizado no repositório nesta revisão. As vistas de direção acima são pinturas 2D. Quando o modelo for produzido, vincule aqui a fonte editável, as texturas, a exportação, os nomes dos clipes e uma volta completa que permita comparar o aro, a ficha e os pés à pintura-base.

**Para retomar.** Abra a marcha no estúdio e compare a posição do aro nas quatro direções da prancha antes de desenhar uma nova ação para Dane.
