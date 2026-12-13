# Ações com o mouse e continuidade das sequências

Ao passar o mouse sobre um tópico, clique em **+** para escrever um filho. Clique nos seis pontos para selecionar o tópico ou arraste por eles para mover o ramo. Os controles procuram espaço livre perto da palavra e mantêm o tamanho na tela ao mudar o zoom. Durante a criação, **+ Otra palabra** confirma o texto e inicia outra palavra no mesmo nível. O ícone de teclado permite preencher o campo com o mouse. No teclado, **Otra** continua e **Listo** encerra a escrita.

## Sequências livres

Decisão aceita em 12 de dezembro de 2026.

Ao abrir **Secuencia**, o mapa marca a página como em uso para que a primeira sincronização da conta preserve a página escolhida, mesmo antes do primeiro clique. É possível alternar entre **Una a una**, **Arrastrar**, **Intervalo** e a escrita de novos passos no mesmo percurso, inclusive entre grupos. O modo continua ativo entre os passos e termina ao sair da sequência ou mudar de página.

O livro e o histórico registram cada alteração desde o primeiro ponto. **Enter** confirma o texto e abre o próximo campo. **Enter** no campo vazio encerra sem criar uma palavra. **Listo** confirma o texto pendente e fecha a barra. **Esc** descarta apenas o texto em edição e sai. Para continuar, use o seletor da página ou clique em uma seta e escolha **Editar secuencia**. A aba usa `sessionStorage` para lembrar qual percurso e modo reabrir depois de uma recarga.

O primeiro passo mantém a entrada do ramo. Nos passos seguintes, a seta visível da sequência substitui a linha do ramo. Ao subir de um filho para o pai, a seta substitui a linha entre os dois. Ao retirar a seta ou recolher o passo anterior, a linha volta se estava visível antes. A mudança vale durante a edição e depois de **Listo**.

Retirar uma palavra da sequência preserva o tópico e seus vínculos. O mapa mantém os ramos, os ciclos e as posições das palavras. **Todo el grupo** reúne os membros do grupo. **En columna** abre a conversão em ciclo quando todos os passos têm o mesmo pai. Veja o [guia dos gestos](mapa-mental.md#sequência-no-mapa).

O campo opcional `secuencias` de cada página guarda uma lista de percursos. Cada percurso tem um `id` próprio e uma lista ordenada `ids` de tópicos distintos da página. Um ponto já basta para salvar. A cópia da página remapeia os identificadores. A cópia de um ramo leva apenas os trechos consecutivos internos. Ao excluir um ramo, o mapa retira os pontos excluídos e descarta os percursos vazios.

**Guardado local** confirma a gravação no navegador. Se ela falhar, a barra mostra **Sin guardar**. O Site oficial e a edição de computador vinculada indicam **Sincronizado** quando a conta confirma a gravação. O GitHub Pages guarda os mapas no navegador. A sincronização reúne edições de percursos independentes e preserva as duas versões quando há mudanças incompatíveis no mesmo percurso.

## Escrita de etapas do ciclo

No título de um ciclo ou em uma etapa, use **+ Rama** para abrir um ramo livre e **+ Etapa** para continuar a sequência. No título, a etapa vai para o fim. No meio da coluna ela entra logo depois da etapa selecionada. Um ramo livre pertence ao ponto em que foi criado, mesmo se houver um subciclo. Ele aparece sem numeração, com uma linha simples. **Enter** abre outro ramo no mesmo ponto, **Tab** abre um filho e **Esc** descarta apenas o texto em edição.

Na barra **Secuencia**, **+ Rama libre** cria um ramo no último passo confirmado. A opção **+ Paso** retoma o percurso. O ramo fica fora da sequência até que você o inclua explicitamente.

As palavras adicionadas em lote com destino explícito no título também seguem a sequência.

O texto de uma etapa em andamento tem uma cópia temporária por aba em `sessionStorage`. O editor de ciclos conserva também o ponto de inserção do texto ainda não enviado. Quando o navegador permite, a aba recupera o rascunho depois de uma interrupção. O livro recebe cada etapa confirmada e mantém o histórico por palavra. **Esc** no campo do mapa cancela a palavra atual.

## Gravação entre abas

Cada aba compara a cópia local com a última versão que leu ou salvou. Se outra aba gravou durante um gesto ou uma edição, o mapa reúne as mudanças compatíveis antes de substituir a cópia. As versões incompatíveis das fichas ficam disponíveis em **Recuperar apuntes**. Eventos atrasados de armazenamento e confirmações de revisões antigas da conta não devem substituir a versão mais recente. Uma falha de gravação local mantém o aviso de exportação. As verificações estão em `tests/mapa-abas.test.mjs`, `tests/mapa-atajos.test.mjs`, `tests/mapa-ciclo-borrador.test.mjs`, `tests/mapa-tramo-vista.test.mjs`, `tests/mapa-secuencia-arrastre.test.mjs` e `tests/mapa-secuencias-datos.test.mjs`.
