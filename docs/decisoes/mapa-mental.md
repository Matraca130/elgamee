# Mapa mental do Atlas Viral

**Implementado em 11 de dezembro de 2026**

O mapa é uma área de estudo em Meus cursos. Também pode ser aberto pela guia de microbiologia e, em outra aba, durante uma pausa da partida. Ele usa as artes do jogo como marcadores. Os personagens não representam figuras científicas em escala.

## Páginas e anotações

O arquivo `dist/mapa-mental.html` abre uma página por vez. Cada página é uma árvore de tópicos com ligações adicionais, cores, posições e ramos recolhidos. A página nova começa em branco por padrão. Também é possível copiar uma estrutura, uma página ou um ramo. A cópia usa novos identificadores e preserva a origem. O botão de enquadrar ou a tecla F expande e centraliza a página. O botão de organizar também remove os deslocamentos manuais. Dê dois cliques num título para editar e ver a nota completa ou no fundo para criar um tópico naquele ponto.

Os mapas ficam em `atlas-viral-mapas-1` no armazenamento local do navegador, separados do progresso dos cursos. Exportação e importação usam JSON versionado. Ao importar uma cópia, o editor cria páginas adicionais. Os mapas do Site e os da prévia em GitHub Pages pertencem a origens diferentes. O usuário pode transferi-los pelo arquivo de cópia.

Os exemplos de Chagas, toxoplasmose e influenza usam a [guia de Chagas](../../dist/guia.html), as perguntas de [toxoplasmose](../../dist/toxoplasmose.js) e a [fase de influenza](../../dist/fase-influenza.js). As referências externas e os dados editáveis estão em [mapa-exemplos.js](../../dist/mapa-exemplos.js). O Chagasico vem da célula 05-1 de elenco-sprites.webp, o taquizoíto da segunda linha de estudos-toxo-auli.webp e a influenza da segunda célula de influenza-broto-b.webp.

## ChatGPT

O usuário escolhe incluir o ramo, a página ou somente a pergunta. O fluxo de cópia abre o ChatGPT, com opção de salvar o endereço da conversa localmente. Nos clientes que expõem o envio à conversa, aparece uma ação direta. O ditado usa reconhecimento de voz do navegador quando disponível. O microfone só inicia por ação do usuário.

O Site oferece outra via, com login. Quando o usuário compartilha a pergunta pelo painel, o Worker grava apenas o envio escolhido em D1 por identificador da conta. O plugin do jogo permite ao ChatGPT ler a pergunta e devolver a resposta ao mesmo identificador de envio. A troca seguinte substitui a anterior e o usuário pode apagá-la. O mapa só recebe o texto após confirmação no editor. GitHub Pages oferece apenas os recursos locais e a opção de cópia. Não há chave de API no cliente.

Os testes em tests/mapas.test.mjs e tests/mapa-chat.test.mjs cobrem cópias, organização, ligações, importação e acesso por conta. Rode npm test e npm run build antes de publicar.
