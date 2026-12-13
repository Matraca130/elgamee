# O universo do mapa mental

O buraco negro marca a ideia central. A imagem do parasita ou a foto escolhida ocupa o núcleo do disco. O anel de luz contorna a imagem e deixa livres o nome e o botão de simulado. Um mapa livre sem imagem mostra apenas o disco. O Sol ilumina cada planeta de acordo com a sua posição. Um cinturão de poeira substitui as linhas de órbita e os planetas projetam sombra nos próprios anéis. As quatro espirais têm tamanhos e brilhos diferentes para sugerir distância. Arrastar, reorganizar e ampliar o mapa mantém as galáxias no mesmo lugar e com o mesmo tamanho no fundo. O zoom ajusta apenas a luz do céu. O céu ocupa uma camada atrás dos avisos do cronômetro, das setas e da escrita.

Em **Atalhos e opções do mapa → Efeitos → Tamanho das galáxias**, escolha de 80% a 150%. O navegador guarda a preferência. O buraco negro conserva seu diâmetro enquanto você escreve. O fundo em **Escuro** tem menos luz e os controles de luminosidade seguem disponíveis.

## Evolução por ramo

Cada ramo principal ocupa um dos quatro setores do céu. O ramo mais longo do setor define até onde se estendem os braços da espiral. Ao confirmar tópicos, o anel se abre nas laterais e revela filamentos de gás, regiões luminosas e faixas escuras de poeira. O núcleo e as estrelas que já estavam visíveis conservam o tamanho e a posição no disco.

Com dez tópicos no mesmo ramo, contando o título, o Big Bang forma uma galáxia menor. A partir do décimo primeiro, os novos tópicos alimentam o anel dessa galáxia até o limite visual. Outro ramo do mesmo setor que chega a dez também contribui para esse anel. Há no máximo quatro galáxias novas e uma única onda de 1,5 segundo por vez. Rascunhos, edição de texto, recolhimento, troca de cor e zoom preservam a contagem.

O tamanho é calculado a partir dos vínculos do mapa. Desfazer uma criação restaura a aparência correspondente. Abrir um mapa salvo mostra as galáxias formadas sem reproduzir as explosões. A contagem só usa identificadores e relações entre nós.

## Movimento e desempenho

Ao passar sobre uma galáxia, o mouse gira o disco inteiro. Os braços, as faixas de poeira e as estrelas se movem juntos em torno do núcleo. Faça um arco com o mouse para conduzir o giro. Ao sair, o disco desacelera e conserva a nova orientação. O tamanho, o centro e a inclinação permanecem estáveis.

Ao aproximar o mouse do sistema solar ou do planeta com anéis, o sistema mais próximo se desloca e inclina levemente. Ele volta ao lugar quando o ponteiro sai. O céu vazio fica imóvel. Ao desligar **Estrelas de fundo**, as duas espirais distantes que continuam visíveis ainda respondem ao mouse.

Cada galáxia usa uma única textura. Uma máscara radial de borda suave revela as partes externas sem redesenhar as estrelas a cada tópico. A inclinação da moldura permanece fixa. O mouse gira a textura dentro dela. Os planetas e os discos compartilham o mesmo ciclo de animação, que para quando o movimento termina.

A pintura inicial das texturas é feita em segundo plano quando disponível. O toque continua reservado aos gestos do mapa. A pausa, o movimento reduzido, o alto contraste e os mapas densos suspendem o movimento. A edição e o arraste têm prioridade sobre o mouse. **Efeitos cósmicos ao criar e apagar** controla a animação do Big Bang. O tamanho continua refletindo a estrutura da página.

## Conferência

Abra o [mapa](../../dist/mapa-mental.html), passe por uma galáxia, saia para o céu vazio e passe pelo Sol. Verifique o movimento de uma faixa de poeira e de um braço, mantendo o centro fixo. Ajuste o tamanho em **Efeitos** e reabra a página. Aproxime-se do planeta com anéis e confira o retorno ao sair. Complete onze tópicos no mesmo ramo, observe o crescimento lateral nas duas espirais, desfaça e compare. Confira a pausa e o zoom. As verificações estão em [texturas](../../tests/mapa-texturas.test.mjs), [movimento](../../tests/mapa-paralaje.test.mjs), [evolução](../../tests/mapa-evolucion.test.mjs) e [Big Bang](../../tests/mapa-big-bang.test.mjs).
