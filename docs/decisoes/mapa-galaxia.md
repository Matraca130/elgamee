# O universo do mapa mental

O buraco negro marca a ideia central. A imagem do parasita ou a foto escolhida ocupa o núcleo do disco. O anel de luz contorna a imagem e deixa livres o nome e o botão de simulado. Um mapa livre sem imagem mostra apenas o disco. O céu é sorteado ao entrar em outra página ou recarregar o mapa. Ele muda também ao voltar a uma página anterior. A disposição é temporária e independe do texto e dos dados pessoais. Arrastar, reorganizar e ampliar o mapa mantém as galáxias no mesmo lugar e com o mesmo tamanho no fundo. O zoom ajusta apenas a luz do céu. O céu ocupa uma camada atrás dos avisos do cronômetro, das setas e da escrita.

A luz do disco forma um arco acima da sombra e um reflexo mais fraco abaixo dela. O gás da frente passa diante da borda inferior do personagem. Um worker calcula a lente e as cinco órbitas de luz uma vez por abertura do mapa. Os reflexos internos se movem mais rápido. A pausa, o arraste, o modo de movimento reduzido e os mapas densos mantêm o desenho estável. Sem suporte ao worker, um anel em CSS preserva o contraste do centro.

Em **Atalhos e opções do mapa → Efeitos → Tamanho das galáxias**, escolha de 80% a 150%. O navegador guarda a preferência. O buraco negro conserva seu diâmetro enquanto você escreve. O fundo em **Escuro** tem menos luz e os controles de luminosidade seguem disponíveis.

## Um céu por abertura

A cada abertura o mapa distribui quatro galáxias pelas bordas e reserva espaço para quatro galáxias menores. Entre as 15 formas há discos com anel polar, braços em leque, conchas de poeira, uma espiral de quatro braços, uma roda com raios e um colar de regiões luminosas. A galáxia principal muda de canto a cada troca de página.

Dois dos oito planetas aparecem em primeiro plano. Há mundos com oceanos, gelo fraturado, fendas de lava ou desertos com calotas polares, além de gigantes com tempestades e anéis. Um dos oito sistemas estelares ocupa a borda oposta. Um deles tem duas estrelas, uma âmbar e outra azul. As oito nebulosas incluem um remanescente de supernova, filamentos de poeira escura, uma ampulheta e um arco dourado. A parte central fica livre.

Na mesma aba, as quatro galáxias principais e os dois planetas mudam a cada abertura. Nas quatro primeiras aberturas aparecem as 15 formas principais e os oito planetas. O mapa sorteia cada sistema estelar e cada nebulosa uma vez a cada ciclo de oito aberturas. A aba guarda apenas os índices dos sorteios. Se o navegador bloquear esse armazenamento, o histórico dura até a próxima recarga.

## Evolução por ramo

Cada ramo principal ocupa um dos quatro setores do céu. O ramo mais longo do setor define até onde se estendem as regiões externas de cada galáxia. Ao confirmar tópicos, o anel se abre nas laterais e revela filamentos de gás, regiões luminosas e faixas escuras de poeira. O núcleo e as estrelas que já estavam visíveis conservam o tamanho e a posição no disco.

Com dez tópicos no mesmo ramo, contando o título, o Big Bang forma uma galáxia menor. A partir do décimo primeiro, os novos tópicos alimentam o anel dessa galáxia até o limite visual. Outro ramo do mesmo setor que chega a dez também contribui para esse anel. Cada setor recebe uma animação diferente no sorteio. O sorteio alterna oito trajetórias de matéria até o novo núcleo. Elas incluem uma onda azul, jatos polares de âmbar, uma espiral turquesa, bolhas rosadas, uma lente violeta, uma fusão binária, filamentos esmeralda e um pulsar azul. Há uma única onda de 1,5 segundo por vez. Rascunhos, edição de texto, recolhimento, troca de cor e zoom preservam a contagem.

O tamanho é calculado a partir dos vínculos do mapa. Desfazer uma criação restaura a aparência correspondente. Abrir um mapa salvo mostra as galáxias formadas sem reproduzir as explosões. A contagem só usa identificadores e relações entre nós.

## Movimento e desempenho

Ao passar sobre uma galáxia, o mouse gira o disco inteiro. Os braços, as faixas de poeira e as estrelas se movem juntos em torno do núcleo. Faça um arco com o mouse para conduzir o giro. Ao sair, o disco desacelera e conserva a nova orientação. O tamanho, o centro e a inclinação permanecem estáveis.

Perto do planeta com anéis, mova o mouse de cima para baixo e de um lado para o outro. O ponto de vista muda em torno do centro fixo. A lua muda de posição aparente e o disco equatorial pode parecer mais aberto ou mais estreito. A superfície e os anéis projetam sombras um sobre o outro. Perto da estrela, cada planeta muda de posição conforme a profundidade. Ao sair, a câmera retorna ao ângulo inicial. O céu vazio fica imóvel. Ao desligar **Estrelas de fundo**, as duas galáxias distantes ainda respondem ao mouse.

Cada galáxia usa uma única textura. Uma máscara radial de borda suave revela as partes externas sem redesenhar as estrelas a cada tópico. A inclinação da moldura permanece fixa. O mouse gira a textura dentro dela. Os planetas e os discos compartilham o mesmo ciclo de animação, que para quando o movimento termina.

A câmera usa um trabalhador em segundo plano e reaproveita os recortes de cada esfera. Só há um quadro em cálculo por vez. Para cada sistema, só o último ângulo solicitado fica na fila. O trabalhador é liberado após 1,8 segundo de inatividade. Sem suporte a esse processamento, em caso de erro ou após três quadros seguidos que levem mais de 45 ms cada para calcular, os planetas ficam estáticos.

A pintura inicial das texturas é feita em segundo plano quando disponível. A troca de página reutiliza as telas, descarta tarefas antigas e interrompe o Big Bang anterior. A nebulosa ocupa no máximo 384 × 240 pixels. O toque continua reservado aos gestos do mapa. A pausa, o movimento reduzido, o alto contraste e os mapas densos suspendem o movimento. A edição e o arraste têm prioridade sobre o mouse. **Efeitos cósmicos ao criar e apagar** controla a animação do Big Bang. O tamanho continua refletindo a estrutura da página.

## Conferência

Abra o [mapa](../../dist/mapa-mental.html), troque de página e volte. Confira se a composição mudou e a quantidade de galáxias formadas foi mantida. Depois passe por uma galáxia, saia para o céu vazio e passe pelo Sol. Verifique o movimento de uma faixa de poeira e de um braço, mantendo o centro fixo. Ajuste o tamanho em **Efeitos** e reabra a página. Compare os dois lados do planeta com anéis. Confira a abertura do anel, a posição da lua e o retorno ao sair. Complete onze tópicos no mesmo ramo, observe o crescimento lateral nas duas galáxias, desfaça e compare. Confira a pausa e o zoom. As verificações estão em [distribuição](../../tests/mapa-cielos.test.mjs), [texturas](../../tests/mapa-texturas.test.mjs), [movimento](../../tests/mapa-paralaje.test.mjs), [evolução](../../tests/mapa-evolucion.test.mjs) e [Big Bang](../../tests/mapa-big-bang.test.mjs).
