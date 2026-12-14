# Ciclos e sequências no mapa

Em **Hablar con IA** ou no Tutor, escreva ou dite as etapas. Experimente “Armame el ciclo celular cerrado con las fases G1, S, G2 y M”. Com uma lista explícita, **Crear ciclo** já fica disponível antes de enviar a mensagem. Quando só o tema é informado, envie o pedido para a IA preparar a proposta com as fontes disponíveis. Sem conexão, informe as etapas diretamente no mapa.

Um toque em **Crear ciclo** coloca a sequência no mapa atual. Os nós e as setas continuam editáveis na mesma aba, sem gerar um HTML separado. **Ctrl+Z** desfaz o conjunto. Os detalhes novos podem ficar recolhidos. Em percursos longos, o mapa enquadra o começo e permite rolar até o fim. Para rever um ciclo guardado, toque no ícone da própria rama. O botão **Órbita**, junto ao zoom, abre a leitura opcional quando existe um percurso de pelo menos dois passos.

## Leitura e edição

A órbita é uma visualização dos nós. Em percursos longos, até seis etapas resumem os passos consecutivos. O agrupamento usa ramos, locais e hospedeiros quando disponíveis. Toque na etapa para ler os nomes completos, ver notas, entrar em um subciclo e voltar. Use o seletor para mudar de via. **Ver todo** mostra o percurso por extenso, **Reproducir** percorre as etapas e **Practicar** oculta os próximos nomes até a revelação.

**Editar** abre o editor original do ciclo ou o modo **Secuencia**. Tocar no nome de um passo no detalhe localiza a palavra no mapa. O menu da sequência livre permite mudar o nome e indicar se ela volta ao início. A órbita mostra o retorno quando há esse vínculo ou indicação explícita de fechamento. As posições da órbita são calculadas ao abrir. A leitura e a prática dispensam gravar outro mapa.

## Integração

A IA pode propor várias vias com um cabeçalho comum. Em `- Ciclo > Ruta breve: Leer → Escribir → Repasar ↺` e `- Ciclo > Ruta larga: Leer → Escribir → Corregir → Repasar ↺`, os três termos comuns usam os mesmos IDs. Um detalhe ordenado como `- Ciclo > Escribir > Borrador → Revisión` conserva outra sequência. A proposta admite até 120 passos por via e até 160 ações no conjunto. Pedidos maiores podem ser divididos em subciclos.

Confira a prévia isolada, o aceite em uma ação, a seleção de vias, os dados após reabrir e a distribuição no celular com `node --test tests/mapa-ciclo-pedido-directo.test.mjs tests/mapa-ciclos-lienzo.test.mjs tests/mapa-retorno.test.mjs tests/mapa-orbita*.test.mjs tests/mapa-ciclos-ia.test.mjs tests/mapa-secuencias-datos.test.mjs tests/mapa-tutor-ciclo-edicion.test.mjs`.
