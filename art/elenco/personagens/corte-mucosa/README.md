# Corte na Mucosa

Traço equipável no Corpo-base do Atlas Viral. O treino oferece as duas cápsulas em uma arena do jejuno e uma opção de comparação com a arte-base. O movimento e os efeitos usam a mesma escala, alcance e cadência nas duas versões.

| Peça | Desenho | Arena |
| --- | --- | --- |
| `ancylostoma-dentes` | Dois pares de cunhas curtas na fenda diagonal | [Dentes](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#ancylostoma-dentes) |
| `necator-placas` | Duas placas curvas sobre o mesmo encaixe | [Placas](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#necator-placas) |
| `corpo-base-jejuno` | Corpo-base em repouso, locomoção e esquiva | [Comparação](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html#corpo-base-jejuno) |

[Prancha aprovada](prancha-aprovada.webp) · [Corpo-base e vistas](../oocisto/README.md) · [Duplo + escudo](https://lobulo-hepatico-atlas-viral.matraca130.chatgpt.site/testar-personagem.html?corteEvolucoes=duplo%2Cprotege#ancylostoma-dentes)

## Gestos e sinais na arena

| Momento | Movimento | Referência verificável |
| --- | --- | --- |
| Repouso, marcha, freada e virada | Uma pintura por quadro. A passada acompanha a distância percorrida. A fenda acompanha a frente e o flanco e fica encoberta no dorso. | [Locomoção](../../../../dist/locomocao.js) e [atlas](../../../../dist/oocisto-auli-vistas.webp) |
| Preparação e contato | O corpo inclina e a cápsula se revela. Aos 180 ms a boca coincide com o ponto no chão e nasce a ferida. | [Animação e âncora](../../../../dist/arte-corte-mucosa.js) e [relógio do Super](../../../../dist/corte-mucosa.js) |
| Recuo e alimentação | O recuo volta ao apoio aos 370 ms. A ferida verte um filete rente ao chão, com uma faixa de brilho que termina na cápsula enquanto o ator recebe cura. | [Efeitos](../../../../dist/arte-corte-mucosa.js) |
| Evoluções | Duplo reparte a reserva em dois pontos. Persistente estende a janela. Rápida aumenta a taxa de cura. A cura excedente desenha a proteção azul. | [Estado](../../../../dist/corte-mucosa.js) |
| Formação rubra e disparo | O fluxo rasteiro se espalha pelo Corpo-base. Com 24 pontos absorvidos, a carapaça fica vermelha por até cinco segundos. O próximo ataque libera um arco dirigido, e a cor volta ao verde. | [Forma Rubra em movimento](renderizar-forma-rubra.mjs) |

O criador aprovou a prancha com a fenda recuada, olhar angular e dentes em dois pares em 29/11/2026. O exagero está na inclinação, no clarão concentrado do contato e na expansão da proteção. Em movimento reduzido, o ponto de contato permanece e os efeitos secundários são menores.

## Comparar em movimento

No menu, abra **Testar personagens e habilidades** e selecione **Uncinárias**. Mova de frente para perfil e costas. Aproxime-se de um ponto marcado e use **Super** ou **E**. Afaste-se com a esquiva e volte para retomar a cura. Ative **Corte duplo** e **Escudo por cura excedente**, abra dois pontos e use **Testar defesa** quando o escudo aparecer.

Marque **Forma Rubra** para experimentar a transformação com dentes ou placas. Use **Super** ou **E**, fique perto do corte até absorver 24 pontos e então use **Atacar** ou **J** na direção dos alvos. O arco parte da boca e usa o mesmo setor na mira e no contato. A forma também se desfaz por tempo. **Corte duplo** pede absorção em mais de um ponto para completar a carga. A transformação e o arco são efeitos do treino.

O [ensaio da Forma Rubra](renderizar-forma-rubra.mjs) usa o estado e a arte do jogo. Da raiz, execute `node art/elenco/personagens/corte-mucosa/renderizar-forma-rubra.mjs Forma-Rubra-HD.mp4` com `@napi-rs/canvas` e FFmpeg para exportar a 1920 × 1080 e 60 fps.

O [ensaio](renderizar-ensaio.mjs) grava as duas peças com o mesmo caminho, relógio, câmera, locomoção e renderizador. Da raiz, execute `node art/elenco/personagens/corte-mucosa/renderizar-ensaio.mjs Corte-na-Mucosa-Auli-HD.mp4` em um ambiente com `@napi-rs/canvas` e FFmpeg. A saída é 1920 × 1080 a 60 fps, incluindo um trecho em câmera lenta para conferir o contato. Os [testes do Super](../../../../tests/corte-mucosa.test.mjs) verificam a soltura, a reserva compartilhada, o retorno de carga, a cura excedente e a origem da boca nos dois lados.

A referência biológica é *Parásitos intestinales*, Study.Orimed (2025), páginas impressas 4–6. Os nomes das peças vêm da cápsula bucal adulta. Cura, cargas e escudo são efeitos da arena. A próxima etapa da rota é ligar a oferta do traço às perguntas e à chegada ao jejuno.
