# O universo do mapa mental

O buraco negro marca a ideia central. A imagem do parasita ou a foto escolhida ocupa o núcleo do disco. O anel de luz contorna a imagem e deixa livres o nome e o botão de simulado. Um mapa livre sem imagem mostra apenas o disco. O Sol ilumina cada planeta de acordo com a sua posição. Um cinturão de poeira substitui as linhas de órbita e os planetas projetam sombra nos próprios anéis. As quatro espirais têm tamanhos e brilhos diferentes para sugerir distância. Arrastar, reorganizar e ampliar o mapa mantém as galáxias no mesmo lugar e com o mesmo tamanho no fundo. O zoom ajusta apenas a luz do céu. O céu ocupa uma camada atrás dos avisos do cronômetro, das setas e da escrita.

Em **Atalhos e opções do mapa → Efeitos → Tamanho das galáxias**, escolha de 80% a 150%. O navegador guarda a preferência. O buraco negro conserva seu diâmetro enquanto você escreve. O fundo em **Escuro** tem menos luz e os controles de luminosidade seguem disponíveis.

## Evolução por ramo

Cada ramo principal ocupa um dos quatro setores do céu. A espiral cresce com o ramo mais longo daquele setor até dez palavras, incluindo o título e os subtópicos confirmados. Rascunhos, edição de texto, recolhimento, troca de cor e zoom preservam a contagem. Ao cruzar o limite, uma onda leva matéria até uma galáxia menor. Outro ramo grande do mesmo setor alimenta a galáxia que já nasceu. Há no máximo quatro galáxias novas e uma única onda de 1,5 segundo por vez.

O tamanho é calculado a partir dos vínculos do mapa. Desfazer uma criação restaura a aparência correspondente. Abrir um mapa salvo mostra as galáxias formadas sem reproduzir as explosões. A contagem só usa identificadores e relações entre nós.

## Movimento e desempenho

Ao passar sobre uma galáxia, o mouse gira o disco inteiro. Os braços, as faixas de poeira e as estrelas se movem juntos em torno do núcleo. Faça um arco com o mouse para conduzir o giro. Ao sair, o disco desacelera e conserva a nova orientação. O tamanho, o centro e a inclinação permanecem estáveis.

Cada galáxia é pintada de frente em uma única textura. A moldura projeta essa imagem na inclinação da galáxia. O movimento altera apenas o ângulo da textura ativa e para de solicitar quadros ao estabilizar. O céu vazio e os planetas ficam imóveis. A mesma regra vale para as galáxias que nascem com os ramos.

A pintura inicial das texturas é feita em segundo plano quando disponível. O toque continua reservado aos gestos do mapa. A pausa, o movimento reduzido, o alto contraste e os mapas densos suspendem o movimento. A edição e o arraste têm prioridade sobre o mouse. **Efeitos cósmicos ao criar e apagar** controla a animação do Big Bang. O tamanho continua refletindo a estrutura da página.

## Conferência

Abra o [mapa](../../dist/mapa-mental.html), passe por uma galáxia, saia para o céu vazio e passe pelo Sol. Verifique o movimento de uma faixa de poeira e de um braço, mantendo o centro fixo. Ajuste o tamanho em **Efeitos** e reabra a página. Complete dez palavras no mesmo ramo, desfaça e compare. Confira a pausa e o zoom. As verificações estão em [texturas](../../tests/mapa-texturas.test.mjs), [movimento](../../tests/mapa-paralaje.test.mjs), [evolução](../../tests/mapa-evolucion.test.mjs) e [Big Bang](../../tests/mapa-big-bang.test.mjs).
