# Trichinella spiralis

Larva muscular da família dos tisulares. No jogo, a espiral marfim concentra fibras rubras e as estende em punhos ou pernas. A abertura da espiral aponta para o membro que está fazendo força. O olho estreito e a ponta inferior enrolada permitem reconhecer a larva mesmo com os dois braços estendidos.

## Referência e movimento

O criador escolheu a prancha abaixo em 29 de novembro de 2026. Seus três quadros fixam o soco único, a passada com dois apoios e a combinação dos punhos elásticos. As vistas adicionais e as peças articuladas foram pintadas para esta versão a partir dessa referência.

![Prancha aprovada com punho, passada e golpe duplo](prancha-aprovada.webp)

A sequência abaixo foi capturada chamando o mesmo desenho e os mesmos clipes usados pela arena. A última linha compara as combinações equipadas. [Abrir a demonstração](../../../../dist/tisulares.html?forma=trichinella) · [Jogar o treino com as três evoluções](../../../../dist/tisulares.html?forma=trichinella&modo=treino&tracos=pernas,braco-extra,fibra-elastica)

![Sequência de oito ações com quatro poses por linha, renderizada pelo jogo](../../../../dist/tisulares/arte/trichinella-movimentos.webp)

| Ação | Apoio, ritmo e efeito no jogo |
| --- | --- |
| Repouso, arranque e freada | O aro contrai e relaxa em 1,62 s. A distância realmente percorrida regula a ondulação da forma base. Ao parar, o balanço perde intensidade e os pés se assentam. |
| Virada, curva e recuo | Uma volta completa percorre 32 posições ao redor da espiral. É possível manter a mira enquanto se recua. Ao socar no meio da curva, o tronco acompanha a direção escolhida para aquele golpe. |
| Soco de fibra | A espiral carrega o punho em 73 ms. A extensão toca aos 150 ms e retorna à guarda aos 400 ms. O contato comum causa 15 de dano. |
| Passada com pernas | A passada completa usa 49 unidades de deslocamento. Uma perna sustenta o peso enquanto a outra levanta, dobra o joelho e procura o chão. O movimento equipado é 22% mais rápido. |
| Esquiva | A arrancada dura 200 ms. Com as pernas equipadas, a esquiva guarda impulso por 990 ms a partir de sua ativação. O primeiro soco ganha 15 unidades de alcance e 10 de dano. Um toque durante a arrancada pode ficar reservado até o fim da esquiva. |
| Contração muscular | O especial fecha o arco antes do golpe. A extensão máxima ocorre aos 265 ms, causa 26 de dano e a recuperação termina aos 620 ms. A recarga começa no início do gesto e dura 1,18 s. |
| Impacto sofrido | A larva inclina o corpo no impacto e volta ao apoio em 200 ms. O movimento reduzido diminui o balanço e as centelhas. Os contatos mantêm seu tempo. |
| Evolução | As pernas crescem a partir da base da espiral, o braço extra abre um leque e a fibra elástica aumenta o alcance de 57 para 109 unidades a partir do ombro. Dois braços podem acertar dois inimigos no mesmo quadro. Um inimigo dentro dos dois arcos recebe um único golpe. |

## Pinturas e encaixes

- O [atlas de virada](../../../../dist/tisulares/arte/trichinella-virada.webp) usa oito colunas e quatro linhas de células de 192 × 192 px. A leitura segue da esquerda para a direita. Os quadros 0, 8, 16 e 24 são perfil direito, frente, perfil esquerdo e costas. As posições entre as pinturas-chave foram calculadas a partir do contorno, do olho, do focinho e do centro da espiral. Cada quadro conserva uma pintura única para a cabeça.
- O [atlas de fibras](../../../../dist/tisulares/arte/trichinella-fibras.webp) tem três colunas e duas linhas com células de 256 × 190 px. A fileira de cima contém a massa contraída do braço, o antebraço e o punho. A de baixo contém coxa, panturrilha e pé. O ombro nasce dentro da espiral, a coxa sobe sob o corpo e o pé se ancora no piso. Quando o personagem olha para cima, o corpo oculta a raiz do braço. A mão mantém o volume no fim da extensão.
- O [módulo do personagem](../../../../dist/tisulares/trichinella.js) guarda clipes, encaixes, apoio dos pés e limite de extensão. O primeiro inimigo interceptado limita o avanço de cada punho. O mesmo ponto da colisão posiciona o brilho na superfície do alvo. A pintura da arena ocupa uma célula de 60 unidades de lado. O conjunto com pernas mede cerca de 64 unidades na vertical.
- A forma usa pintura 2D e articulação em Canvas. As [verificações de combate](../../../../tests/tisulares-trichinella.test.mjs) cobrem contato e recuperação, movimento reduzido, alcance elástico, alvo compartilhado, esquiva com ataque reservado e golpe especial. Nas três tomadas da demonstração, o impulso atingiu um alvo e o leque atingiu dois no mesmo quadro.
