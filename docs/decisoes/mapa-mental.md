# Mapa mental do Atlas Viral

**Implementado em 11 de dezembro de 2026**

O mapa é uma área de estudo em Meus cursos. Também pode ser aberto pela guia de microbiologia e, em outra aba, durante uma pausa da partida. Ele usa as artes do jogo como marcadores. Os personagens não representam figuras científicas em escala.

## Páginas e anotações

O arquivo `dist/mapa-mental.html` abre uma página por vez. Cada página é uma árvore de tópicos com ligações adicionais, cores, posições e ramos recolhidos. A página nova começa em branco por padrão. Também é possível copiar uma estrutura, uma página ou um ramo. A cópia usa novos identificadores e preserva a origem. O botão de enquadrar ou a tecla F expande e centraliza a página. O botão de organizar também remove os deslocamentos manuais. Clique no texto de um tópico ou no nome da aba ativa para editar o título no próprio lugar. A tecla F2 edita o tópico selecionado ou o tema central. Enter ou um clique fora salva. Esc ou um campo vazio preserva o nome anterior. Para abrir a anotação completa, use o lápis ou dê dois cliques na área ao redor do nome. Dê dois cliques no fundo para criar um tópico naquele ponto.

Os mapas têm uma cópia local em `atlas-viral-mapas-1` e, no Site oficial, são sincronizados por identidade autenticada do ChatGPT. O primeiro acesso autenticado envia os dados locais existentes; outro dispositivo recebe os mapas da conta. Revisões condicionais evitam sobrescrita por atualizações concorrentes, e conflitos na mesma página preservam as duas versões. O indicador informa quando a conta confirmou o salvamento, quando falta login ou quando a sincronização falhou. O limite por livro na conta é de 1.500.000 bytes; se for excedido, a interface pede exportação. Exportação e importação usam JSON versionado; a importação cria páginas adicionais. A prévia no GitHub Pages tem somente a cópia local, transferível por arquivo.

Os exemplos de Chagas, toxoplasmose e influenza usam a [guia de Chagas](../../dist/guia.html), as perguntas de [toxoplasmose](../../dist/toxoplasmose.js) e a [fase de influenza](../../dist/fase-influenza.js). As referências externas e os dados editáveis estão em [mapa-exemplos.js](../../dist/mapa-exemplos.js). O Chagasico vem da célula 05-1 de elenco-sprites.webp, o taquizoíto da segunda linha de estudos-toxo-auli.webp e a influenza da segunda célula de influenza-broto-b.webp.

## ChatGPT

O usuário escolhe incluir o ramo, a página ou somente a pergunta. O fluxo de cópia abre o ChatGPT, com opção de salvar o endereço da conversa localmente. Nos clientes que expõem o envio à conversa, aparece uma ação direta. O ditado usa reconhecimento de voz do navegador quando disponível. O microfone só inicia por ação do usuário.

O Site oferece outra via, com login. Quando o usuário compartilha a pergunta pelo painel, o Worker grava apenas o envio escolhido em D1 por identificador da conta. O plugin do jogo permite ao ChatGPT ler a pergunta e devolver a resposta ao mesmo identificador de envio. A troca seguinte substitui a anterior e o usuário pode apagá-la. O mapa só recebe o texto após confirmação no editor. GitHub Pages oferece apenas os recursos locais e a opção de cópia. Não há chave de API no cliente.

Os testes em tests/mapas.test.mjs e tests/mapa-chat.test.mjs cobrem cópias, organização, ligações, importação e acesso por conta. Rode npm test e npm run build antes de publicar.

## Memória e revisão por página

O modo inicial mostra palavras-chave. Selecione um tópico, pressione Tab e escreva. Enter cria outro item no mesmo nível, Tab abre o nível seguinte e Shift + Tab volta. Esc conclui. A bandeira ou M marca o que faltou lembrar. Em Memória, a lista prioriza o ramo atual. Selecione uma expressão na anotação ou em um trecho de PDF e use **Marcar seleção** para criar uma palavra já sinalizada. O ícone de imagem permite desenhar, colar, carregar, editar ou remover a figura do tópico. Desenhos e explicações entram na cópia dos mapas. Ao duplicar para estudar de novo, as marcas e a explicação começam vazias.

A explicação escrita ou ditada em português ou espanhol acompanha o mapa na sincronização por conta. O ditado depende do serviço de voz do navegador. **Revisar tudo** identifica termos que não reconheceu na tentativa sem atribuir nota. A preparação da mensagem reúne tópicos, notas, conexões, marcações, explicação e até doze trechos relacionados com o nome do PDF e a página física. A pesquisa aceita sinônimos em português e espanhol. O pedido exige que a IA sinalize quando não houver evidência. Em mensagens extensas, o painel indica se houve corte e aguarda envio manual.

### Acesso às fontes

Em Memória, **Conectar PDFs** abre o acervo privado. O titular escolhe **Usar no mapa mental** para transmitir o índice de texto ao endereço oficial. As duas páginas conferem a origem e a janela. Também é possível baixar um índice e importá-lo manualmente. Somente o texto enviado com a pergunta segue para revisão. A busca usa o índice local em IndexedDB. Em dispositivos de uso compartilhado, desconecte os textos ao terminar. O botão Desconectar não altera os originais. Não inclua PDFs, índices reais ou arquivos pessoais no pacote público, nos testes ou no GitHub.

Os testes de memória e revisão cobrem importação de mapas anteriores, cópias, validação das imagens, links do acervo, referências, correspondência entre os idiomas e limites da mensagem.
