# O universo do mapa mental

O buraco negro marca a ideia central. A imagem do parasita ou a foto escolhida ocupa o núcleo do disco. O anel de luz contorna a imagem e deixa livres o nome e o botão de simulado. Um mapa livre sem imagem mostra apenas o disco. O Sol ilumina cada planeta de acordo com a sua posição. Um cinturão de poeira substitui as linhas de órbita e os planetas projetam sombra nos próprios anéis. As quatro espirais têm tamanhos e brilhos diferentes para sugerir distância. Arrastar, reorganizar e ampliar o mapa mantém as galáxias no mesmo lugar e com o mesmo tamanho no fundo. O zoom ajusta apenas a luz do céu. O céu ocupa uma camada atrás dos avisos do cronômetro, das setas e da escrita.

Cada palavra confirmada ganha uma estrela ligada à estrela do tema quando ambas aparecem na constelação. A posição usa o identificador local. O título, as notas e as imagens ficam fora dessa camada. Recolher uma árvore mantém as estrelas. Desfazer uma criação remove a estrela correspondente. Acima de 72 pontos, o céu mostra os 12 primeiros e os 60 mais recentes na ordem do mapa. Todas as palavras continuam no mapa.

O painel de efeitos controla as estrelas de fundo, as órbitas e a resposta visual ao criar e apagar. A pausa e a preferência por movimento reduzido mantêm a arte estática. O editor de ciclos e subciclos ilumina as próprias setas ao criar uma etapa ou fechar o percurso. A animação destaca até 12 setas por vez e mantém os campos disponíveis para digitar.

## Movimento e desempenho

Passe o mouse por uma das quatro galáxias ou pelos dois sistemas planetários. Os corpos mais próximos se deslocam mais. A região sob o ponteiro se aproxima e gira de leve. Ao sair do mapa, a vista volta ao repouso. Arrastar, escrever e usar o toque preservam os controles do mapa. A resposta ao mouse fica suspensa em mapas densos e com movimento reduzido.

O navegador calcula as seis texturas em segundo plano e libera as imagens temporárias depois de transferi-las. A névoa é reaproveitada ao redimensionar a janela. Em telas estreitas a resolução das texturas diminui. Sem suporte a processamento em segundo plano, o navegador prepara uma textura menor por vez nos intervalos livres. O movimento do mouse transforma as camadas e para de solicitar quadros quando o ponteiro se estabiliza. Confira em [mapa-texturas.test.mjs](../../tests/mapa-texturas.test.mjs) e [mapa-paralaje.test.mjs](../../tests/mapa-paralaje.test.mjs).

## Conferência

Abra o [mapa](../../dist/mapa-mental.html). Crie uma palavra com Enter, cancele o próximo campo e desfaça a criação. Confira a contagem das estrelas antes e depois. Arraste o mapa e altere o zoom. Confira que o anel acompanha a imagem e os núcleos das galáxias ficam no lugar. Abra o subciclo de uma etapa e volte à mesma etapa. Teste também com as animações pausadas. As verificações de geometria e limites ficam em [mapa-galaxia.test.mjs](../../tests/mapa-galaxia.test.mjs).
