# Acervo visual dos personagens

Procure o nome ou o ID do elenco. Abra a ficha para ver a forma usada no jogo, observar as ações separadamente e localizar os arquivos para continuar o trabalho.

| Personagem | Como reconhecer | Abrir |
| --- | --- | --- |
| *Trichinella spiralis* · larva muscular | Espiral clara com pernas de fibra e um ou dois punhos | [Pintura, passada e golpes](trichinella/README.md) |
| *Taenia solium* · adulta intestinal | Fita de proglotes achatadas que cresce e se dobra no chão | [Pintura, retorno e laço](taenia/README.md) |
| *Echinococcus granulosus* · forma inspirada no cisto hidático | Parede perolada com olhos azuis e um orbe separado que se enche de vesículas | [Pintura, carga e ruptura](echinococcus/README.md) |
| Dane · `dane` · auxiliar HBV | Corpo verde, pés curtos e aro dourado inclinado com uma ficha | [Ficha e movimentos de Dane](dane/README.md) |
| Oocisto · base, I e II | Casca oval verde e dourada com evolução por camadas | [Ficha, viradas e tiro normal](oocisto/README.md) |
| Taquizoíto I · `taquizoito` | Corpo curvo que se estende numa estocada | [Ficha de locomoção e estocada](taquizoito/README.md) |
| Taquizoíto II · `taquizoito-ii` | Corpo alongado com duas estocadas | [Ficha da dupla estocada](taquizoito-ii/README.md) |
| Cisto tecidual · `cisto` | Corpo redondo com pulso ao redor da casca | [Ficha de locomoção e pulso](cisto/README.md) |
| *Ascaris lumbricoides* · `ascaris` · chefe e avatar Especial em estudo | Fêmea de corpo cilíndrico, três lábios e cauda reta | [Pranchas, desbloqueio e opções de Obstrução](ascaris/README.md) |
| Trichuris · `ovo-trichuris` | Casca âmbar em barril com dois tampões claros e a larva no interior | [Ficha do ovo e prévias](ovo-trichuris/README.md) |
| Corte na Mucosa · traços das uncinárias | Fenda recuada com dois pares de dentes ou duas placas curvas, encaixada no Corpo-base | [Prancha, animações e treino](corte-mucosa/README.md) |

Para localizar personagens que ainda aguardam ficha, consulte o [elenco por ID](../../../dist/elenco-personagens.js) e a [galeria de pranchas](../../../docs/arte/elenco/README.md). Os [estudos de passada dos Gatos](../gatos-vistas.webp), o [vídeo de locomoção](../../../docs/arte/elenco/gato-locomocao.mp4) e o [rig 2D do Rancho feito em Blender](../../rancho/rancho-animacoes.blend) são exemplos existentes de materiais reaproveitáveis.

O [Pulso Secretado](pulso-secretado/README.md) tem uma ficha de habilidade para comparar sua animação no jogador que o equipa. O [vídeo de Dane e do Pulso Secretado](../../../docs/arte/elenco/dane-pulso-hd.mp4) mostra as versões anterior e atual lado a lado em 1920 × 1080 a 60 fps. O pulso se repete em câmera lenta.

## Registrar uma criação ou melhoria

1. Abra a arte utilizada na revisão do jogo. Para um personagem novo, registre a arte escolhida pelo criador. Copie o [modelo de ficha](MODELO.md) para `art/elenco/personagens/<id>/README.md` e ligue a ficha a este índice. Se a mesma forma já tiver ficha, atualize-a.
2. Coloque a base ao lado das opções na primeira prancha. Identifique o que veio do elenco, do criador ou de uma referência de estilo. Guarde as propostas identificadas por letra ou versão. Registre a opção escolhida para o teste.
3. Guarde uma prévia visual de **cada animação** criada ou alterada, agrupada por forma e ação. Pode ser uma sequência de poses, um GIF ou um vídeo com intervalos identificados. Use, por exemplo, `dane/base/andar/v02.webp`. Quando já existir arte versionada em outro diretório, aponte para ela. Inclua também a fonte editável ou a função que produz o movimento.
4. Compare a versão anterior e a candidata na bancada, na escala da arena. Registre o que entrou no jogo, o que o criador aprovou e as pendências. Para uma evolução, ligue a forma anterior e a nova, com uma prévia isolada de cada uma. Para um equipamento, identifique a peça e mostre como ela se prende à forma que o demonstra.
5. Quando houver produção em 3D, associe o modelo e seus clipes à mesma forma e às mesmas ações do 2D. Guarde uma vista neutra e uma rotação ou vistas de frente, lado e costas para consulta rápida. Indique se o modelo é referência, fonte das imagens 2D ou recurso usado na partida.
6. Versione índice, ficha, fontes e prévias no mesmo trabalho. Use caminhos relativos ou links duráveis com a versão do arquivo. Abra os links a partir da ficha e deixe uma próxima ação que outra pessoa ou IA consiga reproduzir sem consultar a conversa.

[Fluxo de criação do projeto](../../../docs/decisoes/criacao-de-personagens.md) · [Produção de movimentos](../../../docs/decisoes/produzir-animacoes-do-elenco.md)
